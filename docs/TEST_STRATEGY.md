# Cypher 2.0 — Test Strategy

> **Status:** Gate 1 foundation tests implemented and passing locally (26 December 2026). Full integration/product test suites will be added with each vertical slice.

## Verified Gate 1 commands

| Command | Tool | Verified result (26 Dec 2026) |
|---|---|---|
| `npm run typecheck` | `tsc --noEmit` | Passed (0 errors) |
| `npm run lint` | `eslint .` | Passed (0 errors, 0 warnings) |
| `npm run format:check` | `prettier --check .` | Passed |
| `npm run test` | `vitest run` | Passed (2 files, 5 tests: `env.test.ts`, `health.test.ts`) |
| `npm run build` | `vite build` | Passed (client + SSR + Netlify entry point) |
| `npm run test:e2e` | `playwright test` | Passed (4/4: desktop Chrome + mobile `Pixel 7`; 0 console errors, 0 failed HTTP responses) |
| `npm run check` | All static + unit + build checks | Passed (`exit 0`) |

Playwright notes: run `npx playwright install chromium` once per machine. On Windows, `playwright.config.ts` uses `channel: 'chromium'` and `workers: 1` locally for reliable sandboxed headless execution (CI uses default parallelism).

## 1. Test philosophy

Test business logic, data integrity, permissions and user journeys—not only whether a component renders. A feature is not complete until its important failure paths have been tested.

## 2. Test layers

### Static checks — every code change

- TypeScript type-check.
- ESLint or selected lint tool.
- Formatter check.
- Production build.
- Secret/dependency checks in CI where practical.

### Unit tests — domain logic

Use Vitest (proposed) for:

- Rating input validation and 1–10 boundaries.
- Verdict/reaction tag selection rules.
- Rating aggregate calculations and distributions.
- Ranking calculation and thresholds once approved.
- Beef timeline sorting/date confidence display.
- URL allowlist/normalisation for music embeds.
- Permission helper logic and status transitions.

### Integration tests — database and server

- Migration applies to a clean database.
- RLS policies for guest/user/owner/moderator/admin.
- One active rating per user/song.
- Rating edit/update/aggregate consistency.
- Concurrent rating submissions.
- Comment ownership and reply relationships.
- Public post linking to a song/artist/beef.
- Collaboration listing ownership/status transitions.
- File storage upload/read permissions.
- Admin action creates audit record.

### End-to-end tests — Playwright (proposed)

Critical journeys:

1. Guest opens homepage, searches a song and sees its detail page.
2. Guest clicks Rate and receives the approved sign-in/participation prompt.
3. Authenticated user submits a quick numeric rating without selecting a tag or writing a review.
4. Rating persists after refresh; aggregate and count are consistent.
5. User edits their rating without creating a duplicate.
6. User creates a public post linked to a song and another user comments/replies publicly.
7. User reports abusive content and moderator can review it.
8. Admin creates/edits a song and its public route reflects the change.
9. Creator publishes a collaboration listing and another creator expresses interest via the approved public mechanism.
10. Beef page renders timeline sources and linked tracks clearly.
11. No DMs, private inbox or chat routes/API exist.

### Manual exploratory checks

- Mobile at 375px and common tablet/desktop widths.
- Keyboard navigation, focus states and readable contrast.
- Slow network, failed API, expired session and empty catalogue.
- Long artist/song names, missing artwork and broken provider embed.
- Loading, empty, error and success states.

## 3. Rating-specific regression suite

- Score 1 and score 10 accepted.
- 0, 11, decimals if disallowed, strings, null and malformed values handled as specified.
- Rating without verdict/tags/review succeeds.
- Duplicate click/retry cannot create duplicate active rating.
- Rating edit updates count/sum/average correctly.
- Concurrent submission does not corrupt aggregate.
- Hidden/removed rating effects on aggregate follow approved policy.
- Distribution totals reconcile with counted ratings.
- Advanced dimensions never become mandatory by accident.

## 4. Performance and load testing

Use k6 or another approved load tool after the main flows are stable. Test realistic user journeys and increasing concurrency, not only static health checks.

Before test execution, record:

- Expected launch traffic profile.
- Peak concurrent users, not only registered accounts.
- Test duration and ramp-up.
- Dataset size and seed realism.
- Database/app resource metrics.
- Latency targets and error-rate thresholds approved by the founder.

The product goal is to build toward 50,000 registered accounts. Do not claim 50,000 concurrent capacity without measured load-test results.

## 5. Test environments

- Local: disposable synthetic data.
- Staging: separate hosted project, no production user data unless properly anonymised and approved.
- Production: never use for destructive experiments or synthetic load without explicit approval.

## 6. Definition of test completion

Every task log must list exact commands, pass/fail counts, skipped tests and any known limitation. Never write “tests passed” if no tests were run. Never use fake test data in production.
