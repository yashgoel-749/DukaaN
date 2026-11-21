import { createHash, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  deleteRequest,
  listRequests,
  saveRequest,
} from "../src/lib/request-store";
import { requestDraftSchema } from "../src/lib/requests";

const owner = createHash("sha256").update("test owner").digest("hex");
const stranger = createHash("sha256").update("other owner").digest("hex");
let directory: string;
const draft = () =>
  requestDraftSchema.parse({
    id: randomUUID(),
    shop: { kind: "custom", name: "Demo shop", area: "Delhi" },
    items: [{ name: "Notebook", quantity: 2 }],
    customer: {
      name: "Demo Person",
      phone: "9999999999",
      address: "Demo address in Delhi",
    },
    note: "",
    acceptedTerms: true,
  });

beforeAll(async () => {
  directory = await mkdtemp(path.join(os.tmpdir(), "dukaanse-test-"));
  vi.stubEnv("APP_MODE", "demo");
  vi.stubEnv("DEMO_DATA_DIR", directory);
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await rm(directory, { recursive: true, force: true });
});

describe("durable private requests", () => {
  it("saves, reads, and never exposes contact details through tracking", async () => {
    const request = await saveRequest({ ownerHash: owner, draft: draft() });
    expect((await listRequests(owner)).map((entry) => entry.id)).toContain(
      request.id,
    );
    expect(request).not.toHaveProperty("customer");
    expect(await listRequests(stranger)).toEqual([]);
  });

  it("deduplicates concurrent retries and preserves the original receipt", async () => {
    const input = draft();
    const [first, second] = await Promise.all([
      saveRequest({ ownerHash: owner, draft: input }),
      saveRequest({ ownerHash: owner, draft: input }),
    ]);
    expect(second).toEqual(first);
    expect(
      (await listRequests(owner)).filter((entry) => entry.id === input.id),
    ).toHaveLength(1);
  });

  it("does not let another owner claim or delete a known reference", async () => {
    const input = draft();
    await saveRequest({ ownerHash: owner, draft: input });
    await expect(
      saveRequest({ ownerHash: stranger, draft: input }),
    ).rejects.toMatchObject({ kind: "conflict" });
    expect(await deleteRequest({ ownerHash: stranger, id: input.id })).toBe(
      false,
    );
    expect((await listRequests(owner)).map((entry) => entry.id)).toContain(
      input.id,
    );
  });

  it("rejects a retry with changed contents instead of overwriting it", async () => {
    const input = draft();
    await saveRequest({ ownerHash: owner, draft: input });
    await expect(
      saveRequest({
        ownerHash: owner,
        draft: { ...input, note: "Changed after submission" },
      }),
    ).rejects.toMatchObject({ kind: "conflict" });
  });

  it("deletes only owned records and is safe to repeat", async () => {
    const saved = await saveRequest({ ownerHash: owner, draft: draft() });
    expect(await deleteRequest({ ownerHash: owner, id: saved.id })).toBe(true);
    expect(await deleteRequest({ ownerHash: owner, id: saved.id })).toBe(false);
    expect((await listRequests(owner)).map((entry) => entry.id)).not.toContain(
      saved.id,
    );
    expect(await deleteRequest({ ownerHash: owner, id: "../../secret" })).toBe(
      false,
    );
  });

  it("fails closed when production has no database credentials", async () => {
    vi.stubEnv("APP_MODE", "production");
    vi.stubEnv("DATABASE_URL", "");
    try {
      await expect(
        saveRequest({ ownerHash: owner, draft: draft() }),
      ).rejects.toMatchObject({ kind: "configuration" });
    } finally {
      vi.stubEnv("APP_MODE", "demo");
    }
  });
});
