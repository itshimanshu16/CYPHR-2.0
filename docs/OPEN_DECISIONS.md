# Cypher 2.0 — Open Decisions Register

> Do not silently invent a permanent product or architecture rule. Each decision should be resolved before the dependent feature is implemented and recorded in an ADR or this register.

## A. Confirmed product decisions

- [x] Product name is **Cypher 2.0**.
- [x] Product centres on DHH music discovery, simple audience ratings, reviews, public community and creator discovery/collaboration opportunities.
- [x] Audience rating is a quick overall 1–10 score.
- [x] A numeric rating alone is sufficient; verdicts, reaction tags, reviews and advanced dimensions are optional.
- [x] Tags/verdicts must feel human, conversational and recognisable to listeners; avoid generic critic jargon and forced slang.
- [x] The old CYPHR project is visual inspiration/reference only; the new app is built from scratch.
- [x] Public content-centred interactions only: public posts, comments and replies.
- [x] No direct messaging, private inbox, private/group chat or private project chat.
- [x] No rap battle hosting or tournaments.
- [x] Beef archive is in scope as an informational, source-aware rivalry history and track/timeline experience.
- [x] News/editorial is deferred.
- [x] Concert/event directory is later scope; provide event information and external ticket links only.
- [x] No in-platform ticketing or payments.
- [x] Merchandise/e-commerce is future scope.
- [x] Do not build streaming or scrape/rip music; use permitted official embeds and external links.

## B. Product decisions required before dependent feature

| ID | Decision | Recommended default | Must decide before |
|---|---|---|---|
| P-01 | Can guests browse? | Yes, public catalogue pages are readable | **Confirmed (26 Dec 2026)** |
| P-02 | Must login be required to rate? | Yes, to enforce one rating/account/song | **Confirmed (26 Dec 2026)** |
| P-03 | Can users edit their rating? | Yes; latest valid rating is counted | **Confirmed (27 Dec 2026)** |
| P-04 | Are reactions/verdicts optional? | Yes | **Confirmed (27 Dec 2026)** |
| P-05 | Initial reaction tag list and selection cap? | 16 curated listener reactions; max 3 per rating | **Implemented (27 Dec 2026; editable anytime)** |
| P-06 | Does a review require a rating? | No; keep review and quick rating separate | **Confirmed (27 Dec 2026)** |
| P-07 | Album/project rating rules? | Separate album rating; do not silently average track ratings | **Confirmed (27 Dec 2026)** |
| P-08 | Public community features at launch? | Posts, comments/replies, likes; polls/follows/bookmarks may be staged | Community module |
| P-09 | Reply depth/structure? | Bounded thread depth for usability/moderation | Comment schema |
| P-10 | Creator collaboration interaction? | Public listing, public expression of interest/comments; no private chat | Collaboration module |
| P-11 | Beef source standard? | Source links, fact/claim/opinion labels and confidence/date notes | Beef module |
| P-12 | Beef polls? | Optional public audience sentiment polls with clear dates and wording | Beef module |
| P-13 | Initial geography/languages? | Define catalogue scope before seed data | **Initial list set (27 Dec 2026):** Hindi, Punjabi, Urdu, English, Haryanvi, Marathi, Bengali, Tamil, Malayalam |
| P-14 | Artist claim verification? | Admin-reviewed identity/authority check | Artist claims |
| P-15 | User content upload scope? | Images only initially; no audio/video uploads | Storage implementation |

## C. Engineering decisions (approved & remaining)

| ID | Decision | Approved / proposed choice | Status |
|---|---|---|---|
| E-01 | Framework/router | TanStack Start + TanStack Router (no React Router in parallel) | **Approved** (ADR-0001, 26 Dec 2026) |
| E-02 | Database | Supabase-managed PostgreSQL (separate dev & prod projects) | **Approved** (ADR-0001, 26 Dec 2026) |
| E-03 | Authentication | Supabase Auth (`@supabase/ssr`, server-verified via `getUser()`) | **Approved** (ADR-0001, 26 Dec 2026) |
| E-04 | File storage | Supabase Storage | **Approved** (ADR-0001, 26 Dec 2026) |
| E-05 | Hosting | Netlify (`@netlify/vite-plugin-tanstack-start`) | **Approved** (ADR-0001, 26 Dec 2026) |
| E-06 | Source control | Private GitHub repository (`https://github.com/itshimanshu16/CYPHR-2.0.git`) | **Approved** (ADR-0001, 26 Dec 2026; initialized) |
| E-07 | Runtime validation | Zod | **Approved** (ADR-0001, 26 Dec 2026) |
| E-08 | Unit/integration tests | Vitest | **Approved** (ADR-0001, 26 Dec 2026) |
| E-09 | Browser tests | Playwright | **Approved** (ADR-0001, 26 Dec 2026) |
| E-10 | Search | PostgreSQL full-text search initially | **Approved** (ADR-0001, 26 Dec 2026) |
| E-11 | Development backend environment | Dedicated Supabase Free cloud project initially (no Docker/local Supabase); production **must** use a completely separate Supabase project | **Approved** (26 Dec 2026) |
| E-16 | Package manager | `npm` as the sole package manager (`package-lock.json` only) | **Approved** (26 Dec 2026) |
| E-12 | Backup provider/retention | Supabase Pro backups plus separate file-object backup for production | To decide before launch |
| E-13 | Email delivery | Provider/SMTP and limits to verify before public auth emails | To decide before launch |
| E-14 | Error monitoring/analytics | Low-cost/free tier after beta; privacy reviewed | To decide before public beta |
| E-15 | Expected peak concurrent users | Founder must define launch traffic profile | Required before load-test sign-off |

## D. Rules for resolving a decision

1. Identify the affected feature and dependencies.
2. Compare the simplest viable alternatives.
3. Record cost, reliability, security, learning and migration implications.
4. State a recommended choice and rejected alternatives.
5. Obtain founder approval for consequential decisions.
6. Record the accepted choice in an ADR and update affected docs.
