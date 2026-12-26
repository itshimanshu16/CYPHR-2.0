# Cypher 2.0 — AI Handoff

> Update at the end of each substantial Antigravity session. Never invent progress.

## Product summary

Cypher 2.0 is a DHH music discovery, audience rating/review and public community platform, with creator discovery/collaboration opportunities and an informational beef archive.

## Non-negotiable boundaries

- New application from scratch.
- Old CYPHR source is read-only design/reference only under `references/legacy-cyphr/`.
- Simple quick 1–10 song rating; optional human reaction verdict/tags/review/advanced feedback.
- Public posts, comments and replies only. No DMs, private inbox, private/group/project chat.
- No rap battle feature.
- No editorial/news at launch.
- Beef archive is not battle hosting.
- Events are later informational listings with external ticket links only.
- No built-in ticketing/payments; no merchandise launch feature.
- No music ripping or unauthorised hosting.

## Verified implementation state

- Documentation starter pack assembled; audit completed (`AUDIT-0001`, 26 Dec 2026); ADR-0001 **Accepted** & E-11 **Approved** (26 Dec 2026).
- **Gate 1 complete & live on Netlify preview (`https://cyphr2.netlify.app`):** PR #1 merged to `main` (`ca473db`).
- **Gate 2 live on `cypher-dev` (`feat/gate-2-backend-foundation`, `38fe657`, pushed):**
  - `cypher-dev` Supabase Free dev project wired via gitignored `.env.local` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). `.env.example` clean.
  - `@supabase/supabase-js` & `@supabase/ssr` installed; SSR client uses verified `getCookies`/`setCookie`/`setResponseHeader`; server auth verifies via `getUser()`.
  - Migrations applied & verified live: `20261226000001_gate2_identity_roles_rls.sql`, `20261226000002_gate2_storage_buckets.sql`.
  - Storage buckets confirmed (`avatars` public 2 MiB images, `moderation-evidence` private 10 MiB images). Anon RLS/storage probes passed; founder confirmed real sign-in, `/account`, and server-managed `admin` role.
  - Fixed `@netlify/edge-functions-dev` `--allow-scripts` crash in `vite.config.ts` (`dev: { edgeFunctions: { enabled: false } }`).
- **Gate 3 + Gate 4 Core live on `cypher-dev` (`feat/gate-3-catalog-and-ratings`, `0d2287e`, pushed):**
  - Migrations applied: `20261227000001_gate3_catalog_and_ratings.sql`, `20261227000002_fix_anon_select_policies.sql`.
  - `/songs`, `/songs/$slug` (allowlisted Spotify/YouTube embeds, rating distribution bars, `QuickRatingWidget`), `/artists`, `/artists/$slug`, and server-protected `/admin`.
  - Founder verified end-to-end live flow; 10/10 live `anon` RLS probes passed.
- **Gate 4 Slice 2 live on `cypher-dev` (`feat/gate-4-verdicts-tags-reviews`, `6a5bf89`, pushed):**
  - Migrations applied: `20261227000003_gate4_verdicts_tags_reviews.sql`, `20261227000004_fix_jantas_take_rpc.sql`.
  - Optional verdict + reaction tags (max 3), **"The Janta's Take"** aggregate RPC, and decoupled `reviews` + `review_reactions`.
  - Founder verified live flow; 8/8 live `anon` RLS/RPC probes passed.
- **Gate 5 Public Community & Moderation Queue live on `cypher-dev` (`feat/gate-5-public-community`, `c44ca73`, pushed):**
  - Migration applied: `20261227000005_gate5_community_and_moderation.sql` (`posts`, `post_reactions`, `comments` w/ max-2-level trigger, `reports`, `record_staff_audit()` RPC; zero DM/chat tables).
  - `/community` with Instagram-style inline replies (`Replies (N)` expands `PublicCommentsThread` inline), `/community/$postId` permalink, song discussion thread, `ReportButton`, and `/admin` Moderation Queue.
  - Founder verified live flow; 8/8 live `anon` RLS/RPC probes passed.
