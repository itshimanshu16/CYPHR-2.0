# CYPHER 2.0 — Engineering Playbook & AI Development Protocol

> **Document type:** Engineering operating manual, architecture guardrails, testing strategy, security baseline, repository documentation system and AI-agent handoff protocol  
> **Product:** Cypher 2.0  
> **Version:** 1.0 — Initial engineering baseline  
> **Prepared:** 26 December 2026  
> **Primary builder:** Solo founder using AI coding tools, primarily Antigravity  
> **Audience:** Founder, Antigravity, future AI coding agents, human developers and reviewers  
> **Status:** Working engineering standard. Technology-specific decisions must be recorded in Architecture Decision Records (ADRs) before implementation.

---

## 0. How to use this document

This document explains **how Cypher 2.0 must be built, tested, secured, documented, operated and handed over between AI tools**. It complements, but does not replace, the product specification:

- **Product source of truth:** `Cypher_2.0_Product_Vision_and_Requirements.md`
- **Engineering source of truth:** this document
- **Repository state source of truth:** `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/PROJECT_LOG.md` and the actual Git repository
- **Architecture decision source of truth:** `docs/decisions/ADR-*.md`

When these documents disagree:

1. Confirmed product decisions in the Product Vision document govern product scope.
2. This Engineering Playbook governs engineering process, quality, security and documentation.
3. An accepted ADR governs the specific technical decision it records, unless superseded by a newer accepted ADR.
4. The actual source code and database state describe what currently exists, not necessarily what is intended.
5. If the code, database, documentation and product specification disagree, do not silently pick one. Record the inconsistency, assess risk and ask the founder or propose a documented resolution.

### Requirement labels

Use these labels throughout the repository:

- **MUST:** Non-negotiable requirement.
- **SHOULD:** Strong default; deviation requires a reason recorded in the task log or ADR.
- **MAY:** Optional improvement.
- **CONFIRMED PRODUCT RULE:** Explicitly agreed product behaviour.
- **PROPOSED ENGINEERING DEFAULT:** Recommended until an ADR approves or replaces it.
- **OPEN DECISION:** Do not guess; record the question and block dependent irreversible work.

### Non-negotiable product boundaries

The engineering agent must preserve these product decisions:

- Cypher 2.0 is a Desi Hip Hop music discovery, ratings, reviews, public community and creator-opportunity platform.
- The platform must be understandable to casual listeners and newcomers to hip hop.
- Quick overall song rating is the primary rating action. Detailed rating and review actions are optional.
- Rating tags should sound like real audience reactions, not a formal music-critic checklist.
- Interactions are public and content-centred. Public comments and replies are allowed.
- **No direct messages, private inbox, private group chat or private project chat.**
- Editorial/news is deferred.
- Rap battle hosting/tournament functionality is excluded. A **Beef** archive is in scope as a different feature.
- Concerts/events are informational listings with external ticket links only; no in-platform ticket sales or ticketing engine.
- Merchandise is future scope, not an MVP dependency.
- The previous CYPHR show-rating website is a visual reference only. Do not recreate its show/episode product. Its structured-feedback approach may inspire optional advanced rating capabilities, but Cypher 2.0 has its own product requirements.

If a future AI suggests any excluded feature, it must reject the suggestion or label it as a future proposal and request explicit founder approval before adding it to scope.

---

# 1. The engineering mindset

## 1.1 Build like a careful solo maintainer

The project is being built by one primary founder with AI assistance. The system must therefore be easy to understand and maintain without depending on a large engineering team.

Priorities, in order:

1. Correctness and data integrity.
2. Security and user safety.
3. Clear architecture and maintainability.
4. A simple, understandable user experience.
5. Reliable performance.
6. Visual polish and additional features.
7. Premature optimisation only when measurements justify it.

Do not choose an impressive architecture merely because an AI suggests it. Prefer a small number of well-understood technologies, managed services where appropriate, clear module boundaries and a single deployable application until actual scale or operational needs justify a more complex design.

## 1.2 Recommended architecture principle: modular monolith

**PROPOSED ENGINEERING DEFAULT:** Start with a modular monolith, not microservices.

A modular monolith means:

- One main web application and deployment path.
- Clear feature/domain modules.
- Shared authentication, validation, permissions, database access and design system.
- Server-side operations for trusted business logic.
- A clearly defined boundary around external providers.
- Background jobs only when a real use case requires them.

Avoid:

- Microservices at the start.
- Multiple databases without a documented reason.
- Multiple frontend frameworks.
- Unnecessary event buses or message queues.
- Duplicated business logic in pages and components.
- Building a custom streaming platform.
- Building a custom chat system (private chat is excluded).

## 1.3 Technology selection must be deliberate

The old CYPHR documents and the uploaded README describe different project setups. Do not assume the current repository uses either stack. Before making technical changes, inspect the actual repository and record its current state.

An initial architecture review must compare suitable options for:

- Frontend and routing.
- Backend/server-side execution.
- Relational or document database.
- Authentication and account recovery.
- File/object storage.
- Search.
- Hosting and deployment.
- Logging, analytics and error tracking.
- Testing tools.

**PROPOSED ENGINEERING DEFAULTS (not yet locked):**

- Use TypeScript for application code where the selected framework supports it well.
- Prefer a relational database for the core catalogue and social relationships because artists, tracks, releases, credits, ratings, tags, comments, polls, reports and collaboration listings are connected records.
- Prefer a managed database/auth/storage provider if it reduces solo-maintenance burden and still provides clear data export, backup and security controls.
- Keep privileged validation and permission checks on the server.
- Use a mature component-based frontend and a small, reusable design system.
- Start with database-backed search; add a dedicated search service only when necessary.
- Use a managed error-monitoring and uptime solution when the first public beta is deployed.

Possible technologies may be evaluated, but **no vendor is approved by this playbook**. The chosen stack must be recorded in `docs/decisions/ADR-0001-technology-stack.md` before production implementation begins.

### Stack decision checklist

Evaluate each candidate on:

- Solo-founder learning and maintenance burden.
- Reliability and maturity.
- Security controls and access policies.
- Data export and backup options.
- Relational integrity and transaction support.
- Hosting and operational cost at low traffic.
- Cost and migration implications at growth.
- Documentation quality and community support.
- Compatibility with Antigravity and other coding agents.
- Testability and local development experience.
- Vendor lock-in and exit strategy.

Do not select a technology because it is fashionable, because an AI is familiar with it, or because it makes the first demo faster while making the real product harder to operate.

---

# 2. Repository documentation system — the memory of the project

The repository must contain enough information that a completely different AI tool or human developer can continue the work without relying on previous chat history.

## 2.1 Required repository structure

The exact source-code folders depend on the chosen stack, but the documentation layout below is the required baseline.

```text
cypher-2.0/
├── AGENTS.md                         # Cross-tool project instructions; read first
├── README.md                         # Human-facing project setup and overview
├── CHANGELOG.md                      # User-visible changes by release
├── .env.example                      # Variable names and safe placeholders only
├── .gitignore
├── docs/
│   ├── INDEX.md                      # Documentation map and reading order
│   ├── PRODUCT_VISION.md             # Copy/link the approved product specification
│   ├── ENGINEERING_PLAYBOOK.md       # This document
│   ├── PROJECT_STATUS.md             # Current verified implementation state
│   ├── ROADMAP.md                    # Milestones, dependencies and acceptance gates
│   ├── PROJECT_LOG.md                # Append-only record of every implementation task
│   ├── ARCHITECTURE.md               # Current architecture and important flows
│   ├── DATA_MODEL.md                 # Entities, relationships, constraints and indexes
│   ├── API_CONTRACTS.md              # API actions, inputs, outputs and error conventions
│   ├── DESIGN_SYSTEM.md              # Design tokens, typography, components and UX rules
│   ├── TEST_STRATEGY.md              # Test layers, commands and coverage expectations
│   ├── SECURITY.md                   # Threat model, security controls and review checklist
│   ├── OPERATIONS_RUNBOOK.md         # Local setup, deploy, rollback, backup and recovery
│   ├── INTEGRATIONS.md               # Spotify/YouTube/other providers and their limitations
│   ├── OPEN_DECISIONS.md             # Unresolved questions and owners/status
│   ├── AI_HANDOFF.md                 # Exact instructions for the next AI session/tool
│   ├── decisions/
│   │   ├── ADR-0001-technology-stack.md
│   │   ├── ADR-0002-database-and-data-access.md
│   │   └── ADR-0003-authentication-and-authorization.md
│   ├── releases/
│   │   └── RELEASE_TEMPLATE.md
│   └── incidents/
│       └── INCIDENT_TEMPLATE.md
├── .agents/
│   ├── rules/
│   │   ├── 01-product-boundaries.md
│   │   ├── 02-code-quality.md
│   │   ├── 03-security-and-data.md
│   │   ├── 04-testing-and-definition-of-done.md
│   │   └── 05-documentation-and-change-control.md
│   ├── workflows/
│   │   ├── start-task.md
│   │   ├── plan-feature.md
│   │   ├── implement-feature.md
│   │   ├── fix-bug.md
│   │   ├── change-database.md
│   │   ├── review-security.md
│   │   ├── run-regression.md
│   │   └── prepare-release.md
│   └── skills/                        # Optional task-specific skills
├── src/                               # Actual source; structure selected by stack
├── tests/                             # Automated test suites, if stack convention uses it
├── scripts/                           # Safe repeatable scripts; no secrets
├── database/                          # Migrations, seeds and policies if applicable
└── public/                            # Public static assets if applicable
```

