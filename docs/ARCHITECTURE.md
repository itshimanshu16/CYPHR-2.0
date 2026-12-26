# Cypher 2.0 — Architecture

> **Status:** Gate 1 foundation scaffolded and verified locally (26 December 2026); **backend, auth, storage and product modules are not yet implemented**.

## 1. Architecture style

Start as a **modular monolith**: one web application, one primary relational database, clear feature modules and managed supporting services. Do not start with microservices, multiple databases, Redis, queues or a custom audio/video platform.

## 2. Accepted & scaffolded stack (ADR-0001)

| Layer | Accepted choice | Verified Gate 1 version / notes |
|---|---|---|
| UI | React 19 + TypeScript | `react@^19.3.1`, `react-dom@^19.3.1`, `typescript@~5.9.3` (strict) |
| Full-stack framework/router | TanStack Start + TanStack Router | `@tanstack/react-start@^1.170.3`, `@tanstack/react-router@^1.172.1`; `createServerFn` verified to use `.validator(...)`. No React Router in parallel |
| Build tool | Vite 8 | `vite@^8.4.6` with native `resolve.tsconfigPaths: true` (`vite-tsconfig-paths` not needed) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | `tailwindcss@^4.3.5`, `@tailwindcss/vite@^4.3.5`; CSS-first `@theme` tokens imported via `?url` in `src/routes/__root.tsx` |
| Database | Supabase-managed PostgreSQL | **Planned Gate 2** — not installed/configured yet. Dedicated Free cloud dev project (`cypher-dev`, E-11); separate prod project mandatory |
| Authentication | Supabase Auth | **Planned Gate 2** — `@supabase/ssr` server-verified `getUser()` |
| File storage | Supabase Storage | **Planned Gate 2** — images/authorised uploads only |
| Runtime validation | Zod | `zod@^4.6.7` (used in `src/lib/env.ts` public env parsing) |
| Unit/integration testing | Vitest | `vitest@^5.1.2` (`npm run test`) |
| Browser E2E | Playwright | `@playwright/test@^1.66.1` (`channel: 'chromium'`, desktop Chrome + mobile `Pixel 7`) |
| Lint & format | ESLint + Prettier | `eslint@^10.17.0`, `typescript-eslint@^8.77.0`, `prettier@^3.10.3` |
| Package manager | `npm` | Sole package manager (`package-lock.json` only) |
| Source control | GitHub | Private repo `https://github.com/itshimanshu16/CYPHR-2.0.git` + `.github/workflows/ci.yml` |
| Hosting | Netlify | `@netlify/vite-plugin-tanstack-start@^1.4.0` writes SSR entry `.netlify/v1/functions/netlify-vite-plugin.mjs`; `netlify.toml` publishes `dist/client`. Monitor Free 300 credits/month hard cap |

Do not silently change any approved architecture choice. Any stack or vendor change requires a new ADR and founder approval.

## 3. System boundaries

- **Browser:** renders public and authenticated UI; contains no privileged service key.
- **TanStack server layer:** trusted server operations, auth checks, input validation, rate limits and integration orchestration.
- **PostgreSQL:** canonical source for catalogue, ratings, reviews, comments, collaboration and beef records.
- **Supabase Auth:** authentication and session identity.
- **Supabase Storage:** image/media objects; PostgreSQL stores object paths and metadata.
- **Official music platforms:** playback through approved embeds and links. Cypher does not scrape or rip audio.
- **Netlify:** application hosting, server functions/SSR and deployment previews.
- **GitHub:** source, migrations and documentation history.

## 4. Data flow rules

- Public read operations should fetch only the fields required by the page.
- Mutations must go through validated server/database operations and respect RLS.
- Never trust role, owner ID, price, score, file type or other sensitive fields supplied by the client.
- Keep raw rating records; maintain a separately derived aggregate using safe server-side/transactional logic.
- Use pagination for feed, reviews, comments and catalogue lists.
- Use indexes for real query patterns; do not add indexes speculatively without documenting the query they support.
- Cache public catalogue content only where cache invalidation and moderation behaviour are understood.

## 5. Search

Start with PostgreSQL full-text search and ordinary indexed filters. Evaluate trigram/fuzzy matching only when real query quality requires it. Do not add Algolia, Elasticsearch, Meilisearch or another search service for the MVP without measurements and an ADR.

## 6. Realtime

Do not build chat infrastructure. Use realtime updates only when a specific public feature benefits from them (for example a live poll or a visible rating count), and only after ordinary request/refresh behaviour works reliably.

## 7. Background work

No queue or worker is required for the first vertical slice. Add scheduled jobs only for an approved need such as periodic aggregate reconciliation, housekeeping or email notifications. Document retry, idempotency and failure handling first.

## 8. Scaling strategy

Target a design that can grow toward 50,000 registered users, but load-test based on expected peak concurrency. Use pagination, query plans, indexes, caching, CDN image delivery, bounded payloads and database constraints. Scale the database/app plan only after measuring the bottleneck.

## 9. Legacy boundary

`references/legacy-cyphr/` is strictly read-only reference material (visual direction and UX lessons only) and is excluded from the active app and root `.gitignore`. No import paths, package dependencies, active routes, database migrations, Firebase data, auth/database code, copied components or production assets may reference or reuse it unless the founder explicitly approves a specific exception.
