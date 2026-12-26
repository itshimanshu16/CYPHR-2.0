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

- [x] Admin catalogue management (`/admin`, server-verified `admin` role + RLS + audit log RPC).
- [x] Artist records and main/featured credits (`artists`, `song_artists`, `/artists`, `/artists/$slug`).
- [x] Song records and discovery catalogue (`songs`, `/songs`, `/songs/$slug`).
- [x] Provider links & allowlisted official Spotify/YouTube embeds (`embeds.ts`).
- [x] PostgreSQL FTS search, language filters and pagination.
- [x] Applied migrations `20261227000001` & `20261227000002` in `cypher-dev`; verified live Admin -> Public journey and **10/10** anon RLS probes (27 Dec 2026).

**Exit gate:** **Core slice passed** (albums/projects, duplicate detection, and edit UI remain future Gate 3 extensions).

## Gate 4 — Ratings and reviews

- [x] Quick 1–10 overall rating UI (`QuickRatingWidget`) — numeric score alone submits immediately.
- [x] One active rating per signed-in account per song (`UNIQUE (user_id, song_id)` + `CHECK (score BETWEEN 1 AND 10)`).
- [x] Edit/remove rating & atomic PostgreSQL trigger aggregate (`song_rating_aggregates` — zero client writes).
- [x] Rating distribution (1–10 bars) and public aggregate display on `/songs/$slug`.
- [x] Optional human-language verdicts and conversational reaction tags (`P-04`, `P-05`; max 3 enforced in Zod + DB trigger; collapsible by default).
- [x] Optional written reviews & helpful reactions (separate from quick rating, `P-06`).
- [x] Applied migrations `20261227000003` & `20261227000004` in `cypher-dev`; verified live verdicts, tags (max 3), "The Janta's Take", written reviews, helpful toggles, and **8/8** anon RLS/RPC probes (27 Dec 2026).
- [ ] Suspicious activity controls, ranking integrity thresholds, and concurrent live tests.

**Exit gate:** Pending live `cypher-dev` rating persistence/edit/reconciliation tests and optional verdict/tag/review slices.

## Gate 5 — Public community

- [x] Public posts and content links (`posts`, optional song/artist links, `/community`).
- [x] Public comments and bounded 2-level replies (`comments` + DB depth trigger; attached to posts & songs).
- [x] Likes/reactions on posts (`post_reactions`).
- [x] Reports and moderation queue (`reports`, `ReportButton`, `/admin` Moderation Queue, `record_staff_audit()`).
- [x] Applied migration `20261227000005` in `cypher-dev`; verified live posts, Instagram-style inline replies, song discussion, Moderation Queue, and **8/8** anon RLS/RPC probes (27 Dec 2026).
- [ ] Future optional slices: follows, bookmarks, public polls, notifications.

**Exit gate:** Pending live `cypher-dev` verification; strictly zero DMs/private inbox/chat routes or APIs exist.

## Gate 6 — Creator discovery and collaboration opportunities

> **Status: DEFERRED (founder decision, 27 December 2026).** Skipped for now to prioritize Beef Archive, Rankings, and launch hardening first. Revisit after Gate 7/8.

- [ ] Creator profiles and portfolios.
- [ ] Public creator directory and filters.
- [ ] Public collaboration listings.
- [ ] Founder-approved public interest/application mechanism.
- [ ] Listing owner controls, status, expiry and moderation.

**Exit gate:** Creators can discover opportunities and express interest publicly without private messaging or exposing contact information unintentionally.

## Gate 7 — Beef archive and rankings

- [x] Beef records and involved artist relationships (`beefs`, `beef_artists`, `/beefs`, `/beefs/$slug`, `/admin` manager).
- [x] Source-backed chronology/timeline (`beef_timeline_events` w/ `claim_type` & `https://` source links).
- [x] Linked tracks and artist pages (`beef_tracks`).
- [x] Clearly labelled confirmed facts vs public statements, media reports, lyric references, and allegations.
- [x] Public audience-support polls (`beef_polls`, `beef_poll_votes` private, `get_beef_poll_results()` RPC) with opinion disclaimer.
- [x] Transparent rankings (`/rankings`: Highest-Rated, Most-Rated, Most-Discussed strictly separate with visible counts).
- [x] Applied migration `20261227000006` in `cypher-dev`; verified live `/beefs`, `/beefs/$slug`, timeline, polls, `/rankings`, and **10/10** anon RLS/RPC probes (27 Dec 2026).

**Exit gate:** **Passed** — Beef pages provide context & sourcing, polls carry opinion disclaimers & keep raw votes private, and ranking charts stay strictly separate with visible vote counts.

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