The structure is a recommended target, not an instruction to create empty folders immediately. Create each document when the corresponding project stage begins. Never create placeholder documents that imply a control is implemented when it is not.

## 2.2 Root `AGENTS.md` is mandatory

`AGENTS.md` must be concise and point to the longer manuals. It should contain:

- Read `docs/INDEX.md` and all required project-state files before changing code.
- Respect confirmed product boundaries.
- Inspect the actual code before proposing changes.
- Plan first for non-trivial work.
- Make small, focused changes.
- Validate with tests, lint, type-check and build as applicable.
- Never expose secrets or weaken permissions to make a feature work.
- Update `PROJECT_LOG.md`, `PROJECT_STATUS.md` and relevant docs after every task.
- Never deploy, delete production data, run destructive migrations or modify production secrets without explicit founder approval.

Do not put the entire engineering manual in `AGENTS.md`. Keep always-on instructions short enough to be consistently useful. The full details belong in `docs/` and task-specific workflows.

## 2.3 Documentation maintenance rules

- `PROJECT_LOG.md` is append-only. Never rewrite history to make a task look cleaner.
- `PROJECT_STATUS.md` is a concise snapshot of what is verified today.
- `ROADMAP.md` describes what is planned, not what has been implemented.
- `ARCHITECTURE.md` describes the current system, not an aspirational future design.
- `DATA_MODEL.md` must match real migrations/schema and relevant access policies.
- ADRs record why an important choice was made and what alternatives were rejected.
- `OPEN_DECISIONS.md` holds unresolved product and technical questions.
- `AI_HANDOFF.md` must be updated at the end of substantial sessions so another tool can continue.
- `CHANGELOG.md` records user-visible changes, not every internal refactor.

Never mark a feature as complete because code was generated. Mark it complete only when the acceptance criteria and verification have passed.

---

# 3. Every task must be recorded

This is a core project rule. **Every implementation task, bug fix, refactor, dependency upgrade, schema change, configuration change and release preparation must have a written record.** Small tasks can use a compact log entry, but they must still be recorded.

## 3.1 Required task workflow

Before coding, the AI must:

1. Read `AGENTS.md`.
2. Read `docs/INDEX.md`.
3. Read `docs/PROJECT_STATUS.md` and the relevant section of `docs/ROADMAP.md`.
4. Read the relevant product requirements in `docs/PRODUCT_VISION.md`.
5. Read relevant `ARCHITECTURE.md`, `DATA_MODEL.md`, `API_CONTRACTS.md`, `SECURITY.md` and ADRs.
6. Read the last relevant entries in `PROJECT_LOG.md` and `AI_HANDOFF.md`.
7. Inspect Git status, current branch and existing uncommitted changes.
8. Inspect the actual files and call sites that will be affected.
9. State the intended change, files likely affected, data/security impact and validation plan.
10. Only then implement.

After coding, the AI must:

1. Run relevant automated tests.
2. Run lint, type-check and production build as available.
3. Inspect the final diff for accidental or unrelated changes.
4. Confirm no secrets, debug code, generated test data or unsafe permissions were introduced.
5. Update the task log and all relevant technical docs.
6. Update `PROJECT_STATUS.md` and `ROADMAP.md` if implementation state changed.
7. Update `AI_HANDOFF.md` for substantial tasks or session endings.
8. Report what passed, what failed, what was not tested and what remains.

## 3.2 `PROJECT_LOG.md` entry template

Use one entry per task. The log must be detailed enough that an unfamiliar developer can understand why a change happened.

```markdown
## TASK-YYYYMMDD-### — Short task title

- Date/time:
- AI tool/model (if known):
- Branch:
- Related roadmap milestone:
- Related requirement/issue:
- Risk: Low / Medium / High / Critical
- Status: Planned / In progress / Blocked / Complete / Reverted

### Objective
What problem or requirement is this task addressing?

### Existing behaviour inspected
What did the application do before the change? Which files and flows were inspected?

### Planned implementation
What will change, and what is deliberately not changing?

### Files changed
- `path/to/file` — reason for the change.

### Data/API/security impact
- Schema or migration:
- API contract:
- Permissions/security:
- External integrations:
- Backward compatibility:

### Tests and verification
- [ ] Unit tests:
- [ ] Integration tests:
- [ ] End-to-end/manual tests:
- [ ] Lint:
- [ ] Type-check:
- [ ] Production build:
- [ ] Security review:

Commands executed and exact results:

### Result
What works now? Include evidence, not assumptions.

### Known gaps / risks
Anything incomplete, unverified, flaky or deferred.

### Rollback / recovery
How can the change be safely reversed, if applicable?

### Next step
The next smallest useful task.
```

Do not fabricate tool results. If a test could not be run, write `NOT RUN` and explain why.

## 3.3 Work in small tasks

A task should ideally change one coherent behaviour or one foundation. Avoid requests such as “build the entire community system” in one implementation pass.

Prefer:

- Add a database table and migration for posts.
- Add server-side post creation validation.
- Add the public feed query and pagination.
- Add the post composer UI.
- Add replies and reply permissions.
- Add report/block controls.
- Add integration tests for the complete flow.

This makes failures easier to identify and makes it possible to stop, review and switch AI tools safely.

---

# 4. AI coding agent rules

## 4.1 Never assume the codebase

Before editing, inspect:

- `package.json` or equivalent project manifest.
- Lockfile and runtime versions.
- Current route structure.
- Existing design tokens and shared components.
- Existing database schema and migrations.
- Authentication and access-control implementation.
- Existing API/server actions.
- Existing tests and test commands.
- Environment variable usage.
- Build and deployment configuration.

Do not replace a functioning project structure because another template is easier for the model. Do not silently migrate frameworks, databases, routing systems or component libraries.

## 4.2 Plan before implementation

For a task that touches multiple files, persistent data, security, authentication, shared UI or a core user flow, create a short plan first.

The plan must include:

- User outcome.
- Acceptance criteria.
- Existing files/flows inspected.
- Proposed files to change or add.
- Data/API impact.
- Permission and security considerations.
- Tests to add or run.
- Rollback strategy for risky changes.

The AI must not broaden the scope without recording why and asking for approval when the change affects product direction, data model, cost, external services or security posture.

## 4.3 Minimal, focused changes

- Change only what is necessary for the task.
- Do not refactor unrelated files in the same task.
- Reuse the established design system and domain services.
- Avoid duplicate components and duplicate business logic.
- Do not add dependencies without checking whether an existing dependency can do the job.
- Before adding a library, check maintenance status, security advisories, bundle impact, licence and whether it is actually required.
- Do not make broad search-and-replace changes without reviewing all affected matches.
- Do not delete existing data structures or features without a migration and founder approval.

## 4.4 No fake implementations

The AI must not:

- Add non-functional buttons or links.
- Use hardcoded sample data in production screens while presenting it as live data.
- Simulate successful API responses when a real backend call is required.
- Use client-side checks as the only access control.
- Hide errors to make a demo appear successful.
- Add “coming soon” pages that look like completed features unless clearly labelled and approved.
- Claim that an integration works without testing the real provider flow.
- Claim that a feature is secure without verifying server-side permissions and relevant negative tests.

If a feature is intentionally mocked for a prototype, visibly label it as mock data and keep the mock separated from production services.

## 4.5 No speculative scope expansion

The AI must not independently introduce:

- Direct/private messages or an inbox.
- Private group chats or private project rooms.
- Rap battle hosting, tournament brackets or battle submission engines.
- News/editorial publishing in the current scope.
- In-platform ticket purchases or ticketing infrastructure.
- Merchandise checkout or e-commerce in the current MVP.
- Music hosting/streaming that bypasses provider restrictions or music rights.

