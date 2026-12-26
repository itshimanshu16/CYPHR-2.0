# Cypher 2.0 — Integration Rules

> **Status:** Requirements and provider choices to verify. Provider terms and technical limits can change; check current official documentation before implementation.

## 1. Spotify

- Store provider identifiers/URLs and permitted metadata only.
- Use official Spotify embeds where available and permitted.
- Do not download, proxy, rip or re-host streams.
- Do not depend on preview clips being universally available.
- Verify current Spotify Developer Policy, embed behaviour, app registration requirements and regional availability before implementation.

Official references: https://developer.spotify.com/documentation/embeds and https://developer.spotify.com/policy

## 2. YouTube

- Use official embed/player mechanisms where permitted.
- Store video IDs/URLs; do not download or re-host YouTube audio/video.
- Restrict accepted embed URLs to the exact provider domains/patterns required.
- Respect user privacy settings, playback rules and YouTube terms.

Official reference: https://developers.google.com/youtube/iframe_api_reference

## 3. Other music providers

Apple Music, SoundCloud or other providers may be considered if they add useful coverage. Each integration requires a provider-specific review of embed/API rules, authentication, territory support, metadata use, rate limits and costs. Do not add multiple providers at launch without a clear user need.

## 4. Artwork and lyrics

- External music links do not automatically grant rights to republish cover art, lyrics or promotional images.
- Use authorised artwork, approved uploads or permitted metadata/artwork delivery.
- Lyrics and annotations are deferred unless suitable rights/permission are established.
- Provide attribution and takedown/report workflows as required.

## 5. File storage

Proposed initial provider: Supabase Storage. Start with image uploads only. Keep public display assets separate from private moderation evidence. Database rows store object paths and metadata, not binary files.

## 6. Hosting

Proposed provider: Netlify because it is familiar to the founder and has an official TanStack Start deployment guide/integration. Verify framework version, adapter and CLI compatibility at scaffold time.

Official reference: https://docs.netlify.com/build/frameworks/framework-setup-guides/tanstack-start/

## 7. External ticket links

The later Events module may show venue/date/artist/organiser information and a clearly labelled external ticket URL. Cypher 2.0 does not process ticket payments or claim to be the ticket seller.

## 8. AI services

No AI-powered consumer product feature is required for the initial core launch. AI coding assistance (Antigravity) is separate from runtime AI API usage. Do not add paid Gemini/OpenAI API calls to production until a user value, privacy plan, cost limit and fallback behaviour are approved.
