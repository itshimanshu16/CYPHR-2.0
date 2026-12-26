# Cypher 2.0 — Architecture

> **Status:** Accepted target architecture (ADR-0001 accepted 26 December 2026); **not yet scaffolded or implemented**.

## 1. Architecture style

Start as a **modular monolith**: one web application, one primary relational database, clear feature modules and managed supporting services. Do not start with microservices, multiple databases, Redis, queues or a custom audio/video platform.

## 2. Accepted stack (ADR-0001)

| Layer | Accepted choice | Notes |
|---|---|---|
| UI | React 19 + TypeScript | Component-based web UI |
| Full-stack framework/router | TanStack Start + TanStack Router | SSR, route loaders and server functions; avoid adding React Router in parallel. Pin exact tested version and verify `createServerFn` validator API at scaffold |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | CSS-first `@theme` design tokens and reusable components; import global CSS via `?url` in `__root.tsx` for SSR |
| Database | Supabase-managed PostgreSQL | Relational catalogue, ratings and community records. Dedicated Supabase Free cloud project for development (E-11); completely separate project for production |
| Authentication | Supabase Auth | Single identity provider with server-side verification via `@supabase/ssr` (`getUser()`) |
| File storage | Supabase Storage | Images and authorised uploads; no music streaming storage |
| Runtime validation | Zod | Validate untrusted inputs on server and client |
| Unit/integration testing | Vitest | Domain logic and service tests (Node `>=22.12.0`; verify Vite 8 compatibility at scaffold) |
| Browser E2E | Playwright | Critical user journeys |
| Package manager | `npm` | Sole package manager (`package-lock.json` only) |
| Source control | GitHub | Private repository, PRs and checks |
| Hosting | Netlify | Official `@netlify/vite-plugin-tanstack-start` integration; monitor Free tier 300 credits/month hard cap |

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
