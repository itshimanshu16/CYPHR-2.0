# CYPHER 2.0 — Product Vision & Requirements

> **Document type:** Product vision, product requirements, feature specification and AI handoff brief  
> **Version:** 1.0 — Discussion baseline  
> **Prepared:** 26 December 2026  
> **Product name:** **Cypher 2.0**  
> **Domain:** Desi Hip Hop (DHH) music, community, discovery and creator ecosystem  
> **Status:** Working product definition. Confirmed decisions are separated from recommendations and unresolved decisions.

---

## How to use this document

This document is the central explanation of the Cypher 2.0 idea. It is intended to be understandable to a founder, designer, developer, product manager or another AI system without requiring the reader to know the previous conversations.

When using this document to plan, design or build Cypher 2.0, follow these rules:

1. Treat the **Confirmed product decisions** and **Out of scope** sections as constraints.
2. Treat items labelled **Recommendation**, **Proposed** or **To decide** as working suggestions, not final decisions.
3. Do not silently turn a future idea into an MVP requirement.
4. Do not add direct messaging, private inboxes, private group chats, rap battle functionality, an in-platform ticketing system or editorial/news features to the current product.
5. Do not make the rating flow complicated. A normal listener must be able to rate a song quickly without knowing hip-hop terminology.
6. Do not copy the old CYPHR show-rating website. The old CYPHR project is a visual reference only, except that its structured feedback concept may inspire optional advanced rating features.
7. Preserve the product's central purpose: **music discovery, genuine audience ratings and public community participation around Desi Hip Hop.**
8. If a requirement is not defined here, mark it as an open decision rather than inventing a permanent product rule.

### Requirement labels

- **Confirmed:** Explicitly agreed by the founder in the product discussions.
- **Recommended:** A product recommendation made during planning; useful, but awaiting approval.
- **Proposed:** A possible capability that fits the vision but is not yet fully specified.
- **Future:** Deliberately deferred until the core platform has traction.
- **Excluded:** The founder has said not to build this feature.
- **To decide:** A question that must be answered before the relevant feature is implemented.

---

# 1. Executive summary

## 1.1 What is Cypher 2.0?

**Cypher 2.0 is a community-driven Desi Hip Hop platform where people can discover music, rate songs, share genuine opinions, discuss artists and releases, explore the history of hip-hop beefs, and help creators find public collaboration opportunities.**

It is intended to become a central destination for the Desi Hip Hop audience—not just a rating page, a music streaming service, a news website or a generic social network.

The platform brings together several experiences that are often scattered across streaming services, social networks, video platforms, fan pages and comment sections:

- A structured music archive for songs, albums, EPs, mixtapes and projects.
- Artist profiles and discographies.
- A simple, approachable audience rating and review system.
- Public discussions attached to songs, artists, albums, posts and other relevant content.
- A Twitter-like community feed for opinions, posts and conversations.
- A creator discovery and public collaboration opportunity system.
- A dedicated archive of DHH beefs, including origins, timelines, tracks and audience opinion.
- Rankings and charts based on community participation.
- Later, an informational concert and events directory that links users to external ticket providers.

The product should be understandable to a person who is new to hip-hop. A casual listener should be able to discover a song, understand its page, see what the community thinks and submit a rating without needing specialist music knowledge.

## 1.2 The central product idea

Cypher 2.0 has three major pillars:

1. **Music and audience opinion:** Discover songs and artists; rate, review and discuss music.
2. **Public DHH community:** Share opinions and participate in open, content-centred discussions.
3. **Creator ecosystem:** Discover creators and public opportunities to collaborate.

Supporting systems—accounts, moderation, catalogue management, rankings and administration—make these pillars work reliably.

## 1.3 The product in one sentence

> **A home for Desi Hip Hop where the audience discovers the music, gives its honest verdict and becomes part of the culture around it.**

---

# 2. Product vision, purpose and positioning

## 2.1 Vision

Build a trusted, engaging and community-driven home for Desi Hip Hop music and culture, where releases are properly documented, audience opinion is visible, discussions happen around the music, and artists and creators can become more discoverable.

## 2.2 Mission

Make it easy for anyone—from a casual listener to a serious DHH enthusiast—to discover, understand, rate and discuss Desi Hip Hop, while creating useful public discovery and collaboration opportunities for the people making the music.

## 2.3 The problem Cypher 2.0 addresses

The product is based on several related problems:

- **Music discovery is fragmented.** Listeners may discover releases on one platform, artist information on another, and audience reactions somewhere else.
- **Audience opinion is scattered.** Opinions are spread across social media replies, video comments, fan pages and informal conversations. It is difficult to understand the overall community response to a song or project.
- **There is no single structured place for audience ratings.** Listeners can have strong opinions about songs, but those opinions are not always captured in a consistent, searchable music archive.
- **Existing rating experiences can feel too formal or demanding.** A casual listener may not want to complete several sliders or understand technical terms just to say whether they liked a song.
- **Music discussions lose context.** A conversation about a particular bar, song, artist or beef can become difficult to follow when it is mixed into a general social feed.
- **Creator discovery is disconnected from music discovery.** Upcoming rappers, producers, lyricists and other creators may struggle to find relevant people or publicly discover collaboration opportunities.
- **DHH beef histories can be difficult for newcomers to understand.** People may know the tracks or viral moments without knowing the background, chronology or context.

## 2.4 What the product is—and is not

Cypher 2.0 is:

- A music discovery and information platform.
- A community-powered rating and review platform.
- A public social platform centred on DHH content.
- A creator discovery and collaboration-opportunity platform.
- A structured archive for DHH beefs and related tracks.

Cypher 2.0 is **not** intended to be:

- A Spotify replacement or full music streaming service.
- A generic social network with private messaging as a core interaction.
- A private chat or group-chat product.
- A traditional news or editorial publication at launch.
- A rap battle hosting or tournament platform.
- A ticket-booking or ticket-selling platform.
- An e-commerce marketplace at launch.

---

# 3. Product principles

These principles should guide product, UX, design and engineering decisions.

## 3.1 Simple for everyone

A person who is unfamiliar with DHH must be able to understand the interface and participate. Do not assume users know terms such as cadence, lyricism, punchline structure or production techniques.

## 3.2 Rating is the central product action

The community rating must be easy to find, understand and submit. It should be one of the most prominent parts of a song's page and a recognisable part of the overall brand experience.

## 3.3 Simple first, advanced when wanted

Do not place every possible rating field, tag or statistic in front of a first-time user. The default experience should be lightweight. Detailed feedback should be optional and progressively disclosed.

## 3.4 Human language over critic jargon

Tags and labels should sound like the way actual listeners react to a song. They should be conversational, expressive and understandable—not a form full of technical music-critic categories.

## 3.5 Public, content-centred interaction

Users interact around public content: songs, artists, albums, posts, beef pages and collaboration listings. Comments and replies are public and attached to the relevant content. **There is no direct/private messaging system.**

## 3.6 Music and community should reinforce each other

A song page should lead to reviews and discussion. A community post should be able to link to a song or artist. An artist page should connect to their discography and creator profile. These experiences should feel like one connected product, not separate mini-websites.

