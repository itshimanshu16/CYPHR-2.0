# Cypher 2.0 — Stack Proposal and Cost Plan

> **Prepared:** 26 December 2026
> **Status:** Accepted by founder on 26 December 2026 (see `docs/decisions/ADR-0001-STACK-AND-COSTS.md`).
> **Pricing note:** Provider prices, allowances and policies change. Figures below are the published reference values checked on 26 December 2026, in USD, before tax/FX charges. Recheck official pricing at purchase time.

## 1. Accepted stack

| Layer | Approved choice | Why |
|---|---|---|
| UI | React 19 + TypeScript | Founder familiarity and broad ecosystem |
| Framework/router | TanStack Start + TanStack Router | Full-stack React, file-based/type-safe routing and SSR; avoid using React Router in parallel |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Central tokens and reusable components |
| Main database | Supabase-managed PostgreSQL | Relational data, foreign keys, unique constraints, SQL and reporting fit music catalogue/social relationships |
| Authentication | Supabase Auth | One managed identity/session system integrated with PostgreSQL/RLS |
| Object storage | Supabase Storage | Managed image/object storage with policies tied to the backend |
| Dev environment (E-11) | Dedicated Supabase Free cloud project | Avoids local Docker setup initially; production **must** use a completely separate Supabase project |
| Package manager | `npm` (sole package manager) | Already installed (`11.10.1`); single `package-lock.json` only |
| Runtime validation | Zod | Validate untrusted runtime input; complements TypeScript and database constraints |
| Unit/integration tests | Vitest | Domain and service tests |
| Browser E2E | Playwright | Real journeys and regression tests |
| Source control | Private GitHub repository | Branches, history, CI and handoff |
| Hosting | Netlify (`@netlify/vite-plugin-tanstack-start`) | Founder already knows it; official TanStack Start integration exists |
| Error monitoring | Add a suitable free/low-cost tier before beta | Diagnose production errors; vendor to be selected later |
| Load testing | k6 or equivalent | Validate realistic concurrency before launch/campaigns |

## 2. Why PostgreSQL rather than MongoDB?

Cypher's core data is interconnected: songs have multiple artists/credits; ratings belong to users and songs; comments/replies belong to public content; beefs connect artists, tracks, events and sources; collaboration listings connect creators and public responses. PostgreSQL's foreign keys, transactions, unique constraints and SQL reporting make these relationships direct and enforceable.

MongoDB can implement these features too. The recommendation is not that MongoDB cannot scale; it is that a relational schema is a more natural fit for the catalogue, ownership and aggregation rules of this product. Do not run both databases for the same core domain. If the audit identifies a strong reason to retain an existing database, record the trade-off in an ADR before changing the proposal.

## 3. Why Supabase Auth and Storage rather than mixing Firebase?

Supabase offers one managed backend around PostgreSQL, Auth, Storage and RLS. This reduces the number of identity systems and data-access integrations a solo founder must maintain.

Firebase remains capable and familiar to the founder. Mixing Firebase Auth or Storage with Supabase PostgreSQL is technically possible, but adds token verification, identity mapping, permissions and operational boundaries. Use a second vendor only if a measured requirement justifies it. Do not run Firebase and Supabase in parallel merely for familiarity.

## 4. Why TanStack Start rather than React Router alone?

React Router is a routing library/framework and is a valid alternative. TanStack Start includes TanStack Router and adds full-stack/SSR capabilities, server functions and file-based type-safe routing. The uploaded README identifies TanStack Start, and Netlify has an official TanStack Start deployment guide. The founder does not need to learn every API before starting, but must understand routes, loaders, server functions and components at a basic level.

Do not install React Router alongside TanStack Start. Revisit only if the audit reveals a compatibility or maintenance issue.

## 5. Why Netlify rather than Render or Vercel?

- Netlify: preferred because the founder has used it and Netlify documents an official TanStack Start integration.
- Render: a valid Node hosting alternative and can host a custom server if later needed. Render Free web services spin down after 15 minutes of inactivity; free Postgres has a 1 GB limit and expires after 30 days. Do not use those free services for production data.
- Vercel: not required. Do not add a new hosting provider without a technical reason. Vercel Hobby has usage/terms restrictions and is not necessary for this stack.

Use one host for the application. Supabase remains the backend/data provider.

## 6. Current published reference pricing

### Supabase (checked 26 Dec 2026)

| Plan | Reference price | Included highlights | Important limitation |
|---|---:|---|---|
| Free | $0/month | 50,000 MAU; 500 MB database; 1 GB file storage; 5 GB egress and 5 GB cached egress | Shared CPU/500 MB RAM; projects pause after 1 week low activity; no automatic backups; max 2 active free projects |
| Pro | From $25/month for first project | 100,000 MAU; 8 GB disk; 100 GB file storage; 250 GB egress and cached egress; daily DB backups retained 7 days | Additional usage/compute/storage/egress can cost extra; storage objects need separate backup plan |

Official sources:
- https://supabase.com/pricing
- https://supabase.com/kb/faqs/platform/free-project-pausing
- https://supabase.com/kb/faqs/platform/database-only-cost

MAU means monthly active authenticated users, not registered accounts and not concurrent visitors. Free MAU allowance does not guarantee that database compute, egress, storage or latency will handle every workload.

