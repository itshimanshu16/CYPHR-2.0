# Cypher 2.0 — API and Server-Action Contracts

> **Status:** Pre-development template. No API or server action is implemented by this document.

## 1. Purpose

Record every externally callable server route, server function, database RPC or webhook that changes or returns application data. The frontend must not become the authority for business rules.

## 2. Contract template

For each endpoint/action, document:

- **Name and method/action:**
- **Purpose:**
- **Route/domain:**
- **Authentication required:** yes/no and reason
- **Authorisation:** role, ownership and RLS expectations
- **Input schema:** Zod schema and constraints
- **Output schema:** stable response shape
- **Errors:** validation, unauthenticated, forbidden, not found, conflict, rate-limited, provider failure
- **Idempotency:** whether retry/double click is safe
- **Rate limit:** policy and keying strategy
- **Database effect:** tables, constraints, transactions and audit records
- **Tests:** unit/integration/E2E coverage
- **Versioning/backward compatibility:**

## 3. Required rules

- Validate all untrusted input on the server.
- Never trust a client-supplied user ID, role, owner ID or aggregate score.
- Return consistent error shapes without leaking secrets or internal stack traces.
- Apply permission checks before data mutation.
- Make rating submissions idempotent and enforce uniqueness in the database.
- Use pagination for potentially large collections.
- Keep private messaging APIs absent; public comments/replies attach to public content.
- Do not expose Supabase secret/service-role keys to the browser.

## 4. Initial API surface to define later

Potential domains include public catalogue reads/search, admin catalogue CRUD, rating create/update, reviews, public posts/comments/replies/reactions, creator profiles/listings/public interest, beef/timeline/polls, moderation and notifications. These are domain candidates, not an instruction to implement all routes at once.

Update this document whenever an API contract changes. Add tests for backward compatibility where a public contract is already in use.
