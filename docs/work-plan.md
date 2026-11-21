# Delivery checklist

- [x] Ground: empty workspace; no existing code or data to migrate.
- [x] Sketch / Frame / Fan out: compare modular monolith and separate-service designs.
- [x] Cross-judge / Pick / Graft: select the smallest safe interface and record synthesis.
- [x] Agree: proceed without checkpoint, as requested.
- [x] Implement: discovery, request flow, server storage, ownership-protected tracking.
- [x] Verify: domain tests, browser flows, responsive checks, production build.
- [x] Scrap: no repeated ownership or architecture conflicts found.
- [x] Publish: commit and push to the user's empty `yashgoel-749/DukaaN` repository.

Rubric: (1) honest demo/production boundary, (2) request validation and ownership,
(3) low operational complexity, (4) PostgreSQL deployment path, (5) short call chains.
Design runners use the available default agent because this harness does not permit
selecting a named model unless the user explicitly requests it. No override sheet found.

## Verification discoveries

The first browser run caught same-origin rejection because Next used an internal
localhost URL while the browser used 127.0.0.1. The origin guard now compares the
public Host locally and explicit APP_ORIGIN in production. This is covered by
real HTTP creation and foreign-origin rejection tests.

The mobile check caught a 3-pixel overflow from a rotated illustrative map road.
The road's mobile width was corrected; the browser viewport check now passes.
React development callstack reconstruction needs unsafe-eval, so CSP enables
that only during development. Production never includes unsafe-eval.

Local verification: 19 domain/persistence tests and 6 real browser/API flows
passed. The final rerun also includes 3 PostgreSQL integration tests, skipped
locally because Docker's daemon is not running and no test database is configured.
GitHub CI provisions PostgreSQL 17 and runs those tests against real SQL.
Screenshot inspection: all 6 illustrative images loaded, no mobile horizontal
overflow, and no JavaScript page errors. No speedup or load-scale claim is made.

First GitHub run found missing optional native/WASM dependency entries during
Linux `npm ci`. Regenerated the lockfile with npm 10.9.3 in a directory without
installed modules or an old lockfile. The Linux-targeted clean-install dry run
passes with that npm version. Production previews are captured from
`next start`, not the development server.