## 3.7 Culture-first, not gimmicky

The platform should feel authentic to DHH while remaining welcoming to new listeners. Avoid forced slang, excessive visual effects, unnecessary gamification and generic SaaS styling.

## 3.8 Trust and context

Ratings, rankings, beef timelines and audience polls must be presented with enough context that users understand what the information represents. Do not present rumours as established facts or a small number of votes as universal consensus.

## 3.9 Mobile-first and accessible

The platform must work well on phones as well as desktop. Core actions such as discovering a song, rating it and joining a discussion should be easy on a small screen.

## 3.10 Build in phases

Build the foundations and dependencies first. Do not implement future features before the core catalogue, rating, public interaction, permissions and moderation foundations are reliable.

---

# 4. Audience and user types

Cypher 2.0 should serve multiple types of users without making the product confusing.

## 4.1 Casual listener / newcomer

A person who enjoys a few rap songs or artists but does not follow the DHH scene closely.

Needs:
- Understand what a song or artist is.
- Discover popular and new music.
- See the community's overall rating.
- Understand audience reactions in everyday language.
- Submit a quick rating without technical knowledge.
- Read simple explanations of beef histories and references.

This audience is essential. Do not design only for hardcore hip-hop fans.

## 4.2 Regular DHH listener

A listener who follows artists, releases, collaborations and ongoing conversations.

Needs:
- Discover new releases and underground artists.
- Rate songs and albums.
- Write reviews and comment on music.
- Follow artists and community members.
- Browse rankings and trending discussions.
- Understand the context behind beefs and diss tracks.

## 4.3 Enthusiast / deeply involved fan

A person who follows lyrics, flows, production, references, artist histories and scene developments closely.

Needs:
- Optional detailed rating dimensions.
- More nuanced reviews and song discussions.
- Release credits and contributor information.
- Historical catalogues and discographies.
- Detailed beef timelines and track sequences.
- Meaningful ranking filters and rating distributions.

## 4.4 Artist

A rapper or performer whose music and public profile may be represented in the catalogue.

Needs:
- Accurate artist page and discography.
- Ability to claim or verify an artist profile in a future/defined workflow.
- Publicly share releases and updates.
- Read audience feedback and ratings.
- Be discoverable by listeners and creators.

An artist profile can exist before the artist creates a user account. The artist record and the person’s login account should be conceptually separate.

## 4.5 Creator / collaborator

A producer, beatmaker, lyricist, songwriter, vocalist, mixing/mastering engineer, videographer, designer or other person working in the music ecosystem.

Needs:
- A public creator profile and portfolio.
- Relevant skills, genres, languages and location.
- Ability to show whether they are open to collaboration.
- Ability to discover public collaboration opportunities.
- Ability to express interest through a public, content-linked mechanism.

The exact public application/interest workflow is still to be finalised. It must not rely on private direct messages.

## 4.6 Moderator and administrator

People responsible for catalogue quality, user safety, content moderation, featured content and platform operations.

Needs:
- Role-based administrative access.
- Tools to review user reports and remove harmful content.
- Tools to create and manage catalogue records.
- Tools to inspect suspicious ratings and platform activity.
- Auditable actions and clear permission boundaries.

---

# 5. Core product pillars and feature scope

## 5.1 Music archive and discovery

**Status: Confirmed core pillar.**

The platform should maintain a structured catalogue of Desi Hip Hop music and related releases.

### Supported catalogue types

- Singles and individual tracks.
- Albums.
- EPs.
- Mixtapes.
- Collaborative projects.
- Freestyles and cyphers.
- Diss tracks and other releases relevant to documented beefs.
- Instrumentals and beat releases may be considered, subject to catalogue scope.

### Song metadata

A song record may include:

- Song title.
- Cover artwork.
- Main artist or artists.
- Featured artists.
- Release date.
- Release type and associated album/project.
- Language(s).
- Genre and subgenre, where useful.
- Producer / beatmaker credits.
- Lyricist / songwriter credits.
- Recording, mixing and mastering credits where available.
- Label or independent release information.
- Official listening links (Spotify, YouTube, Apple Music, SoundCloud or other supported services).
- Community rating and rating count.
- Reviews and public discussion.

Credits are important. A producer, songwriter or other contributor should be discoverable from the song page where appropriate, rather than being hidden behind the main artist credit.

### Album / project metadata

An album, EP or mixtape page may include:

- Project title and cover.
- Main artist(s) and contributors.
- Release date.
- Tracklist and track order.
- Track-level links to individual song pages.
- Description and relevant credits.
- External listening links.
- Its own separate project rating and reviews, if project-level ratings are supported.

Song ratings and project ratings must not be accidentally mixed. A project's rating should represent the project-level audience opinion, while each song retains its own score.

### Search and filters

Search should eventually cover:

- Songs.
- Albums, EPs and mixtapes.
- Artists.
- Producers and other credited creators.
- Beef pages.
- Community posts and discussions, where technically useful.

Possible filters:

- Artist.
- Release year/date.
- Language (for example Hindi, Punjabi, Urdu and English).
- Genre/subgenre.
- Release type.
- Main or featured artist.
- Producer/credited contributor.
- Rating range.
- Underground/mainstream or other editorial classification, if the platform defines one consistently.

### Discovery collections

Potential catalogue discovery sections:

- Trending songs.
- Latest releases.
- Highest-rated songs.
- Most-discussed songs.
- Rising or newly discovered artists.
- Popular albums/projects.
- Underrated releases.
- Classic DHH releases.
- Recently reviewed songs.

**Important:** Trending, highest-rated and most-discussed are different concepts. Do not use one metric as a substitute for all three.

---

## 5.2 Song detail page — the central page of the product

**Status: Confirmed highest-priority experience.**

Every song should have a dedicated page. The song page is the centre of music discovery, ratings, reviews and content-linked community activity.

### Recommended page structure

1. **Song header**
   - Cover art.
   - Song title.
   - Main and featured artists.
   - Release date and release/project information.
   - Relevant credits such as producer.
   - External listening options.

2. **Community rating summary**
   - Prominent overall rating out of 10.
   - Number of ratings.
   - Rating distribution.
   - Clear button/action to rate.
   - Optional indication of how the user's own rating compares with the community, if useful.

3. **Listening area**
   - Official embedded player where the provider supports it.
   - External listening links when embedding is not available.
   - No unauthorised extraction, copying or hosting of streamed audio.

4. **Quick rating and optional detailed feedback**
   - Simple default rating flow.
   - Optional verdict and listener-reaction tags.
   - Optional written review.
   - Optional advanced breakdown.

5. **Reviews**
   - Separate from quick ratings.
   - Public written opinions.
   - Likes/reactions and public replies.
   - Sorting options such as recent and helpful/popular, subject to final rules.

6. **Song discussion**
   - A public discussion thread or content-specific discussion area.
   - Users can comment and reply to one another publicly.
   - The discussion remains attached to the song.
   - It is not a private chat room and does not create personal conversations outside the public thread.

