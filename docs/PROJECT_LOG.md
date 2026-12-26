# Cypher 2.0 — Project Log

> Append-only record. Do not rewrite past entries. Record actual work and actual verification only.

## 2026-12-26 — DOCS-0001: Create Antigravity starter documentation pack

- **Goal:** Assemble product, engineering, agent instructions and pre-development operating documents for Cypher 2.0.
- **Files created:** Root `AGENTS.md`, `README.md`, `START_HERE.md`, `.gitignore`, and the initial documentation files listed in `docs/INDEX.md`.
- **Files included:** `docs/PRODUCT_VISION.md` and `docs/ENGINEERING_PLAYBOOK.md`, copied from the previously prepared master documents.
- **Database/schema changes:** None.
- **Application/source changes:** None. The application has not been scaffolded.
- **Security changes:** Documentation only. No security control is claimed to be implemented.
- **Tests run:** File presence and archive integrity checks only; no application tests exist yet.
- **Known limitations:** Stack remains proposed pending the first repository audit and founder approval. The old CYPHR source has not been supplied into the starter pack's `references/legacy-cyphr/` folder.
- **Next step:** Open the repository in Antigravity and run the first audit prompt.

## 2026-12-26 — AUDIT-0001: Repository and legacy-reference audit (audit only)

- **AI tool/model:** Antigravity
- **Branch:** None (`git` not initialized; verified no `.git` at root or parent)
- **Related roadmap milestone:** Gate 0 — Product/repository audit and setup
- **Risk:** Low (read-only audit; no files modified)
- **Status:** Complete
- **Objective:** Verify clean active repository state, inspect `references/legacy-cyphr/` strictly for visual/UX/security lessons, evaluate ADR-0001 compatibility against official docs, and identify security/secret-handling risks before any scaffolding.
- **Verified findings:**
  - Root contains documentation, `.gitignore`, and `references/` only; no active app code (`package.json`, `src/`, `netlify.toml`, `.env`, `.env.example`, DB migrations, or tests).
  - Local tools verified: Node `v22.17.0`, npm `11.10.1`, Git `2.46.0.windows.1`; `pnpm`, `yarn`, `bun`, `docker`, `supabase`, `gh`, and `netlify` not found in PATH.
  - `references/legacy-cyphr/` is populated with the old Firebase/Vite/TanStack Router reality-show SPA (SPA mode, not SSR TanStack Start). Root `.gitignore` ignores `/references/legacy-cyphr/`.
  - Security/hygiene issues found in `references/legacy-cyphr/` (no secret values printed): `.env.local` populated, compiled `dist/` bundle with embedded `VITE_*` values, `demo_users.json` (400 records with `email` key), `comments.json` (226 records), client-side `VITE_ADMIN_EMAILS` admin sync combined with unrestricted Firestore `/users/{userId}` writes (self-escalation risk), and client-writable ratings/contestants/polls.
  - Secret scan across root `*.md`, `docs/**/*.md`, and `references/source-materials/*.md` found no secret patterns.
  - Official docs verified: TanStack Start v1.0 stable (Vite 8, React 19), Tailwind CSS v4 (`@tailwindcss/vite`), `@netlify/vite-plugin-tanstack-start`, `@supabase/ssr` with TanStack Start cookies, Supabase Free/Pro limits & pricing, and Netlify credit-based pricing (Free: 300 credits/month hard cap).
- **Files changed:** None (audit-only).
- **Tests run:** `NOT RUN` (no application or test scripts exist at root).
- **Next step:** Founder reviews audit, approves/modifies ADR-0001 and E-11, cleans up sensitive files in `references/legacy-cyphr/`, and initializes Git/GitHub.

## 2026-12-26 — DOCS-0002: Record ADR-0001 acceptance, E-11 approval, and audit state

- **AI tool/model:** Antigravity
- **Branch:** None (`git` still not initialized — verified `.git` absent)
- **Related roadmap milestone:** Gate 0 — Product/repository audit and setup
- **Risk:** Low (documentation updates only; no application code created)
- **Status:** Complete
- **Objective:** Record the founder's approval of ADR-0001, `npm` as sole package manager, and E-11 (dedicated Supabase Free cloud dev project; separate production Supabase project required), plus verified pending status of legacy folder cleanup and Git/GitHub initialization.
- **Pre-edit verification (2026-12-26):**
  - `.git` at root: `False` (Git/GitHub initialization remains **pending**).
  - `references/legacy-cyphr/`: `.env.local` (`True`), `.env.example` (`True`), `dist/` (`True`), `demo_users.json` (`True`), `comments.json` (`True`) — cleanup remains **pending**.
  - Active app files at root (`package.json`, `src/`, `netlify.toml`, `.env`, `.env.example`): all `False`.
