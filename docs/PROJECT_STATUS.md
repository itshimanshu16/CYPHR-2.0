# Cypher 2.0 — Project Status

> **Status:** GATE 7 BEEF ARCHIVE & RANKINGS LIVE & VERIFIED ON `cypher-dev` (GATE 6 DEFERRED)
> **Last updated:** 27 December 2026

## Verified state

- [x] Product Vision document created.
- [x] Engineering Playbook created.
- [x] Product boundaries recorded: no DMs/private chats, no rap battles, no editorial/news at launch, no built-in ticketing.
- [x] Rating UX requirement recorded: simple 1–10 quick rating; verdicts, human reaction tags, reviews and advanced detail are optional.
- [x] Public-only content-centred interaction requirement recorded.
- [x] New app must be built from scratch; old CYPHR app is read-only reference only (no Firebase data, auth/DB code or component reuse).
- [x] Repository and reference audit completed (`AUDIT-0001`, 26 December 2026).
- [x] Active repository root verified clean (documentation and `.gitignore` only; no legacy code in active source).
- [x] `references/legacy-cyphr/` verified present and inspected strictly for visual/UX/security lessons.
- [x] ADR-0001 accepted by founder (26 December 2026): React 19 + TypeScript, TanStack Start + TanStack Router, Tailwind CSS v4, Supabase PostgreSQL/Auth/Storage, Zod, Vitest + Playwright, GitHub + Netlify, `npm` as sole package manager.
- [x] E-11 approved by founder (26 December 2026): dedicated Supabase Free cloud project for development (no Docker/local Supabase initially); completely separate Supabase project required for production.
- [x] Local tooling verified: Node `v22.17.0`, npm `11.10.1`, Git `2.46.0.windows.1`.

- [x] **Legacy reference folder cleanup completed (verified 26 Dec 2026):** Deleted `.env.local`, `dist/`, `demo_users.json` (400 synthetic `@cyphrdemo.com` records), and `comments.json` (226 records) from `references/legacy-cyphr/`. Retained `src/`, `public/`, `src/styles.css`, and `firestore.rules` strictly for read-only visual/UX/security reference.
- [x] **Git initialized & connected to remote (verified 26 Dec 2026):** Initialized `main` branch locally, verified `references/legacy-cyphr/` is excluded via root `.gitignore:39`, and configured remote `origin` at `https://github.com/itshimanshu16/CYPHR-2.0.git` (baseline commit/push executed in `CHORE-0001`).

- [x] **Gate 1 clean application scaffold completed & verified locally (26 Dec 2026, branch `chore/gate-1-scaffold`):**
  - React `19.3.1`, TypeScript `~5.9.3` (strict), `@tanstack/react-start@^1.170.3`, `@tanstack/react-router@^1.172.1`, Vite `^8.4.6` (native `resolve.tsconfigPaths`), Tailwind CSS v4 (`@tailwindcss/vite@^4.3.5`), `@netlify/vite-plugin-tanstack-start@^1.4.0`, Zod `^4.6.7`, Vitest `^5.1.2`, Playwright `^1.66.1`, ESLint `^10.17.0`, Prettier `^3.10.3`.
  - Clean responsive shell (`src/routes/__root.tsx`), centralized `@theme` tokens (`src/styles/app.css`), original `public/favicon.svg`, `/` overview, `/health` status page, custom 404/error views, Zod public env validator (`src/lib/env.ts`), `.env.example`, and GitHub Actions CI (`.github/workflows/ci.yml`).
  - Verified passing: `npm run check` (`typecheck`, `lint` 0 errors/0 warnings, `format:check`, `vitest run` 5/5, `vite build` incl. Netlify SSR entry point) and `npm run test:e2e` (4/4 Playwright Chromium desktop + mobile `Pixel 7`).
  - Verified installed TanStack Start `1.170.3` `createServerFn` API uses `.validator(...)`.

- [x] **Gate 1 clean application scaffold merged & verified live on Netlify preview (26 Dec 2026):**
  - PR #1 (`chore/gate-1-scaffold`, `d1dc225`) merged into `main` (`ca473db`).
  - Deployed to Netlify Free preview at `https://cyphr2.netlify.app`; founder confirmed `/` and `/health` load cleanly (`status: ok`, `service: Cypher 2.0`, `stage: gate-1-foundation`, `database: not configured`, SSR timestamp rendered).
  - *Note:* `VITE_APP_ENV` currently falls back to `development` on preview; set `VITE_APP_ENV=preview` in Netlify env vars on the next planned redeploy (no need to spend credits just for that right now).

