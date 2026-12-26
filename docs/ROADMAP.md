# Cypher 2.0 — Development Roadmap

> This is a proposed dependency-first sequence. A milestone is not complete until its exit gate is tested and recorded. Do not infer dates or promise delivery dates.

## Gate 0 — Product/repository audit and setup

- [x] Initialize private Git repository (`git init -b main`), verify `.gitignore` excludes `references/legacy-cyphr/`, and push starter-pack docs to GitHub (`https://github.com/itshimanshu16/CYPHR-2.0.git`).
- [x] Remove sensitive/unnecessary files (`.env.local`, `dist/`, `demo_users.json`, `comments.json`) from `references/legacy-cyphr/` (verified deleted 26 December 2026).
- [x] Run repository and reference audit (`AUDIT-0001`, 26 December 2026) and record current state.
- [x] Confirm no old app code has become active source code (root contains docs/config only).
- [x] Approve stack ADR-0001, `npm` as sole package manager, and E-11 (26 December 2026).

**Exit gate:** **Passed** — audit accepted, ADR-0001 & E-11 accepted, app-from-scratch boundary enforced, legacy reference cleaned, and Git baseline pushed (founder should still verify/rotate any live legacy Firebase/Sentry rules or keys externally if that project remains active).

## Gate 1 — Clean application foundation

- [x] Scaffold a fresh React 19 + TypeScript (strict) app using TanStack Start + TanStack Router + Tailwind CSS v4 (`npm`, single `package-lock.json`).
- [x] Establish lint, format, type-check, unit test (Vitest), browser test (Playwright), build scripts, and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
- [x] Create responsive app shell, centralized `@theme` design tokens, and original `public/favicon.svg`.
- [x] Add route error boundary, custom 404 view, `/` overview, and `/health` status route.
- [x] Merge `chore/gate-1-scaffold` (PR #1, `ca473db`) and verify Netlify Free preview deployment (`https://cyphr2.netlify.app/` and `/health` confirmed working by founder on 26 December 2026).

**Exit gate:** **Passed** — fresh application runs locally and on Netlify preview; all local checks pass; zero legacy source imported. *(Optional later: confirm remote GitHub Actions check status explicitly & set `VITE_APP_ENV=preview` in Netlify env vars on next milestone deploy.)*

## Gate 2 — Backend and security foundation

- [x] Set up **dedicated Supabase Free cloud development project** (`cypher-dev`, E-11 approved; configured in gitignored `.env.local`). Keep production on a completely separate Supabase project.
- [x] Author versioned migrations (`supabase/migrations/`) and matching TypeScript database types (`src/lib/supabase/database.types.ts`).
- [x] Implement `@supabase/ssr` Auth foundation (Email/Password + Google OAuth, PKCE `/auth/callback`, `/login`, `/account`, server-verified `getUser()`, separated `user_roles` table with no client write policies).
- [x] Author RLS policies and storage buckets/policies (`avatars`, `moderation-evidence`).
- [x] Establish secure environment-variable handling (`VITE_` public vs `src/lib/env.server.ts`, `.env.local` gitignored, `.env.example` clean).
- [x] **Gate 2 live verification (partial, 27 Dec 2026):** Both migrations applied in `cypher-dev`; real Auth sign-in + `/account` verified (`user` role auto-assigned, private email kept out of `profiles`); anon RLS & private storage probes verified denied/blocked.
- [x] Grant founder `admin` role via SQL Editor and confirm `/account` displays it (27 Dec 2026); storage buckets verified live; `npm run dev` Netlify Edge Functions dev crash fixed.
- [ ] Authenticated cross-user RLS negative check + Google OAuth end-to-end callback verification.

**Exit gate:** Pending live migration execution + guest/user/admin RLS verification in `cypher-dev`.

## Gate 3 — Admin and music catalogue

- [ ] Admin catalogue management.
- [ ] Artist records and credits.
- [ ] Song, album and project records.
- [ ] Provider links/approved embeds.
- [ ] Search, filters and pagination.
- [ ] Duplicate detection and catalogue moderation.

**Exit gate:** Admin can create/edit/publish catalogue records; public routes display accurate records; validation and permission tests pass.

## Gate 4 — Ratings and reviews

- [ ] Quick 1–10 overall rating.
- [ ] One active rating per signed-in account per song, after the sign-in rule is approved.
- [ ] Edit rating policy and aggregate calculation.
- [ ] Optional human-language verdicts and reaction tags.
- [ ] Optional written reviews.
- [ ] Rating distribution and public aggregate display.
- [ ] Suspicious activity controls and ranking integrity.

**Exit gate:** A casual listener understands and completes the quick rating without selecting tags or writing text; duplicate/edit/concurrent rating tests pass; aggregates reconcile with raw ratings.

## Gate 5 — Public community

- [ ] Public posts and content links.
- [ ] Public comments and nested/limited replies.
- [ ] Likes/reactions, follows and bookmarks if approved.
- [ ] Public polls if approved.
- [ ] Reports, blocks/mutes where approved and moderation queue.
- [ ] Notifications for public activity.

**Exit gate:** Public interaction is safe and content-centred; no DMs/private inbox/chat routes or APIs exist.

## Gate 6 — Creator discovery and collaboration opportunities

- [ ] Creator profiles and portfolios.
- [ ] Public creator directory and filters.
- [ ] Public collaboration listings.
- [ ] Founder-approved public interest/application mechanism.
- [ ] Listing owner controls, status, expiry and moderation.

**Exit gate:** Creators can discover opportunities and express interest publicly without private messaging or exposing contact information unintentionally.

## Gate 7 — Beef archive and rankings

- [ ] Beef records and involved artist relationships.
- [ ] Source-backed chronology/timeline.
- [ ] Linked tracks and artist pages.
- [ ] Clearly labelled confirmed facts vs allegations/rumours/opinions.
- [ ] Public audience-support polls with clear methodology.
- [ ] Rankings with transparent count thresholds and dates.

**Exit gate:** Beef pages provide context and sourcing; polls do not imply factual verdicts; ranking calculations are tested.

## Gate 8 — Events and public beta hardening

- [ ] Informational event/concert directory.
- [ ] External ticket links only; no in-platform ticketing or payments.
- [ ] Security review and abuse testing.
- [ ] Load/performance tests based on realistic concurrency assumptions.
- [ ] Database and file backup/restore test.
- [ ] Monitoring, incident and rollback procedures.
- [ ] Privacy/community rules and legal review before public launch.

**Exit gate:** Founder approves public beta after reliability, security, recovery, performance and moderation readiness checks.

## Explicitly deferred

- Editorial/news.
- Direct messaging, private inbox, private chats and group chats.
- Rap battle hosting/tournaments.
- Built-in ticketing/payment processing.
- Merchandise and e-commerce.
- AI recommendations/insights unless separately approved.
- Full audio/video hosting or streaming.

## Capacity objective

Design the data model and application to grow toward 50,000 registered accounts. This is not a promise of 50,000 simultaneous users. Define expected peak concurrent users and run load tests before launch and before high-traffic campaigns. Scale infrastructure in response to measured CPU, memory, database connections, query latency, storage and egress.
