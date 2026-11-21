BEGIN;
CREATE TABLE IF NOT EXISTS shop_requests (
  id uuid PRIMARY KEY,
  owner_hash text NOT NULL CHECK (owner_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz NOT NULL,
  record jsonb NOT NULL,
  CONSTRAINT awaiting_only CHECK (record->'view'->>'status' = 'awaiting_confirmation')
);
CREATE INDEX IF NOT EXISTS shop_requests_owner_created ON shop_requests (owner_hash, created_at DESC);
CREATE TABLE IF NOT EXISTS request_limits (
  owner_hash text NOT NULL,
  bucket bigint NOT NULL,
  hits integer NOT NULL CHECK (hits > 0),
  PRIMARY KEY (owner_hash, bucket)
);
COMMIT;