- [x] **Gate 2 backend & auth foundation code completed & verified locally (26 Dec 2026, branch `feat/gate-2-backend-foundation`):**
  - Founder created `cypher-dev` Supabase Free project (E-11); public env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` `sb_publishable_...`) moved cleanly from `.env.example` into gitignored `.env.local` (`.env.example` restored clean with `VITE_` placeholders).
  - Confirmed **P-01** (guests browse public pages), **P-02** (login required to rate), and **both Email/Password + Google OAuth** for dev auth.
  - Installed `@supabase/supabase-js` and `@supabase/ssr` via `npm`.
  - Authored versioned migrations: `supabase/migrations/20261226000001_gate2_identity_roles_rls.sql` (`profiles`, separated `user_roles`, append-only `audit_logs`, `has_role()`, `handle_new_user()` trigger, RLS + column grants) and `20261226000002_gate2_storage_buckets.sql` (`avatars`, `moderation-evidence`).
  - Added browser/SSR Supabase clients (`src/lib/supabase/client.ts`, `server.ts` using verified `getCookies`/`setCookie`/`setResponseHeader`), `database.types.ts`, `src/lib/env.server.ts`, Zod auth schemas + open-redirect sanitizer (`src/features/auth/schemas.ts`), server functions using `.validator(...)` (`src/features/auth/server.ts`, verified `getUser()`), `/login`, `/auth/callback`, `/account`, header auth nav, and live `/health` Supabase ping.
  - Verified passing: `npm run check` (typecheck 0 errors, lint 0 errors/0 warnings, format check, Vitest 3 files / 12/12 tests, Vite build) and `npm run test:e2e` (4/4 Playwright desktop + mobile `Pixel 7`, live `cypher-dev` reachable, 0 console errors, 0 failed HTTP responses).

- [x] **Gate 2 migrations applied & verified live on `cypher-dev` (27 Dec 2026):**
  - Founder ran both SQL migrations (`001_gate2_identity_roles_rls.sql`, `002_gate2_storage_buckets.sql`) in `cypher-dev`.
  - Founder confirmed real sign-in and `/account` page loaded live (`http://localhost:5174/account`) showing private email from `auth.getUser()` and server-managed role `user`.
  - Live anon RLS & storage probe verified against `cypher-dev`:
    - `GET /rest/v1/profiles` → HTTP 200 (`rows=1`, cols `id,username,display_name,avatar_url,bio,created_at,updated_at` — **no email/role**).
    - `GET /rest/v1/user_roles` → HTTP 401 (`42501` denied).
    - `GET /rest/v1/audit_logs` → HTTP 401 (`42501` denied).
    - `POST /rest/v1/user_roles` (`role: admin`) → HTTP 401 (`42501` blocked).
    - `POST /rest/v1/profiles` → HTTP 401 (`42501` blocked).
    - `POST /storage/v1/object/list/moderation-evidence` → HTTP 200 `[]`.

- [x] **Gate 2 `admin` role & `npm run dev` fix verified live (27 Dec 2026):**
  - Founder confirmed `storage.buckets` (`avatars` public 2 MiB images, `moderation-evidence` private 10 MiB images).
  - Founder granted `admin` via explicit `cypher-dev` SQL Editor insert and confirmed `/account` displays server-managed `admin` role.
  - Fixed `@netlify/edge-functions-dev` `--allow-scripts` crash in `npm run dev` by setting `dev: { edgeFunctions: { enabled: false } }` in `vite.config.ts` (standard Netlify Functions production deploy unaffected); founder verified `npm run dev` boots cleanly.

- [x] **Gate 3 + Gate 4 core vertical slice implemented & verified locally (27 Dec 2026, branch `feat/gate-3-catalog-and-ratings`):**
  - Authored `supabase/migrations/20261227000001_gate3_catalog_and_ratings.sql` (`artists`, `songs` w/ FTS `search_vector` + GIN index, `song_artists`, `song_external_links`, `ratings` w/ `1..10` CHECK & `UNIQUE (user_id, song_id)`, `song_rating_aggregates` atomic trigger, `record_admin_audit` RPC).
  - Built `/songs`, `/songs/$slug` (allowlisted Spotify/YouTube embeds, rating distribution bars, `QuickRatingWidget`), `/artists`, `/artists/$slug`, and server-protected `/admin`.
  - Passed `tsc --noEmit`, `eslint .` (0 errors/0 warnings), `prettier --check .`, `vitest run` (6 files, 25/25 tests), and `vite build` (client + SSR + Netlify entry point).

