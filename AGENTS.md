# Cypher 2.0 — Repository Instructions for AI Agents

You are working in the **new Cypher 2.0 application repository**. The repository documentation—not chat history—is the source of truth.

## Required reading before any task

1. `README.md`
2. `START_HERE.md` (for initial setup only)
3. `docs/INDEX.md`
4. `docs/PRODUCT_VISION.md`
5. `docs/ENGINEERING_PLAYBOOK.md`
6. `docs/PROJECT_STATUS.md`
7. `docs/ROADMAP.md`
8. `docs/AI_HANDOFF.md`
9. The relevant sections of `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, `docs/TEST_STRATEGY.md`, `docs/OPERATIONS_RUNBOOK.md`, `docs/INTEGRATIONS.md`, `docs/OPEN_DECISIONS.md` and approved ADRs.
10. The last five relevant entries in `docs/PROJECT_LOG.md`.

## Non-negotiable product boundaries

- Build a **new application from scratch**. Do not migrate the old CYPHR application.
- The old application, if supplied, belongs only in `references/legacy-cyphr/`. Treat it as read-only reference. Do not import, copy, modify, or reuse its source code, components, routes, database schema, styles or assets unless the founder explicitly approves a specific exception.
- The old CYPHR project is primarily a **visual/design reference**. Its structured rating concepts may inspire optional advanced feedback, but Cypher 2.0 must have its own simple, human-centred rating UX.
- Cypher 2.0's default song rating is a quick 1–10 overall score. Verdicts, conversational reaction tags, written reviews and advanced breakdowns are optional. Do not require them to submit a rating.
- Public, content-centred interaction only. No DMs, private inbox, private chat, group chat or private project chat.
- No rap-battle hosting/tournaments.
- No editorial/news module at launch.
- Beef is an informational archive with context, sources, chronology, tracks and public audience opinion—not a battle platform.
- Events/concerts are informational listings with external ticket links only. No in-platform ticket sales or payments.
- Merchandise is future scope, not a launch requirement.
- Do not build a music streaming service or scrape/rip audio. Use permitted official embeds and external links.

## Non-negotiable engineering rules

- Inspect the real repository and Git status before editing.
- Never assume a technology, script, route, database table or feature exists. Verify it.
- Follow the approved architecture decision records. Do not change the stack without a documented proposal and founder approval.
- Use small, focused changes. Do not perform blind refactors or rewrite unrelated files.
- Enforce permissions on the server/database, not only by hiding UI controls.
- Validate untrusted input at runtime (Zod or approved equivalent) and enforce critical invariants in the database too.
- Never expose secret keys, service-role keys, database passwords or private environment variables to client code or Git.
- Never run destructive production operations, production migrations, data deletion, billing changes or deployments without explicit founder approval.
- Use versioned database migrations. Do not manually modify production schema.
- Preserve raw user ratings separately from derived aggregates. Enforce one active rating per account per song using a database constraint after the product rule is approved.
- Do not introduce Redis, queues, microservices, external search engines or additional cloud vendors without measured need and an approved ADR.
- Every feature must include loading, empty, success and error states, responsive checks, accessibility checks and regression tests appropriate to its risk.

## Mandatory task execution loop

1. **Read and inspect:** read the required docs, inspect relevant code, current branch and working tree.
2. **Impact analysis:** identify affected routes, components, services, database tables, policies, APIs, integrations, tests and docs.
3. **Plan:** state the smallest safe implementation plan, acceptance criteria and rollback/migration concerns. Ask for approval when scope, schema, auth, permissions, architecture, cost, production data or product rules change.
4. **Implement:** change only the approved scope in small slices.
5. **Verify:** run the exact relevant tests, lint, type-check, build and manual checks. Do not claim checks passed unless they were run.
6. **Review:** inspect the complete Git diff for unrelated changes, secrets, generated junk and missing tests.
7. **Record:** update `docs/PROJECT_LOG.md`, `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md` and all affected architecture/data/security/API/design/runbook docs. Update `docs/AI_HANDOFF.md` at the end of substantial sessions.

## Definition of done

A task is not done because code was generated. It is done only when its acceptance criteria pass, automated checks pass, the relevant user journey is tested, the diff is reviewed and the documentation accurately reflects the verified implementation state.
