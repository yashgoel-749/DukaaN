import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL)
  throw new Error("Set DATABASE_URL in .env.local before running db:setup.");
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
});
try {
  await pool.query(
    await readFile(new URL("../db/001_requests.sql", import.meta.url), "utf8"),
  );
  process.stdout.write("PostgreSQL request schema is ready.\n");
} finally {
  await pool.end();
}
