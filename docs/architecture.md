# DukaanSe architecture

## Usage and scope

Browse the illustrative catalogue or name a custom shop, add requested items,
review estimated fees, and submit. A successful response means the request was
persisted, not that a shop was contacted. My requests reads persisted records
owned by this browser. Requests can be deleted by their owner.

No Maps, inventory, payments, merchant confirmation, rider allocation, or
delivery is simulated. Checkout is intentionally absent.

## Synthesis decision

Compared two independently drafted designs: A, Next.js modular monolith with
PostgreSQL and a local file demo; B, Next.js plus a separate Fastify service.
Scores out of 5, in rubric order (honest boundary, ownership, operational
complexity, PostgreSQL path, short call chains): A 5/5/5/5/5; B 5/5/2/5/3.
Select A: a separate service does not buy useful independence at this stage.
Graft B's explicit immutable request snapshot and retry conflict semantics.
Reject SQLite-specific native tooling and multi-runtime deployment for the demo.
Cross-judge skipped: no permitted different-family judge is configured in this
harness. Main agent screened both against architect design red flags.

## Module ownership and interfaces

- `src/lib/catalog.ts`: single illustrative shop/category catalogue.
- `src/lib/requests.ts`: Zod-derived draft, saved record, and view schemas;
  pure server-owned shop resolution and indicative fee calculation.
- `src/lib/request-store.ts`: private owner-filtered save/list/delete, atomic
  idempotency and PostgreSQL/local-demo storage selection.
- `src/lib/http.ts`: anonymous browser cookie, bounded JSON, origin checks.
- `src/app/api/session/route.ts`: establish browser identity.
- `src/app/api/requests/route.ts`: validated create and private list.
- `src/app/api/requests/[id]/route.ts`: owner-only delete.
- `src/components/*`: accessible discovery, editable request, review, tracking.

```ts
// Callers consume one saved-request view, never a DB row or owner token.
saveRequest({ ownerHash, draft }): Promise<RequestView>
listRequests(ownerHash): Promise<RequestView[]>
deleteRequest({ ownerHash, id }): Promise<boolean>
estimateRequest(shopChoice, items): Estimate
```

## Contracts reconciled before implementation

Accepted by the implementing agent under the user's working-website scope:
API route handlers instead of server actions; inline dialogs instead of separate
request routes; opaque random cookie hashed with SHA-256 instead of signed
cookie (cookie is already an unguessable bearer secret, not user-controlled
claims); request UUID doubles as retry key; same ID/different content is conflict;
client estimated prices are ignored and reconstructed from sample catalogue;
delete added to support data control; list is browser-owned, not public.

Anonymous ownership means no cross-device recovery; clearing cookies loses
access. Store only the owner's hash. First establish the cookie before creating
requests so an uncertain POST response does not lose the tracking identity.

## Persistence and launch boundary

PostgreSQL is mandatory for APP_MODE=production. Parameterized queries, immutable
JSONB snapshots, primary key ID, owner/time index, same-ID retry validation,
and owner-bound deletion. Apply `db:setup` separately; never auto-migrate at request time.
Pool size bounded per instance; use an external pooler for serverless scaling.

Demo: one JSON file per UUID, process-local serialized write, temp file followed
by atomic rename. One local Node process, persistent disk only; not serverless,
not a distributed database. Failures do not silently switch storage modes.

Cookie: HttpOnly, SameSite=Lax, Secure on HTTPS; no-store private responses.
Body caps, strict schemas, same-origin mutations, per-owner request limits.
Public launch additionally needs edge/IP abuse controls, account recovery,
retention operations, seller verification, actual support, provider credentials,
and compliance review. Do not represent this request MVP as a live delivery service.

## Verification

Domain and persistence tests cover validation, indicative pricing, duplicate
retries, foreign-owner isolation and deletion. Browser tests cover discovery,
custom-shop submission, refresh persistence, mobile layout and failed requests.
Build, lint and typecheck must pass before push.
