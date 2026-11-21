import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  deleteRequest,
  listRequests,
  saveRequest,
} from "../src/lib/request-store";
import { requestDraftSchema } from "../src/lib/requests";

describe.skipIf(!process.env.TEST_DATABASE_URL)(
  "real PostgreSQL request storage",
  () => {
    const owner = createHash("sha256").update(randomUUID()).digest("hex");
    const retryOwner = createHash("sha256").update(randomUUID()).digest("hex");
    const quotaOwner = createHash("sha256").update(randomUUID()).digest("hex");
    const stranger = createHash("sha256").update(randomUUID()).digest("hex");
    let pool: Pool;
    const draft = () =>
      requestDraftSchema.parse({
        id: randomUUID(),
        shop: { kind: "custom", name: "PG Demo Shop", area: "Delhi" },
        items: [{ name: "Notebook", quantity: 1 }],
        customer: {
          name: "Demo Customer",
          phone: "9999999999",
          address: "Fictional address in Delhi",
        },
        note: "",
        acceptedTerms: true,
      });

    beforeAll(async () => {
      vi.stubEnv("APP_MODE", "production");
      vi.stubEnv("APP_ORIGIN", "https://dukaanse.test");
      vi.stubEnv("DATABASE_URL", process.env.TEST_DATABASE_URL ?? "");
      pool = new Pool({
        connectionString: process.env.TEST_DATABASE_URL,
        max: 1,
      });
      await pool.query(
        await readFile(
          new URL("../db/001_requests.sql", import.meta.url),
          "utf8",
        ),
      );
    });
    afterAll(async () => {
      await pool.query(
        "DELETE FROM shop_requests WHERE owner_hash = ANY($1::text[])",
        [[owner, retryOwner, quotaOwner]],
      );
      await pool.query(
        "DELETE FROM request_limits WHERE owner_hash = ANY($1::text[])",
        [[owner, retryOwner, quotaOwner]],
      );
      await pool.end();
      await globalThis.dukaanPool?.end();
      globalThis.dukaanPool = undefined;
      vi.unstubAllEnvs();
    });

    it("persists a record and isolates another owner", async () => {
      const input = draft();
      const saved = await saveRequest({ ownerHash: owner, draft: input });
      expect(saved.mode).toBe("production");
      expect((await listRequests(owner)).map((entry) => entry.id)).toContain(
        input.id,
      );
      expect(await listRequests(stranger)).toEqual([]);
      expect(await deleteRequest({ ownerHash: stranger, id: input.id })).toBe(
        false,
      );
      expect(await deleteRequest({ ownerHash: owner, id: input.id })).toBe(
        true,
      );
    });

    it("deduplicates concurrent submissions without spending extra quota", async () => {
      const input = draft();
      const [first, second] = await Promise.all([
        saveRequest({ ownerHash: retryOwner, draft: input }),
        saveRequest({ ownerHash: retryOwner, draft: input }),
      ]);
      expect(first).toEqual(second);
      const rows = await pool.query(
        "SELECT hits FROM request_limits WHERE owner_hash = $1",
        [retryOwner],
      );
      expect(rows.rows[0].hits).toBe(1);
      await expect(
        saveRequest({
          ownerHash: retryOwner,
          draft: { ...input, note: "changed" },
        }),
      ).rejects.toMatchObject({ kind: "conflict" });
    });

    it("rolls back new requests beyond quota but still allows identical retries", async () => {
      const input = draft();
      const saved = await saveRequest({ ownerHash: quotaOwner, draft: input });
      await pool.query(
        "UPDATE request_limits SET hits = 20 WHERE owner_hash = $1",
        [quotaOwner],
      );
      const blocked = draft();
      await expect(
        saveRequest({ ownerHash: quotaOwner, draft: blocked }),
      ).rejects.toMatchObject({ kind: "rate_limit" });
      expect(
        (await listRequests(quotaOwner)).map((entry) => entry.id),
      ).not.toContain(blocked.id);
      expect(
        await saveRequest({ ownerHash: quotaOwner, draft: input }),
      ).toEqual(saved);
    });
  },
);
