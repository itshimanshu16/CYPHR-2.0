# Cypher 2.0 — Security Baseline

> **Status:** Gate 2 auth/role/RLS/storage controls **authored in code and SQL migrations** (26 December 2026). **RLS policies are NOT yet verified live** until migrations are applied in `cypher-dev` and tested with guest/user/admin accounts.

## 1. Identity and authorization

- Use one approved authentication provider and verify sessions on trusted server operations.
- Separate authentication identity from public user profile, artist catalogue record and verified artist claim.
- Keep privileged roles in protected server/database-controlled records. Never trust client-writable user metadata for admin status.
- Enforce least privilege using database RLS and server-side checks.
- Test guest, authenticated user, artist claimant, moderator and admin access separately.
- Deny by default; hiding a button or route is not an authorization control.

## 2. Database safety

- RLS enabled on every exposed table that contains user or application data.
- Explicit policies for select/insert/update/delete.
- Ownership checks enforced in the database where possible and again in trusted server code for sensitive operations.
- Never expose Supabase secret/service-role keys in browser code.
- Use parameterised queries/SDK methods; do not construct SQL from untrusted strings.
- Use versioned migrations and least-privilege database roles.
- Add constraints for score ranges, required relationships and uniqueness.

## 3. User input and output

- Validate all external input at runtime using Zod or approved equivalent.
- Set field length limits, format rules and allowed enums.
- Render user content as text by default; avoid unsafe HTML injection.
- If rich text is introduced, use a maintained allowlist sanitizer and test it.
- Prevent stored/reflected XSS, SQL injection, CSRF where applicable, open redirects and insecure object references.
- Rate-limit login/signup, ratings, posts, comments, reports and uploads.

## 4. Rating integrity

- Authenticate the actor if the approved policy requires it.
- Enforce one active rating per user/song using a database uniqueness constraint.
- Validate 1–10 score in application and database layers.
- Make repeated submissions idempotent or return a clear conflict; no duplicate records.
- Use transaction-safe aggregate updates and test concurrent requests.
- Log moderation adjustments and support aggregate reconciliation.
- Do not invent complex weighted scoring or anti-brigading rules without founder approval and tests.

## 5. File upload safety

- Start with images only; no audio/video upload feature unless separately approved.
- Use bucket-specific policies and separate public assets from private moderation evidence.
- Validate extension, declared MIME type and file signature/magic bytes.
- Enforce file-size and dimension limits, generate safe storage names and reject executable/document formats unless explicitly needed.
- Do not trust client-supplied path, user ID or ownership metadata.
- Scan or re-encode images where the chosen service/tooling supports it.
- Do not store copyrighted artwork, lyrics or audio without suitable rights/permission.

## 6. External embeds and URLs

- Allow only known provider domains and expected embed URL formats.
- Never accept arbitrary iframe HTML/URL from users.
- Apply provider allowlisting and safe iframe attributes.
- Do not scrape, proxy, download or rip music streams.
- Keep provider tokens and secret keys server-side.

## 7. Public community safety

- Report, block/mute and moderation capabilities must be planned before broad public launch.
- Prevent impersonation; verified artist status requires a review process.
- Rate-limit repeated posts/comments and detect spam patterns.
- Provide edit/delete/visibility states with audit trails where appropriate.
- No private messaging system or hidden private communication model.

## 8. Admin and audit

- Admin/moderator operations must be checked server-side and database-side.
- Use MFA for privileged accounts where provider support allows.
- Record important admin operations in append-only audit records: actor, action, target, reason, timestamp and relevant before/after metadata without logging secrets.
- Restrict access to reports and moderation evidence.

## 9. Secrets and environments

- Never commit `.env`, access tokens, service-role keys, private keys or database passwords.
- Maintain separate local/development, staging and production credentials.
- Rotate secrets if exposure is suspected.
- Keep production credentials out of local AI prompts and logs.
- Before connecting an AI agent to production, ensure it has no automatic destructive privileges.

## 10. Privacy and legal readiness

- Collect only information needed for the product.
- Publish clear privacy, terms, community guidelines, copyright/takedown and reporting policies before public launch.
- Define retention/deletion rules for accounts, reports and moderation records.
- Avoid republishing lyrics, copyrighted cover art or audio without rights.
- Beef archive entries must distinguish sourced facts, public allegations, claims, interpretations and audience opinions.
- Obtain appropriate review for applicable Indian privacy, intermediary, consumer and copyright obligations before public launch; this document is not legal advice.

## 11. Required security tests

- Guest cannot perform authenticated mutations.
- User A cannot edit/delete User B's records.
- User cannot assign themselves admin/moderator role.
- Service-role key never appears in client bundle.
- RLS denies access when no policy matches.
- Malformed/oversized payloads are rejected.
- Upload rejects incorrect MIME/signature and oversized files.
- Arbitrary embed URLs are rejected.
- Duplicate/concurrent rating attempts preserve one active rating.
