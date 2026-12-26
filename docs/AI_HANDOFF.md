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
- **Gate 2 live on `cypher-dev` (27 Dec 2026, branch `feat/gate-2-backend-foundation`):**
  - `cypher-dev` Supabase Free dev project wired via gitignored `.env.local` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). `.env.example` clean.
  - `@supabase/supabase-js` & `@supabase/ssr` installed; SSR client uses verified `getCookies`/`setCookie`/`setResponseHeader`; server auth verifies via `getUser()`.
  - Migrations applied & verified live in `cypher-dev`: `supabase/migrations/20261226000001_gate2_identity_roles_rls.sql` & `20261226000002_gate2_storage_buckets.sql`.
  - Storage buckets confirmed (`avatars` public 2 MiB images, `moderation-evidence` private 10 MiB images).
  - Anon RLS & storage probes passed (`profiles` readable w/o email/role; `user_roles`, `audit_logs`, and inserts blocked HTTP 401; `moderation-evidence` returns `[]`).
  - Founder confirmed real sign-in, `/account` page, and server-managed `admin` role after SQL Editor insert.
  - Fixed `@netlify/edge-functions-dev` `--allow-scripts` crash in `vite.config.ts` (`dev: { edgeFunctions: { enabled: false } }`); founder verified `npm run dev` runs cleanly.
  - `P-01` (guest browsing) & `P-02` (login required to rate) confirmed.
- **Legacy reference status:** `references/legacy-cyphr/` cleaned (`.env.local`, `dist/`, `demo_users.json`, `comments.json` deleted) and ignored by `.gitignore:39`.
- **GitHub repo:** Private `https://github.com/itshimanshu16/CYPHR-2.0.git`.

## Accepted technical baseline (ADR-0001)

- React 19 + TypeScript (`~5.9.3`, strict), TanStack Start (`^1.170.3`, `.validator(...)`) + TanStack Router (`^1.172.1`), Vite 8 (`resolve.tsconfigPaths: true`), Tailwind CSS v4 (`@tailwindcss/vite`), Supabase PostgreSQL/Auth/Storage, Zod v4, Vitest v5, Playwright, ESLint, Prettier, `npm` only (`package-lock.json`), GitHub + Netlify (`@netlify/vite-plugin-tanstack-start`, monitor Free 300 credits/month hard cap).
- Dedicated Supabase Free cloud project (`cypher-dev`) for dev (E-11); **separate Supabase project mandatory for production**.

## Current task / next step

Commit and push `feat/gate-2-backend-foundation`, then start **Gate 3 + Gate 4 core vertical slice**:
- Versioned SQL migration for `artists`, `songs`, `song_artists`, `song_external_links`, `ratings` (1–10 CHECK, `UNIQUE (user_id, song_id)`), and `song_rating_aggregates` (transactional DB trigger — never client-writable!).
- Protected `/admin` route (server-checked `admin` role + RLS) to create artists & songs.
- Public `/artists`, `/artists/$slug`, `/songs`, `/songs/$slug` with allowlisted Spotify/YouTube embeds.
- Quick 1–10 rating widget on `/songs/$slug` (numeric score alone submits immediately; verdicts/tags/reviews optional later).

Pending later checks: authenticated second-user RLS negative test, Google OAuth end-to-end callback test, and adding `cypher-dev` env vars + `VITE_APP_ENV=preview` to Netlify when next deploying preview.

## Last verification

- `cypher-dev` live probes & founder checks (27 Dec 2026): **PASS** (`admin` role visible on `/account`, storage buckets verified, anon RLS blocked, `npm run dev` fix verified, `tsc --noEmit` & `vite build` passed).
- `npm run check` (12/12 Vitest) & `npm run test:e2e` (4/4 desktop + mobile Chrome): **PASS** (`GATE2-0001`).
