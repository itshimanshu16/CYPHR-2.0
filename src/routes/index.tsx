import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

const PLANNED_PILLARS = [
  {
    title: 'Music Discovery & Catalogue',
    detail: 'Structured songs, albums, EPs, artists, credits and official listening embeds/links.',
  },
  {
    title: 'Simple 1–10 Audience Ratings',
    detail:
      'A quick numeric score works on its own. Verdicts, conversational reaction tags and written reviews remain optional.',
  },
  {
    title: 'Public DHH Community',
    detail:
      'Open posts, comments and replies tied to music and culture. No direct messages or private inboxes.',
  },
  {
    title: 'Creators & Beef Archive',
    detail: 'Public creator profiles, collaboration opportunities and source-aware beef timelines.',
  },
] as const

function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <p className="inline-flex items-center gap-2 rounded-sm border border-border-strong bg-surface px-3 py-1 font-mono text-xs uppercase tracking-widest text-text-secondary">
          <span className="h-2 w-2 rounded-full bg-status-ok" aria-hidden="true" />
          Gate 1 — Application Foundation
        </p>

        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          A home for Desi Hip Hop where listeners discover music and share honest verdicts.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          This is the clean foundation shell for Cypher 2.0. Product features, database tables,
          authentication and ratings are intentionally not implemented yet — they will ship one
          verified vertical slice at a time.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/health"
            className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
          >
            View system status
          </Link>
        </div>
      </section>

      <section aria-labelledby="roadmap-pillars-heading" className="space-y-4">
        <h2
          id="roadmap-pillars-heading"
          className="font-mono text-xs uppercase tracking-widest text-text-muted"
        >
          Planned product pillars (not yet implemented)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PLANNED_PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="rounded-lg border border-border-subtle bg-surface p-5"
            >
              <h3 className="text-base font-semibold text-text-primary">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