- **Files changed:**
  - `docs/decisions/ADR-0001-STACK-AND-COSTS.md` — marked `Accepted` (26 Dec 2026); added `npm`, E-11, separate-prod rule, legacy non-reuse conditions, Netlify 300-credit cap, and TanStack Start v1 version-pinning note.
  - `docs/STACK_AND_COSTS.md` — updated status to Accepted, added `npm` and E-11, updated Netlify credit-based Free/Personal/Pro limits.
  - `docs/ARCHITECTURE.md` — marked Accepted target architecture (not yet implemented), updated stack table and legacy boundary.
  - `docs/PROJECT_STATUS.md` — recorded completed audit, ADR-0001 acceptance, E-11 approval, local tool versions, and pending founder actions.
  - `docs/ROADMAP.md` — updated Gate 0 completed/pending items and Gate 2 Supabase Free cloud dev environment.
  - `docs/OPEN_DECISIONS.md` — marked `E-01` through `E-11` approved and added `E-16` (`npm` sole package manager).
  - `docs/PROJECT_LOG.md` — appended `AUDIT-0001` and `DOCS-0002` entries.
  - `docs/AI_HANDOFF.md` — corrected stale legacy-folder status, recorded accepted stack/E-11/`npm`, verified tool versions, and pending prerequisites.
  - `START_HERE.md` — aligned setup instructions with accepted ADR-0001, `npm`, E-11, and current pending cleanup/Git actions.
- **Database/schema changes:** None.
- **Application/source changes:** None (no app code created).
- **Security changes:** Documentation only; pending cleanup in `references/legacy-cyphr/` remains a founder action.
- **Tests run:** `NOT RUN` (documentation-only update; no app/test suite exists yet).
- **Known gaps / pending founder actions:**
  - Remove `.env.local`, `dist/`, `demo_users.json`, and `comments.json` from `references/legacy-cyphr/` and rotate/restrict any live legacy keys.
  - Initialize Git (`git init -b main`), verify `.gitignore` excludes `references/legacy-cyphr/` and `.env*`, and push baseline to private GitHub repo `cypher-2.0`.
- **Next step:** After founder approval (and preferably after Git init + legacy cleanup), proceed to Gate 1 clean application scaffold.

## 2026-12-26 — CHORE-0001: Clean legacy reference folder, initialize Git, and push baseline

- **AI tool/model:** Antigravity
- **Branch:** `main`
- **Related roadmap milestone:** Gate 0 — Product/repository audit and setup
- **Risk:** Low (local cleanup of approved unnecessary reference files + initial docs-only Git commit)
- **Status:** Complete
- **Objective:** Complete remaining Gate 0 prerequisites per founder instruction: delete 4 unnecessary items from `references/legacy-cyphr/`, initialize Git on `main`, verify `.gitignore` exclusions, and push the approved documentation baseline to `https://github.com/itshimanshu16/CYPHR-2.0.git`.
- **Verified actions:**
  - Deleted `references/legacy-cyphr/.env.local`, `dist/`, `demo_users.json` (400 synthetic `@cyphrdemo.com` records), and `comments.json` (226 records). Verified all 4 absent.
  - Verified retained read-only reference items intact: `src/`, `public/`, `src/styles.css`, and `firestore.rules`.
  - Ran `git init -b main`. Verified `git check-ignore -v references/legacy-cyphr/package.json` matched `.gitignore:39:/references/legacy-cyphr/`.
  - Connected `origin` to `https://github.com/itshimanshu16/CYPHR-2.0.git` and confirmed empty reachable remote (`git ls-remote origin` exit 0).
  - Updated `PROJECT_STATUS.md`, `ROADMAP.md`, `OPEN_DECISIONS.md`, `ADR-0001-STACK-AND-COSTS.md`, `AI_HANDOFF.md`, `START_HERE.md`, and `PROJECT_LOG.md` to reflect completed Gate 0 state prior to initial commit.
- **Database/schema changes:** None.
- **Application/source changes:** None (docs baseline only).
- **Tests run:** `NOT RUN` (no application or test suite exists yet).
- **External reminder:** Founder should confirm/rotate any live credentials or rules on the old Firebase/Sentry project if it remains active.
- **Next step:** Proceed to Gate 1 clean application scaffold (`docs/prompts/ANTIGRAVITY_SCAFFOLD_PROMPT.md`) upon founder approval.

## 2026-12-26 — SCAFFOLD-0001: Gate 1 clean application foundation

