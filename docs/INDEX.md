# Cypher 2.0 — Documentation Index

Read `AGENTS.md` first. Then use this index to find the relevant source of truth.

| File | Purpose | Status at pack creation |
|---|---|---|
| `PRODUCT_VISION.md` | Product vision, agreed features, exclusions, UX and open product rules | Working product baseline |
| `ENGINEERING_PLAYBOOK.md` | Coding standards, architecture principles, testing, security, AI workflow and handoff | Engineering baseline |
| `FILE_MANIFEST.md` | Required starter files, later-stage files and source-material boundaries | Starter pack inventory |
| `PROJECT_STATUS.md` | Verified current implementation status | Pre-development snapshot |
| `PROJECT_LOG.md` | Append-only task history | Initial documentation entry only |
| `ROADMAP.md` | Milestones, dependencies and exit gates | Proposed sequence |
| `ARCHITECTURE.md` | Current architecture and system boundaries | Proposed; requires audit/approval |
| `DATA_MODEL.md` | Conceptual entities/relationships; not production schema | Draft; requires schema design |
| `API_CONTRACTS.md` | Server/API contract template and required validation/permission rules | Pre-development template |
| `DESIGN_SYSTEM.md` | UX, rating and component design rules | Design direction only |
| `SECURITY.md` | Security, privacy, RBAC and content safety baseline | Requirements; implementation not verified |
| `TEST_STRATEGY.md` | Static, unit, integration, E2E and load testing | Proposed test strategy |
| `OPERATIONS_RUNBOOK.md` | Environment, deployment, backup, restore and incident procedures | Initial procedure; commands require verification |
| `INTEGRATIONS.md` | Music embeds, storage, hosting and external links | Integration requirements |
| `STACK_AND_COSTS.md` | Technology proposal, free tiers and upgrade triggers | Proposed stack; confirm after audit |
| `OPEN_DECISIONS.md` | Product/engineering decisions not yet approved | Active decision register |
| `AI_HANDOFF.md` | State for a new AI session/tool | Initial handoff |
| `decisions/ADR_TEMPLATE.md` | Template for new architecture decision records | Ready to copy when needed |
| `decisions/ADR-0001-STACK-AND-COSTS.md` | Proposed stack and cost decision record | Proposed; founder approval required |
| `prompts/ANTIGRAVITY_FIRST_AUDIT.md` | First task: inspect repository, no coding | Ready to use |
| `prompts/ANTIGRAVITY_SCAFFOLD_PROMPT.md` | Second task: create new app shell after audit approval | Use only after ADR approval |

## Reading order for a new coding agent

1. `AGENTS.md`
2. `docs/INDEX.md`
3. `docs/AI_HANDOFF.md`
4. `docs/PROJECT_STATUS.md`
5. `docs/PRODUCT_VISION.md`
6. `docs/ENGINEERING_PLAYBOOK.md`
7. `docs/ROADMAP.md`
8. Approved ADRs and the relevant domain documentation.
9. The last five entries in `docs/PROJECT_LOG.md`.

## Authority when documents conflict

1. Latest explicit founder decision recorded in an accepted ADR or `OPEN_DECISIONS.md`.
2. Confirmed decisions in `PRODUCT_VISION.md`.
3. `ENGINEERING_PLAYBOOK.md` for engineering process and safety.
4. Current verified implementation state in `ARCHITECTURE.md`, migrations and code.
5. Recommendations and historical source material.

Never silently resolve a conflict. Record it and ask the founder before a consequential change.