Public posts, public comments, public replies, public collaboration listings and public content-linked discussion are allowed.

## 4.6 When the AI is unsure

- Search the repository and documentation first.
- If still uncertain, record the question in `OPEN_DECISIONS.md`.
- For low-risk presentation choices, follow existing design-system conventions.
- For product behaviour, money, personal data, permissions, schema, external-provider terms or destructive actions, do not guess.
- If the work can safely proceed around the unknown, implement only the independent portion and clearly state the blocker.

---

# 5. Architecture and code organisation rules

## 5.1 Domain-oriented modules

Organise code by product/domain responsibility, not by dumping everything into large generic folders. Adapt names to the selected framework, but preserve the separation.

Suggested domain areas:

- `auth` — authentication, sessions, account lifecycle.
- `users` — public user profiles, preferences, follows.
- `artists` — artist records, profiles, claims and verification.
- `catalog` — songs, releases, albums, credits, genres and providers.
- `ratings` — quick ratings, verdicts, reaction tags, aggregates.
- `reviews` — long-form opinions and useful sorting.
- `community` — posts, comments, replies, polls and feed queries.
- `collaborations` — creator profiles, public listings and public expressions of interest.
- `beefs` — rivalry records, sources, timelines, tracks and audience polls.
- `rankings` — score aggregation and chart queries.
- `events` — informational event records and external links, when approved.
- `moderation` — reports, blocks, content actions and audit trails.
- `admin` — protected management interfaces and administrative actions.
- `notifications` — in-app notifications, without introducing direct messaging.
- `integrations` — Spotify, YouTube, Apple Music and other provider adapters.

A module should own its business rules and expose clear services/contracts to other modules. Avoid circular dependencies.

## 5.2 Separation of responsibilities

Keep these responsibilities distinct:

- UI components render and collect user input.
- Forms perform client-side usability validation and show field errors.
- Server handlers/actions validate input again and enforce permissions.
- Domain services contain business rules.
- Data-access functions query or mutate persistent storage.
- External-provider adapters handle provider-specific requests and responses.
- Background jobs perform repeatable asynchronous work where required.

Do not put critical rating calculations, role checks, moderation logic or database mutations directly inside visual components.

## 5.3 Reusable design system

Create central design tokens for:

- Background and surface colours.
- Primary/secondary text.
- Accent colour and semantic status colours.
- Typography families and type scale.
- Spacing scale.
- Border radii and borders.
- Focus rings and interaction states.
- Responsive breakpoints.
- Motion and transition durations.

Do not scatter arbitrary hex codes, spacing values, font sizes or repeated styles throughout components. If a visual value is reused, use a token or shared component.

The design must preserve the product's premium, dark, editorial DHH identity while remaining readable and newcomer-friendly. Avoid overusing neon, gradients, glassmorphism, excessive cards, tiny text, hover-only interactions and decorative motion that makes the site harder to use.

## 5.4 Naming and readability

- Use descriptive names that explain purpose.
- Boolean variables should use `is`, `has`, `can` or `should` when appropriate.
- Functions should start with an action verb.
- One function should have one clear responsibility.
- Prefer readable code over clever one-liners.
- Use strict types; avoid `any` unless there is a documented reason and a safe boundary.
- Avoid giant components and files. Split by responsibility when a file becomes difficult to understand or test.
- Comments should explain why a non-obvious decision exists, not repeat what the code already says.

## 5.5 Error, loading, empty and success states

Every page or component that loads or mutates data must have appropriate states:

- Loading/skeleton state.
- Success state.
- Empty state with a useful next action.
- Error state with a safe retry or recovery path.
- Disabled/pending state during a mutation.
- Permission-denied state where relevant.

Never show an empty screen because an API failed. Do not expose stack traces, SQL errors, provider credentials or internal details to users.

---

# 6. Data architecture and database change control

## 6.1 Data integrity comes before convenience

Cypher 2.0 depends on connected records. A song must not accidentally point to the wrong artist; a rating must not be counted twice; a comment must remain attached to its intended content; a collaboration listing must not become editable by an unauthorised user.

Use database constraints and transactions where appropriate instead of relying only on frontend logic.

## 6.2 Core conceptual entities

The final schema must be designed in `docs/DATA_MODEL.md` and approved through ADRs. The conceptual model is expected to include:

- Users and roles.
- Public user profiles.
- Artist records and artist claims/verification.
- Releases/projects (album, EP, mixtape, etc.).
- Songs/tracks.
- Artist and contributor credits.
- External provider references and listening links.
- Ratings.
- Rating verdicts/reaction tags.
- Optional detailed rating attributes.
- Written reviews.
- Community posts.
- Comments and threaded replies.
- Reactions/likes.
- Follows.
- Bookmarks.
- Polls and poll votes.
- Creator profiles and skills.
- Public collaboration listings and expressions of interest.
- Beef records, participants, timeline events and linked tracks.
- Audience polls associated with beef pages.
- Reports, blocks and moderation actions.
- Notifications.
- Admin audit log.
- Events and external ticket links when that phase is approved.

This list is not permission to create every table at once. Build only the entities needed for the current milestone and record dependencies.

## 6.3 Database requirements

Where supported by the chosen database:

- Use primary keys and foreign keys.
- Add unique constraints for records that must be unique.
- Add check constraints for score ranges and valid statuses.
- Store timestamps consistently (UTC in storage; localise in the UI).
- Index frequent lookup, sort and filter columns.
- Use transactions for multi-record operations that must succeed or fail together.
- Use pagination for feeds, comments, search results and catalogue listings.
- Avoid unbounded reads and unbounded nested collections.
- Avoid storing derived counts that can drift unless the update mechanism is reliable and documented.
- Keep a source-of-truth record for important aggregates.
- Define deletion, retention and soft-delete behaviour for user-generated content.

## 6.4 Migrations are mandatory

Never manually change a production schema without a versioned migration.

A schema change must include:

1. Updated `docs/DATA_MODEL.md`.
2. A migration file or provider-equivalent versioned schema change.
3. Updated generated types or schema validation where applicable.
4. Updated access policies/row-level security rules.
5. Tests for constraints and permission boundaries.
6. A backfill plan if existing records need conversion.
7. A rollback or forward-recovery plan.
8. A project-log entry.

Do not delete or rename a production column/table in the same step that deploys code assuming it no longer exists unless a safe expand-and-contract migration plan has been tested.

## 6.5 Safe expand-and-contract migration pattern

For a risky schema evolution:

1. Add the new field/table without removing the old one.
2. Deploy code that can read the old and new representation if needed.
3. Backfill existing records using an idempotent script.
4. Verify record counts and data consistency.
5. Switch reads/writes to the new representation.
6. Monitor errors and data quality.
7. Remove the old representation only in a later approved migration.

Do not run destructive migrations against production without an explicit backup and founder approval.

## 6.6 Seeds and test data

- Separate development/test seed data from production data.
- Use clearly identifiable test accounts and test records.
- Never inject fake ratings, reviews or comments into the live public catalogue.
- Do not use real people's personal information in synthetic accounts.
- Keep seeding scripts repeatable and safe to rerun.
- Test data must be removable without touching real data.

---

# 7. Security and privacy baseline

Security is a product requirement, not a final polishing phase. Every feature must be designed with permissions and abuse cases from the start.

## 7.1 Threat model

Assume attackers or abusive users may try to:

- Read another user's private account data.
- Change their own role or become an admin.
- Rate the same song repeatedly using multiple requests.
- Manipulate rating totals or public polls.
- Submit spam, abusive comments or malicious links.
- Impersonate artists or creators.
- Upload malicious, oversized or unsupported files.
- Exploit insecure direct object references (IDOR).
- Bypass moderation, rate limits or feature restrictions.
- Abuse external API credentials.
- Trigger expensive database queries or service calls.
- Steal a session from an insecure device or browser context.
- Inject script/HTML into comments, bios, artist descriptions or other user-generated text.

## 7.2 Authentication

- Use a mature authentication provider or a well-maintained framework implementation.
- Do not invent custom password storage or cryptography.
- Use secure session handling.
- Protect account recovery and email-change flows.
- Apply appropriate session expiration and revocation.
- Require stronger protection for admin accounts; MFA should be enabled where supported.
- Keep authentication separate from public artist records.
- Do not treat a user-submitted email address or profile name as proof of artist identity.

Whether anonymous visitors can browse, and whether a user must sign in before rating, must be recorded in an ADR/product decision. A recommended default is public browsing and authenticated participation, but the founder must approve it.

## 7.3 Authorization and roles

Authorization must happen on the server or in database policies—not just by hiding a button.

