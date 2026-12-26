import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

const PRODUCT_PILLARS = [
  {
    title: 'Music Discovery & Catalogue',
    detail: 'Structured songs, artists, credits and official Spotify/YouTube embeds and links.',
    status: 'Live slice',
  },
  {
    title: 'Simple 1–10 Audience Ratings',
    detail:
      'Rate any track with just a number. Verdicts, reaction tags and written reviews stay optional.',
    status: 'Core live',
  },
  {
    title: 'Public DHH Community',
    detail:
      'Open posts, comments and replies tied to music and culture. No direct messages or private inboxes.',
    status: 'Live slice',
  },
  {
    title: 'Beef Archive & Rankings',
    detail:
      'Source-aware rivalry timelines, linked diss tracks, opinion polls and transparent charts.',
    status: 'Live slice',
  },
] as const

function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <p className="inline-flex items-center gap-2 rounded-sm border border-border-strong bg-surface px-3 py-1 font-mono text-xs uppercase tracking-widest text-text-secondary">
          <span className="h-2 w-2 rounded-full bg-status-ok" aria-hidden="true" />
          Catalogue &amp; Quick 1–10 Ratings
        </p>

        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          A home for Desi Hip Hop where listeners discover music and share honest verdicts.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          Browse DHH tracks and artists, listen via official embeds, and submit a quick 1–10 score
          in seconds — no technical critic jargon required.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/songs"
            className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
          >
            Browse songs
          </Link>
          <Link
            to="/artists"
            className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated"
          >
            Explore artists
          </Link>
          <Link
            to="/community"
            className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated"
          >
            Community feed
          </Link>
          <Link
            to="/beefs"
            className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated"
          >
            Beef archive
          </Link>
          <Link
            to="/rankings"
            className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated"
          >
            Rankings
          </Link>
        </div>
      </section>

      <section aria-labelledby="roadmap-pillars-heading" className="space-y-4">
        <h2
          id="roadmap-pillars-heading"
          className="font-mono text-xs uppercase tracking-widest text-text-muted"
        >
          Cypher 2.0 pillars
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PRODUCT_PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="rounded-lg border border-border-subtle bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-text-primary">{pillar.title}</h3>
                <span className="shrink-0 font-mono text-[0.65rem] uppercase tracking-wider text-text-muted">
                  {pillar.status}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
