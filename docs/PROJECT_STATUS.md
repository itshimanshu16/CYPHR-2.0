# Cypher 2.0 — Project Status

> **Status:** GATE 1 SCAFFOLD VERIFIED LOCALLY (NO PRODUCT FEATURES OR DB YET)
> **Last updated:** 26 December 2026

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

## Not yet verified or implemented

- [ ] Merge `chore/gate-1-scaffold` to `main` and verify GitHub Actions CI runs green remotely.
- [ ] Configure Netlify Free preview deployment connected to `itshimanshu16/CYPHR-2.0` (manual founder/dashboard setup).
- [ ] Review/rotate any live credentials if the old Firebase/Sentry project is still active (external account check).
- [ ] Dedicated Supabase Free development project (`cypher-dev`) created (Gate 2 — not started).
- [ ] Separate Supabase production project provisioned (pre-launch — not started).
- [ ] Authentication configured.
- [ ] Storage buckets and policies configured.
- [ ] Database migrations and RLS implemented.
- [ ] Test, lint, type-check and CI commands established.
- [ ] Preview deployment configured.
- [ ] First end-to-end vertical slice implemented and verified.

## Current approved product boundaries

See `PRODUCT_VISION.md`. No private messaging, news/editorial, rap battles, ticketing or merchandise launch implementation.

## Current technical status

ADR-0001 is **Accepted** and E-11 is **Approved** (dedicated Supabase Free cloud dev project; separate production project mandatory). `npm` is the sole package manager. Gate 1 foundation shell is scaffolded and passes all local checks (`typecheck`, `lint`, `format:check`, `test`, `build`, `test:e2e`). **No database, auth, storage, catalogue, ratings, community, collaboration, beef, or admin feature exists yet.**

## Next task

1. Review, commit, and push `chore/gate-1-scaffold` (then merge to `main` and confirm GitHub Actions CI passes).
2. Connect Netlify Free to `itshimanshu16/CYPHR-2.0` to verify preview deployment (monitor 300 credits/month hard cap).
3. Proceed to **Gate 2** (create dedicated `cypher-dev` Supabase Free project, install `@supabase/supabase-js` + `@supabase/ssr`, set up versioned migrations, Auth, and RLS).