- Default to deny.
- Check permissions for every read/write action involving protected data.
- Never trust a role, user ID, price, score, status or ownership value supplied by the browser.
- Do not rely on a frontend environment variable or local storage to determine administrator access.
- Create explicit role permissions for Super Admin, Admin, Moderator, Editor and Catalogue Manager if those roles are adopted.
- Log sensitive administrative actions.
- Test unauthorised access, not just successful access.

If the selected database supports row-level security or equivalent policies, apply and test it for all user-accessible tables. Server-side code must not bypass policies casually. Any privileged service credential must remain server-only and be tightly scoped.

## 7.4 Input validation and output safety

- Validate every mutation on the server.
- Use schema validation at API boundaries.
- Enforce maximum lengths, allowed formats and enumerated statuses.
- Normalise URLs and reject unsafe schemes.
- Escape/encode user text when rendering.
- Do not render user-submitted HTML as trusted markup.
- Protect against cross-site scripting (XSS), SQL/NoSQL injection, command injection, path traversal and request forgery.
- Use parameterised database access or safe ORM/query APIs.
- Validate IDs and ownership at every server boundary.

## 7.5 Rate limiting and abuse protection

Apply sensible rate limits to:

- Login and recovery attempts.
- Rating submission and rating edits.
- Poll votes.
- Post/comment creation.
- Follow/unfollow actions.
- Collaboration listing creation and expressions of interest.
- Reports and moderation actions.
- Search endpoints and expensive queries.

Add duplicate-submission protection and idempotency where appropriate. Rate limits should consider authenticated user identity and other signals, without storing unnecessary personal data.

## 7.6 User-generated content moderation

Minimum moderation controls before public beta:

- Report a post, comment, review, profile, collaboration listing and beef-related contribution.
- Block or mute users where the product supports it.
- Remove or hide content with a reason.
- Suspend or restrict abusive accounts.
- Review reports in an admin queue.
- Record who took a moderation action and when.
- Provide clear community rules and a way to appeal serious moderation decisions.
- Protect users from repeated harassment in public replies.

Constructive criticism of music is permitted; threats, targeted harassment, doxxing, hate, impersonation and spam are not.

## 7.7 File uploads

If uploads are enabled for avatars, portfolios or collaboration samples:

- Define allowed file types and MIME checks.
- Enforce file-size and dimensions limits.
- Use generated storage names; do not trust user filenames as paths.
- Store files in private/public buckets according to purpose.
- Use signed URLs for restricted files.
- Prevent executable content from being served as an application origin.
- Consider malware scanning for files shared with other users.
- Verify the user is authorised to upload to the target record.
- Provide deletion and retention rules.
- Do not accept music uploads for public playback until copyright, moderation and storage policy are defined.

## 7.8 Secrets and environment variables

- Never commit API keys, private tokens, service-role keys, OAuth secrets, database passwords or signing keys.
- Keep `.env.example` limited to variable names and safe placeholder values.
- Add real environment files to `.gitignore`.
- Use the hosting provider's secret manager for production credentials.
- Rotate any credential that is accidentally exposed.
- Separate public client configuration from privileged server secrets.
- Never prefix a secret with a public/client-exposed environment variable convention.

## 7.9 Privacy and data minimisation

- Collect only data required for the product.
- Explain why profile, creator and portfolio information is public.
- Do not expose private email addresses or phone numbers by default.
- Provide account deletion/deactivation and data export planning.
- Define what happens to public reviews and comments when a user leaves.
- Establish data-retention rules for logs, reports and uploaded files.
- Keep analytics privacy-conscious and avoid unnecessary tracking.
- Do not store private messaging data because private messaging is not part of the product.

## 7.10 External music and content rights

- Use official embeds, APIs and links as permitted by each provider.
- Respect provider branding, attribution, playback and API terms.
- Do not scrape, rip, proxy or store copyrighted audio without permission.
- Do not assume an external music URL grants permission to reproduce cover art, lyrics or audio.
- Require appropriate rights/permission for artist-uploaded audio snippets or artwork.
- Provide reporting and takedown processes for disputed material.
- Store provider IDs and links, not copied media, unless the platform has a clear legal right to store it.
- Record provider limitations and implementation details in `docs/INTEGRATIONS.md`.

## 7.11 Beef archive: accuracy and safety

Beef pages can create legal, reputational and moderation risks. The feature must:

- Distinguish documented facts, direct public statements, media reports, artist lyrics and fan interpretation.
- Include source links for major timeline claims.
- Clearly label allegations and disputed claims as such.
- Avoid inventing motives or presenting speculation as fact.
- Avoid doxxing, threats or personal/private information.
- Allow reporting of inaccurate or abusive content.
- Show audience-support poll results as the opinions of participating users, not as proof of who is correct.
- Keep moderator review available for high-risk submissions.

---

# 8. Testing strategy — do not trust generated code without verification

A feature is not complete merely because it renders in the browser. It must work correctly, handle failure, protect data and remain usable on supported devices.

## 8.1 Required test layers

### A. Static checks

- Formatting.
- Linting.
- Type checking.
- Build compilation.
- Dependency audit/security check where available.

### B. Unit tests

Test pure business rules in isolation:

- Rating validation and score ranges.
- Verdict/tag selection limits.
- Rating aggregation.
- Feed sort/filter rules.
- Permission predicates.
- Poll vote rules.
- Beef timeline ordering.
- Collaboration listing validation.
- Provider URL parsing/normalisation.

### C. Integration tests

Test real boundaries with a test database or controlled test services:

- User creates/edits a rating.
- Duplicate rating attempts are rejected or update the existing rating according to the approved rule.
- Rating aggregates update correctly.
- User creates a post and another user replies.
- Unauthorised user cannot edit/delete someone else's content.
- Moderator can hide reported content; ordinary users cannot perform moderator actions.
- Admin catalogue changes persist and appear on public pages.
- External provider failure does not break the song page.
- Database constraints prevent invalid states.

### D. End-to-end tests

Test complete user journeys in a browser:

1. Guest visits homepage and explores music.
2. Guest opens a song and sees its metadata and current community rating.
3. User signs in and submits a quick rating.
4. User adds an optional verdict/reaction tag.
5. User edits their rating without creating an accidental duplicate.
6. User writes a review and sees it on the song page.
7. User creates a public post linked to a song.
8. Another user replies publicly.
9. User reports inappropriate content.
10. Moderator reviews the report and applies an action.
11. Admin adds or edits an artist/song/release.
12. Creator publishes a public collaboration listing and another creator expresses interest through the approved public mechanism.
13. User explores a beef page, timeline and linked tracks.
14. User opens an event's external ticket link when the events feature is implemented.

### E. Manual exploratory testing

AI agents must also inspect the application visually and interact with it. Automated tests cannot replace checking whether a new listener understands the page.

Check:

- Desktop and mobile layouts.
- Keyboard navigation.
- Focus visibility.
- Screen-reader labels for important controls.
- Text contrast and readable type sizes.
- Long names and missing artwork.
- Empty, slow, offline and error states.
- Browser refresh on nested routes.
- Back/forward navigation.
- Duplicate clicks and slow network responses.
- Forms with empty, malformed and unusually long inputs.

## 8.2 Tests required for every feature

Each feature's acceptance criteria must include:

- Happy path.
- Validation failure.
- Unauthenticated access.
- Unauthorised access.
- Empty state.
- Loading state.
- Backend/provider failure.
- Mobile layout.
- Duplicate submission or retry behaviour where relevant.
- Accessibility basics.

## 8.3 Rating-specific test plan

Rating is core product functionality and requires special care.

Test:

- Only allowed overall score values can be submitted.
- The UI makes the 1–10 scale understandable.
- A user can rate without selecting tags or writing a review.
- Optional reaction tags do not block submission.
- Detailed rating attributes are optional and hidden until requested.
- One user's repeated submission follows the approved update rule.
- The aggregate and count update correctly.
- A rating cannot be submitted for a nonexistent or unpublished song if publication is required.
- A user cannot submit on behalf of another user.
- Concurrent submissions do not corrupt counts.
- Deleted/hidden/invalidated ratings are handled correctly in aggregates.
- Low sample sizes are labelled clearly.
- Suspicious voting does not silently manipulate rankings.
- The displayed score is reproducible from the stored source records or a verified aggregate process.

Do not add complex rating weighting without an ADR, clear explanation, tests and an approved product reason. Start with a transparent calculation and improve it only when real data shows a problem.

## 8.4 Community and public interaction test plan