- [x] **Gate 3 + Gate 4 core vertical slice verified live on `cypher-dev` (27 Dec 2026):**
  - Migrations `20261227000001_gate3_catalog_and_ratings.sql` and `20261227000002_fix_anon_select_policies.sql` applied cleanly.
  - Caught & fixed a critical guest-read RLS bug: split `anon` published-only `SELECT` policies away from `authenticated` `has_role()` policies so unauthenticated visitors never trigger `permission denied for function has_role`.
  - Added visible helper note under disabled `Create & publish song` button in `/admin`.
  - Founder confirmed full end-to-end journey working live (create artist -> create song -> official embed -> quick 1–10 rating -> aggregate update).
  - All **10/10 live anon RLS probes passed** against `cypher-dev`:
    - `GET` `artists`, `songs`, `song_artists`, `song_external_links`, `song_rating_aggregates` -> HTTP `200` (`rows=1` each).
    - `GET` `ratings` -> HTTP `401` (`42501` private).
    - `POST` `artists`, `songs`, `ratings`, `song_rating_aggregates` -> HTTP `401` (`42501` blocked).

- [x] **Gate 4 Slice 2 coded & verified locally (27 Dec 2026, branch `feat/gate-4-verdicts-tags-reviews`):**
  - Authored `supabase/migrations/20261227000003_gate4_verdicts_tags_reviews.sql` (`rating_verdict` enum, nullable `ratings.verdict`, 16 curated `reaction_tags`, `rating_tags` w/ max-3 DB trigger, `get_song_jantas_take()` public aggregate RPC, decoupled `reviews`, `review_reactions`).
  - Added collapsible optional verdict + reaction-tag picker (`max 3`) in `QuickRatingWidget`, **"The Janta's Take"** aggregate section, and `SongReviewsSection` (sort `Recent` / `Helpful`, edit/delete own review, helpful toggle) on `/songs/$slug`.
  - Passed `tsc --noEmit` (0 errors), `prettier`, `vitest run` (**7 files, 30/30 tests**), and `vite build` (client + SSR + Netlify entry point).

- [x] **Gate 4 Slice 2 live verification passed on `cypher-dev` (27 Dec 2026):**
  - Migrations `20261227000003_gate4_verdicts_tags_reviews.sql` and `20261227000004_fix_jantas_take_rpc.sql` applied.
  - Caught & fixed `rt.slug` -> `rt.tag_slug` in `get_song_jantas_take()` and changed `upsertReviewFn` from `.upsert()` to explicit `INSERT`/`UPDATE { body }` to honor column-scoped grants.
  - Founder confirmed verdicts, tags (max 3), **"The Janta's Take"**, written reviews, and helpful toggles all working live.
  - **8/8 live anon probes passed:** `get_song_jantas_take` RPC, `reviews`, `review_reactions`, `reaction_tags` HTTP `200`; `GET rating_tags` and all `POST` writes HTTP `401`.

- [x] **Gate 5 Public Community & Moderation Queue coded & verified locally (27 Dec 2026, branch `feat/gate-5-public-community`):**
  - Authored `supabase/migrations/20261227000005_gate5_community_and_moderation.sql` (`posts`, `post_reactions`, `comments` w/ max-2-level DB trigger, `reports`, `record_staff_audit()` RPC; **zero DMs/private inbox/chat tables**).
  - Built `/community` feed (categories, optional song/artist link, likes, delete own, report), `/community/$postId` thread, reusable `PublicCommentsThread` (posts + songs), `ReportButton` (posts, comments, reviews), and `/admin` Moderation Queue (`Hide content` / `Dismiss`).
  - Passed `vite build`, `tsc --noEmit` (0 errors), `eslint .` (0 errors/0 warnings), `prettier`, and `vitest run` (**8 files, 33/33 tests**).