- **AI tool/model:** Antigravity
- **Branch:** `chore/gate-1-scaffold`
- **Related roadmap milestone:** Gate 1 — Clean application foundation
- **Risk:** Low (clean scaffold only; no DB, auth, secrets, or product features)
- **Status:** Complete (pending branch merge, remote CI run, and Netlify preview deploy)
- **Objective:** Create the brand-new Cypher 2.0 application shell using accepted ADR-0001 (`npm`, React 19, TypeScript strict, TanStack Start + Router, Tailwind CSS v4, Netlify adapter, Zod, Vitest, Playwright, ESLint, Prettier, GitHub Actions CI) with zero legacy code copied or imported.
- **Files created/modified:**
  - Config & CI: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `netlify.toml`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.env.example`, `.github/workflows/ci.yml`, `.gitignore` (added `.tanstack/`).
  - App shell & routes: `src/styles/app.css`, `src/lib/env.ts`, `src/lib/health.ts`, `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routes/health.tsx`, `public/favicon.svg`, generated `src/routeTree.gen.ts`.
  - Tests: `src/lib/env.test.ts`, `src/lib/health.test.ts`, `tests/e2e/smoke.spec.ts`.
  - Docs: `README.md`, `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/TEST_STRATEGY.md`, `docs/OPERATIONS_RUNBOOK.md`, `docs/AI_HANDOFF.md`, `docs/PROJECT_LOG.md`.
- **Key verified technical details:**
  - Pinned compatible TypeScript `~5.9.3` because `typescript-eslint@8.77.0` requires `>=4.8.4 <6.1.0` (avoiding latest TS `7.1.2` conflict).
  - Used Vite 8 native `resolve.tsconfigPaths: true` and removed `vite-tsconfig-paths` (zero warnings).
  - Verified installed `@tanstack/start-client-core` `createServerFn` API uses `.validator(...)`.
  - Added original `public/favicon.svg` to eliminate browser `/favicon.ico` 404 console errors caught by Playwright.
  - Set Playwright `channel: 'chromium'` (sandbox intact) and local `workers: 1` for reliable Windows execution.
  - Disabled `react-refresh/only-export-components` only for `src/routes/**/*.{ts,tsx}` where TanStack Router exports `Route` alongside components.
- **Database/schema/auth changes:** None (Gate 2).
- **Legacy boundary check:** Zero code, styles, assets, dependencies, or data imported from `references/legacy-cyphr/`.
- **Tests and verification (exact results):**
  - `npm install --no-audit --no-fund`: **PASS** (exit 0; minor `EBADENGINE` warnings for transitive `hashery`/`hookified` requesting Node `>=22.18.0`, local is `v22.17.0`).
  - `npm run check` (after final edit): **PASS** (exit 0):
    - `tsc --noEmit`: 0 errors.
    - `eslint .`: 0 errors, 0 warnings.
    - `prettier --check .`: all matched files formatted.
    - `vitest run`: 2 test files passed, 5/5 tests passed.
    - `vite build`: client built (1.08s), SSR built (565ms), `.netlify/v1/functions/netlify-vite-plugin.mjs` written.
  - `npm run test:e2e`: **PASS** (exit 0; 4/4 tests passed across desktop Chrome and mobile `Pixel 7`; 0 console errors, 0 HTTP >=400 responses).
- **Known gaps / pending items:**
  - Remote GitHub Actions CI run not verified yet (branch not pushed/merged yet).
  - Netlify Free preview deployment not yet connected/verified.
  - Optional Node upgrade from `22.17.0` to `22.18+` later to silence transitive `EBADENGINE` warnings.
- **Rollback / recovery:** Delete branch `chore/gate-1-scaffold` or revert commit before merging to `main` (zero DB/prod impact).
- **Next step:** Review diff, commit & push `chore/gate-1-scaffold`, verify CI & Netlify preview deploy, then begin Gate 2 (`cypher-dev` Supabase Free project).

## 2026-12-26 — OPS-0001: Close Gate 1 after PR #1 merge and Netlify preview verification

- **AI tool/model:** Antigravity
- **Branch:** `main` (synced at `ca473db`, merge of PR #1)
- **Related roadmap milestone:** Gate 1 — Clean application foundation
- **Risk:** Low (docs-only status update)
- **Status:** Complete
- **Verified facts:**
  - PR #1 (`chore/gate-1-scaffold`, `d1dc225`) merged to `main` (`ca473db`). Local `main` fast-forwarded cleanly.
  - Founder verified Netlify Free preview live at `https://cyphr2.netlify.app/health`: `status: ok`, `service: Cypher 2.0`, `environment: development`, `stage: gate-1-foundation`, `database: not configured`, SSR UTC timestamp `2026-12-26T17:27:14.700Z`.
  - Tip recorded: avoid unnecessary `main` deploys just for doc edits to conserve Netlify Free 300 credits/month hard cap; set `VITE_APP_ENV=preview` on the next planned preview deploy.
