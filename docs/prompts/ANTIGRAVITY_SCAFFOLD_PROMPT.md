# Antigravity Prompt 2 — Scaffold the Fresh Application

Use this prompt only after the founder has reviewed the audit and explicitly accepted ADR-0001. Update the ADR status to `Accepted` before executing this task.

---

The repository audit is complete and the founder has approved ADR-0001. Your task is to create a **brand-new Cypher 2.0 application from scratch** using only the approved stack and current official setup instructions.

## Read first

Read `AGENTS.md`, `docs/INDEX.md`, `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/TEST_STRATEGY.md`, `docs/OPERATIONS_RUNBOOK.md` and the accepted `docs/decisions/ADR-0001-STACK-AND-COSTS.md`.

## Legacy boundary

The previous CYPHR source under `references/legacy-cyphr/` remains read-only. Do not copy or import its source code, assets, styles, routes, Firebase schema, dependencies or old show-specific features. Use it only as a visual/UX reference. All active application code must be generated cleanly in the new app.

## Scope for this task only

1. Scaffold the clean application using approved framework/router and current stable compatible package versions.
2. Use the approved package manager and commit the lockfile.
3. Set up TypeScript strict mode.
4. Configure linting, formatting and type-check scripts.
5. Configure Vitest and a minimal Playwright smoke test.
6. Establish the app's route structure without implementing full product features.
7. Create a responsive shell and centralised design tokens based on PRODUCT_VISION; do not overdesign or hardcode repeated colours/spacing.
8. Add a minimal health/status page and a not-found/error boundary.
9. Add `.env.example` only with verified variable names and blank/safe placeholders. Never include real credentials.
10. Add CI checks for install, lint, type-check, tests and production build.
11. Ensure Netlify integration is compatible with the selected TanStack Start version using current official docs.
12. Do not connect production credentials or create a production database.

## Do not implement yet

- No song/artist catalogue feature.
- No authentication flow beyond an agreed safe scaffold placeholder.
- No rating/review/comment feature.
- No community feed.
- No collaboration or beef module.
- No admin feature.
- No music embed integration.
- No AI product features.
- No private messaging or excluded feature.

## Verification

Run and report exact results for:

- Dependency install.
- Lint.
- Type-check.
- Unit tests.
- Playwright smoke test (if environment supports it).
- Production build.
- Local run and preview deployment instructions.

Inspect the Git diff and ensure no legacy source was copied, no secrets were added and no unrelated files were changed.

## Documentation update

Update `README.md`, `docs/PROJECT_STATUS.md`, `docs/PROJECT_LOG.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/TEST_STRATEGY.md`, `docs/OPERATIONS_RUNBOOK.md` and `docs/AI_HANDOFF.md` with verified results and exact commands. Do not mark future product milestones complete.

Stop after the foundation scaffold. Report what was created, what commands passed/failed and the next smallest task. Do not deploy to production.
