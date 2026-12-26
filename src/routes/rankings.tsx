import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { listRankingsFn, type RankedSongItem } from '@/features/beefs/server'

type ChartTab = 'highest_rated' | 'most_rated' | 'most_discussed'

export const Route = createFileRoute('/rankings')({
  loader: () => listRankingsFn(),
  component: RankingsPage,
})

function RankingsPage() {
  const data = Route.useLoaderData()
  const [tab, setTab] = useState<ChartTab>('highest_rated')

  const rows: RankedSongItem[] =
    tab === 'highest_rated'
      ? data.highestRated
      : tab === 'most_rated'
        ? data.mostRated
        : data.mostDiscussed

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Rankings</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Community Charts
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Highest-rated, most-rated, and most-discussed are tracked separately with full vote counts
          — so small samples are never disguised as universal consensus.
        </p>
      </header>

      <div role="tablist" aria-label="Chart type" className="flex flex-wrap gap-2">
        {(
          [
            ['highest_rated', 'Highest Rated'],
            ['most_rated', 'Most Rated'],
            ['most_discussed', 'Most Discussed'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-10 cursor-pointer rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              tab === key
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-border-strong bg-surface text-text-secondary hover:text-text-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {data.error ? (
        <p
          role="alert"
          className="rounded-lg border border-status-warn/40 bg-surface p-6 text-sm text-status-warn"
        >
          {data.error}
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border border-border-subtle bg-surface p-8 text-center text-sm text-text-muted">
          No songs qualify for this chart yet. Rate or discuss songs to populate it!
        </p>
      ) : (
        <ol className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
          {rows.map((song, idx) => (
            <li key={song.id}>
              <Link
                to="/songs/$slug"
                params={{ slug: song.slug }}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-elevated"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="w-7 shrink-0 font-mono text-lg font-bold text-text-muted">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-text-primary">{song.title}</p>
                    <p className="truncate text-xs text-text-secondary">
                      {song.artistNames.join(', ') || 'Artist TBD'} · {song.language}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right font-mono">
                  {tab === 'most_discussed' ? (
                    <span className="text-sm font-semibold text-accent">
                      {song.discussionCount} post(s)/review(s)
                    </span>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        <span className="text-accent">
                          {song.averageScore !== null ? song.averageScore.toFixed(1) : '—'}
                        </span>
                        /10
                      </p>
                      <p className="text-[0.7rem] text-text-muted">{song.ratingCount} rating(s)</p>
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