- **Note:** Did not independently query GitHub Actions API run status (no `gh` CLI installed); founder confirmed PR #1 merged.
- **Next step:** Begin Gate 2 — create dedicated `cypher-dev` Supabase Free project (E-11) and approve initial Gate 2 schema/roles/RLS design before coding.

## 2026-12-26 — GATE2-0001: Supabase SSR, versioned migrations, Auth UI, and RLS foundation

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-2-backend-foundation`
- **Related roadmap milestone:** Gate 2 — Backend and security foundation
- **Risk:** Medium (auth, env, schema, RLS — no production DB touched; `cypher-dev` only)
- **Status:** Code complete & verified locally; **pending founder applying migrations & configuring Google OAuth in `cypher-dev` dashboard**
- **Objective:** Connect `cypher-dev`, move public Supabase keys safely into gitignored `.env.local`, author least-privilege SQL migrations for identity/roles/audit/storage, and build Email/Password + Google OAuth flows using `@supabase/ssr`.
- **Verified env hygiene:**
  - Founder had pasted `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) into `.env.example`.
  - Moved cleanly to gitignored `.env.local` using `VITE_` prefix; restored `.env.example` cleanly with blank `VITE_` placeholders (no values committed or printed).
- **Files created/modified:**
  - Migrations: `supabase/migrations/20261226000001_gate2_identity_roles_rls.sql`, `supabase/migrations/20261226000002_gate2_storage_buckets.sql`.
  - Env & Supabase: `.env.example`, `src/lib/env.ts`, `src/lib/env.server.ts`, `src/lib/health.ts`, `src/lib/supabase/database.types.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`.
  - Auth module & routes: `src/features/auth/schemas.ts`, `src/features/auth/server.ts`, `src/routes/login.tsx`, `src/routes/auth.callback.tsx`, `src/routes/account.tsx`, `src/routes/__root.tsx`, `src/routes/health.tsx`, `src/routeTree.gen.ts`.
  - Tests: `src/features/auth/schemas.test.ts`, `src/lib/env.test.ts`, `src/lib/health.test.ts`, `tests/e2e/smoke.spec.ts`.
  - Docs: `docs/DATA_MODEL.md`, `docs/SECURITY.md`, `docs/OPEN_DECISIONS.md` (`P-01`, `P-02`), `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/AI_HANDOFF.md`, `docs/PROJECT_LOG.md`.
- **Key security controls & bugs caught:**
  - Separated `public.user_roles` from `public.profiles`; zero client insert/update/delete policies on `user_roles` and `audit_logs`; no email stored in `profiles`; `has_role()` & `handle_new_user()` use `SECURITY DEFINER` + `SET search_path = ''`.
  - All server auth checks call `supabase.auth.getUser()` (never trusting raw cookies or `getSession()`).
  - Unit test caught Zod v4 ordering bug (`z.email().trim()` validates before trimming); fixed using `z.string().trim().toLowerCase().pipe(z.email())`.
  - Improved mobile header wrapping/spacing (`flex-wrap`, `whitespace-nowrap`) after mobile Playwright caught a click-stability timeout on `Pixel 7`.
- **Tests and verification (exact results):**
  - `npm install @supabase/supabase-js @supabase/ssr --no-audit --no-fund`: **PASS** (15 packages added).
  - `npm run check`: **PASS** (`tsc --noEmit` 0 errors, `eslint .` 0 errors/0 warnings, `prettier --check .`, `vitest run` 3 files / 12/12 tests, `vite build` client + SSR + Netlify entry point).
  - `npm run test:e2e`: **PASS** (4/4 desktop Chrome + mobile `Pixel 7`; live `/health` check reached `cypher-dev` and returned `reachable`; `/login` rendered; 0 console errors; 0 HTTP >=400 responses).
  - **Not yet tested live:** signup/signin/OAuth/profile-edit/RLS negative tests (requires migrations applied + Google OAuth enabled in `cypher-dev`).
- **Next step:** Founder applies both SQL migrations in `cypher-dev`, configures Redirect URLs + Google OAuth, and runs live auth/RLS smoke checks before merging to `main` and starting Gate 3.

