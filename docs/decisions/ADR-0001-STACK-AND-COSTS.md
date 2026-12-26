# ADR-0001 — Proposed Technology Stack and Cost Strategy

- **Status:** Accepted
- **Date prepared:** 26 December 2026
- **Date accepted:** 26 December 2026
- **Decision owner:** Founder
- **Scope:** New Cypher 2.0 application only

## Context

Cypher 2.0 is a DHH music catalogue, rating/review and public community product with creator discovery, collaboration opportunities and a beef archive. Its data is relational and connected. The founder has experience with MongoDB, Firebase, Supabase, Netlify and Render and wants to avoid paid plans during development, with a goal of growing toward 50,000 registered accounts.

The old CYPHR application must not be migrated. It is read-only visual/reference material. The new app must be built from scratch.

## Requirements

- Easy for one founder to maintain with AI assistance.
- Relational integrity for artists, releases, songs, credits, ratings, reviews, comments, beefs and collaborations.
- Managed auth and file storage where possible.
- Server-side security and database-enforced constraints.
- SSR/SEO for public song and artist pages.
- Free development and preview path.
- Hosting familiar to founder and compatible with selected framework.
- Growth path to 50,000 registered accounts, subject to load testing.

## Options considered

### Database/backend

1. MongoDB Atlas + Firebase Auth + Firebase Storage.
2. MongoDB Atlas + separately managed auth/storage.
3. Supabase PostgreSQL + Supabase Auth + Supabase Storage.

### Framework/router

1. React + React Router (library/data/framework mode depending needs).
2. TanStack Start + TanStack Router.
3. Other full-stack React framework (requires separate ADR).

### Hosting

1. Netlify.
2. Render.
3. Vercel.

## Accepted decision (26 December 2026)

Approved stack and operating choices:

- **UI:** React 19 + TypeScript.
- **Framework/router:** TanStack Start + TanStack Router (do not add React Router in parallel).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`).
- **Database:** Supabase-managed PostgreSQL as the single primary database.
- **Authentication:** Supabase Auth for identity/session (server-verified sessions via `@supabase/ssr`).
- **File storage:** Supabase Storage for initial image/object storage.
- **Runtime validation:** Zod.
- **Testing:** Vitest (unit/integration) + Playwright (browser E2E).
- **Source control:** GitHub private repository.
- **Hosting:** Netlify (`@netlify/vite-plugin-tanstack-start`).
- **Package manager:** `npm` as the sole package manager (single lockfile: `package-lock.json`; do not mix `bun.lock`, `pnpm-lock.yaml`, or `yarn.lock`).
- **E-11 (Development database environment):** Use a **dedicated Supabase Free cloud project** for development initially instead of installing Docker and running local Supabase. Keep versioned SQL migrations in `supabase/migrations/`.
- **Environment isolation:** Production **must always** use a completely separate Supabase project from development.

### Non-negotiable architectural conditions

- Build Cypher 2.0 **from scratch** as a modular monolith.
- `references/legacy-cyphr/` is strictly read-only reference material (visual direction and UX lessons only).
- Never import old Firebase data.
- Never reuse old authentication or database code.
- Never copy old application components.
- Never silently change approved architecture; propose a new ADR for any change.

Use PostgreSQL full-text search first. Do not add MongoDB, Firebase, Redis, a queue, microservices, a separate search provider, Vercel or Render to the production architecture without an approved ADR.

## Reasons

- PostgreSQL directly models the product's highly connected records and supports foreign keys, transactions and database-level uniqueness constraints.
- Supabase consolidates database, auth and storage while providing RLS. This reduces the number of backend services the solo founder must maintain.
- TanStack Start provides a full-stack React approach with SSR and a router designed for typed routes/data flows.
- Netlify is familiar to the founder and has official TanStack Start integration documentation.
- Zod validates runtime payloads; TypeScript alone does not validate untrusted requests.
- Vitest and Playwright provide complementary code-level and real-browser test coverage.

## Cost strategy

- Use free tiers and local tools during development.
- Supabase Free reference (26 Dec 2026): $0, 500 MB database, 1 GB storage, 5 GB egress, 50,000 MAU; projects may pause after a week of low activity; no automatic backups.
- Supabase Pro reference (26 Dec 2026): starts at $25/month for the first project, includes 8 GB database disk, 100 GB file storage, 250 GB egress and daily backups retained 7 days; excess usage can cost more.
- **Netlify Free reference (26 Dec 2026):** Credit-based plan — $0/month with **300 credits/month hard cap** (sites/previews pause when exhausted until next cycle); Personal from $9/month (1,000 credits/month); Pro from $20/month (3,000 credits/month). Monitor SSR/function/bandwidth/deploy credit usage in the dashboard. Verify at checkout/dashboard.
- Render Free is reserved for testing/preview only: free services spin down and free Postgres expires after 30 days.
- No payment until a measured operational or launch-readiness requirement makes it necessary. Before public launch with real user data, prefer Supabase Pro if independent backup/restore cannot be operated reliably.

## Consequences and trade-offs

- Founder must learn basic SQL, tables, relations, indexes, constraints and RLS.
- Free-tier resource limits are not a production capacity guarantee.
- Storage objects require a separate backup strategy from database backups.
- Pin and document exact tested versions of `@tanstack/react-start`, `vite`, `@netlify/vite-plugin-tanstack-start`, `vitest`, and `zod` during scaffold; verify the exact `createServerFn` validation method for the installed TanStack Start version (the API changed across RC/v1 releases).
- Framework/adapter versions and deployment commands must be rechecked during scaffold.
- Registered-user count is not concurrency; peak traffic requires load testing.
- Vendor consolidation simplifies operations but creates provider dependency; keep migrations and exports versioned and tested.

## Approval record

Approved by the founder on **26 December 2026** following completion of the repository and reference audit (`AUDIT-0001`):

1. Repository and reference audit completed and reviewed (26 December 2026).
2. Official framework, Netlify Vite plugin, Tailwind v4, React 19, and `@supabase/ssr` compatibility verified (26 December 2026).
3. Founder accepted ADR-0001 and approved E-11 (dedicated Supabase Free cloud dev project; separate production Supabase project required) and `npm` as the sole package manager.

**Completed Gate 0 prerequisites (26 December 2026):**
- Sensitive/unnecessary files deleted from `references/legacy-cyphr/` (`.env.local`, `dist/`, `demo_users.json`, `comments.json`).
- `git init -b main`, `.gitignore` exclusion verified, and remote connected to `https://github.com/itshimanshu16/CYPHR-2.0.git`.

**Still pending (later gates / external check):**
- Founder review/rotation of any live old Firebase/Sentry project credentials if still active.
- Creation of the dedicated Supabase Free development project (when entering Gate 2).

## Revisit conditions

Revisit if the audit finds a compelling existing constraint, provider pricing changes materially, Netlify's runtime limitations conflict with the app, the founder chooses to stay with MongoDB/Firebase, or measured traffic shows a need for a different architecture.