7. **Lyrics / bar context (future or permission-dependent)**
   - Lyrics display or annotations only where the platform has the rights or appropriate permission.
   - Potential bar-by-bar public discussion.
   - Potential community-highlighted bars or references.
   - Do not assume that linking to a streaming service grants rights to republish lyrics or artwork.

8. **Related content**
   - Artist page.
   - Album/project page.
   - Producer and other contributor pages.
   - Related songs, tracks from a beef or relevant discussion posts.

### Song discussion versus review

Keep these concepts distinct:

- **Review:** A considered opinion about the song. It may be longer and is part of the song's review area.
- **Discussion/comment:** A conversational public response or question attached to the song or to another user's review/comment.
- **Rating:** A numerical score and optional reactions. A user does not need to write a review to rate.

---

## 5.3 Rating and review system

**Status: Confirmed core system. The exact final scoring rules and tag vocabulary still need finalisation.**

The rating system is one of the most important parts of Cypher 2.0. It must be approachable to someone who is not deeply familiar with hip-hop, but still offer depth to users who want to express a more detailed opinion.

### 5.3.1 Main principle

> **Easy to participate. More depth for those who want it.**

A new user must not feel that voting requires music knowledge, a long form or a technical evaluation.

### 5.3.2 Default quick-rating flow

Recommended basic flow:

1. User opens a song page.
2. They see the song's community score and a clear “Rate this track” action.
3. They choose an overall rating from 1 to 10.
4. They can submit immediately.
5. They may optionally add a verdict, reaction tags or a written review.

**A numerical rating alone must be enough to submit a valid rating.** No verdict, tag, dimension or written review should be mandatory.

### 5.3.3 Overall rating

- Scale: **1–10**.
- Decimal community averages are allowed (for example, 8.4/10).
- The overall audience score should be prominent on the song page and in catalogue cards.
- Each user's rating should be editable later, subject to a clear one-rating-per-user-per-song rule.
- The platform should display rating count and distribution so users can understand the sample behind an average.

The exact meaning/description of each number (for example what a 5 or 8 represents) is still a decision. If labels are added, use simple and neutral language rather than technical definitions.

### 5.3.4 Optional verdicts

Verdicts should express the listener's overall reaction in familiar language. They are optional and should not block rating submission.

Initial examples discussed:

- **Banger 🔥** — absolutely loved it.
- **On Repeat 🔁** — can't stop playing it.
- **Hits Different 🖤** — something about it feels special.
- **Solid Track 🤝** — pretty good overall.
- **Not My Vibe 🎧** — not really my taste.
- **Didn't Hit 🤷** — it did not work for me.

Other candidate language from the earlier DHH 2.0 concept—such as “Classic”, “Replay Value”, “Lyrical”, “Mid” or “Experimental”—may be reviewed, but should not automatically be treated as approved final labels.

A verdict is not the same as a numerical rating. It captures a quick feeling; the score captures the user's rating on the 1–10 scale.

### 5.3.5 Optional listener-reaction tags

Tags should sound like real reactions from listeners, not formal review criteria. They should be conversational, expressive, understandable and culturally natural without forcing slang.

Candidate tags discussed:

**Lyrics / bars**
- That Bar Was Crazy.
- Lyrics Hit Home.
- Mad Wordplay.
- That Line Stuck With Me.

**Flow / delivery**
- Flow Too Smooth.
- Bro Went Off.
- Crazy Delivery.
- The Verse Went Hard.

**Beat / production**
- Beat Goes Hard.
- That Beat Is Crazy.
- Production Is Clean.
- Insane Switch-up.

**Hook / catchiness**
- Hook Stuck in My Head.
- Catchy AF.
- Can't Get That Hook Out.

**Feeling / overall impact**
- Gave Me Chills.
- Hits Different.
- Straight Vibes.
- Lyrics Hit Home.

**Critical / mixed reactions**
- Hook Fell Flat.
- Beat Carried It.
- Felt Repetitive.
- Didn't Feel It.

These are a working tag bank, not final locked copy. Review the wording with actual DHH listeners before finalising it. Avoid too many tags, overlapping meanings or tags that are only understandable to insiders.

Recommended UX rules:

- Tags are optional.
- Show a small, curated set first.
- Offer an expansion option for more tags if needed.
- Consider limiting selection to a small number (for example, up to three) so the tags remain meaningful. This limit is a recommendation and needs approval.
- Include positive, mixed and negative reactions.
- Do not imply that choosing a negative reaction is wrong or that every song should be praised.

### 5.3.6 Optional written review

- A user can add a written review if they have more to say.
- It should not be required for a rating.
- Keep the input inviting and straightforward, for example: “Tell the Janta what you thought about this track…”
- Reviews should be public and support replies, subject to moderation rules.
- A review and a quick rating should be linked to the same user/song context without forcing the user to complete both.

### 5.3.7 Optional advanced rating breakdown

The old CYPHR project used structured dimensions and strength/improvement tags to evaluate show performances. Cypher 2.0 may take inspiration from the concept of optional structured feedback, but must not copy the old show's rating workflow.

Possible optional dimensions for a song:

- Lyrics and writing.
- Flow and delivery.
- Beat and production.
- Hook and catchiness.
- Replay value / overall listening experience.

Use plain-language names. Technical explanations can be shown on demand for enthusiasts.

Advanced rating must be collapsed or secondary by default. It must never be required to submit a normal rating.

### 5.3.8 Community rating display

The song page should show:

- Overall average out of 10.
- Number of ratings.
- A rating distribution (for example, how ratings are spread across scores).
- Optional verdict distribution.
- Optional reaction-tag distribution.

A possible section name is **“The Janta's Take”**. This is a candidate product label, not yet a locked brand decision.

The rating distribution helps show whether a score reflects broad agreement or polarised opinions. Two songs with the same average can have very different distributions.

### 5.3.9 Rating integrity

Requirements to plan for:

- One active rating per user per song, with editing allowed if approved.
- Prevent duplicate submissions from the same account.
- Rate limiting and suspicious-activity detection.
- Avoid letting a tiny number of ratings create misleading chart positions.
- Display rating counts alongside averages.
- Consider a minimum rating count for public rankings.
- Keep raw user ratings separate from calculated aggregates so scores can be recalculated.

**To decide:** Final aggregation formula, minimum vote thresholds, anti-brigading logic, how deleted/hidden accounts affect aggregates and whether advanced dimension scores contribute to the main score. Do not invent these rules during implementation.

### 5.3.10 Songs versus albums

Song ratings and album/project ratings should be distinct. Do not calculate an album's rating by silently averaging songs unless that behaviour is explicitly chosen and explained. The platform may support a quick project-level rating using the same simple 1–10 concept.

---

## 5.4 Artist profiles and discography

**Status: Confirmed core pillar.**

Artist pages should be structured profiles, not just links attached to songs.

### Artist profile fields

- Artist/stage name.
- Profile image.
- Cover/banner image.
- Biography/description.
- City/region/country where appropriate.
- Languages.
- Genres/subgenres.
- Active years or career information, where known.
- Social links.
- Streaming links.
- Verification/claim status.

### Discography

