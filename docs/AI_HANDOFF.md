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
- No new application scaffolded (`package.json`, `src/`, `netlify.toml`, `.env`, `.env.example` do not exist).
- No database or storage project configured.
- No auth, RLS, API, routes or product feature implemented.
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

Gate 0 is complete. **Do not scaffold application code yet until the founder gives the go-ahead.**

External reminder: if the old Firebase/Sentry project is still live, founder should review its rules and rotate/restrict any exposed credentials.

## Last verification

- Verified 4 legacy items deleted, kept reference items intact, `.gitignore:39` exclusion active, Git initialized on `main`, remote `origin` reachable (`git ls-remote origin` exit 0), and local Node/npm/Git versions (26 December 2026).
- No application test/lint/type-check/build commands exist yet (`NOT RUN`).

## Important next action

On founder approval, run the Gate 1 clean scaffold (`docs/prompts/ANTIGRAVITY_SCAFFOLD_PROMPT.md`).
