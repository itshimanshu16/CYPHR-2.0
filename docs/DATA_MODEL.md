# Cypher 2.0 — Conceptual Data Model

> **Status:** Conceptual only. This is not a production schema or migration. Final tables, columns, constraints, indexes, RLS and generated types must be designed and reviewed before implementation.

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