- Singles.
- Albums.
- EPs.
- Mixtapes.
- Featured appearances.
- Collaborations.
- Freestyles/cyphers.
- Diss tracks and releases tied to documented beefs.

### Artist community information

Potential display areas:

- Total song ratings/reviews.
- Most-rated releases.
- Highest-rated releases.
- Most-discussed songs.
- Followers.
- Recent public posts or updates.
- Relevant producer/creator credits.

Do not reduce an artist to one simplistic “quality score”. Any overall artist score or artist ranking needs a clearly defined methodology and should be treated as a separate future decision.

### Artist claiming and verification

Recommended future workflow:

- Artist records can be created by admins or from approved catalogue suggestions.
- An artist or authorised representative can request to claim a profile.
- Admins verify identity/authority before granting official control.
- Verified artists may be allowed to submit release updates and official links.

Exact verification criteria and permissions are to be decided.

---

## 5.5 Public community — Twitter-like, not private chat

**Status: Confirmed core pillar.**

The community should feel like a social feed for DHH opinions and content. It should be familiar and easy to use, with interactions centred on public posts and pages.

### Feed capabilities

Users may be able to:

- Publish text posts.
- Share relevant images or media, subject to upload and moderation rules.
- Attach/link songs, albums, artists, beef pages or other supported content.
- Like/react to posts.
- Comment on posts.
- Reply to comments publicly.
- Repost/share public posts, if included in the final feature scope.
- Bookmark/save posts.
- Follow users and artists.
- Create polls, if included in the final community scope.

### Suggested feed modes

- **Following:** posts from accounts the user follows.
- **Trending:** posts currently receiving meaningful engagement.
- **Latest:** chronological public posts.

The final feed ranking algorithm is not yet defined. Avoid designing it so that controversy or raw engagement always wins over relevance and quality.

### Suggested post categories

- Music and releases.
- Lyrics and bars.
- Artists.
- Beef and diss tracks.
- Underground DHH.
- Opinions and hot takes.
- Industry and culture.
- Events and concerts (when that module launches).
- Collaboration opportunities.

These categories should help discovery, but should not make posting unnecessarily complicated.

### Content-linked conversations

A post or comment may link to the relevant song, artist, album, beef or collaboration listing. This helps the user move from a general feed into a more focused discussion.

### Public interaction rules

- Comments and replies are visible in the relevant public thread, subject to privacy and moderation rules.
- Users may reply to one another publicly within that thread.
- There is no private conversation feature.
- The product must not provide a direct message button, inbox or private chat route.
- Do not introduce private project chat or private group chat as a workaround.

---

## 5.6 Creator profiles and collaboration opportunities

**Status: Intended feature area; exact workflow is still to be decided.**

The collaboration idea is for creators to discover one another and discover public opportunities to work together. It is not intended to become a private messaging product.

### Creator types

Potential roles include:

- Rapper / vocalist.
- Music producer / beatmaker.
- Lyricist / songwriter.
- Composer.
- Mixing engineer.
- Mastering engineer.
- Recording engineer.
- Videographer / editor.
- Photographer.
- Graphic designer / cover artist.
- Other DHH-related creative roles.

### Public creator profile

Potential fields:

- Display name and profile image.
- Creator role(s).
- Short bio.
- Skills.
- Genres/styles.
- Languages.
- Location and remote-work preference.
- Portfolio and public work samples.
- Links to previous releases or credited work.
- Availability/open-to-collaborate status.
- Preferred collaboration arrangement (paid, unpaid, revenue-share or open to discussion).

### Collaboration board

A user/creator can publish a public listing explaining what kind of collaborator they are looking for.

Example:

**Looking for a producer for a Hindi drill track**

- Role needed: Producer.
- Genre/style: Hindi drill.
- Location: Remote or Delhi NCR.
- Project description: Looking for an original beat with a defined style/reference.
- Arrangement: Open to discussion.
- Expected contribution/deliverables.
- Deadline or availability, if relevant.
- Portfolio/reference links.

### Public interest and responses

Possible mechanisms:

- Public comments on the listing.
- A visible “Interested” or “Apply” action that creates a public or owner-visible application record.
- Public portfolio links and a short application statement.

**To decide:** Whether applications are public to everyone or only visible to the listing owner, how a listing owner selects collaborators, whether there is any structured acceptance status, and what contact details can be shared. Whatever mechanism is chosen must not add direct messages or private chat.

### Collaboration safeguards

- Clear paid/unpaid/revenue-share terms.
- No misleading job or project listings.
- Report and moderation controls.
- Rules for portfolio ownership and permission to share samples.
- Clear credits and rights expectations.
- Avoid implying the platform guarantees work, payment or a successful collaboration.

### Deliberately excluded from the current concept

- Direct messaging to negotiate collaborations.
- Private group chats.
- Private chat-based project workspaces.
- A full project-management suite with private conversations.

A public opportunity board and public creator profiles are the current direction. Any other workflow must be agreed before implementation.

---

## 5.7 Beef archive and discovery

**Status: Intended feature; separate from rap battles.**

The platform may include a dedicated **Beef** section because rap beefs are a recognisable part of hip-hop culture and can be a strong discovery experience for both established fans and newcomers.

This is not a rap battle hosting feature. It is an informational, historical and community-discussion archive of documented rivalries.

### Beef directory

Potential directory cards may show:

- Names of the artists/sides involved.
- A short neutral description.
- Status (ongoing, inactive, resolved or other defined status).
- Key associated tracks.
- Timeline/period.
- Community discussion activity.

### Individual beef page

Each beef should have a structured page with:

1. **Overview:** Who is involved and what the publicly known dispute concerns.
2. **How it started:** The origin and earliest documented context.
3. **Timeline:** Important public events and releases in chronological order.
4. **Track history:** Relevant diss tracks, responses and other associated releases, with links to song pages and official listening sources.
5. **Artist links:** Public profiles of the artists involved.
6. **Audience opinion:** Optional polls or support distribution showing which side the participating audience supports.
7. **Discussion:** Public comments and replies attached to the beef page.

### Timeline and track relationships

Each timeline item should be able to reference:

- Date or approximate period (clearly labelled if approximate).
- Publicly documented event/statement.
- Relevant track or release.
- Artist/side associated with it.
- Reliable source/reference links where available.

### Audience support and polls

The platform may ask users which side they support or how they interpret a particular track. Results must be shown as the opinion of participating users, not as objective proof of who was right.

Poll rules, eligibility, closing dates and whether results are public before voting ends remain to be decided.

### Accuracy and fairness

- Separate verified/publicly documented events from rumours, speculation and fan theories.
- Attribute contested claims.
- Do not present an allegation as fact.
- Keep descriptions neutral and informative.
- Provide reporting/correction mechanisms.
- Community support percentages are audience sentiment, not factual verdicts.

### Distinction from excluded features

Cypher 2.0 is **not** building user-versus-user rap battles, battle brackets, battle tournaments or a rap-battle competition system at this stage. The Beef section is an archive and discussion experience.

---

## 5.8 Rankings and charts

**Status: Planned core-supporting feature; exact formulas are to be decided.**

Potential chart categories:

