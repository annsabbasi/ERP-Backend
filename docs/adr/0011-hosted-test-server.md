# 0011. Hosted test server before go-live

Date: 27 November 2026 · Status: accepted (the document owner's decision of 27 November 2026)

## Context

ADR 0007 keeps everything on the developer's PC until go-live. Testers outside that PC now need to
try the desktop app: an installer on their computer has no API to sign in to while the API only
runs on localhost. The owner chose a hosted test server over a tunnel to the developer's PC and
over installers that only work beside a local backend.

## Decision

- **One test server ("staging"), test data only.** The api and the worker run on Railway in
  `asia-southeast1` from their existing Dockerfiles and `railway.json`, PostgreSQL is a new
  Supabase project `erp-staging` in `ap-southeast-1`, and Redis runs on Railway in the same region
  (ADR 0005). It never holds data copied from the old build's production database, and it is not
  production: production still waits for go-live (ADR 0007, "Turning deploys back on").
- **Its own settings.** `NODE_ENV=production` (which switches the `LOCAL_ONLY` guard off on that
  server only), `ERP_ENVIRONMENT=staging`, and its own signing keys, encryption key and role
  passwords, set by the owner in Railway's variables; never the local ones, never in a repository.
  Migrations run as the api's pre-deploy step; the catalogue seed runs once after the first deploy.
- **Deploys by hand.** The `watchPatterns` of ADR 0007 stay as they are, so a push still starts no
  build; the test server is redeployed from the Railway dashboard when a tested commit should reach
  it.
- **Tester accounts.** `pnpm --filter @erp/api staging:seed-tester --email … --out …` makes the
  tester the Owner of a test company and appends a generated password (24 characters) to the
  `--out` file; it never prints it. It refuses to run unless the database is local or
  `ERP_ENVIRONMENT=staging`. Onboarding (Stage 5) replaces it.
- **Installers.** erp-electron's `installers` workflow builds the Windows and macOS installers for
  the test server's address; they are published in the Vercel Blob store `erp-installers`. They are
  not code-signed (decision D11 is open), so Windows SmartScreen and macOS Gatekeeper warn on first
  start.
- **Not hosted yet.** The web app and the Platform Console, e-mail (D4: invitations and
  password-reset mails are not sent), the domain (D3) and Turnstile (D8).

## As built (28 November 2026)

- Railway project `erp-staging` on the Free plan: services `api` (apps/api/Dockerfile, pre-deploy
  `scripts/staging-roles.mjs`, `db:migrate:deploy`, `db:seed`), `Postgres` (Railway's own, instead
  of Supabase: the Free plan allows one volume and no other provider was needed) and `Redis`
  (`redis:7.4.8-alpine` without a volume). No worker yet, so no e-mail and no outbox dispatch.
  Free-plan services sleep when idle; the first request after a pause wakes them.
- API: https://api-production-cd1fcffa.up.railway.app (database URLs built from Railway references,
  `sslmode=disable` on Railway's private network).
- Installers: erp-electron pre-release `test-v0.1.0` and the public Vercel Blob store
  `erp-desktop-installers` (path `erp-system/0.1.0/`).

## Consequences

- Testers can use the desktop app from anywhere, against data that can be thrown away.
- Problems that only show on hosted infrastructure (TLS to the database, the pooler) appear now,
  on the test server, instead of at go-live.
- Two environments exist: what is on the test server is only what was last deployed by hand.
- The go-live list of ADR 0007 still applies to production; this record covers the test server
  only.
