import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { BEEF_STATUS_LABELS, CLAIM_TYPE_LABELS } from '@/features/beefs/constants'
import { getBeefBySlugFn, voteBeefPollFn, type BeefPollItem } from '@/features/beefs/server'

export const Route = createFileRoute('/beefs/$slug')({
  loader: async ({ params }) => {
    const beef = await getBeefBySlugFn({ data: params.slug })
    if (!beef) throw notFound()
    return beef
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.title} — Beef Archive | Cypher 2.0` }]
      : [{ title: 'Beef Archive — Cypher 2.0' }],
  }),
  component: BeefDetailPage,
})

function BeefDetailPage() {
  const beef = Route.useLoaderData()
  const [polls, setPolls] = useState<BeefPollItem[]>(beef.polls)
  const [pollFeedback, setPollFeedback] = useState<string | null>(null)
  const [votingPollId, setVotingPollId] = useState<string | null>(null)

  async function handleVote(pollId: string, optionIndex: number) {
    setPollFeedback(null)
    setVotingPollId(pollId)
    try {
      const result = await voteBeefPollFn({ data: { pollId, optionIndex } })
      if (!result.ok || !result.counts) {
        setPollFeedback(result.message ?? 'Could not record vote.')
        return
      }
      setPolls((prev) =>
        prev.map((poll) =>
          poll.id === pollId
            ? {
                ...poll,
                totalVotes: result.totalVotes ?? poll.totalVotes,
                counts: result.counts ?? poll.counts,
                myVoteIndex: result.myVoteIndex ?? optionIndex,
              }
            : poll,
        ),
      )
      setPollFeedback('Your opinion vote was saved.')
    } finally {
      setVotingPollId(null)
    }
  }

  return (
    <div className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
        <Link to="/beefs" className="hover:text-text-primary">
          Beef Archive
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-secondary">{beef.title}</span>
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider">
          <span
            className={`rounded-sm border px-2 py-0.5 ${
              beef.status === 'ongoing'
                ? 'border-accent/60 text-accent'
                : 'border-border-strong text-text-secondary'
            }`}
          >
            {BEEF_STATUS_LABELS[beef.status]}
          </span>
          {beef.periodLabel ? <span className="text-text-muted">{beef.periodLabel}</span> : null}
        </div>

        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{beef.title}</h1>
        <p className="max-w-3xl text-base leading-relaxed text-text-secondary">{beef.summary}</p>

        {beef.artists.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {beef.artists.map((artist) => (
              <Link
                key={artist.id}
                to="/artists/$slug"
                params={{ slug: artist.slug }}
                className="rounded-md border border-border-strong bg-surface px-3 py-1.5 text-sm font-medium text-text-primary hover:border-accent"
              >
                {artist.name}
                {artist.sideLabel ? (
                  <span className="ml-2 font-mono text-xs text-text-muted">{artist.sideLabel}</span>
                ) : null}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      {beef.originContext ? (
        <section className="space-y-2 rounded-lg border border-border-subtle bg-surface p-6">
          <h2 className="text-lg font-semibold text-text-primary">How it started</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
            {beef.originContext}
          </p>
        </section>
      ) : null}

      <section aria-labelledby="timeline-heading" className="space-y-4">
        <div>
          <h2 id="timeline-heading" className="text-lg font-semibold text-text-primary">
            Timeline ({beef.timeline.length})
          </h2>
          <p className="text-xs text-text-secondary">
            Each entry labels whether it is a documented fact, direct public statement, media
            report, lyric interpretation, or disputed allegation.
          </p>
        </div>

        {beef.timeline.length === 0 ? (
          <p className="rounded-lg border border-border-subtle bg-surface p-6 text-sm text-text-muted">
            No timeline events added yet.
          </p>
        ) : (
          <ol className="space-y-4 border-l border-border-strong pl-5">
            {beef.timeline.map((event) => {
              const claimMeta = CLAIM_TYPE_LABELS[event.claimType]
              return (
                <li
                  key={event.id}
                  className="space-y-2 rounded-lg border border-border-subtle bg-surface p-5"
                >
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] uppercase tracking-wider">
                    <span className="text-text-muted">{event.eventDate ?? 'Date approximate'}</span>
                    <span
                      title={claimMeta.description}
                      className={`rounded-sm border px-2 py-0.5 ${
                        event.claimType === 'allegation'
                          ? 'border-status-warn/50 text-status-warn'
                          : event.claimType === 'documented_fact'
                            ? 'border-status-ok/50 text-status-ok'
                            : 'border-border-strong text-text-secondary'
                      }`}
                    >
                      {claimMeta.label}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-text-primary">{event.title}</h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{event.summary}</p>

                  {event.sourceUrl ? (
                    <a
                      href={event.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-accent underline underline-offset-4 hover:text-accent-hover"
                    >
                      Source: {event.sourceTitle ?? 'Reference link'} ↗
                    </a>
                  ) : null}
                </li>
              )
            })}
          </ol>
        )}
      </section>

      <section aria-labelledby="tracks-heading" className="space-y-4">
        <h2 id="tracks-heading" className="text-lg font-semibold text-text-primary">
          Linked tracks ({beef.tracks.length})
        </h2>

        {beef.tracks.length === 0 ? (
          <p className="rounded-lg border border-border-subtle bg-surface p-6 text-sm text-text-muted">
            No songs linked to this archive entry yet.
          </p>
        ) : (
          <div className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
            {beef.tracks.map((track) => (
              <Link
                key={track.songId}
                to="/songs/$slug"
                params={{ slug: track.slug }}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-surface-elevated"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold text-text-primary">{track.title}</p>
                  {track.contextNote ? (
                    <p className="text-xs text-text-secondary">{track.contextNote}</p>
                  ) : null}
                </div>
                {track.averageScore !== null ? (
                  <span className="font-mono text-sm font-semibold text-text-primary">
                    <span className="text-accent">{track.averageScore.toFixed(1)}</span>/10 (
                    {track.ratingCount})
                  </span>
                ) : (
                  <span className="font-mono text-xs text-text-muted">Rate track →</span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {polls.length > 0 ? (
        <section aria-labelledby="polls-heading" className="space-y-4">
          <div>
            <h2 id="polls-heading" className="text-lg font-semibold text-text-primary">
              Audience opinion poll
            </h2>
            <p className="text-xs text-text-secondary">
              Reflects the opinions of participating Cypher users only — not proof of who is right.
            </p>
          </div>

          {pollFeedback ? (
            <p role="status" className="text-sm text-status-ok">
              {pollFeedback}
            </p>
          ) : null}

          <div className="space-y-4">
            {polls.map((poll) => (
              <div
                key={poll.id}
                className="space-y-4 rounded-lg border border-border-subtle bg-surface p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-text-primary">{poll.question}</h3>
                  <span className="font-mono text-xs text-text-muted">
                    {poll.totalVotes} vote(s)
                  </span>
                </div>

                <div className="space-y-2">
                  {poll.counts.map((opt) => {
                    const pct =
                      poll.totalVotes > 0 ? Math.round((opt.count / poll.totalVotes) * 100) : 0
                    const selected = poll.myVoteIndex === opt.index
                    return (
                      <button
                        key={opt.index}
                        type="button"
                        disabled={!beef.isAuthenticated || votingPollId === poll.id}
                        onClick={() => void handleVote(poll.id, opt.index)}
                        className={`relative w-full overflow-hidden rounded-md border px-4 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${
                          selected
                            ? 'border-accent bg-accent/15 text-text-primary'
                            : 'cursor-pointer border-border-strong bg-canvas text-text-primary hover:border-accent'
                        }`}
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-accent/15 transition-all"
                          style={{ width: `${pct}%` }}
                          aria-hidden="true"
                        />
                        <div className="relative flex items-center justify-between gap-3">
                          <span className="font-medium">{opt.label}</span>
                          <span className="font-mono text-xs text-text-secondary">
                            {pct}% ({opt.count})
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {!beef.isAuthenticated ? (
                  <p className="text-xs text-text-muted">
                    <Link
                      to="/login"
                      search={{ next: `/beefs/${beef.slug}` }}
                      className="text-accent underline underline-offset-4"
                    >
                      Sign in
                    </Link>{' '}
                    to cast your vote.
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