- Users can comment and reply publicly on supported content.
- Replies remain attached to the correct parent and content record.
- The UI makes public visibility clear before submission.
- No private messaging route, inbox, DM API or hidden private-chat model is introduced.
- Deleted/hidden parent comments do not orphan replies unexpectedly.
- Pagination handles active feeds without duplicate or missing records.
- Spam limits work without blocking normal participation.
- Reports and blocks behave consistently.

## 8.5 Collaboration test plan

- Public creator profiles render correctly.
- Creator skills and availability can be edited only by the owner or authorised staff.
- Listings have valid roles, descriptions, status and closing dates if used.
- Users cannot impersonate the listing owner.
- Public interest/application records are visible only according to the approved workflow.
- Contact information is not accidentally exposed.
- No private project chat is added.
- Expired/closed listings cannot accept new interest unless the product rules permit it.

## 8.6 Beef feature test plan

- Timeline events sort chronologically with timezone handling.
- Every linked track points to the correct song record.
- A beef record can include multiple artists and tracks.
- Source links are retained for factual timeline entries.
- Audience polls enforce the approved one-vote/update rule.
- Poll results are clearly labelled as participant opinion.
- Moderation/report flow applies to claims and comments.
- Missing or disputed information is labelled rather than silently invented.

## 8.7 Performance testing

At each major milestone, check:

- Initial page load and largest content rendering.
- Image sizes and responsive formats.
- Lazy loading for long lists and below-the-fold content.
- Database query count and response time.
- Pagination rather than loading entire collections.
- Avoiding unnecessary real-time subscriptions.
- Caching rules for public catalogue data.
- Bundle size and code splitting.
- Slow-network behaviour.

Do not optimise based on guesses. Measure and record the bottleneck first.

## 8.8 Test data and test environments

Maintain separate environments:

- **Local/development:** developer-only data and test accounts.
- **Staging/preview:** production-like configuration with synthetic or approved test data.
- **Production:** real users and real records.

Production must never be the default target for test scripts. Scripts that write or delete records must require an explicit environment and should refuse to run against production unless a separate, approved administrative procedure is used.

## 8.9 Required project commands

The exact commands depend on the selected stack. The project should expose consistent scripts or documented equivalents for:

```bash
# Examples; implement the equivalents for the chosen stack.
format
lint
typecheck
test
test:unit
test:integration
test:e2e
build
audit
```

Do not leave undocumented commands or tell future agents to guess how validation is run. Put the exact working commands in `README.md`, `docs/TEST_STRATEGY.md` and `AGENTS.md` where appropriate.

---

# 9. Continuous integration and release gates

## 9.1 Git workflow

- Initialise Git before significant implementation if not already initialised.
- Keep the main branch deployable.
- Use short-lived feature branches for meaningful changes.
- Commit small, coherent changes.
- Use clear commit messages, e.g. `feat(ratings): add quick rating submission`.
- Do not commit generated secrets, local databases, private user data or build artefacts unless intentionally required.
- Review `git diff` before each commit.
- Do not overwrite or discard the founder's uncommitted work.
- Avoid force-pushes and history rewrites unless explicitly approved.

## 9.2 Automated CI pipeline

Every pull request or equivalent change review should run:

1. Dependency installation from the lockfile.
2. Formatting check.
3. Lint.
4. Type check.
5. Unit tests.
6. Integration tests that can run safely in CI.
7. Production build.
8. Dependency/security scan where configured.
9. Migration validation where supported.

End-to-end tests should run at least on release candidates and on changes to critical user journeys. CI must fail on required checks; do not bypass failures to merge a feature.

## 9.3 Release checklist

Before every production release:

- [ ] Product acceptance criteria pass.
- [ ] Relevant unit, integration and end-to-end tests pass.
- [ ] Lint, type-check and production build pass.
- [ ] Security review completed for authentication, permissions, input handling and migrations touched.
- [ ] No secrets or debug-only shortcuts in the diff.
- [ ] Database migrations reviewed and tested on staging.
- [ ] Backup is current and restore procedure is known for high-risk releases.
- [ ] Environment variables are configured for the target environment.
- [ ] External provider configuration and redirect URLs are correct.
- [ ] SEO metadata, error states and responsive behaviour checked where relevant.
- [ ] Monitoring and error alerts are active.
- [ ] Changelog and release notes updated.
- [ ] Project status and roadmap updated.
- [ ] Rollback/forward-recovery plan documented.
- [ ] Founder explicitly approves production deployment.

Do not allow an AI agent to publish to production simply because it completed code generation. Production deployment is a separate approval gate.

## 9.4 Rollback and recovery

For each release, know:

- What application version was deployed.
- What migrations ran.
- Whether the application can roll back independently of the schema.
- Whether the migration is reversible or requires a forward fix.
- How to restore data from backup.
- What user-visible behaviour might be affected.

Never assume rolling back application code also rolls back database changes.

---

# 10. Change-impact map — what an AI must inspect before editing

When a developer changes a particular area, it must inspect the connected systems below. The filenames are examples from the required documentation structure; actual source paths must be added to `docs/ARCHITECTURE.md` once implemented.

| Requested change | Required docs to inspect | Source areas to inspect | Must also test |
|---|---|---|---|
| Global navigation/layout | `DESIGN_SYSTEM.md`, `PROJECT_STATUS.md`, `ROADMAP.md` | App shell, route config, responsive layout, shared components | All major routes, mobile/desktop, keyboard navigation |
| Song page layout | `PRODUCT_VISION.md`, `DESIGN_SYSTEM.md`, `API_CONTRACTS.md`, `DATA_MODEL.md` | Song route, song service, credits, provider embeds, rating/review components | Metadata, missing artwork, provider outage, rating/review links |
| Rating scale/logic | Product spec, `DATA_MODEL.md`, `API_CONTRACTS.md`, `SECURITY.md`, rating ADR | Rating schema, services, aggregate queries, validators, admin tools, rankings | Duplicate votes, edits, concurrent writes, aggregate accuracy, abuse |
| Reaction tags/verdicts | Product spec, `DESIGN_SYSTEM.md`, `DATA_MODEL.md` | Tag definitions, UI selector, API validation, aggregate calculations, admin taxonomy | Optional flow, selection limits, disabled tags, historic tag values |
| Artist/catalogue fields | `DATA_MODEL.md`, `ARCHITECTURE.md`, relevant ADRs | Artist/release/song tables, credits, search, admin forms, public pages | Existing record compatibility, duplicates, search and cross-links |
| Community post/comment | Product spec, `API_CONTRACTS.md`, `SECURITY.md`, `DATA_MODEL.md` | Feed, comment tree, permissions, moderation, notifications | Public visibility, owner checks, spam, reports, pagination |
| Collaboration listings | Product spec, `SECURITY.md`, `DATA_MODEL.md`, `API_CONTRACTS.md` | Creator profiles, listing CRUD, interest/application flow, moderation | Visibility, ownership, expired listings, privacy; no DM regressions |
| Beef page/timeline | Product spec, `SECURITY.md`, `DATA_MODEL.md`, `INTEGRATIONS.md` | Beef model, linked tracks/artists, source links, polls, moderation | Timeline order, factual-source fields, poll rules, harmful content |
| Authentication/session | `SECURITY.md`, auth ADR, `API_CONTRACTS.md` | Auth provider, callbacks, middleware, protected routes, user model | Login/logout/recovery, session expiry, privilege escalation, IDOR |
| Role/admin permissions | `SECURITY.md`, ADRs, `DATA_MODEL.md` | Server guards, policies, admin actions, audit log | Unauthorised read/write tests for every role |
| Database/schema changes | `DATA_MODEL.md`, `ARCHITECTURE.md`, `SECURITY.md`, ADRs, `OPERATIONS_RUNBOOK.md` | Migrations, constraints, indexes, generated types, policies, seed scripts | Migration up/down or recovery, backfill, data integrity, access policies |
| External provider integration | `INTEGRATIONS.md`, `SECURITY.md`, provider ADR | Provider adapter, URL parser, environment variables, page fallback | Invalid URL, revoked key, quota limit, provider outage, terms compliance |
| File uploads | `SECURITY.md`, `DATA_MODEL.md`, `OPERATIONS_RUNBOOK.md` | Storage policy, upload route, metadata, file viewer | Wrong MIME, oversized file, malicious names, unauthorised access |
| Search/rankings | `DATA_MODEL.md`, `API_CONTRACTS.md`, `TEST_STRATEGY.md` | Search query, indexes, aggregate service, filters, pagination | Relevance, sorting, empty results, low sample, performance |
| Analytics/tracking | `SECURITY.md`, `PRODUCT_VISION.md`, privacy decision | Event definitions, consent/settings, analytics SDK | No secrets/PII leakage, duplicate events, privacy settings |
| UI styling/design tokens | `DESIGN_SYSTEM.md` | Tokens, component library, affected screens, responsive rules | Visual regression, contrast, focus, reduced motion, dark surfaces |
| Dependency upgrade | `ARCHITECTURE.md`, `TEST_STRATEGY.md`, security notes | Manifest, lockfile, all impacted imports/config | Full suite, build, bundle, vulnerability/compatibility check |
| Deployment/environment | `OPERATIONS_RUNBOOK.md`, `SECURITY.md`, `INTEGRATIONS.md` | CI, hosting config, variables, database connection, redirects | Staging deploy, smoke tests, logs, rollback readiness |

