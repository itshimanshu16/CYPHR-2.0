# Cypher 2.0 — Conceptual Data Model

> **Status:** Gate 2 foundation SQL migrations authored (26 December 2026) — **pending founder execution in `cypher-dev` SQL Editor**. Remaining domain entities (catalogue, ratings, reviews, community, collaborations, beefs, events) are still conceptual only.

## 0. Implemented Gate 2 migrations (authored; apply to `cypher-dev`)

| Migration file | Objects | Key invariants & RLS |
|---|---|---|
| `supabase/migrations/20261226000001_gate2_identity_roles_rls.sql` | `public.app_role` enum, `public.profiles`, `public.user_roles`, `public.audit_logs`, `public.has_role()`, `public.handle_new_user()`, `public.set_updated_at()` | No email or role flags in `profiles`. Lowercase unique username regex `^[a-z0-9_]{3,24}$`. `profiles` readable publicly (`P-01`), updatable by owner only (column-scoped grant). `user_roles` readable by owner/admin only; **zero client write policies**. `audit_logs` readable by admin/super_admin only; **zero client write policies**. Trigger auto-creates safe `Listener` fallback profile + `'user'` role on signup. |
| `supabase/migrations/20261226000002_gate2_storage_buckets.sql` | `avatars` (public, 2 MiB, images only), `moderation-evidence` (private, 10 MiB, images only) | Users can manage `avatars` objects **only** under `{auth.uid()}/...` prefix. `moderation-evidence` readable/insertable by `moderator`/`admin`/`super_admin` only. No audio/video buckets. |

| `supabase/migrations/20261227000001_gate3_catalog_and_ratings.sql` | `artists`, `songs`, `song_artists`, `song_external_links`, `ratings`, `song_rating_aggregates`, `refresh_song_rating_aggregate()`, `handle_rating_change()`, `record_admin_audit()` | **Applied & verified live in `cypher-dev` (27 Dec 2026).** Published catalogue readable publicly (`P-01`); admin writes only; `ratings` enforces `CHECK (score BETWEEN 1 AND 10)` & `UNIQUE (user_id, song_id)` (`P-02`/`P-03`), owner-only RLS; `song_rating_aggregates` has **zero client write policies** and recomputes atomically from raw `ratings`. Includes PostgreSQL FTS `search_vector` + GIN index. |
| `supabase/migrations/20261227000002_fix_anon_select_policies.sql` | Split `SELECT` policies on `artists`, `songs`, `song_artists`, `song_external_links` | **Applied & verified live in `cypher-dev` (27 Dec 2026).** Separates `anon` published-only reads from `authenticated` `has_role()` checks so unauthenticated visitors never trigger `permission denied for function has_role`. |
| `supabase/migrations/20261227000003_gate4_verdicts_tags_reviews.sql` | `rating_verdict` enum, `ratings.verdict`, `reaction_tags` (16 seeded), `rating_tags` (max-3 trigger), `get_song_jantas_take()` RPC, `reviews`, `review_reactions` | **Applied & verified live in `cypher-dev` (27 Dec 2026).** Verdicts, tags & reviews all optional; score-only ratings remain valid. Reviews decoupled from quick ratings (`P-06`). Split `anon` vs `authenticated` `SELECT` policies; raw `ratings` remain private with aggregate counts exposed via RPC only. |
| `supabase/migrations/20261227000004_fix_jantas_take_rpc.sql` | Fix `public.get_song_jantas_take()` column ref | **Applied & verified live in `cypher-dev` (27 Dec 2026).** Fixed `rt.slug` -> `rt.tag_slug`. |
| `supabase/migrations/20261227000005_gate5_community_and_moderation.sql` | `posts`, `post_reactions`, `comments` (bounded 2-level replies trigger), `reports`, `record_staff_audit()` | **Applied & verified live in `cypher-dev` (27 Dec 2026).** Public content-centred community ONLY (zero DMs/private chat). Split `anon` vs `authenticated` `SELECT` policies; reports readable/resolvable only by `moderator`/`admin`/`super_admin`. |
| `supabase/migrations/20261227000006_gate7_beefs_and_rankings.sql` | `beefs`, `beef_artists`, `beef_tracks`, `beef_timeline_events`, `beef_polls`, `beef_poll_votes`, `get_beef_poll_results()` RPC | **Applied & verified live in `cypher-dev` (27 Dec 2026).** Informational rivalry archive (not battle hosting). Claim-type enum distinguishes facts vs statements/media/lyrics/allegations. Raw poll votes private; aggregate counts via RPC only. |