- Highest-rated songs.
- Highest-rated albums/projects.
- Trending songs.
- Most-discussed songs.
- Most-reviewed songs.
- Rising artists.
- Most-followed artists.
- Most-discussed artists.
- Underrated songs/artists (only if a transparent definition is established).
- Most-supported side in a particular beef (poll-specific, not a general artist ranking).

Possible time filters:

- Weekly.
- Monthly.
- Yearly.
- All-time.

### Ranking integrity

- Show rating count next to rating average.
- Consider minimum sample sizes.
- Avoid letting a very small number of perfect ratings dominate the chart.
- Separate rating-based charts from activity/trending charts.
- Explain what each ranking measures.
- Prevent suspicious vote manipulation where practical.

Do not create a single universal DHH “best artist” ranking without defining what it measures.

---

## 5.9 Events and concerts directory

**Status: Future phase. Informational listings only.**

The platform may later include a page to discover DHH concerts, cyphers, open mics, meetups and other relevant events.

### Event information

A listing may include:

- Event name/title.
- Featured artist(s) or lineup.
- Date and time.
- Venue.
- City/location.
- Event description.
- Organiser/promoter details where appropriate.
- Poster or event image, with permission.
- Age restrictions or entry notes, where applicable.
- External ticket booking URL.

### Ticketing approach

**Confirmed:** Cypher 2.0 will not build its own ticketing or payment system for this feature.

The website should simply display event details and link users to the external website where tickets can be purchased.

No in-platform ticket checkout, payment processing, ticket issuance or booking management is required.

---

## 5.10 Editorial and news

**Status: Deferred. Not part of the current build.**

The earlier DHH 2.0 document and old CYPHR concept included news, interviews and editorial pages. The founder has clarified that these should not be added for now.

Do not build:

- A news homepage.
- An editorial publishing system.
- A journalist/author dashboard.
- A news feed as a core navigation section.
- Interview/article management as part of the MVP.

If the platform later needs editorial content, reconsider it as a separate future decision. Do not quietly add it during development.

---

## 5.11 Merchandise

**Status: Future / last-stage expansion.**

Merchandise was part of the original DHH 2.0 long-term concept, but it is not a current priority. Keep it for a later stage after the core music, rating and community product is established.

Potential future features:

- Artist merchandise discovery.
- Product listings.
- Artist/brand store links.
- External purchase links initially.
- More advanced commerce only if justified later.

Do not build a full e-commerce engine in the initial product.

---

## 5.12 AI capabilities

**Status: Future exploration, not a core launch requirement.**

Possible future uses, only after the platform has useful real data:

- Summarising community opinions about a song.
- Summarising long public discussions.
- Identifying commonly selected positive/critical listener reactions.
- Music discovery recommendations.
- Natural-language search.
- Helping explain lyrical references where appropriate and reliably sourced.
- Suggesting creator profiles based on public skills and stated interests.
- Flagging likely spam or abusive content for human review.

AI must not invent community consensus, create fake user ratings, present unverified beef claims as fact or make unsupported judgments about artists. AI moderation should not be the only moderation mechanism.

---

# 6. Listening and music-platform integrations

**Status: Desired capability; exact providers and implementation are to be verified.**

The founder wants users to be able to listen to a song or a permitted snippet from the song page, ideally without leaving Cypher 2.0.

## 6.1 Preferred experience

- Use official provider embeds when available and permitted.
- Store the provider and the relevant external track/album identifier or URL.
- Show an appropriate embedded player on the song page.
- Provide a clear external “Listen on…” link when embedding is unavailable.
- Potentially support artist-uploaded audio previews only where the uploader has the necessary rights and the platform has appropriate storage/permission rules.

## 6.2 Potential providers

Potential integrations include:

- Spotify.
- YouTube / YouTube Music where supported through official embed experiences.
- Apple Music.
- SoundCloud.
- Other services where a legitimate embed or link integration is available.

## 6.3 Important constraints

- Do not scrape, rip, download or re-host audio from streaming providers.
- Do not assume that a provider API will always return playable previews.
- Do not rely on a preview field as the only way music is played.
- Do not upload or display artist audio without appropriate rights/permission.
- Respect provider branding, playback and API terms.
- Verify current provider documentation and terms when implementing each integration.
- Use external links as a fallback.

## 6.4 Artwork and lyrics

Album artwork, promotional images and lyrics may be protected content. The product must use official/authorised sources, user-provided material with appropriate permission, or other legally permitted methods. A streaming link does not automatically grant permission to reproduce artwork or lyrics on Cypher 2.0.

---

# 7. Homepage and navigation

## 7.1 Homepage purpose

The homepage should help a visitor understand Cypher 2.0 quickly and take one of the main actions:

- Discover a song.
- Find an artist.
- See what the community is rating or discussing.
- Explore a beef or public collaboration opportunity.

It should not become an endless collection of unrelated sections.

## 7.2 Possible homepage sections

Recommended sections, subject to layout testing:

1. **Hero / introduction:** Explain the platform and direct users to explore music.
2. **Trending songs:** Current community activity, clearly distinct from highest-rated.
3. **Latest releases:** New entries in the catalogue.
4. **Popular / rising artists:** Artist discovery.
5. **The Janta's Take:** Selected community rating or review highlights.
6. **Community pulse:** Public posts and discussions.
7. **Beef spotlight:** A relevant documented beef page or timeline.
8. **Collaboration opportunities:** Selected public listings, when that module is ready.
9. **Footer:** Important navigation, policies, help and social links.

Do not show every future module on the homepage before it is active. Keep the page focused.

## 7.3 Suggested primary navigation

Initial navigation may include:

- Home.
- Explore / Music.
- Artists.
- Community.
- Collaborate.
- Beef.
- Rankings.

Events may be introduced later. Editorial/news and merch should not be in the current main navigation. The final labels and ordering need design review.

## 7.4 Possible routes

These are conceptual route examples, not a locked router specification:

- `/` — Homepage.
- `/explore` — Music catalogue and discovery.
- `/songs/:id` — Song detail, ratings, reviews and discussion.
- `/albums/:id` — Album / project page.
- `/artists` — Artist directory.
- `/artists/:id` — Artist detail page.
- `/community` — Public community feed.
- `/posts/:id` — Individual public post and replies.
- `/collaborate` — Creator discovery and public collaboration opportunities.
- `/creators/:id` — Public creator profile.
- `/collaborations/:id` — Public collaboration listing detail.
- `/beef` — Beef directory.
- `/beef/:id` — Individual beef history and discussion.
- `/rankings` — Charts and rankings.
- `/profile/:username` — Public user profile.
- `/settings` — Account preferences.
- `/admin` — Administrative back office.
- `/events` — Future informational event directory.

No `/messages` or direct-message route should exist.

---

# 8. User accounts, identity and permissions

## 8.1 Guest access

Recommended:

- Guests can browse public songs, albums, artists, ratings, public posts and beef pages.
- Guests may be able to search and view catalogue information without signing in.
- Account creation is required for actions that create or modify user-generated content, such as rating, reviewing, posting, commenting, following or submitting collaboration interest.

The exact guest/action gating should be finalised during UX design.

## 8.2 Account types and roles