- [x] **Gate 5 live verification & inline replies UX upgrade (27 Dec 2026):**
  - Migration `20261227000005_gate5_community_and_moderation.sql` applied; founder confirmed posts, replies, song discussion, and `/admin` Moderation Queue all working live.
  - **8/8 live anon RLS/RPC probes passed:** `GET` `posts` (`rows=2`), `post_reactions`, `comments` (`rows=2`) HTTP `200`; `GET reports`, all `POST` writes, and `record_staff_audit()` RPC HTTP `401`.
  - Upgraded `/community` feed so clicking **`Replies (N)`** expands comments & replies **inline right under the post** (Instagram-style, lazy-loaded via `listCommentsFn`, live count updates; keeps `/community/$postId` as shareable permalink).

- [x] **Gate 6 (Creator Profiles & Public Collaboration Board) deferred** per founder decision (27 Dec 2026) — revisit after core platform launch prep.
- [x] **Gate 7 Beef Archive & Rankings coded & verified locally (27 Dec 2026, branch `feat/gate-7-beefs-and-rankings`):**
  - Authored `supabase/migrations/20261227000006_gate7_beefs_and_rankings.sql` (`beefs`, `beef_artists`, `beef_tracks`, `beef_timeline_events` w/ `claim_type` & `https://` sources, `beef_polls`, private `beef_poll_votes`, `get_beef_poll_results()` RPC).
  - Built `/beefs`, `/beefs/$slug` (overview, origin, fact/allegation timeline, linked tracks, opinion poll w/ disclaimer), `/rankings` (separate Highest-Rated / Most-Rated / Most-Discussed charts), and `/admin` Beef Archive Management.
  - Passed `vite build`, `prettier`, `tsc --noEmit` (0 errors), `eslint .` (0 errors/0 warnings), and `vitest run` (**9 files, 36/36 tests**).

- [x] **Gate 7 live verification passed on `cypher-dev` (27 Dec 2026):**
  - Migration `20261227000006_gate7_beefs_and_rankings.sql` applied; founder confirmed `/beefs`, `/beefs/$slug` (timeline, linked tracks, audience polls), `/rankings`, and `/admin` Beef Archive Manager all working live.
  - **10/10 live anon RLS/RPC probes passed:** `GET` `beefs`, `beef_artists`, `beef_tracks`, `beef_timeline_events`, `beef_polls` (`rows=1` each) & `POST /rpc/get_beef_poll_results` (`total: 1`, zero voter IDs) HTTP `200`; `GET beef_poll_votes` and all `POST` writes HTTP `401`.

## Not yet verified or implemented

- [ ] Run Playwright E2E suite against the latest branch (including newly added `/beefs` and `/rankings` checks in `tests/e2e/smoke.spec.ts`).
- [ ] Run authenticated second-user negative RLS check (User B cannot edit User A's profile/rating/review/post or self-insert `user_roles`).
- [ ] Confirm Google OAuth callback redirect works end-to-end.
- [ ] Configure Netlify preview environment variables (`VITE_APP_ENV=preview`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` from `cypher-dev`) and merge stacked PRs to `main`.
- [ ] Review/rotate any live credentials if the old Firebase/Sentry project is still active (external account check).
- [ ] Separate production Supabase project (`cypher-production`) created before public launch (Pro recommended for daily backups & no auto-pause), plus Storage backup plan, SMTP (`E-13`), error monitoring (`E-14`), and load testing (`E-15`).
- [ ] Gate 6 (Creator Profiles & Public Collaboration Board) — deferred per founder decision.
- [ ] Optional future scope: Albums/EPs, follows/bookmarks/notifications, events/concerts (external ticket links only), merchandise.

## Current approved product boundaries

See `PRODUCT_VISION.md`. No private messaging, news/editorial, rap battles, ticketing or merchandise launch implementation.

## Current technical status

ADR-0001 is **Accepted** and E-11 is **Approved** (dedicated Supabase Free cloud dev project; separate production project mandatory). `npm` is the sole package manager. **Gates 1–5 and Gate 7 are implemented, migrated, and live-verified on `cypher-dev` (`feat/gate-7-beefs-and-rankings` stacked on `main` at `ca473db`).** Gate 6 is deferred. Production Supabase (`cypher-production`) is not yet provisioned.

## Next task

Commit and push `feat/gate-7-beefs-and-rankings`, then begin **Gate 8 — Pre-Launch Hardening & Polish** (full Playwright E2E run, second-user RLS audit, Google OAuth callback check, batched merge to `main` + Netlify preview env vars, and `cypher-production` launch checklist).