## 2026-12-27 — GATE2-0002: Verify live `cypher-dev` migrations, auth session, and anon RLS

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-2-backend-foundation`
- **Related roadmap milestone:** Gate 2 — Backend and security foundation
- **Risk:** Low (read-only verification probes + docs update)
- **Status:** Complete (remaining: grant dev `admin`, authenticated negative RLS test, Google OAuth redirect check)
- **Verified results:**
  - Founder ran both Gate 2 SQL migrations in `cypher-dev` and confirmed live sign-in at `http://localhost:5174/account` (`user` role auto-provisioned; email served from `auth.getUser()`, not `profiles`).
  - Anon HTTP RLS/storage probes against `cypher-dev`:
    - `GET /rest/v1/profiles?select=*` -> HTTP `200` (`rows=1`, cols `id,username,display_name,avatar_url,bio,created_at,updated_at`).
    - `GET /rest/v1/user_roles?select=*` -> HTTP `401` (`42501`).
    - `GET /rest/v1/audit_logs?select=*` -> HTTP `401` (`42501`).
    - `POST /rest/v1/user_roles` (`role: admin`) -> HTTP `401` (`42501`).
    - `POST /rest/v1/profiles` -> HTTP `401` (`42501`).
    - `POST /storage/v1/object/list/moderation-evidence` -> HTTP `200` `[]`.
- **Not yet tested:** Authenticated second-user cross-profile update denial and Google OAuth end-to-end callback (also note dev server ran on port `5174`, so add `http://localhost:5174/auth/callback` to Supabase Redirect URLs if testing there).
- **Next step:** Grant dev account `admin` via SQL Editor, commit/push Gate 2 branch, and begin Gate 3 (first Music Catalogue + 1–10 Quick Rating vertical slice).

## 2026-12-27 — GATE2-0003: Verify dev admin role, storage buckets, and fix `npm run dev`

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-2-backend-foundation`
- **Risk:** Low (dev config fix + docs update)
- **Status:** Complete (Gate 2 branch ready to commit/push & open PR)
- **Verified facts:**
  - Storage buckets confirmed via Supabase SQL screenshot: `avatars` (public, 2097152, jpeg/png/webp), `moderation-evidence` (private, 10485760, jpeg/png/webp).
  - Disabled local Deno Edge Functions emulation in `vite.config.ts` (`dev: { edgeFunctions: { enabled: false } }`) to resolve `@netlify/edge-functions-dev` `--allow-scripts` crash on Windows; verified `tsc --noEmit` (0 errors), Prettier check, and `vite build` (client + SSR + Netlify entry point), and founder verified `npm run dev` runs cleanly.
  - Founder granted `admin` role in `public.user_roles` via SQL Editor and confirmed `/account` reflects it live.
- **Note:** Background Windows `vite dev` smoke test hit a transient V8 Zone OOM alongside leftover port `5173` process; founder ran `npm run dev` cleanly in their terminal.
- **Next step:** Commit and push `feat/gate-2-backend-foundation`, then start **Gate 3 + Gate 4 core vertical slice** (Admin Artist/Song management -> Public Song Page with official embed/link -> Signed-in quick 1–10 rating with DB uniqueness + atomic aggregate).

## 2026-12-27 — GATE3-0001: First vertical slice (Catalogue, Official Embeds, Admin, Quick 1–10 Rating)

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-3-catalog-and-ratings`
- **Related roadmap milestones:** Gate 3 (Admin & Music Catalogue) + Gate 4 core (Quick 1–10 Rating)
- **Risk:** Medium (new tables, RLS, admin mutations, transactional aggregate trigger)
- **Status:** Code complete & verified locally; **pending founder applying migration `20261227000001_gate3_catalog_and_ratings.sql` in `cypher-dev`**
- **Files created/modified:**
  - Migration & types: `supabase/migrations/20261227000001_gate3_catalog_and_ratings.sql`, `src/lib/supabase/database.types.ts`.
  - Catalogue module: `src/features/catalog/constants.ts`, `embeds.ts`, `schemas.ts`, `server.ts`.
  - Ratings module: `src/features/ratings/schemas.ts`, `server.ts`, `components/QuickRatingWidget.tsx`.
  - Routes: `src/routes/songs.index.tsx`, `src/routes/songs.$slug.tsx`, `src/routes/artists.index.tsx`, `src/routes/artists.$slug.tsx`, `src/routes/admin.tsx`, updated `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routeTree.gen.ts`.
  - Tests: `src/features/catalog/embeds.test.ts`, `src/features/catalog/schemas.test.ts`, `src/features/ratings/schemas.test.ts`, updated `tests/e2e/smoke.spec.ts`.
  - Docs: `docs/DATA_MODEL.md`, `docs/OPEN_DECISIONS.md`, `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/AI_HANDOFF.md`, `docs/PROJECT_LOG.md`.