A user may be a fan and creator at the same time. Roles should describe permissions, not force people into mutually exclusive identities.

Potential roles:

- Regular user / fan.
- Artist account or claimed artist-profile manager.
- Creator profile owner.
- Moderator.
- Editor/content manager only if editorial is introduced in the future.
- Admin.
- Super Admin.

## 8.3 User profile

Potential public fields:

- Username/handle.
- Display name.
- Profile image.
- Short bio.
- Favourite genres/artists (optional).
- Public posts.
- Public reviews/ratings, depending on privacy settings.
- Followers/following.
- Creator profile link, if applicable.

Private account settings may include email, authentication settings, notification preferences and account controls. Private information must not be exposed publicly.

## 8.4 Notifications

A notification centre may later notify users about:

- Replies to their public posts/comments/reviews.
- Mentions.
- New followers.
- Activity on content they follow or bookmark.
- Artist releases or important platform announcements, where enabled.
- Collaboration listing responses or status changes.

Notifications are not private messages. They only inform users about public content interactions or platform events.

---

# 9. Admin dashboard and platform operations

**Status: Foundational requirement.**

Cypher 2.0 needs an administrative system to manage the catalogue, community and platform safely. This should be planned early, not left until after the public site is complete.

## 9.1 Admin overview

Possible metrics:

- Total users.
- New registrations.
- Active users.
- Songs and albums in catalogue.
- Artist profiles.
- Ratings and reviews submitted.
- Public posts and comments.
- Open collaboration listings.
- Beef pages and related tracks.
- Pending reports/moderation queue.

## 9.2 Catalogue management

Admins/catalogue managers should be able to:

- Create, edit and archive song records.
- Create, edit and archive album/project records.
- Create and manage artist profiles.
- Manage producer and contributor credits.
- Link songs to artists, projects and beef pages.
- Add official streaming links and permitted embed identifiers.
- Manage cover images and other authorised assets.
- Detect and resolve duplicate catalogue records.
- Review community-submitted catalogue suggestions, if enabled.

## 9.3 Community management

Admins/moderators should be able to:

- Review reported posts, comments and reviews.
- Remove or hide content that violates rules.
- Restrict or suspend accounts when justified.
- Review user appeals, if an appeals process is introduced.
- Pin or feature appropriate public content.
- Manage polls, if polls are enabled.
- Review suspicious rating activity.

## 9.4 Collaboration management

Potential controls:

- Review reported listings.
- Remove misleading or harmful opportunities.
- Restrict repeat spammers.
- Review creator verification requests, if verification is introduced.

## 9.5 Beef archive management

Admins/editors responsible for the archive should be able to:

- Create and edit beef pages.
- Add timeline items and source links.
- Link relevant tracks and artist profiles.
- Correct or remove inaccurate information.
- Clearly label uncertain or disputed information.

## 9.6 Event management — later

When the event directory is introduced:

- Create, edit and archive event listings.
- Add external ticket URLs.
- Review user-submitted event suggestions.
- Remove expired or misleading events.

The admin panel manages information only; it does not process ticket sales.

## 9.7 Admin security

- Use server-enforced role-based permissions.
- Never rely only on hiding admin routes in the frontend.
- Protect privileged database operations.
- Keep an audit history for important administrative actions.
- Store secrets in environment/server configuration, never in public frontend code.
- Separate development/test data from production community data.

---

# 10. Moderation, safety and trust

Public participation requires a clear moderation system.

## 10.1 Required moderation concepts

- Report a post, comment, review, user or collaboration listing.
- Block or mute a user, subject to defined behaviour.
- Spam prevention and rate limits.
- Controls against duplicate or manipulated ratings.
- Rules against threats, doxxing, harassment and impersonation.
- Rules for using copyrighted audio, images and lyrics.
- Clear community guidelines.
- Transparent moderation actions and an internal audit trail.

## 10.2 Criticism versus harassment

Cypher 2.0 should allow strong opinions and honest criticism of music, lyrics, production and public artistic work. It should not permit threats, targeted harassment, private information exposure or abusive conduct directed at people.

## 10.3 Beef-related moderation

Beef pages and discussions need additional care:

- Do not amplify unverified allegations as facts.
- Attribute contested claims to public statements or sources.
- Separate confirmed chronology from speculation.
- Prevent threats or calls for harassment against artists or fans.
- Poll outcomes must be labelled as the opinion of participating users.

---

# 11. Visual identity and UX direction

**Status: Direction agreed; final design tokens and exact interface are to be designed.**

## 11.1 Relationship to the old CYPHR website

The founder has clarified that the old CYPHR / show-focused project is **not** the product blueprint for Cypher 2.0.

Use the old CYPHR website primarily as **visual inspiration**—for example, aspects of its dark, bold, high-contrast presentation and overall visual quality. Do not copy its show-specific features, routes, contestant systems, episode countdowns or MTV Hustle identity.

Cypher 2.0 is the broader DHH music/community product defined in this document.

## 11.2 Visual direction

Recommended direction:

- Dark, premium, content-first visual identity.
- Near-black/charcoal backgrounds.
- Off-white primary text and muted secondary text.
- A controlled red/crimson accent inspired by the old CYPHR visual identity.
- Strong editorial typography and clear hierarchy.
- High-quality artist, song and project imagery.
- Spacious layouts and readable content.
- Clean, restrained cards and borders.
- Subtle transitions and hover states.
- Responsive layouts designed for mobile first.

Avoid:

- Excessive neon.
- Overuse of purple/pink gradients.
- Heavy glow effects.
- Glassmorphism everywhere.
- Generic SaaS dashboard aesthetics on public pages.
- Excessive cards, clutter and long, endless homepage sections.
- Animations that distract from music, ratings or discussion.

## 11.3 Design system rules

- Centralise colours, typography, spacing, radii and component tokens.
- Use semantic token names rather than scattering raw colour values throughout components.
- Keep the font system small and consistent.
- Build reusable components for song cards, artist cards, rating summaries, tags, review cards, comment threads and content headers.
- Support clear loading, empty, error and success states.
- Ensure readable contrast, keyboard accessibility and usable touch targets.

Exact palette values, typefaces, component dimensions and light-mode requirements are **to decide**. The current direction is dark-first; do not assume a light mode is mandatory unless approved.

---

# 12. Conceptual data model

This is a high-level list of the information the product is likely to need. It is not a final database schema.

| Domain | Main entities / records |
|---|---|
| Identity | Users, roles, profile settings, verification claims |
| Music catalogue | Artists, songs, albums/projects, releases, credits, genres, languages, provider links |
| Rating | User ratings, verdicts, reaction tags, optional detailed dimensions, aggregates |
| Reviews | Written reviews, likes/reactions, replies |
| Community | Posts, comments, replies, polls, poll responses |
| Social graph | Follows, likes, bookmarks, reposts (if enabled), blocks |
| Creator ecosystem | Creator profiles, skills, portfolios, collaboration listings, public applications/interest records |
| Beef archive | Beef records, sides/participants, timeline items, track links, source references, polls |
| Rankings | Chart definitions, ranking snapshots/aggregates, time windows |
| Events (future) | Event records, organisers, venue/location, external ticket links |
| Operations | Reports, moderation actions, notifications, audit logs, platform settings |

