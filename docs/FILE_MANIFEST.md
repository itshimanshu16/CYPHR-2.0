# Cypher 2.0 — File Manifest and What Must Exist Before Building

This list distinguishes files that should be present before the first Antigravity audit from files maintained as the project grows.

## Required before the first Antigravity audit

| File/folder | Why it is needed |
|---|---|
| `AGENTS.md` | Always-on rules for Antigravity and any future coding agent |
| `README.md` | Repository overview and links to the instructions |
| `START_HERE.md` | Exact founder setup sequence |
| `.gitignore` | Prevent secrets, build outputs and legacy source from being committed |
| `docs/PRODUCT_VISION.md` | Agreed product scope and UX principles |
| `docs/ENGINEERING_PLAYBOOK.md` | Engineering, testing, security and AI task rules |
| `docs/INDEX.md` | Reading order and document authority |
| `docs/PROJECT_STATUS.md` | Honest pre-development state |
| `docs/PROJECT_LOG.md` | First entry and append-only work history |
| `docs/ROADMAP.md` | Dependency-first milestone gates |
| `docs/ARCHITECTURE.md` | Proposed architecture and system boundaries |
| `docs/DATA_MODEL.md` | Conceptual data entities and integrity expectations |
| `docs/OPEN_DECISIONS.md` | Unresolved questions; prevents AI from inventing rules |
| `docs/AI_HANDOFF.md` | State transfer between AI tools/sessions |
| `docs/STACK_AND_COSTS.md` | Stack options, current price reference and staged spending plan |
| `docs/decisions/ADR-0001-STACK-AND-COSTS.md` | Proposed stack, trade-offs and approval gate |
| `docs/prompts/ANTIGRAVITY_FIRST_AUDIT.md` | First copy/paste prompt; audit only |
| `references/legacy-cyphr/README.md` | Defines the old project as reference-only |
| `references/source-materials/` | Historical source material; lower authority than current product vision |

## Included now as useful baseline documents

- `docs/SECURITY.md`
- `docs/TEST_STRATEGY.md`
- `docs/OPERATIONS_RUNBOOK.md`
- `docs/INTEGRATIONS.md`
- `docs/API_CONTRACTS.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/decisions/ADR_TEMPLATE.md`
- `CHANGELOG.md`

These are requirements/templates, not proof that the listed features or controls have been implemented.

## Use only after repository audit and founder approval

- `docs/prompts/ANTIGRAVITY_SCAFFOLD_PROMPT.md` — do not run before the audit and accepted ADR-0001.
- `.env.example` — create only after exact environment variable names are confirmed by the selected stack/code.
- `package.json`, lockfile and application source — generate only when scaffolding the fresh app.
- `netlify.toml` / hosting configuration — generate after confirming framework version and official adapter requirements.
- Supabase CLI config and migrations — create after the database/provider decision is accepted.
- CI workflow files — create after the actual package scripts are established.
- API implementation, RLS policies, storage buckets and production settings — create/test by milestone, not as empty placeholders.

## Historical/reference files

- `references/source-materials/DHH_2.0_Original_Instructions.docx` is the old product/design source. Current `docs/PRODUCT_VISION.md` takes precedence where the founder's later decisions differ.
- `references/source-materials/Legacy_Lovable_README.md` is the old uploaded README. It is not the new application's README or a reliable specification of the old app's full architecture.
- The Gemini-generated playbook is not included as a competing manual. Relevant recommendations were reconciled into this pack.
- The old website source code must be copied by the founder into `references/legacy-cyphr/` after removing secrets and private user data. That folder is gitignored and reference-only.