- **Gate 6 (Creator Profiles & Public Collaboration Board):** **DEFERRED** per founder decision (27 Dec 2026).
- **Gate 7 Beef Archive & Rankings live on `cypher-dev` (`feat/gate-7-beefs-and-rankings`):**
  - Migration applied: `20261227000006_gate7_beefs_and_rankings.sql` (`beefs`, `beef_artists`, `beef_tracks`, `beef_timeline_events`, `beef_polls`, private `beef_poll_votes`, `get_beef_poll_results()` RPC).
  - `/beefs`, `/beefs/$slug` (overview, source-aware `claim_type` timeline, linked tracks, opinion poll w/ disclaimer), `/rankings`, and `/admin` Beef Archive Manager.
  - Founder verified live flow; 10/10 live `anon` RLS/RPC probes passed (`beef_poll_votes` `401`, `get_beef_poll_results` `200` with zero voter IDs, all `POST` writes `401`).
- **Legacy reference status:** `references/legacy-cyphr/` cleaned (`.env.local`, `dist/`, `demo_users.json`, `comments.json` deleted) and ignored by `.gitignore:39`.
- **GitHub repo:** Private `https://github.com/itshimanshu16/CYPHR-2.0.git`.

## Accepted technical baseline (ADR-0001)

- React 19 + TypeScript (`~5.9.3`, strict), TanStack Start (`^1.170.3`, `.validator(...)`) + TanStack Router (`^1.172.1`), Vite 8 (`resolve.tsconfigPaths: true`), Tailwind CSS v4 (`@tailwindcss/vite`), Supabase PostgreSQL/Auth/Storage, Zod v4, Vitest v5, Playwright, ESLint, Prettier, `npm` only (`package-lock.json`), GitHub + Netlify (`@netlify/vite-plugin-tanstack-start`, monitor Free 300 credits/month hard cap).
- Dedicated Supabase Free cloud project (`cypher-dev`) for dev (E-11); **separate Supabase project mandatory for production**.

## Current task / next step

**Core MVP (Gates 1–5 + Gate 7) is live & verified on `cypher-dev`. Gate 6 is DEFERRED.**

Next milestone: **Gate 8 — Pre-Launch Hardening & Polish**:
1. Run full Playwright E2E smoke suite against the running app (including newly added `/beefs` and `/rankings` checks in `tests/e2e/smoke.spec.ts`).
2. Run authenticated second-user negative RLS verification (User B cannot edit User A's profile/rating/review/post or self-insert `user_roles`).
3. Verify Google OAuth end-to-end callback redirect (`http://localhost:5174/auth/callback` and `https://cyphr2.netlify.app/auth/callback`).
4. Merge stacked PRs to `main` in a single batch (to conserve Netlify Free 300 credits/month), configure Netlify preview env vars (`VITE_APP_ENV=preview`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` from `cypher-dev`).
5. Pre-launch checklist: separate `cypher-production` Supabase project (Pro recommended for daily backups & no auto-pause), independent Storage object backups, SMTP (`E-13`), error monitoring (`E-14`), peak concurrency target (`E-15`) & load test, clean synthetic test rows, and external check/rotation of any live old Firebase/Sentry credentials.

## Last verification

- `vite build` (**PASS**), `prettier` (**PASS**), `tsc --noEmit` (0 errors), `eslint .` (0 errors/0 warnings), `vitest run` (**9 files, 36/36 PASS**).
- Gate 7 live verification on `cypher-dev`: **10/10 `anon` RLS/RPC probes PASS**; founder confirmed `/beefs`, `/beefs/$slug`, polls, `/rankings`, and `/admin` Beef Archive Manager live.
- Playwright E2E suite for newly added `/beefs` and `/rankings` assertions has **not yet been re-run**.