## 12.1 Important relationship examples

- One artist can have many songs.
- A song can have multiple credited artists and contributors.
- A song may belong to an album/project.
- A song has many user ratings and reviews.
- A song has public comments/discussions.
- A user can rate many songs but should have only one active rating per song.
- A user can create public posts and comment on other public content.
- A creator profile belongs to or is managed by a user account, but a catalogue artist record may exist without an account.
- A beef page can involve multiple artists and link to multiple tracks.
- An event can link to artists and an external ticket page.

## 12.2 Data integrity requirements

- Use stable identifiers for catalogue entities.
- Prevent duplicate artist/song records where possible.
- Keep raw user-submitted ratings separate from computed aggregates.
- Preserve credit relationships rather than storing contributor names as unlinked text wherever practical.
- Track created/updated timestamps.
- Use soft deletion/archive where needed for catalogue history and moderation.
- Validate and sanitise user-generated inputs.

---

# 13. Suggested development phases and dependencies

The order matters. Each phase should be tested before the next dependent system is added.

## Phase 0 — Product definition and repository audit

Goals:
- Finalise the requirements and outstanding product decisions.
- Inspect the existing CYPHR codebase and determine what is reusable.
- Confirm the actual framework, routing, styling, authentication and database setup.
- Identify old show-specific logic and assets that should not carry into Cypher 2.0.
- Define initial information architecture and database relationships.

Deliverables:
- Approved product requirements.
- Existing-code audit.
- Initial data model.
- Initial user roles and permissions.
- Feature priority list.

## Phase 1 — Foundation and admin essentials

Goals:
- Establish the design system and reusable UI structure.
- Set up authentication and user roles.
- Establish database and storage foundations.
- Set up routing and page layouts.
- Build the first usable admin/catalogue management foundation.
- Establish moderation/reporting foundations before public user-generated content expands.

Deliverables:
- Responsive shell and navigation.
- Account creation/login and profile foundation.
- Role and permission enforcement.
- Admin access and essential catalogue CRUD.
- Basic reporting/moderation tools.

## Phase 2 — Music catalogue and song pages

Goals:
- Build artist, song and album/project records.
- Build discovery pages and search.
- Build song and artist detail pages.
- Add external listening links and supported official embeds.
- Manage contributor credits and relationships.

Deliverables:
- Working music archive.
- Artist directory and artist pages.
- Song detail pages.
- Album/project detail pages.
- Basic catalogue search and filters.

## Phase 3 — Rating and review system

Goals:
- Implement quick 1–10 rating.
- Add optional verdicts and listener-reaction tags.
- Add optional written reviews.
- Add optional advanced rating breakdown only if approved.
- Calculate and display community averages, counts and distributions.
- Add integrity and duplicate-vote protections.

Deliverables:
- Simple rating experience.
- Rating summaries across song pages and cards.
- Reviews area.
- Rating management and recalculation in admin.

## Phase 4 — Public community system

Goals:
- Build the Twitter-like public feed.
- Add posts, content links, likes/reactions, comments and public replies.
- Add user profiles, follows and bookmarks as prioritised.
- Connect community posts to songs, artists, albums and beef pages.
- Expand notifications and moderation.

Deliverables:
- Public community feed.
- Post detail and comment threads.
- Public user profiles.
- Content-linked interactions.

**No direct messaging or private chat is part of this phase or any other phase.**

## Phase 5 — Creator profiles and public collaboration board

Goals:
- Add creator profiles and role/skill/portfolio fields.
- Add creator discovery and search filters.
- Add public collaboration listings.
- Define and implement a public or listing-owner-visible interest/application mechanism.
- Add reporting and anti-spam controls.

Deliverables:
- Creator directory.
- Creator profile pages.
- Collaboration board and listing details.
- Public interaction/application workflow without DMs.

## Phase 6 — Beef archive and rankings

Goals:
- Build beef directory and individual beef pages.
- Add documented timelines and relevant track relationships.
- Add public audience polls/support indicators if approved.
- Build song/project charts and other rankings with transparent definitions.

Deliverables:
- Beef archive.
- Timeline and track links.
- Beef discussion.
- Rankings and chart pages.

## Phase 7 — Events and concerts directory

Goals:
- Add informational event listings.
- Add event detail pages and external ticket links.
- Add admin or approved-submission event management.

Deliverables:
- Event directory and filters.
- Event details.
- External booking links only.

No in-platform ticketing or payments.

## Phase 8 — Future expansions

Only consider after core product usage justifies them:

- AI summaries and discovery recommendations.
- More advanced creator matching.
- Merchandise discovery/store links and later commerce if appropriate.
- Editorial/news if the founder explicitly reopens the decision.
- Additional analytics and platform capabilities.

Rap battle hosting and direct messaging remain excluded unless the founder explicitly changes the product direction.

---

# 14. Definition of done and quality requirements

A feature is not complete just because its screen looks finished.

For each milestone, verify:

- The feature works end to end.
- Data is saved and retrieved correctly.
- Permissions are enforced on the server/backend, not only in the UI.
- Loading, empty, error and success states are handled.
- Mobile and desktop layouts work.
- Inputs are validated and sanitised.
- Accessibility basics are followed.
- No obvious console/runtime errors remain.
- The feature does not accidentally introduce excluded functionality.
- Tests cover important business rules, especially rating uniqueness and permission checks.
- Code is organised and reusable.
- Documentation is updated.

## 14.1 Engineering principles

- Keep secrets out of client-side code.
- Use environment variables/configuration for credentials and environment-specific settings.
- Validate user inputs on trusted backend/server boundaries.
- Use role-based access control.
- Use reusable components and clear separation of responsibilities.
- Avoid duplicated business logic.
- Handle asynchronous failures clearly.
- Optimise image delivery and lazy-load heavy content where appropriate.
- Use pagination/infinite loading for long feeds and catalogues.
- Maintain useful logs and audit trails for privileged actions.
- Keep development/test data separate from production data.

## 14.2 Technology stack is not finalised

Previous project materials mention different architectures:

- An older CYPHR document describes Vite, React, TypeScript, TanStack Router, Tailwind CSS and Firebase.
- The newly uploaded README describes TanStack Start, React, TypeScript and Tailwind CSS.

The README is a starter-project document and does not prove the exact current product architecture. The actual repository must be audited before making a technology decision.

The founder intends to build with an AI-assisted development workflow (including Antigravity), but the application architecture, backend, database and deployment decisions must be based on the repository audit and Cypher 2.0 requirements—not copied blindly from the old show website.

---

# 15. Decisions already made — quick reference

These are the key constraints another AI or developer must preserve.

