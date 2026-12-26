import { Link, createFileRoute } from '@tanstack/react-router'
import { BEEF_STATUS_LABELS } from '@/features/beefs/constants'
import { listBeefsFn } from '@/features/beefs/server'

export const Route = createFileRoute('/beefs/')({
  loader: () => listBeefsFn(),
  component: BeefsDirectoryPage,
})

function BeefsDirectoryPage() {
  const data = Route.useLoaderData()

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Beef Archive</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Documented DHH Rivalries
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          An informational, source-aware archive of Desi Hip Hop beefs — origins, chronology, linked
          tracks, and audience polls. This is a cultural history archive, not a rap battle hosting
          feature.
        </p>
      </header>

      {data.error ? (
        <div
          role="alert"
          className="rounded-lg border border-status-warn/40 bg-surface p-6 text-sm text-status-warn"
        >
          {data.error}
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-lg border border-border-subtle bg-surface p-10 text-center">
          <h2 className="text-lg font-semibold text-text-primary">No beef entries yet</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Admins can add documented beef histories, timelines, and linked diss tracks from the
            Admin console.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.items.map((beef) => (
            <Link
              key={beef.id}
              to="/beefs/$slug"
              params={{ slug: beef.slug }}
              className="group flex flex-col justify-between gap-4 rounded-lg border border-border-subtle bg-surface p-5 transition-colors hover:border-accent"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[0.65rem] uppercase tracking-wider">
                  <span
                    className={`rounded-sm border px-2 py-0.5 ${
                      beef.status === 'ongoing'
                        ? 'border-accent/60 text-accent'
                        : 'border-border-strong text-text-secondary'
                    }`}
                  >
                    {BEEF_STATUS_LABELS[beef.status]}
                  </span>
                  {beef.periodLabel ? (
                    <span className="text-text-muted">{beef.periodLabel}</span>
                  ) : null}
                </div>

                <h2 className="text-lg font-semibold text-text-primary group-hover:text-accent">
                  {beef.title}
                </h2>
                <p className="text-sm leading-relaxed text-text-secondary">{beef.summary}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 font-mono text-xs text-text-muted">
                <span>{beef.artistNames.join(' vs ') || 'Artists TBD'}</span>
                <span>
                  {beef.trackCount} track(s) · {beef.eventCount} event(s)
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