## 1. Core entities

| Domain | Conceptual entities | Notes |
|---|---|---|
| Identity | `auth.users`, `profiles`, `user_roles` | Authentication identity separate from public profile and elevated roles |
| Catalogue | `artists`, `albums`, `songs`, `credits`, `provider_links` | Artist records exist before an artist claims them |
| Artist ownership | `artist_claims`, verification records | Admin-reviewed claim workflow |
| Ratings | `ratings`, `rating_tags`, `song_rating_aggregates` | Raw ratings separate from derived aggregate |
| Reviews | `reviews`, `review_reactions` | Reviews are optional and separate from quick ratings |
| Public community | `posts`, `comments`, `comment_reactions`, `post_reactions`, `follows`, `bookmarks`, `polls`, `poll_votes` | All interaction is public/content-centred; no DM or private chat tables |
| Creator ecosystem | `creator_profiles`, `collaboration_listings`, `collaboration_interests` | Final public interest workflow must be approved; no private inbox |
| Beef archive | `beefs`, `beef_artists`, `beef_timeline_events`, `beef_tracks`, `beef_sources`, `beef_polls` | Preserve attribution, source, date confidence and fact/claim/opinion distinctions |
| Events (later) | `events`, `event_artists`, `event_external_links` | Informational only; external ticket links |
| Trust/safety | `reports`, `moderation_actions`, `blocks` (if approved), `audit_logs` | Restrict access and retain relevant history |
| Platform | `notifications`, `feature_settings` | Notifications relate to public actions; no private message notifications |

## 2. Core relationships to design

- One artist can have many songs and releases.
- A song can have multiple artists and multiple credits.
- An album/release contains many songs; a song may have release relationships as defined in the approved product model.
- A user has at most one active rating per song (after sign-in and edit rules are approved).
- A song has many ratings, reviews and public comments.
- A post may link to an artist, song, album, beef or collaboration listing.
- A comment may reply to another public comment, with a bounded/thread-safe model.
- A beef can involve multiple artists and reference multiple tracks and source-backed timeline events.
- A collaboration listing belongs to a creator/user and may collect public expressions of interest under an approved workflow.

## 3. Data integrity requirements

- Use primary keys and foreign keys for relational integrity.
- Enforce unique active rating per `(user_id, song_id)` at the database level after approved rules.
- Validate score range at both application and database layers.
- Use transactions for rating updates and aggregate maintenance.
- Prevent a user from editing/deleting another user's content unless an authorised moderation workflow applies.
- Use soft-delete or controlled status transitions where history/auditability is needed; do not soft-delete everything indiscriminately.
- Use explicit statuses for draft/published/hidden/removed records.
- Record timestamps consistently in UTC.
- Add indexes based on actual filters, sort orders and foreign-key joins.
- Never rely on frontend calculations for authoritative ratings or permissions.

## 4. Rating data separation

Store each user's raw quick rating and optional selections separately from aggregate display fields. An aggregate record may store count, sum, average and distribution buckets to avoid scanning every rating for every page view. The exact update strategy (transaction, trigger or server-side function) must be chosen and tested in a dedicated ADR/task. Build reconciliation so aggregates can be recomputed from raw rows.

## 5. No private messaging model

Do not create `conversations`, `direct_messages`, `private_messages`, `group_chats` or private project chat tables. Public comments/replies belong to a public content entity and follow its visibility rules.

## 6. Schema change process

All database changes require versioned migrations, review of RLS policies, generated type updates, seed/test updates, migration tests and documentation changes. Never manually alter production tables.
