# Cypher 2.0 — Design System

> **Status:** Design direction only. Actual tokens/components are not implemented yet.

## 1. Design intent

Cypher 2.0 should feel like a premium, culture-aware DHH music and community platform. It must remain understandable to casual listeners and people who are new to hip-hop.

## 2. Product UX principles

- Content-first, clean, editorial and readable.
- Mobile-first and accessible.
- Music artwork and artist photography are important, but must not overwhelm navigation or actions.
- Strong typographic hierarchy and predictable spacing.
- Use a restrained dark palette with a clear accent system; exact colours to be approved after visual exploration.
- Avoid generic SaaS dashboard aesthetics, unnecessary glassmorphism, heavy glow, excessive gradients and clutter.
- Reuse tokens; do not hardcode repeated colours, font sizes, radii or spacing throughout components.
- Every interactive element needs keyboard focus, accessible naming and appropriate contrast.

## 3. Rating UX rules

- The quick overall 1–10 rating is the primary action.
- A user should be able to submit a numeric rating alone.
- Verdicts and conversational reaction tags are optional.
- Written reviews are optional and separate from quick rating.
- Advanced rating detail is collapsed/secondary by default.
- Do not force technical DHH terminology.
- Use natural reaction language such as “Banger”, “On Repeat”, “Hits Different”, “Solid Track”, “Not My Vibe”, “Didn't Hit”, “That Bar Was Crazy” and “Beat Goes Hard” as candidate copy, not final locked taxonomy.
- Keep positive, mixed and negative reactions represented.

## 4. Interaction model

All social interaction is public and attached to content: public posts, song/artist/album/beef/collaboration discussions, comments and replies. No DMs, private inbox, private group chat or private project chat UI.

## 5. Component patterns to design

- App header/navigation and responsive mobile nav.
- Search input and search results.
- Song/album/artist cards.
- Song detail header and community rating summary.
- Rating selector, optional verdict/tag picker and optional review form.
- Review card and public comment thread.
- Public feed post and linked-content preview.
- Creator card, collaboration listing and public interest response.
- Beef timeline item, track reference and audience poll.
- Admin data table and moderation queue.
- Loading skeleton, empty, error, success and not-found states.

## 6. Accessibility and responsive checks

- Semantic HTML and logical heading order.
- Keyboard operation for menus, dialogs, controls and forms.
- Visible focus indicators.
- Form errors associated with inputs.
- Touch targets suitable for mobile use.
- Text and controls meet an approved contrast target.
- Avoid colour-only status communication.
- Respect reduced-motion preferences.

## 7. Change control

When introducing or modifying a shared token/component, inspect all dependent pages, update this document and run visual regression/manual checks on mobile and desktop. Do not redesign unrelated routes as part of a small feature task.
