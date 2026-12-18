import { createHash, randomUUID } from "node:crypto";
import {
  mkdir,
  readFile,
  readdir,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { Pool } from "pg";
import {
  createRequestView,
  requestIdSchema,
  storedRequestSchema,
  type ListedRequest,
  type RequestDraft,
  type RequestView,
} from "./requests";

export class StoreError extends Error {
  constructor(
    public readonly kind: "conflict" | "rate_limit" | "configuration",
  ) {
    super(kind);
  }
}

declare global {
  var dukaanPool: Pool | undefined;
  var dukaanWrites: Map<string, Promise<unknown>> | undefined;
}
const writes = (globalThis.dukaanWrites ??= new Map<
  string,
  Promise<unknown>
>());

export function appMode(): "demo" | "production" {
  if (
    process.env.APP_MODE &&
    !["demo", "production"].includes(process.env.APP_MODE)
  )
    throw new StoreError("configuration");
  if (
    process.env.APP_MODE === "production" &&
    !process.env.APP_ORIGIN?.startsWith("https://")
  )
    throw new StoreError("configuration");
  return process.env.APP_MODE === "production" ? "production" : "demo";
}

function database() {
  if (!process.env.DATABASE_URL) throw new StoreError("configuration");
  return (globalThis.dukaanPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
  }));
}

function demoDirectory() {
  // Explicitly a single-process local demonstration; never a production fallback.
  return path.join(
    process.env.DEMO_DATA_DIR ?? process.cwd(),
    ".demo-data",
    "requests",
  );
}

async function serialize<T>(key: string, action: () => Promise<T>): Promise<T> {
  const previous = writes.get(key) ?? Promise.resolve();
  const current = previous.catch(() => undefined).then(action);
  writes.set(key, current);
  try {
    return await current;
  } finally {
    if (writes.get(key) === current) writes.delete(key);
  }
}

async function readDemo(id: string) {
  try {
    return storedRequestSchema.parse(
      JSON.parse(
        await readFile(path.join(demoDirectory(), `${id}.json`), "utf8"),
      ),
    );
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return null;
    throw error;
  }
}

export async function saveRequest({
  ownerHash,
  draft,
}: {
  ownerHash: string;
  draft: RequestDraft;
}): Promise<RequestView> {
  const mode = appMode();
  const fingerprint = createHash("sha256")
    .update(JSON.stringify(draft))
    .digest("hex");
  const record = storedRequestSchema.parse({
    ownerHash,
    fingerprint,
    draft,
    view: createRequestView({
      draft,
      mode,
      createdAt: new Date().toISOString(),
    }),
  });

  if (mode === "production") {
    const client = await database().connect();
    try {
      await client.query("BEGIN");
      const inserted = await client.query<{ record: unknown }>(
        "INSERT INTO shop_requests (id, owner_hash, created_at, record) VALUES ($1, $2, $3, $4::jsonb) ON CONFLICT (id) DO NOTHING RETURNING record",
        [draft.id, ownerHash, record.view.createdAt, JSON.stringify(record)],
      );
      if (!inserted.rows[0]) {
        const concurrent = await client.query<{ record: unknown }>(
          "SELECT record FROM shop_requests WHERE id = $1",
          [draft.id],
        );
        const saved = storedRequestSchema.parse(concurrent.rows[0]?.record);
        if (saved.ownerHash !== ownerHash || saved.fingerprint !== fingerprint)
          throw new StoreError("conflict");
        await client.query("COMMIT");
        return saved.view;
      }
      // Only new records consume quota. Concurrent retries resolve at the UUID
      // constraint before the rate bucket, including retries at the quota limit.
      const bucket = Math.floor(Date.now() / 3600000);
      const rate = await client.query(
        "INSERT INTO request_limits (owner_hash, bucket, hits) VALUES ($1, $2, 1) ON CONFLICT (owner_hash, bucket) DO UPDATE SET hits = request_limits.hits + 1 WHERE request_limits.hits < 20 RETURNING hits",
        [ownerHash, bucket],
      );
      if (!rate.rowCount) throw new StoreError("rate_limit");
      await client.query("COMMIT");
      return record.view;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  return serialize("demo-store", async () => {
    await mkdir(demoDirectory(), { recursive: true });
    const existing = await readDemo(draft.id);
    if (existing) {
      if (
        existing.ownerHash !== ownerHash ||
        existing.fingerprint !== fingerprint
      )
        throw new StoreError("conflict");
      return existing.view;
    }
    const recent = await listRequests(ownerHash);
    if (
      recent.filter(
        (request) => Date.parse(request.createdAt) > Date.now() - 3600000,
      ).length >= 20
    )
      throw new StoreError("rate_limit");
    const filename = path.join(demoDirectory(), `${draft.id}.json`);
    const temporary = `${filename}.${randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify(record), {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });
    try {
      await rename(temporary, filename);
    } catch (error) {
      await unlink(temporary).catch(() => undefined);
      throw error;
    }
    return record.view;
  });
}

function toListedRequest(
  record: ReturnType<typeof storedRequestSchema.parse>,
): ListedRequest {
  return { ...record.view, shopChoice: record.draft.shop };
}

export async function listRequests(
  ownerHash: string,
): Promise<ListedRequest[]> {
  if (appMode() === "production") {
    const result = await database().query<{ record: unknown }>(
      "SELECT record FROM shop_requests WHERE owner_hash = $1 ORDER BY created_at DESC LIMIT 50",
      [ownerHash],
    );
    return result.rows.map((row) =>
      toListedRequest(storedRequestSchema.parse(row.record)),
    );
  }
  await mkdir(demoDirectory(), { recursive: true });
  const files = await readdir(demoDirectory());
  const owned: ListedRequest[] = [];
  for (const file of files) {
    const id = requestIdSchema.safeParse(file.replace(/\.json$/, ""));
    if (!file.endsWith(".json") || !id.success) continue;
    const record = await readDemo(id.data);
    if (record?.ownerHash === ownerHash) owned.push(toListedRequest(record));
  }
  return owned
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50);
}

export async function deleteRequest({
  ownerHash,
  id,
}: {
  ownerHash: string;
  id: string;
}): Promise<boolean> {
  const parsed = requestIdSchema.safeParse(id);
  if (!parsed.success) return false;
  if (appMode() === "production") {
    const result = await database().query(
      "DELETE FROM shop_requests WHERE id = $1 AND owner_hash = $2",
      [parsed.data, ownerHash],
    );
    return Boolean(result.rowCount);
  }
  return serialize("demo-store", async () => {
    const record = await readDemo(parsed.data);
    if (!record || record.ownerHash !== ownerHash) return false;
    await unlink(path.join(demoDirectory(), `${parsed.data}.json`));
    return true;
  });
}
