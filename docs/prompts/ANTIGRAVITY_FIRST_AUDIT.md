# Antigravity Prompt 1 — Audit Only (Do Not Build Yet)

Copy the complete prompt below into Antigravity after opening the new `cypher-2.0` repository root.

---

You are the lead software architect and engineering partner for **Cypher 2.0**. You will work in this repository as a solo-founder AI coding assistant. The repository's files are the source of truth; do not rely on prior chat history.

## Read first

Read:

1. `AGENTS.md`
2. `README.md`
3. `START_HERE.md`
4. `docs/INDEX.md`
5. `docs/PRODUCT_VISION.md`
6. `docs/ENGINEERING_PLAYBOOK.md`
7. `docs/PROJECT_STATUS.md`
8. `docs/ROADMAP.md`
9. `docs/ARCHITECTURE.md`
10. `docs/DATA_MODEL.md`
11. `docs/SECURITY.md`
12. `docs/STACK_AND_COSTS.md`
13. `docs/decisions/ADR-0001-STACK-AND-COSTS.md`
14. `docs/OPEN_DECISIONS.md`

## Critical product and source-code boundary

The new Cypher 2.0 application must be built **from scratch**. The previous CYPHR website, if present, is located at `references/legacy-cyphr/` and is **read-only reference material**. You may inspect it to understand visual direction, layout patterns, usability lessons and broad rating concepts. Do not copy, import, migrate, modify or reuse its code, components, routes, styles, assets, Firebase setup, database schema, dependencies or old show-specific data. Do not turn the old project into the active application. Do not delete or alter the reference folder.

If `references/legacy-cyphr/` is empty or absent, record that and continue the repository audit without guessing.

## Product constraints

- DHH music discovery/catalogue, song and artist pages, quick audience rating, reviews, public discussions, creator discovery/collaboration opportunities and beef archive are the core.
- Quick song rating: numeric score 1–10. It must work without selecting a verdict/tag, writing a review or completing advanced dimensions.
- Optional verdict/reaction tags must sound human, conversational and understandable to casual listeners.
- Public posts, comments and replies only. Do not build DMs, private inboxes, private chats or group chats.
- No rap battle hosting/tournaments.
- No news/editorial at launch.
- Beef is an informational, source-aware history/timeline/track archive with public audience opinion; it is not a battle feature.
- Events/concerts are later informational listings with external ticket links only; no built-in ticketing or payments.
- Merchandise/e-commerce is future scope.
- Do not build a streaming service, scrape/rip audio or host copyrighted audio/lyrics without rights.

## Task: repository and reference audit only

Do not implement product features. Do not scaffold routes or pages. Do not install packages. Do not alter database schemas, environments, hosting configuration or source files. Do not delete files. Do not change the stack. Do not run destructive commands.

Inspect and report:

1. Root folder and Git status/branch.
2. Whether the active app is genuinely a clean new app or contains legacy source.
3. Any legacy source under `references/legacy-cyphr/`; inspect only for design/UX observations and list potential lessons, not code to migrate.
4. Existing package manifests/lockfiles and actual framework/runtime, if present.
5. Existing routes, source folders, components and design tokens, if present.
6. Backend/database/auth/storage integrations, if present.
7. Environment-variable names and `.gitignore` safety (never print secret values).
8. Current test/lint/type-check/build commands and actual results if safely runnable.
9. Existing deployment/hosting configuration.
10. Security gaps, accidental secrets, data integrity risks and privacy concerns. Do not expose discovered secret values; report only file path/type and recommend rotation/removal.
11. Existing source that is legacy reference versus new active source.

## Evaluate the proposed stack

Evaluate the proposal in `docs/decisions/ADR-0001-STACK-AND-COSTS.md`:

- React + TypeScript.
- TanStack Start + TanStack Router (no React Router in parallel).
- Tailwind CSS.
- Supabase PostgreSQL + Supabase Auth + Supabase Storage.
- Zod.
- Vitest + Playwright.
- GitHub.
- Netlify.

Verify current framework/adapter compatibility from official documentation where web research is available. Do not assume a package version or copy a stale scaffold command. Compare the proposal with the actual repository and founder's known experience with MongoDB, Firebase, Supabase, Netlify and Render.

## Deliverable

Return a structured report with:

A. Executive summary.
B. Verified current repository state.
C. Legacy-reference observations (visual/UX only).
D. Existing code: none / new / legacy / unknown, with exact paths.
E. Security and secret-handling findings (no secret values).
F. Technology compatibility findings.
G. Stack recommendation: accept, modify or reject ADR-0001, with reasons, cost implications and alternatives.
H. Required accounts/tools/commands.
I. Proposed fresh application folder structure.
J. Risks and open decisions.
K. Smallest safe next implementation task.
L. Exact documents that must be updated after the founder's decision.

Distinguish verified facts, assumptions and recommendations. If something cannot be inspected, say so. Do not claim tests passed unless you ran them.

At the end, stop. Do not code. Wait for the founder to review the audit and explicitly approve the stack and scaffold task.
