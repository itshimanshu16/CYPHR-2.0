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

**Gate 4 Slice 2 is LIVE & VERIFIED on `cypher-dev` (branch `feat/gate-4-verdicts-tags-reviews`).**

- Migrations `20261227000003` & `20261227000004` applied; **8/8 live `anon` RLS/RPC probes passed** (`get_song_jantas_take`, `reviews`, `review_reactions`, `reaction_tags` HTTP `200`; `GET rating_tags` and all `POST` writes HTTP `401`).
- Founder confirmed verdicts, reaction tags (max 3), **"The Janta's Take"**, written reviews, and helpful toggles all working live.

Next milestone: **Gate 5 — Public Community** (public posts, optional song/artist links, public comments & replies, likes, reports & `/admin` moderation queue — strictly zero DMs/private inbox/private chat!).

## Last verification

- Live `cypher-dev` Gate 4 Slice 2 probes (27 Dec 2026): **8/8 PASS**.
- Previous `npm run check` (`tsc`, `eslint`, `prettier`, **30/30 Vitest**, `vite build`): **PASS** (`GATE4-0001` / `GATE4-0002`).