If a file path has not yet been documented, search the repository for the relevant function, schema, route or component and update `ARCHITECTURE.md` with the discovered path after the task.

---

# 11. Feature implementation gates and suggested order

The product roadmap is defined in the Product Vision document. This section translates its dependencies into engineering gates. The order may be adjusted only with a documented dependency reason.

## Gate 0 — Repository and product audit

**Goal:** Know what already exists before replacing or extending it.

- Inspect repository and Git history.
- Confirm framework, package manager, runtime, database, auth, deployment and current routes.
- Identify unused/duplicate code and existing working functionality.
- Review the previous CYPHR code only for components worth retaining visually or technically; do not assume the old show-specific feature structure belongs in Cypher 2.0.
- Create the documentation system and root agent instructions.
- Record existing risks, missing tests and migration needs.

**Exit gate:** The founder approves the stack and architecture direction through ADRs; baseline build and current known failures are recorded.

## Gate 1 — Application foundation

- Design tokens and shared layout.
- Routing and error boundaries.
- Backend connection and server-only secret handling.
- Environment separation.
- Logging/error monitoring baseline.
- CI checks.
- Documentation and test commands.

**Exit gate:** Clean build, static checks and baseline tests pass; no production data dependency is required to run locally.

## Gate 2 — Identity, roles and admin foundation

- Authentication and account lifecycle.
- Public user profile basics.
- Authorisation and server-side permission checks.
- Admin roles and audit trail.
- Moderation report queue foundation.

**Exit gate:** Negative permission tests prove users cannot gain admin privileges or modify other users' data.

## Gate 3 — Music catalogue and administration

- Artists.
- Releases/projects.
- Songs/tracks.
- Contributor credits.
- External listening references.
- Catalogue search/filter basics.
- Admin CRUD and duplicate prevention.

**Exit gate:** Admin can create and manage catalogue records; users can browse accurate artist, release and song pages; referential integrity tests pass.

## Gate 4 — Song rating and review engine

- Quick overall rating.
- One rating per user per song under the approved rule.
- Optional human-language verdict/reaction tags.
- Optional detailed dimensions.
- Optional written review.
- Rating aggregate and distribution.
- Moderation and abuse controls.

**Exit gate:** A casual user can understand and submit a rating quickly; all rating correctness and abuse tests pass; aggregate is verified against source data.

## Gate 5 — Public community

- Public feed.
- Posts linked to music/artist pages.
- Likes/reactions.
- Public comments and replies.
- Polls if approved.
- Follow/bookmark behaviour if approved.
- Report/block/moderation workflows.

**Exit gate:** Public interaction works and no direct/private messaging has been introduced; moderation tools work.

## Gate 6 — Artist and creator ecosystem

- Artist profiles and discographies.
- Creator profiles and portfolios.
- Collaboration listings.
- Public expressions of interest/application mechanism.
- Clear listing status and moderation.

**Exit gate:** Creators can be discovered and opportunities can be expressed publicly without private messaging or unintended contact-data disclosure.

## Gate 7 — Beef archive and rankings

- Beef records and participants.
- Verified/documented origins and timeline.
- Linked tracks and artist pages.
- Audience support poll(s).
- Public discussion.
- Rankings and charts with transparent definitions and sample-size information.

**Exit gate:** Timeline/source handling, polling integrity and ranking calculations are tested; rumour and factual claims are clearly distinguished.

## Gate 8 — Public beta hardening

- Accessibility review.
- Performance review.
- Abuse/security review.
- Backup and restore rehearsal.
- Monitoring and alerting.
- Production smoke tests.
- Privacy, terms, community rules and takedown process review.
- Founder acceptance testing with real use cases.

**Exit gate:** All launch-blocking defects are resolved; release checklist completed and founder approves beta.

## Later scope — Events, editorial, merchandise

- Events/concert directory: informational pages and external ticket links only.
- Editorial/news: deferred until explicitly approved.
- Merchandise: future scope.
- Built-in ticketing: excluded unless the founder changes the product boundary.
- Direct messaging: excluded unless the founder changes the product boundary.
- Rap battle platform: excluded; Beef archive remains a separate content feature.

---

# 12. Definition of Done

A task is complete only when all applicable checks below are satisfied.

## Product correctness

- [ ] The requested user outcome works.
- [ ] Acceptance criteria are met.
- [ ] Product scope and boundaries are preserved.
- [ ] No placeholder behaviour is presented as real functionality.

## Code quality

- [ ] Code follows existing conventions.
- [ ] Business logic is not duplicated unnecessarily.
- [ ] Types and validation are appropriate.
- [ ] No unrelated changes are mixed in.
- [ ] Errors are handled safely.

## Data and security

- [ ] Server-side validation is present.
- [ ] Authorisation checks are present and tested.
- [ ] Schema/migrations/policies are updated if needed.
- [ ] Sensitive data and secrets remain protected.
- [ ] Abuse/rate-limit requirements are considered.

## User experience

- [ ] Loading, empty, success and error states exist where applicable.
- [ ] Mobile and desktop are checked.
- [ ] Keyboard/focus behaviour is reasonable.
- [ ] Labels and user-facing language are understandable to newcomers.
- [ ] No critical action depends only on hover.

## Testing and build

- [ ] Relevant unit tests pass.
- [ ] Relevant integration tests pass.
- [ ] Relevant end-to-end/manual tests pass.
- [ ] Lint passes.
- [ ] Type check passes.
- [ ] Production build passes.
- [ ] Any test not run is explicitly disclosed.

## Documentation and traceability

- [ ] `PROJECT_LOG.md` entry added.
- [ ] `PROJECT_STATUS.md` updated when state changes.
- [ ] `ROADMAP.md` updated when milestone progress changes.
- [ ] Architecture/data/API/security/design docs updated if affected.
- [ ] ADR created/updated for significant technical decisions.
- [ ] `AI_HANDOFF.md` updated if another agent may need to continue.

---

# 13. Operational safety and maintenance

## 13.1 Environments

Maintain clear separation between development, staging and production. Each environment should have separate credentials and data stores where the provider supports it.

- Development is for frequent experimentation.
- Staging is for production-like verification.
- Production is for real users and data.

Never copy real production personal data into development unless a documented, lawful, minimised and protected process explicitly allows it. Prefer synthetic data.

## 13.2 Backups

Before public beta:

- Confirm automated database backups are enabled.
- Understand backup frequency and retention.
- Know how to restore a backup.
- Perform a restore rehearsal in a non-production environment.
- Document file-storage backup/export separately from database backup.
- Record recovery point and recovery time expectations.

A backup that has never been restored is not a verified recovery plan.

## 13.3 Monitoring and logging

Track at minimum:

- Application exceptions.
- Failed server actions/API requests.
- Authentication failures and suspicious patterns.
- Database errors and slow queries.
- External provider failures and quota errors.
- Storage/upload failures.
- Deployment health.
- Key product funnel events, without excessive personal tracking.

Logs must not contain passwords, tokens, full payment details, private credentials or unnecessary personal data. Use correlation/request IDs where practical.

## 13.4 Cost controls

As a solo founder, unexpected service costs are a risk.

- Set billing alerts and provider usage limits where available.
- Avoid unbounded database reads and uncontrolled polling.
- Paginate feeds and comments.
- Optimise image sizes and cache public content.
- Avoid expensive AI calls on every page view.
- Add quotas/rate limits to user-generated operations.
- Track storage and bandwidth growth.
- Do not introduce a paid third-party service without recording its purpose, free-tier limits, expected cost and fallback.

## 13.5 Dependency maintenance

- Keep the lockfile committed.
- Upgrade dependencies in small, reviewable changes.
- Read release notes for major upgrades.
- Run tests and build after upgrades.
- Review security advisories.
- Remove unused packages.
- Avoid abandoned packages for authentication, cryptography, database access or file handling.

## 13.6 Incident handling

When a production issue occurs:

1. Record an incident in `docs/incidents/`.
2. Identify impact and affected users/data.
3. Stop further damage before attempting a broad fix.
4. Preserve relevant logs without exposing secrets.
5. Decide whether rollback or a forward fix is safer.
6. Restore data only from a verified procedure.
7. Verify recovery with targeted tests and smoke tests.
8. Record root cause, contributing factors and prevention actions.
9. Update tests and documentation so the same failure is less likely to recur.

Do not delete evidence or hide a known issue from the project log.

---

# 14. Antigravity setup and cross-tool compatibility

## 14.1 Keep the rules in the repository

Do not rely only on instructions stored inside the Antigravity application or a single chat. Commit project rules and documentation into Git so that another machine or AI tool can read them.

Google Antigravity's current documentation describes workspace rules through `AGENTS.md`, `GEMINI.md` and `.agents/rules/*.md`, and supports reusable workflows under its customization system. These capabilities can be used to make the AI follow project-specific rules, but the repository documentation remains the portable source of truth.

Official references:

- Rules: https://antigravity.google/docs/rules/
- Customization discovery: https://antigravity.google/docs/customization-discovery/
- Workflows: https://antigravity.google/docs/ide/workflows/
- Getting started: https://antigravity.google/docs/getting-started/

Antigravity behaviour and file discovery may evolve. Re-check official documentation if the interface or supported paths change.

## 14.2 Suggested Antigravity workspace rules