1. The new product name is **Cypher 2.0**.
2. The product is a broad Desi Hip Hop platform, not an MTV Hustle/show-specific website.
3. Music discovery, catalogue, song pages, ratings and reviews are central.
4. The rating flow must be extremely simple for casual listeners and newcomers.
5. The default rating is an overall score out of 10; a user can submit it without selecting tags or writing a review.
6. Verdicts and reaction tags should use engaging, everyday listener language—not only technical terms such as lyricism, flow or replay value.
7. Detailed rating dimensions may exist as optional advanced feedback, not mandatory steps.
8. The old CYPHR rating concept may inspire optional structured feedback, but the new system must be simpler and distinct.
9. The old CYPHR website is primarily visual inspiration. Do not copy its show-specific product features.
10. Community interactions are public and content-centred, similar to a Twitter-style feed.
11. Users can comment and reply to each other publicly in relevant threads.
12. **No direct/private messaging, inbox, private group chat or private project chat.**
13. Editorial and news are deferred and must not be part of the current build.
14. Do not build rap battle hosting, tournaments or battle brackets.
15. A Beef section may document rivalries, origins, timelines, tracks and audience opinion.
16. Concerts/events may be added later as informational listings with external ticket links only.
17. Do not build in-platform ticket sales, checkout or payment processing.
18. Merchandise is a later-stage idea, not an initial requirement.
19. Admin and moderation tools are essential supporting foundations.
20. The site must be understandable to someone who is not deeply into hip-hop.

---

# 16. Open questions and decisions still required

Do not assume these are settled. They should be resolved before the relevant implementation phase.

## 16.1 Product audience and geography

- Is the first release focused only on Indian DHH, or should it include Pakistan, Bangladesh and the wider South Asian diaspora from the beginning?
- Which languages should be supported in catalogue metadata and UI at launch?
- Is the initial audience primarily listeners, creators or a balanced mix?

## 16.2 Rating system

- Should the user choose any integer from 1 to 10, or should decimal values be allowed in the input?
- Should rating scale labels be shown to help users understand what each number means?
- Which verdict labels should be in the first release?
- Which reaction tags should be available initially?
- Should a user choose one verdict and up to a few reaction tags, or a different optional pattern?
- Should advanced dimensions be available at launch or introduced after observing user behaviour?
- Should albums/projects use the same quick rating flow as songs?
- What is the final rating aggregation and anti-brigading methodology?

## 16.3 Catalogue operations

- Who can suggest new songs and artists?
- Are user-submitted catalogue suggestions reviewed by an admin before publication?
- Can artists claim profiles in the first release or later?
- How should duplicate song titles, alternate versions and re-releases be represented?
- How detailed should credits be at launch?

## 16.4 Music listening

- Which provider embeds are launch priorities?
- Should artist-authorised audio previews be supported at launch or later?
- Which artwork and metadata sources will be used?
- What rights/permission workflow will be used for uploaded content?

## 16.5 Community

- Should polls be available in the first community release?
- Should reposts be included, or should the initial feed focus on posts, likes and comments?
- Which feed modes are needed at launch?
- Which content types can be attached to posts?
- What are the profile privacy options?

## 16.6 Collaboration

- Confirm the exact collaboration experience: creator directory, collaboration board, or both.
- Should interest/application responses be visible publicly, only to the listing owner, or have a user-selected visibility setting?
- Should a listing have a formal open/closed/filled status?
- How should paid, unpaid and revenue-share opportunities be represented?
- What contact information, if any, may a listing owner voluntarily publish?

## 16.7 Beef archive

- Who writes and verifies the initial beef histories?
- What source standards should be required?
- Should audience support polls be available on every beef page?
- Should poll results be visible immediately or only after voting?
- How should ongoing or unresolved beefs be labelled?

## 16.8 Events

- Which event types should be included?
- Can organisers submit events, or should admins control all entries initially?
- Should users be able to save/follow events?
- Which external ticket-link formats/providers should be supported?

## 16.9 Design and technology

- Exact brand palette and typography.
- Whether light mode is needed at launch.
- Final primary navigation labels.
- Final framework, backend, database, storage and hosting after codebase audit.
- Whether the existing CYPHR repository is worth extending or whether a clean rebuild is more appropriate.

---

# 17. Reference materials and project history

This product definition consolidates the founder's discussion and the following prior materials:

1. **DHH 2.0 Instructions.docx** — original broad DHH platform idea, target audience, design direction, page concepts, hybrid rating concept, song detail page, artist profiles, community, merch and concert listing ideas.
2. **DESI CYPHER — MASTER PROJECT BLUEPRINT** — earlier strategic blueprint for evolving a show-focused experience into a broader DHH community, along with product principles, milestones and future ecosystem ideas.
3. **CYPHR_PROJECT_COMPLETE_DETAILS.md** — old show-focused CYPHR feature/architecture documentation, including its structured rating and feedback ideas, public comments, rankings, admin capabilities and design language.
4. **CYPHR_MASTER_DOCUMENTATION.md** — old CYPHR routes, user profile, episode/contestant architecture, community and admin documentation.
5. **Uploaded README.md** — starter-project description only; it is not a complete product specification.

### How these sources should be interpreted

- The original DHH 2.0 idea is the foundation for the broad music/community platform.
- The old CYPHR project is not the new product's functional template.
- CYPHR's visual language may inspire Cypher 2.0.
- CYPHR's structured feedback concept may inspire optional advanced ratings, but the new quick-rating experience must be simpler and more welcoming.
- The latest founder clarifications in this document take precedence over older source material where there is a conflict.

---

# 18. Short handoff prompt for another AI

Use the following prompt when giving this document to another AI system:

> You are helping design and build **Cypher 2.0**, a community-driven Desi Hip Hop music platform. Read the full product requirements before proposing architecture, UI or code. Treat the confirmed decisions and exclusions as strict constraints. The platform's core is music discovery, a structured DHH catalogue, artist profiles, simple audience ratings, reviews and public content-centred discussions. The rating flow must be approachable to casual listeners: a 1–10 overall rating is the default and must be submittable on its own. Verdicts and reaction tags should sound like real listener language (for example “Banger”, “On Repeat”, “That Bar Was Crazy”, “Beat Goes Hard”, “Hits Different”, “Not My Vibe”), not a compulsory technical scorecard. Advanced rating dimensions may be optional. Public interactions include posts, likes, comments and replies in context. There is no direct messaging, inbox, private group chat or private project chat. A Beef section may archive rivalries with origins, timelines, tracks and audience sentiment; do not build rap battle tournaments or battle hosting. Editorial/news is deferred. Events/concerts are a later informational directory with external ticket links only—no ticketing or payments. Merchandise is future scope. The old CYPHR project is visual inspiration only, not the new product blueprint. Do not silently add excluded features or decide unresolved product questions. Clearly label recommendations and ask for approval where a product decision is still open. Build in dependency order and prioritise clarity, accessibility, moderation, data integrity and mobile usability.

---

## Closing product statement

**Cypher 2.0 should make Desi Hip Hop easier to discover, easier to understand and more interesting to participate in.**

A casual listener should feel comfortable rating a song. A serious fan should have room to explain why they love or dislike it. An artist should be discoverable through their music and credits. A creator should be able to find public collaboration opportunities. A newcomer should be able to understand the context of a beef. And the community should be able to express its opinions openly—publicly and around the music—without turning the platform into a private messaging app.

The product should always return to its central idea: **the music, the audience and the culture around it.**
