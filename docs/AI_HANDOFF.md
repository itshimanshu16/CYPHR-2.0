# Cypher 2.0 — AI Handoff

> Initial handoff. Update at the end of each substantial Antigravity session. Never invent progress.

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

- Documentation starter pack assembled.
- Repository and reference audit completed (`AUDIT-0001`, 26 December 2026).
- ADR-0001 **Accepted** and E-11 **Approved** (26 December 2026).
- Verified local tools: Node `v22.17.0`, npm `11.10.1`, Git `2.46.0.windows.1`.
- **Gate 1 scaffold completed & verified locally (26 Dec 2026, branch `chore/gate-1-scaffold`):**
  - Fresh app created from scratch with React `19.3.1`, TypeScript `~5.9.3` (strict), `@tanstack/react-start@^1.170.3`, `@tanstack/react-router@^1.172.1`, Vite `^8.4.6` (native `resolve.tsconfigPaths: true`), Tailwind CSS v4 (`@tailwindcss/vite@^4.3.5`), `@netlify/vite-plugin-tanstack-start@^1.4.0`, Zod `^4.6.7`, Vitest `^5.1.2`, Playwright `^1.66.1`, ESLint `^10.17.0`, Prettier `^3.10.3`.
  - Routes: `/` (foundation overview) and `/health` (secret-free status check showing DB not configured). Custom 404/error boundaries, centralized `@theme` tokens, original `public/favicon.svg`, `.env.example`, `src/lib/env.ts`, `src/lib/health.ts`, and `.github/workflows/ci.yml`.
  - Installed `@tanstack/start-client-core` `createServerFn` verified to use `.validator(...)`.
  - Local verification passed: `npm run check` (`typecheck`, `lint` 0 warnings/0 errors, `format:check`, `vitest run` 5/5, `vite build`) and `npm run test:e2e` (4/4 desktop + mobile Chrome, 0 console errors, 0 failed responses).
- No database or storage project configured yet.
- No auth, RLS, API, catalogue, rating, review, community, collaboration, beef, or admin feature implemented.
- **Legacy reference status (verified 26 Dec 2026):** `references/legacy-cyphr/` is present as read-only visual/UX/security reference only. `.env.local`, `dist/`, `demo_users.json`, and `comments.json` were **deleted** and verified absent; `src/`, `public/`, `src/styles.css`, and `firestore.rules` remain for inspection only. Excluded by root `.gitignore` line 39 (`/references/legacy-cyphr/`).
- **Git status (verified 26 Dec 2026):** Initialized on branch `main`, remote `origin` set to `https://github.com/itshimanshu16/CYPHR-2.0.git` (baseline committed and pushed in `CHORE-0001`).

## Accepted technical baseline (ADR-0001, 26 December 2026)

- **UI:** React 19 + TypeScript.
- **Framework/router:** TanStack Start + TanStack Router (no React Router in parallel).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`).
- **Backend:** Supabase PostgreSQL + Supabase Auth (`@supabase/ssr`) + Supabase Storage.
- **Validation & tests:** Zod, Vitest, Playwright.
- **Source control & hosting:** Private GitHub repository + Netlify (`@netlify/vite-plugin-tanstack-start`).
- **Package manager:** `npm` (sole package manager; `package-lock.json` only).
- **Dev database (E-11):** Dedicated Supabase Free cloud project initially (no Docker/local Supabase). **Production must always use a completely separate Supabase project.**
- **Watch items at scaffold:** Pin exact tested versions; verify `createServerFn` validator API for the installed TanStack Start version; track Netlify Free 300 credits/month hard cap.

## Non-negotiable architectural conditions

- Build from scratch; do not import old Firebase data, reuse old auth/DB code, or copy old components.
- Never silently change approved architecture; use an ADR for any change.

## Current task / next step

Gate 1 scaffold is complete and verified locally on branch `chore/gate-1-scaffold`.

Next smallest steps:
1. Founder reviews the diff, commits/pushes `chore/gate-1-scaffold`, merges to `main`, and confirms GitHub Actions CI passes.
2. Connect Netlify Free to `itshimanshu16/CYPHR-2.0` to verify preview deployment (monitor 300 credits/month hard cap).
3. Move to **Gate 2**: create dedicated `cypher-dev` Supabase Free project, install `@supabase/supabase-js` + `@supabase/ssr`, and build versioned migrations + Auth + RLS.

External reminder: if the old Firebase/Sentry project is still live, founder should review its rules and rotate/restrict any exposed credentials.

## Last verification

- `npm run check`: **PASS** (`tsc --noEmit`, `eslint .` 0 errors/0 warnings, `prettier --check .`, `vitest run` 2 files / 5 tests, `vite build` client + SSR + Netlify entry point).
- `npm run test:e2e`: **PASS** (4/4 Playwright tests on desktop Chrome and mobile `Pixel 7`, 0 console errors, 0 failed HTTP responses).
- Transitive warning noted: `hashery` / `hookified` warn `EBADENGINE` requiring Node `>=22.18.0` (local is `v22.17.0`).

## Important next action

Commit/review Gate 1 branch, verify CI + Netlify preview deploy, then begin Gate 2 (`cypher-dev` Supabase Free setup).
