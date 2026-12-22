# DukaanSe

Request everyday goods from the local shop you choose.

This is a working request MVP, not a live delivery service. The shop catalogue
is illustrative. Payments, Google Maps, merchant confirmation, and riders are
not connected. DukaanSe is a proposed name; trademark and domain availability
have not been checked.

![DukaanSe website](docs/previews/desktop.png)

## Run locally

Use Node.js 22 LTS and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No credentials are needed for local
demo mode. Use the **Use sample details** button instead of real personal data.

To test the full flow, select a shop or request a custom shop. Add items,
review the estimate, fill sample details, and submit. **My requests** shows the
saved request after a refresh. You can delete its record and contact details there.

Search for a shop or a sample product to find matching shops. Tap the heart on
a shop card to bookmark it in this browser. Use **Saved shops** to see only your
bookmarks. In **My requests**, choose **Reuse list** to start a new draft with the
same shop and items. DukaanSe does not copy contact details, notes, or consent.
To share a sample shop, open its card and choose **Copy shop link**. The link
opens the catalogue at that shop, without including any request details.
Choose **Download list** to save the shop and shopping list as a text file for
offline use. The file leaves out delivery details and request notes.

Requests are private to the current browser cookie. Clearing cookies loses
access. Demo files persist in `.demo-data/requests/`; they are not committed.

## Verify changes

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

To refresh the [desktop](docs/previews/desktop.png) and
[mobile](docs/previews/mobile.png) previews, start the app and run
`npm run preview:capture`.

GitHub Actions also runs the PostgreSQL integration tests against a PostgreSQL
17 service. To run those locally, set `TEST_DATABASE_URL` to a dedicated test
database before `npm test`. Tests write fictional requests and delete their own
records afterward. Without that variable, the PostgreSQL tests are skipped.

## Configure persistent production storage

Do not deploy file-demo mode to Vercel or another ephemeral filesystem.

1. Copy `.env.example` to `.env.local`.
2. Set `APP_MODE=production`.
3. Set `APP_ORIGIN` to your HTTPS website origin, without a path.
4. Set `DATABASE_URL` to your PostgreSQL connection URL.
5. Run `npm run db:setup`.
6. Run `npm run build` and `npm run start`.

For a hosted deployment, set the same variables in the host's environment and
apply the SQL migration from a trusted machine. Use TLS as required by your
database provider. Never commit `.env.local`.

Production mode refuses missing database credentials and never falls back to
local files. A configured backend still collects requests only; it does not
activate fulfilment or payments.

## Read the implementation and launch requirements

- [Stack and API reference](docs/reference.md)
- [Architecture and design decisions](docs/architecture.md)
- [Public-launch checklist](docs/launch.md)

Repository: [yashgoel-749/DukaaN](https://github.com/yashgoel-749/DukaaN).