- **Key security & integrity invariants:**
  - Official Spotify/YouTube embeds only (`isAllowedMusicUrl` / `buildOfficialEmbed`); rejects spoofed hosts, `http://`, `javascript:`.
  - `/admin` verifies `admin`/`super_admin` server-side AND PostgreSQL RLS enforces writes; admin mutations log to `audit_logs` via `record_admin_audit` RPC.
  - `ratings` enforces `CHECK (score BETWEEN 1 AND 10)` and `UNIQUE (user_id, song_id)`.
  - `song_rating_aggregates` has **zero client write policies** and recomputes atomically from raw `ratings` via `refresh_song_rating_aggregate()` (`FOR UPDATE` row lock).
- **Tests and verification:**
  - `npm run typecheck` (`tsc --noEmit`): **PASS** (0 errors; fixed optional `page` search param typing in `songs.index.tsx`).
  - `npm run lint` (`eslint .`): **PASS** (0 errors, 0 warnings).
  - `npm run format:check`: **PASS**.
  - `npm run test` (`vitest run`): **PASS** (6 files, 25/25 tests).
  - `npm run build` (`vite build`): **PASS** (client 1.69s, SSR 1.36s, Netlify SSR entry point generated).
  - `npm run test:e2e` (against `http://localhost:5174`): **PASS** (4/4 desktop Chrome + mobile `Pixel 7`; verified `/`, `/songs`, `/artists`, `/health` reachable, `/admin` guest redirect to `/login`, 0 DM/inbox/chat/battle links, custom 404, 0 console errors, 0 HTTP >=400 responses).
  - Live end-to-end DB tests (creating real artist/song, submitting/editing 1–10 ratings): **NOT RUN** (pending founder running migration `20261227000001_gate3_catalog_and_ratings.sql` in `cypher-dev`).
- **Next step:** Founder applies `20261227000001_gate3_catalog_and_ratings.sql` in `cypher-dev`, creates 1 artist + 1 song in `/admin`, rates it 1–10 on `/songs/$slug`, refreshes to confirm persistence & aggregate, then we move to optional verdicts/human reaction tags/reviews!

## 2026-12-27 — GATE3-0002: Fix anon SELECT RLS policy, verify live vertical slice (10/10 probes)

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-3-catalog-and-ratings`
- **Risk:** Medium (RLS policy split; zero weakening of `has_role()` privilege)
- **Status:** Complete (ready to commit/push & open PR)
- **Bug caught & fixed:**
  - Initial live `anon` probe caught `HTTP 401 permission denied for function has_role` on `artists`/`songs` because shared `to anon, authenticated` `SELECT` policies evaluated `public.has_role(...)` while `EXECUTE` is revoked from `anon`.
  - Authored `supabase/migrations/20261227000002_fix_anon_select_policies.sql` splitting `anon` published-only reads from `authenticated` admin-aware reads.
  - Added clear UX hint in `src/routes/admin.tsx` explaining that creating an artist unlocks `Create & publish song` (`prettier --check` + `tsc --noEmit` PASS).
- **Verified live against `cypher-dev`:**
  - Founder confirmed full live flow working ("Working all").
  - **10/10 live `anon` RLS probes passed:** `GET` `artists`, `songs`, `song_artists`, `song_external_links`, `song_rating_aggregates` -> HTTP `200` (`rows=1` each); `GET ratings` -> HTTP `401`; `POST artists`, `songs`, `ratings`, `song_rating_aggregates` -> HTTP `401`.
- **Next step:** Commit/push `feat/gate-3-catalog-and-ratings`, then build **Gate 4 slice 2** (optional human-language verdicts, conversational reaction tags `P-04`/`P-05`, and optional written reviews `P-06`).

## 2026-12-27 — GATE4-0001: Optional verdicts, reaction tags (max 3), "The Janta's Take", and written reviews

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-4-verdicts-tags-reviews`
- **Related roadmap milestone:** Gate 4 — Ratings and reviews
- **Risk:** Medium (additive migration, trigger enforcing max 3 tags, RPC exposing aggregates without voter identities, decoupled reviews)
- **Status:** Code complete & verified locally; **pending founder running migration `20261227000003_gate4_verdicts_tags_reviews.sql` in `cypher-dev`**
- **Files created/modified:**
  - Migration & types: `supabase/migrations/20261227000003_gate4_verdicts_tags_reviews.sql`, `src/lib/supabase/database.types.ts`.
  - Ratings updates: `src/features/ratings/constants.ts`, `schemas.ts`, `server.ts`, `schemas.test.ts`, `components/QuickRatingWidget.tsx`.
  - Reviews module: `src/features/reviews/schemas.ts`, `server.ts`, `schemas.test.ts`, `components/SongReviewsSection.tsx`.
  - Route & docs: `src/features/catalog/server.ts`, `src/routes/songs.$slug.tsx`, `docs/DATA_MODEL.md`, `docs/OPEN_DECISIONS.md`, `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/AI_HANDOFF.md`, `docs/PROJECT_LOG.md`.
