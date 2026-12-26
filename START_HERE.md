# Cypher 2.0 — Start Here Before Opening Antigravity

This guide is the operational starting point. Follow it in order. Do not paste every document into one chat message; put the files in the repository so the coding agent can read them directly.

## 1. Create a clean project folder

Create a new folder/repository named `cypher-2.0`. This is the new application. Do not use the old CYPHR source folder as the new application root.

Recommended setup:

```text
cypher-2.0/
├── AGENTS.md
├── README.md
├── START_HERE.md
├── .gitignore
├── docs/
├── references/
│   ├── source-materials/
│   └── legacy-cyphr/
└── (new application will be scaffolded here only after audit/approval)
```

## 2. Put the old CYPHR project in the reference folder

Copy the old website's source files into:

`references/legacy-cyphr/`

This folder is for inspection only. The AI may inspect its screens, visual patterns, information hierarchy, existing rating concepts and lessons learned. It must not migrate or copy its code, components, routes, styles, assets, dependencies, Firebase schema or old show-specific data into Cypher 2.0. Do not run the old app from the new app's root or use it as the base of the new application.

If the old project contains `.env` files, credentials, private keys, user data or production database exports, do not copy those into the reference folder. Remove secrets and personal data first. Do not commit the legacy reference folder to Git unless you have a clear reason and have checked it contains no secrets or private data.

The original DHH 2.0 instructions and the old generic README have been placed in `references/source-materials/` for provenance. The current Product Vision document takes precedence over any older note where the scope differs.

## 3. Put the master documents in the repository

They are already included in this pack:

- `docs/PRODUCT_VISION.md` — what Cypher 2.0 is.
- `docs/ENGINEERING_PLAYBOOK.md` — how Cypher 2.0 must be engineered and maintained.
- `AGENTS.md` — always-on rules for Antigravity and other agents.

Do not keep a separate Gemini engineering playbook as another source of truth. Useful refinements from it are incorporated into the engineering requirements and checklists.

## 4. Create the private GitHub repository

1. Create a private repository named `cypher-2.0`.
2. Place the starter-pack files in the repository root.
3. Review `.gitignore` before the first commit.
4. Confirm no `.env`, credentials, user data, build outputs or private legacy code are staged.
5. Commit the documentation baseline, for example: `docs: add Cypher 2.0 product and engineering baseline`.

Do not create a public repository containing the old app's private code or configuration.

## 5. Create accounts now, but do not purchase plans

Approved tools (ADR-0001 & E-11, accepted 26 December 2026):

- GitHub private repository (`https://github.com/itshimanshu16/CYPHR-2.0.git`) — source control (**initialized**).
- Antigravity — primary AI coding environment.
- Supabase Free — **dedicated cloud development project** (E-11 approved; no Docker/local Supabase required initially). Production **must always** use a completely separate Supabase project.
- Netlify Free — preview deployment after the app is scaffolded (monitor 300 credits/month hard limit).
- Local tools — Node.js `v22.17.0` (verified), `npm` `11.10.1` (verified; **sole package manager**), and Git `2.46.0` (verified).

Do not buy Supabase Pro, Netlify paid, Render paid, Vercel paid, external search, Redis, monitoring or AI API plans before evidence shows they are needed.

## 6. First Antigravity audit & Gate 0 setup — completed

The read-only repository and reference audit (`AUDIT-0001`), ADR-0001/E-11 documentation update (`DOCS-0002`), legacy cleanup, and Git initialization (`CHORE-0001`) were completed on **26 December 2026**:

- **Legacy folder cleanup (completed):** Removed `.env.local`, `dist/`, `demo_users.json`, and `comments.json` from `references/legacy-cyphr/`. (External reminder: review/rotate any live credentials if the old Firebase/Sentry project is still active.)
- **Git/GitHub initialization (completed):** Initialized `main`, verified `references/legacy-cyphr/` is ignored by `.gitignore`, and connected `origin` to `https://github.com/itshimanshu16/CYPHR-2.0.git`.

## 7. Architecture decision — accepted

ADR-0001 was **accepted on 26 December 2026**:

- React 19 + TypeScript, TanStack Start + TanStack Router (no React Router in parallel), Tailwind CSS v4, Supabase PostgreSQL/Auth/Storage, Zod, Vitest + Playwright, GitHub, Netlify, and `npm` as the sole package manager.
- **E-11 approved:** Dedicated Supabase Free cloud project for development (no Docker/local Supabase initially); production must always use a completely separate Supabase project.
- Strict legacy boundary: build from scratch; never import old Firebase data, reuse old auth/DB code, or copy old components.
- During scaffold, pin and record exact tested package versions, `createServerFn` validator API, environment variable names, and Netlify adapter configuration.

## 8. Scaffold the new application from zero

Only after the founder completes pending cleanup/Git setup (or explicitly approves proceeding) and gives the go-ahead, run `docs/prompts/ANTIGRAVITY_SCAFFOLD_PROMPT.md`.

The scaffold task may create a clean new application shell, route foundation, design tokens, test infrastructure and health-check page. It must not yet implement all product features or import legacy app code.

## 9. Build one vertical slice at a time

Recommended first end-to-end product slice:

1. Admin creates a song and basic artist record.
2. Public visitor opens the song page.
3. Song page displays metadata and an approved official embed/link.
4. Authenticated listener submits a simple 1–10 rating.
5. Database enforces one active rating per user per song.
6. The aggregate rating and rating count update correctly.
7. Refreshing the page preserves the user's rating and current aggregate.
8. Tests cover permissions, duplicate submission, editing, invalid values and aggregate correctness.

Only proceed to reviews, public community, creator listings and beef archive after the foundation and acceptance tests pass.

## 10. Keep the repository as the project's memory

At the end of every task, require the AI to update:

- `docs/PROJECT_LOG.md` — append-only record of work and exact test results.
- `docs/PROJECT_STATUS.md` — verified current state.
- `docs/ROADMAP.md` — milestone status.
- Relevant architecture/data/security/integration/test docs.
- `docs/AI_HANDOFF.md` — what the next AI must know.

A generated feature is not complete until tests have passed and documentation is updated.

## 11. Payment policy

Use free tiers during local development and internal testing. Reassess service plans before public launch, then at measured milestones such as 500–1,000 users, 5,000–10,000 users and the 50,000-account target. Upgrade based on actual database size, MAU, storage, egress, function usage, performance, backup needs and reliability—not registered-user count alone.

A public service holding real user ratings/posts needs a tested backup/recovery plan. Supabase Free projects may pause after a week of low activity and do not include automatic database backups. If you cannot operate an independent backup/restore process, upgrading the production Supabase project to Pro before accepting important real user data is the safer choice. Netlify Free may remain suitable while usage and its current credit limits allow it.