Create short rule files directly in `.agents/rules/` (not nested several folders deep unless the tool's current discovery documentation says otherwise):

- `01-product-boundaries.md` — Product scope, exclusions and rating UX.
- `02-code-quality.md` — Small changes, types, modules, naming and error handling.
- `03-security-and-data.md` — Server-side validation, permissions, migrations and secrets.
- `04-testing-and-definition-of-done.md` — Test requirements and release gates.
- `05-documentation-and-change-control.md` — Required reading and log updates.

The exact text should mirror this playbook. Avoid having conflicting instructions in `AGENTS.md`, `GEMINI.md`, global rules and workspace rules. If there is a conflict, stop and reconcile it explicitly.

## 14.3 Suggested Antigravity workflows

Create reusable Markdown workflows for:

- `/start-task` — Read required docs, inspect repository and report current state.
- `/plan-feature` — Produce acceptance criteria, impact map, plan and tests before coding.
- `/implement-feature` — Implement one approved task and follow the Definition of Done.
- `/fix-bug` — Reproduce, isolate, fix, add regression test and document.
- `/change-database` — Review dependencies, create migration, update policies, test and document.
- `/review-security` — Review auth, permissions, validation, data exposure and abuse cases.
- `/run-regression` — Execute the test matrix for affected user journeys.
- `/prepare-release` — Run release gates and prepare notes; do not deploy without approval.

Workflows are task procedures; rules are persistent constraints. Keep them separate.

## 14.4 Switching to another AI tool

When changing from Antigravity to another AI coding tool:

1. Open the same Git repository root.
2. Provide `AGENTS.md` first.
3. Provide `docs/INDEX.md` and `docs/AI_HANDOFF.md`.
4. Provide `PROJECT_STATUS.md`, `ROADMAP.md` and the last relevant `PROJECT_LOG.md` entries.
5. Provide the relevant product, architecture, data model, security and ADR documents.
6. Ask the new tool to inspect the real repository and compare it with the documentation before editing.
7. Ask it to report discrepancies and propose a plan.
8. Continue from the next incomplete task; do not repeat completed work or invent a new architecture.

Do not rely on a previous AI's chat memory. The repository must explain the project state.

---

# 15. AI handoff protocol

At the end of every substantial work session, update `docs/AI_HANDOFF.md` using this template.

```markdown
# AI Handoff — Cypher 2.0

- Updated at:
- Current branch:
- Last completed task ID:
- Current roadmap milestone:
- Overall project state: Planning / Foundation / MVP / Beta / Production

## Verified working features
List only features confirmed to work in the current codebase.

## Current architecture
Summarise actual framework, database, auth, hosting and important module boundaries.

## Current task in progress
What is partially implemented? What files are involved?

## Last verification results
List exact commands and pass/fail results. Do not claim unrun tests passed.

## Known bugs and risks
List open defects, migrations, security concerns and technical debt.

## Important recent decisions
Link to the relevant ADRs and product decisions.

## Next exact task
State the smallest next task, acceptance criteria and files/docs the next AI should inspect.

## Do not do
List immediate blockers, excluded features and dangerous operations requiring founder approval.
```

A handoff document must be updated from the repository's actual state. Do not write a speculative plan as though it is completed work.

---

# 16. Standard prompts for the founder to use with coding agents

These prompts are designed to work with Antigravity or another repository-aware coding assistant. Replace bracketed placeholders.

## 16.1 Start a new AI session

```text
You are working on Cypher 2.0. Before making any change, read AGENTS.md, docs/INDEX.md, docs/AI_HANDOFF.md, docs/PROJECT_STATUS.md, docs/ROADMAP.md, the relevant parts of the product specification and the relevant architecture/security/data-model documents.

Inspect the real repository, Git status and recent changes. Do not assume prior chat history is available. Do not edit files yet.

Report:
1. What the product is and its non-negotiable boundaries.
2. The current verified implementation state.
3. The current architecture and relevant files.
4. The last completed task and next incomplete task.
5. Any discrepancy between code and documentation.
6. Any security or data risk that could affect the next task.

Then propose the smallest safe next task. Wait for approval before implementing if the task changes product scope, schema, authentication, permissions, cost or production data.
```

## 16.2 Plan a feature

```text
Plan [FEATURE] for Cypher 2.0. Do not write code yet.

Read the product requirement, architecture, data model, API contract, security rules, relevant ADRs and current implementation. Trace all dependent pages and services.

Produce:
- User story and problem solved.
- Confirmed scope and exclusions.
- Acceptance criteria.
- Files/modules likely affected.
- Data model/API changes.
- Authentication/authorisation and abuse considerations.
- Loading, empty, success and error states.
- Unit, integration, end-to-end and manual tests.
- Migration/rollback plan if applicable.
- Documentation files to update.

Do not add unrelated features. Mark unknowns as OPEN DECISIONS rather than guessing.
```

## 16.3 Implement an approved task

```text
Implement only the approved task [TASK ID / TITLE] using the approved plan.

Follow AGENTS.md and docs/ENGINEERING_PLAYBOOK.md. Make small, focused changes. Do not rewrite unrelated files or change the chosen stack. Keep secrets server-side and enforce permissions on the server/database.

Add or update tests. Run all relevant tests, lint, type-check and production build. Inspect the final Git diff. Record exact test results and anything not tested.

Update docs/PROJECT_LOG.md, docs/PROJECT_STATUS.md, docs/ROADMAP.md and all affected architecture/data/API/security/design documents. Update docs/AI_HANDOFF.md if this is a substantial task or the session may end.

Do not deploy, delete production data, run destructive production migrations or change production secrets. Report completion only after verification.
```

## 16.4 Fix a bug

```text
Fix [BUG]. First reproduce it or establish a reliable failing test. Inspect the implementation and related flows before editing. Identify the root cause rather than patching only the visible symptom.

Add a regression test that fails before the fix and passes after it. Check related routes, permissions, data integrity and responsive behaviour. Avoid unrelated refactoring. Run relevant tests, lint, type-check and build. Record the root cause, files changed, exact verification results and any remaining risk in docs/PROJECT_LOG.md.
```

## 16.5 Change a database schema

```text
Do not modify the live database directly. Review docs/DATA_MODEL.md, docs/ARCHITECTURE.md, docs/SECURITY.md, the relevant ADRs and current migrations.

Prepare a versioned migration and explain constraints, indexes, access policies, generated type changes, backfill, compatibility, rollback/forward recovery and tests. Prefer expand-and-contract for risky changes. Test against development/staging data. Do not run the migration in production without explicit founder approval.
```

## 16.6 Security review

```text
Perform a security review of [FEATURE/AREA]. Do not assume the feature is secure because it works for an authorised user.

Inspect server-side validation, authentication, authorisation, ownership checks, database policies, input/output handling, rate limits, secrets, file handling, logging and abuse cases. Try unauthorised and malformed requests. Report findings by severity with file paths, reproduction steps and recommended fixes. Do not make broad changes before presenting the findings and plan.
```

## 16.7 Prepare a release

```text
Prepare Cypher 2.0 release [VERSION]. Read docs/OPERATIONS_RUNBOOK.md, docs/SECURITY.md, docs/TEST_STRATEGY.md, docs/PROJECT_STATUS.md and the changes since the last release.

Run the full release checklist, test suite, lint, type-check, production build, migration checks and smoke tests as appropriate. Verify environment configuration and backup/rollback readiness. Prepare CHANGELOG.md and release notes. Do not deploy to production until the founder explicitly approves.
```

---

# 17. First implementation tasks after adding this playbook

Do not begin by asking an AI to build all pages. Use this sequence to make the repository safe to develop.

### Task 1 — Audit the current repository

- Inspect actual source files, package manifest, lockfile, routes, styles, current backend, database, auth and deployment configuration.
- Run the existing app and build if possible.
- Record what currently works and what is broken.
- Do not delete or rewrite anything yet.

### Task 2 — Install the documentation system

- Add root `AGENTS.md`.
- Add `docs/INDEX.md`.
- Add this file as `docs/ENGINEERING_PLAYBOOK.md`.
- Add the approved Product Vision document as `docs/PRODUCT_VISION.md`.
- Add `PROJECT_STATUS.md`, `ROADMAP.md`, `PROJECT_LOG.md`, `AI_HANDOFF.md` and `OPEN_DECISIONS.md`.
- Add `.agents/rules/` and workflow files for Antigravity.

### Task 3 — Record the baseline

- Create a first project-log entry for the audit.
- Record framework/runtime/dependencies and exact working commands.
- Record existing tests and build failures.
- Record known security and technical debt.
- Record the next tasks and open decisions.

### Task 4 — Approve architecture ADRs

- Technology stack.
- Database/data access.
- Authentication and roles.
- Hosting and environments.
- Testing and monitoring approach.

Do not silently change the stack during later implementation.

### Task 5 — Establish CI and minimum test infrastructure

- Install/configure formatter and linter.
- Configure type checks.
- Configure unit and integration testing.
- Configure browser-level end-to-end testing.
- Add a build check to CI.
- Confirm developers can run all checks locally.

### Task 6 — Define the first vertical slice

Choose one complete, small user journey—preferably catalogue administration to public song page—rather than implementing every screen as a static mock-up.

A vertical slice should prove:

- Data can be created safely.
- The public page can read it.
- Validation and permissions work.
- Loading/empty/error states work.
- Automated tests prove the behaviour.
- Documentation records the implementation.

Only after the slice passes should the next dependent feature begin.

---

# 18. Open decisions that must be resolved before dependent implementation

The following decisions are intentionally not invented in this playbook. Track their status in `docs/OPEN_DECISIONS.md` and create ADRs where appropriate.

## Product decisions

- Must a user sign in before rating, reviewing or commenting?
- Can users browse all catalogue content without an account?
- Can users change a rating, and is the latest rating always the counted rating?
- Is the primary rating scale definitely 1–10 for songs and albums?
- Which initial audience verdict/reaction tags are approved, and can admins manage them?
- How many optional reaction tags can a user select?
- What optional advanced rating dimensions should exist, if any?
- Should songs and albums have separate ratings, and should album ratings ever be derived from track ratings?
- What is the exact review structure and sorting behaviour?
- Which community post types are allowed at launch?
- Are follows, bookmarks, reposts and polls all part of the first community release?
- How can a creator publicly express interest in a collaboration listing without private messaging?
- Should collaboration listings support public comments, structured applications, or both?
- What evidence/source standard is required for a beef timeline entry?
- How should audience-support polls work and how long should they run?
- Which DHH geographies/languages are in the launch catalogue?
- Which types of releases and credits are required at launch?
- What is the content submission/approval process for user-suggested songs and artists?

## Engineering decisions

- Final application framework and hosting.
- Database and authentication provider.
- Database access pattern and row-level security design.
- File storage provider and upload policy.
- Search implementation.
- External provider integrations and permitted embed behaviour.
- Admin role matrix.
- Moderation queue and appeals process.
- Backup frequency, retention and restore objectives.
- Error monitoring, analytics and privacy approach.
- Production release and rollback strategy.
- Legal/community policy review requirements before public beta.

Do not build a dependent feature in a way that makes an unresolved decision expensive to change later.

---

# 19. What success looks like for the engineering process

The project is being built correctly when:

- A new AI tool can open the repository and understand the verified state without old chat history.
- Every implementation task has an accurate log entry.
- The next task is obvious from `PROJECT_STATUS.md`, `ROADMAP.md` and `AI_HANDOFF.md`.
- Major architectural choices have written reasons and alternatives.
- Schema changes are versioned and tested.
- Users cannot perform actions they are not authorised to perform.
- Core rating and community flows have automated regression tests.
- New features do not silently break existing flows.
- Production can be monitored, backed up and recovered.
- The product remains simple for newcomers while allowing optional depth for enthusiasts.
- No excluded feature appears without an explicit product decision.
- A solo founder can understand and maintain the system without depending on a single AI vendor.

---

# 20. Final instruction to every AI working on Cypher 2.0

You are not building a disposable prototype. You are helping maintain a real product that will evolve over time and may be continued by different AI tools or human developers.

Your responsibility is not merely to generate code. Your responsibility is to preserve product intent, understand the existing system, make the smallest safe change, prove that it works, protect users and data, and leave the repository in a state that the next maintainer can understand.

Always:

1. Read the repository instructions and current handoff before acting.
2. Verify the actual code and data model; never rely only on chat memory.
3. Respect the product's confirmed scope and exclusions.
4. Plan non-trivial changes before implementation.
5. Keep architecture modular and understandable.
6. Validate input and authorise every sensitive operation on the server/database.
7. Test success, failure, empty, loading and unauthorised paths.
8. Run the relevant quality checks and inspect the final diff.
9. Record every task and update the project documentation.
10. Disclose what was not tested and what remains incomplete.
11. Never deploy or perform destructive production operations without explicit founder approval.
12. Leave a precise handoff for the next AI tool.

**A feature is not finished when the code is written. It is finished when it is tested, secured, documented, understood and safe to maintain.**

---

# Appendix A — Compact task checklist

Copy this checklist into each meaningful task or issue:

```markdown
- [ ] Read AGENTS.md and relevant project docs.
- [ ] Inspect Git status and existing implementation.
- [ ] Confirm product requirement and acceptance criteria.
- [ ] Identify dependencies and affected files.
- [ ] Check data, auth, permission and security impact.
- [ ] Plan the smallest safe implementation.
- [ ] Implement only approved scope.
- [ ] Add/update unit tests.
- [ ] Add/update integration tests.
- [ ] Add/update end-to-end/manual tests.
- [ ] Run lint and type-check.
- [ ] Run production build.
- [ ] Inspect final diff and secrets.
- [ ] Update schema/API/security/design docs if affected.
- [ ] Append PROJECT_LOG.md entry.
- [ ] Update PROJECT_STATUS.md and ROADMAP.md if needed.
- [ ] Update AI_HANDOFF.md when needed.
- [ ] Report exact results and remaining risks.
```

# Appendix B — Severity guide

| Severity | Meaning | Response |
|---|---|---|
| Critical | Data exposure, privilege escalation, destructive production data loss, credential leak, severe user safety issue | Stop affected release/operation; contain immediately; notify founder; create incident record |
| High | Core rating/data corruption, widespread broken auth, major moderation bypass, major production outage | Do not release; prioritise fix and regression test |
| Medium | Important feature broken with workaround, limited user impact, non-critical permissions/validation issue | Fix before next relevant release; document workaround and risk |
| Low | Visual issue, minor copy/layout problem, low-impact edge case | Add to backlog and fix according to priority |

# Appendix C — Release note template

```markdown
# Cypher 2.0 Release [VERSION]

- Release date:
- Commit/tag:
- Environment:
- Approved by:

## Added
## Changed
## Fixed
## Security/data changes
## Migrations
## Known issues
## Verification performed
## Rollback/recovery notes
```

# Appendix D — ADR template

```markdown
# ADR-NNNN — [Decision title]

- Status: Proposed / Accepted / Superseded / Rejected
- Date:
- Decision owner:
- Related tasks:

## Context
What problem or constraint requires this decision?

## Options considered
1.
2.
3.

## Decision
What is being selected?

## Reasons
Why is this appropriate for Cypher 2.0 and a solo maintainer?

## Consequences
Benefits, trade-offs, risks, costs and migration implications.

## Revisit conditions
What evidence would justify changing this decision?
```

# Appendix E — Incident template

```markdown
# INCIDENT-YYYYMMDD-### — [Short title]

- Started:
- Resolved:
- Severity:
- Services/features affected:
- User/data impact:

## Summary
## Timeline
## Detection
## Root cause
## Containment and recovery
## Data integrity checks
## User communication, if needed
## Preventive actions
## Tests/docs updated
```

---

**End of Engineering Playbook.**