- **Verification:** `tsc --noEmit` (0 errors), `prettier` (**PASS**), `vitest run` (**7 files, 30/30 PASS**), `vite build` (**PASS**); fixed 1 `no-useless-assignment` ESLint error in `src/features/ratings/server.ts`. Live DB tests for migration `20261227000003` pending founder applying SQL.
- **Next step:** Apply `20261227000003_gate4_verdicts_tags_reviews.sql` in `cypher-dev`, test optional verdicts/tags/reviews on `/songs/$slug`, verify anon RLS probes, commit branch, then start **Gate 5** (Public Community feed, comments/replies, reports & moderation queue).

## 2026-12-27 — GATE4-0002: Fix Janta's Take RPC & reviews column-grant write; verify 8/8 live probes

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-4-verdicts-tags-reviews`
- **Risk:** Low (RPC column bug fix + explicit INSERT/UPDATE keeping `song_id`/`user_id`/`status` immutable)
- **Status:** Complete (ready to commit/push & open PR)
- **Bugs caught & fixed:**
  - `get_song_jantas_take()` threw `HTTP 400 column rt.slug does not exist`; fixed via `supabase/migrations/20261227000004_fix_jantas_take_rpc.sql` (`rt.tag_slug as slug`).
  - `upsertReviewFn` failed on PostgREST `.upsert()` against column-scoped `grant update (body)` on `public.reviews`; changed to explicit `SELECT` -> `UPDATE { body }` or `INSERT` (Prettier, ESLint, `tsc --noEmit` PASS).
- **Verified live against `cypher-dev`:**
  - Founder confirmed full feature working ("yeah it worked").
  - **8/8 live anon probes passed:** `POST /rpc/get_song_jantas_take` -> HTTP `200` (real tags returned, zero voter IDs); `GET reviews`, `review_reactions`, `reaction_tags` -> HTTP `200`; `GET rating_tags` -> HTTP `401`; `POST reviews`, `rating_tags`, `review_reactions` -> HTTP `401`.
- **Next step:** Commit/push `feat/gate-4-verdicts-tags-reviews`, then start **Gate 5 — Public Community** (public posts, content links, comments/replies, reports & moderation queue — zero DMs/private chat).

## 2026-12-27 — GATE5-0001: Public community feed, bounded comments/replies, reports & moderation queue

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-5-public-community`
- **Related roadmap milestone:** Gate 5 — Public community
- **Risk:** Medium (new community/moderation tables, depth trigger, staff-only report policies)
- **Status:** Code complete & verified locally; **pending founder applying migration `20261227000005_gate5_community_and_moderation.sql` in `cypher-dev`**
- **Files created/modified:**
  - Migration & types: `supabase/migrations/20261227000005_gate5_community_and_moderation.sql`, `src/lib/supabase/database.types.ts`.
  - Community module: `src/features/community/constants.ts`, `schemas.ts`, `schemas.test.ts`, `server.ts`, `components/ReportButton.tsx`, `components/PublicCommentsThread.tsx`.
  - Routes & integration: `src/routes/community.index.tsx`, `src/routes/community.$postId.tsx`, `src/routes/songs.$slug.tsx` (song discussion), `src/features/catalog/server.ts`, `src/features/reviews/components/SongReviewsSection.tsx` (report button), `src/routes/admin.tsx` (Moderation Queue), `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routeTree.gen.ts`, `tests/e2e/smoke.spec.ts`.
  - Docs: `docs/DATA_MODEL.md`, `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/AI_HANDOFF.md`, `docs/PROJECT_LOG.md`.
- **Verification:** `vite build` (**PASS**), `prettier` (**PASS**), `tsc --noEmit` (**0 errors**), `eslint .` (**0 errors, 0 warnings**), `vitest run` (**8 files, 33/33 PASS**). Live DB checks for migration `20261227000005` pending founder SQL execution.
- **Next step:** Apply `20261227000005_gate5_community_and_moderation.sql` in `cypher-dev`, test `/community`, song discussion, and `/admin` Moderation Queue live, verify anon RLS probes, commit branch, then move to **Gate 6** (Creator Profiles & Public Collaboration Board).

