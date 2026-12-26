# Cypher 2.0 — Operations Runbook

> **Status:** Gate 1 local commands and CI workflow verified (26 December 2026). Hosting preview, database, backups, monitoring and recovery objectives remain pending Gate 2+ setup.

## Verified local & CI commands (Gate 1)

- Local install: `npm install` (CI uses `npm ci` on Node 22)
- Dev server: `npm run dev` (Vite + TanStack Start + local Netlify emulation)
- Full verification: `npm run check` (`typecheck`, `lint`, `format:check`, `test`, `build`)
- Browser smoke tests: `npm run test:e2e` (after `npx playwright install chromium`)
- Build output: `dist/client` (published by `netlify.toml`), `dist/server`, and `.netlify/v1/functions/netlify-vite-plugin.mjs`
- CI workflow: `.github/workflows/ci.yml` (runs on push/PR to `main`)
- Engine note: Node `>=22.12.0` required; local `v22.17.0` works cleanly, though two transitive packages (`hashery`, `hookified`) emit an `EBADENGINE` warning asking for `>=22.18.0`.

## 1. Environments

| Environment | Purpose | Data | Billing expectation |
|---|---|---|---|
| Local | Daily development | Synthetic/disposable | $0 tools where possible; local Docker resources |
| Hosted development/staging | Integration and preview tests | Synthetic or anonymised only | Free tier initially, subject to pausing/limits |
| Production | Real users | Real user data | Upgrade before launch if reliability/backups require it |

Never share production secrets with local agents or use production data in a test environment without an approved anonymisation process.

## 2. Source-control and release flow

- `main` must remain deployable.
- Use a short-lived feature branch for each task.
- Run tests and build before merging.
- Use Netlify deploy previews for review.
- Promote only reviewed commits to production.
- Do not allow automatic deployment to production until the founder deliberately configures and approves the release flow.
- Keep rollback instructions and database migration compatibility in each release record.

## 3. Environment variables

- Create `.env.example` only after the actual framework/provider keys are known.
- Use different credentials for local, staging and production.
- Prefix browser-exposed variables only when they are explicitly safe public values.
- Keep database URLs, Supabase secret/service-role keys, email provider secrets and monitoring auth tokens server-side.
- Never send secrets in chat, commit them or include them in log output.

## 4. Database migrations

- All schema and policy changes must be versioned.
- Test migrations against a clean local database and staging first.
- Back up production before a risky migration.
- Prefer backward-compatible expand-and-contract changes.
- Do not perform destructive changes in the same release that introduces a replacement unless a tested recovery path exists.
- Verify row counts, constraints, indexes and RLS after migration.

## 5. Backups

Database backups and object/file backups are separate concerns.

- Supabase Free currently does not include automatic database backups.
- Supabase Pro currently includes daily database backups retained for 7 days.
- Supabase database backups do not replace a separate backup of the actual objects in Storage.
- Establish independent storage-object backup before accepting important public uploads.
- Export schema and migration history to Git.
- Perform a restore test before public launch and periodically thereafter.
- Document RPO (acceptable data loss window) and RTO (acceptable recovery time) with the founder.

## 6. Monitoring

Before public beta, configure:

- Application error reporting.
- Hosting/server-function logs.
- Database health and connection/resource metrics.
- Storage upload/error monitoring.
- Uptime checks for public routes and critical API paths.
- Alerts for unusual error spikes and resource exhaustion.

Do not log passwords, tokens, service-role keys, private moderation evidence or unnecessary personal data.

## 7. Incident response

For a serious issue:

1. Stop risky deployments and disable the affected feature if needed.
2. Preserve logs and relevant metadata without exposing secrets.
3. Determine whether data, accounts, permissions or user safety are affected.
4. Revert application code or apply a forward fix; do not casually roll back schema if data has changed.
5. Restore data only from a verified backup and with founder approval.
6. Record timeline, scope, root cause, recovery and prevention in `docs/incidents/` (create it when needed).
7. Add regression tests.

## 8. Cost control

- Use Free tiers for local development and non-critical prototypes.
- Set provider usage alerts/spend caps where available.
- Track database size, MAUs, egress, file storage, server-function usage and deployment credits.
- Do not store user audio/video unless a rights and cost case is approved.
- Review actual usage at 100, 500, 1,000, 5,000, 10,000 and 50,000 registered-account milestones, but do not upgrade solely because an account-count threshold was crossed.
- Upgrade when usage, backup, uptime, support or performance requirements justify it.
