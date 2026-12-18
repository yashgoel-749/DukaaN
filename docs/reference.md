# Stack and API reference

## Stack

Next.js App Router runs the site and Node.js API in one deployment. React and
TypeScript provide the UI. Zod owns external-data schemas. PostgreSQL, accessed
through parameterized `pg` queries, stores production requests. CSS and Lucide
icons provide the interface without a large UI library.

No microservices or queue are needed for this request flow. A future merchant
confirmation workflow needs an authenticated operator interface and explicit
state transitions before it needs independent services.

## Working behaviour

- Search illustrative shops by name, category, area, and sample products.
- Bookmark sample shops in the current browser and filter to those bookmarks.
- Filter categories and view empty results.
- Select sample products or add custom named items with quantities.
- Request an unlisted shop by name and address.
- Review server-reconstructed indicative fees and known goods amounts.
- Submit a validated, bounded request without payment.
- View browser-owned server records, including after refresh.
- Copy the shop choice and items from a past request into an editable draft.
- Delete owned requests and saved contact information.
- Read pilot privacy terms, FAQs, and safety information.

Merchant onboarding is an informational dialog, not an operational merchant
dashboard. The location selector describes sample coverage, not live
serviceability. There are no photo uploads or GPS features in this release.

## API

`GET /api/session` creates an anonymous HttpOnly cookie if needed. Establish
the session before submitting requests.

`POST /api/requests` accepts a strict request draft with a UUID retry key,
shop selection, items, customer details, notes, and accepted pilot terms.
The same UUID and content return the original receipt. Changed content under
the same UUID returns 409. A successful response follows persistence.

`GET /api/requests` returns up to 50 records owned by the browser. Contact
details, notes, and the session hash are omitted. The list includes the original
shop choice so a reused request keeps its catalogue or custom shop selection.

`DELETE /api/requests/:id` deletes an owned record. Foreign or missing
references return the same 404. Mutation requests require a matching Origin.

Private responses use `Cache-Control: private, no-store`. There is no public
request listing. Status is always `awaiting_confirmation` because no merchant
confirmation workflow exists.

## Limits

Drafts contain 1–20 items. Quantity is an integer from 1 to 20. JSON bodies
are limited to 32 KiB. Contact fields have bounded lengths and the mobile
number must match a 10-digit Indian format. Production limits new requests to
20 per owner per hourly bucket; demo mode limits recent saved records.

The keyword exclusion is a first-pass check, not a guarantee that a request
is safe or lawful. Real fulfilment requires manual category validation.

Anonymous owners can reset cookies, so per-owner limits do not replace edge
IP throttling or public-launch abuse controls.

## Storage

PostgreSQL uses a UUID primary key and an owner/time index. A bounded pool
allows five connections per app instance. Serverless deployments need a
provider pooler or a pool strategy that respects total database limits.

Local demo storage is one immutable JSON file per UUID. Serialized writes
and atomic rename protect one Node process on persistent local disk. This
mode does not support multiple writers, serverless persistence, or recovery
from arbitrary disk corruption.

The database stores contact details in the private request snapshot. It does
not encrypt fields in application code. Production needs provider encryption
at rest, TLS, restricted credentials, and a reviewed access policy.

## Configuration

`APP_MODE` is `demo` by default or `production`. `APP_ORIGIN` is mandatory
for production and must use HTTPS. `DATABASE_URL` is mandatory for production.
`DEMO_DATA_DIR` overrides the local demo parent directory for tests.
`TEST_DATABASE_URL` enables tests against a dedicated PostgreSQL database.

Unsplash image URLs are the only third-party customer-facing requests.
System fonts require no external font provider.