## 2026-12-27 — GATE5-0002: Verify 8/8 live Gate 5 RLS probes & add Instagram-style inline replies

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-5-public-community`
- **Risk:** Low (UX enhancement reusing existing `PublicCommentsThread` + live read-only probes)
- **Status:** Complete (ready to commit/push & open PR)
- **Verified live against `cypher-dev`:**
  - Founder confirmed posts, comments, replies, song discussion, and `/admin` Moderation Queue working live.
  - **8/8 live `anon` RLS/RPC probes passed:** `GET posts` (`rows=2`), `post_reactions`, `comments` (`rows=2`) -> HTTP `200`; `GET reports`, `POST posts`/`comments`/`reports`, and `RPC record_staff_audit` -> HTTP `401`.
- **UX upgrade requested by founder:**
  - Updated `/community` (`src/routes/community.index.tsx`) and `PublicCommentsThread` (`compact` + `onTotalChange`) so clicking `Replies (N)` expands full inline comments & replies directly inside the feed card (lazy-fetched via `listCommentsFn`, live count sync), keeping `/community/$postId` as a shareable permalink (`Link ↗`).
- **Next step:** Commit/push `feat/gate-5-public-community`, then build **Gate 6 — Creator Profiles & Public Collaboration Board** (public listings & public expressions of interest — zero DMs/private chat).

## 2026-12-27 — GATE7-0001: Defer Gate 6; build Gate 7 Beef Archive & Rankings

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-7-beefs-and-rankings`
- **Related roadmap milestone:** Gate 7 — Beef archive and rankings (Gate 6 deferred per founder decision)
- **Risk:** Medium (new tables, claim-type labeling, private poll votes + aggregate RPC)
- **Status:** Code complete & verified locally; **pending founder applying migration `20261227000006_gate7_beefs_and_rankings.sql` in `cypher-dev`**
- **Files created/modified:**
  - Migration & types: `supabase/migrations/20261227000006_gate7_beefs_and_rankings.sql`, `src/lib/supabase/database.types.ts`.
  - Beefs & rankings module: `src/features/beefs/constants.ts`, `schemas.ts`, `schemas.test.ts`, `server.ts`.
  - Routes & integration: `src/routes/beefs.index.tsx`, `src/routes/beefs.$slug.tsx`, `src/routes/rankings.tsx`, `src/routes/admin.tsx` (Beef Archive Manager), `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routeTree.gen.ts`, `tests/e2e/smoke.spec.ts`.
  - Docs: `docs/ROADMAP.md` (Gate 6 marked deferred), `docs/DATA_MODEL.md`, `docs/PROJECT_STATUS.md`, `docs/AI_HANDOFF.md`, `docs/PROJECT_LOG.md`.
- **Verification:** `vite build` (**PASS**), `prettier` (**PASS**), `tsc --noEmit` (**0 errors**), `eslint .` (**0 errors, 0 warnings**), `vitest run` (**9 files, 36/36 PASS**). Live DB probes pending SQL migration execution.
- **Next step:** Apply `20261227000006_gate7_beefs_and_rankings.sql` in `cypher-dev`, test `/beefs`, `/beefs/$slug`, `/rankings`, and polls live, verify anon RLS probes, commit branch, then enter **Gate 8 — Pre-launch hardening** (security/RLS audit, backups, preview deploy w/ `cypher-dev` env, E2E checks, separate prod checklist).

## 2026-12-27 — GATE7-0002: Verify 10/10 live Gate 7 RLS/RPC probes on `cypher-dev`

- **AI tool/model:** Antigravity
- **Branch:** `feat/gate-7-beefs-and-rankings`
- **Risk:** Low (read-only live probes + docs update)
- **Status:** Complete (ready to commit/push & open PR)
- **Verified live against `cypher-dev`:**
  - Founder confirmed `/beefs`, `/beefs/$slug`, timeline, linked tracks, audience polls, `/rankings`, and `/admin` Beef Archive Manager working live ("done workign all").
  - **10/10 live `anon` RLS/RPC probes passed:** `GET` `beefs`, `beef_artists`, `beef_tracks`, `beef_timeline_events`, `beef_polls` (`rows=1` each) & `POST /rpc/get_beef_poll_results` (`total: 1`, zero voter IDs) -> HTTP `200`; `GET beef_poll_votes` & `POST beefs`/`beef_timeline_events`/`beef_poll_votes` -> HTTP `401`.
- **Next step:** Commit/push `feat/gate-7-beefs-and-rankings`, then move to **Gate 8 — Pre-launch hardening & polish** (or optional Albums/EPs, visual polish, and Playwright full suite).