### Netlify (checked 26 Dec 2026)

Netlify uses a **credit-based pricing model** where deploys, bandwidth, compute and requests draw from a single monthly pool:

| Plan | Reference price | Notes |
|---|---:|---|
| Free | $0/month | **300 credits/month hard limit** — projects/sites pause when exhausted until the next billing cycle; unlimited deploy previews; 1 concurrent build |
| Personal | From $9/month | 1,000 credits/month; optional auto-recharge to avoid mid-cycle pauses |
| Pro | From $20/month | 3,000+ credits/month; unlimited team members; 3+ concurrent builds and higher analytics retention |

Official source: https://www.netlify.com/pricing/

Do not assume the Free plan will cover unlimited production SSR/function execution. Track current credits, bandwidth, function and build usage in the Netlify dashboard, and cache public catalogue responses carefully where safe.

### Render (reference alternative, not selected for the default app host)

Render's free web services spin down after 15 minutes without inbound traffic and local filesystem changes are ephemeral. Free Render Postgres has 1 GB storage and expires 30 days after creation. These limitations make Render Free suitable for preview/testing, not the production data system.

Official sources:
- https://render.com/docs/free
- https://render.com/pricing

### Other likely costs (not priced here)

- Domain registration and renewal.
- Transactional email provider/SMTP if production auth email needs it.
- Error monitoring/uptime monitoring beyond free quotas.
- Backups of Storage objects to an independent provider.
- Additional database compute, database disk, egress, object storage and image delivery.
- AI API usage only if future runtime AI features are approved.
- Antigravity subscription/AI credits are separate from application infrastructure costs.
- Taxes, foreign-exchange conversion and card fees for USD billing.

## 7. Staged spending policy

### Stage A — Development (target $0)

- Use local app dev (`npm`) with a **dedicated Supabase Free cloud dev project** (E-11 approved; no Docker/local Supabase required initially).
- Keep versioned migrations in `supabase/migrations/` and **never** connect development to the production Supabase project.
- Do not purchase Supabase Pro, Netlify paid, Render paid or Vercel paid.
- Do not add paid search, Redis, queues, AI APIs or music hosting.
- Use synthetic data only.

### Stage B — Internal testing / private preview (target $0)

- Supabase Free can be used for integration tests if its limits and pause behaviour are acceptable.
- Netlify Free can be used for preview deployments within usage/credit limits.
- Test restore/export procedures; do not put valuable real user data into an unbacked project.

### Stage C — Before public launch

Review whether the production system can tolerate free-tier limits and the absence of automatic backups. If the site will accept real ratings/posts/uploads and the founder cannot independently automate and test database + object backups, upgrade the production Supabase project to Pro before accepting important user data. This is a reliability/data-protection decision, not a registered-user threshold.

Netlify Free may remain in place while observed traffic and usage fit the plan. Upgrade only when current credits, function, bandwidth, team or operational needs require it.

### Stage D — 500–1,000 registered accounts

Review actual MAU, database size, query latency, egress, storage, function usage, backup/restore and error rates. Upgrade only for measured need. Do not assume 1,000 accounts automatically require paid infrastructure.

### Stage E — 5,000–10,000 accounts or a launch spike

Run realistic load tests and inspect database/application metrics. Check peak concurrent visitors, not only total signups. Increase compute/hosting resources if measurements show a bottleneck.

### Stage F — Toward 50,000 registered accounts

Reassess database compute, indexes, caching, CDN/image variants, egress, retention, observability and backup strategy. This architecture is designed to grow toward that target, but 50,000 concurrent users requires separate capacity planning and measured tests.

## 8. Storage plan

Use Supabase Storage for images initially:

- Public avatars/profile images (only if intended to be publicly visible).
- Public community images.
- Approved artist/catalogue media.
- Private moderation evidence.

Keep public and private buckets/policies separated. Validate extension, MIME and magic bytes; set size/dimension limits; create safe object paths; store object metadata/path in PostgreSQL. Do not upload user audio/video at launch. Do not store music streams or lyrics without rights.

Database backups do not back up the actual Storage objects. Arrange an independent object backup before public uploads are important.

## 9. Performance and scale principles

- Paginate catalogue, feeds, comments and reviews.
- Index real query/filter/sort paths.
- Avoid N+1 queries and fetching entire tables.
- Cache only public data with explicit invalidation rules.
- Keep images responsive/compressed and served from object/CDN infrastructure.
- Use atomic/transaction-safe rating updates and aggregates.
- Use background jobs only when justified.
- Track metrics; do not scale based on intuition alone.
- Load-test realistic browse/search/rate/comment flows before launch and high-traffic campaigns.

## 10. Decision

**Accepted decision (26 December 2026):** React 19 + TypeScript + TanStack Start/Router + Tailwind CSS v4 + Supabase PostgreSQL/Auth/Storage + Zod + Vitest + Playwright + GitHub + Netlify, using `npm` as the sole package manager and a dedicated Supabase Free cloud project for development (E-11), strictly separated from production.

**Approval state:** Accepted in `docs/decisions/ADR-0001-STACK-AND-COSTS.md`. Application is not yet scaffolded or implemented.
