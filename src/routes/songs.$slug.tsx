import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { MUSIC_PROVIDER_LABELS, RELEASE_TYPE_LABELS } from '@/features/catalog/constants'
import { buildOfficialEmbed } from '@/features/catalog/embeds'
import { getSongBySlugFn } from '@/features/catalog/server'
import { QuickRatingWidget } from '@/features/ratings/components/QuickRatingWidget'
import { VERDICT_BY_VALUE } from '@/features/ratings/constants'
import type { JantasTakeSummary, RatingAggregate } from '@/features/ratings/schemas'
import { PublicCommentsThread } from '@/features/community/components/PublicCommentsThread'
import { SongReviewsSection } from '@/features/reviews/components/SongReviewsSection'

export const Route = createFileRoute('/songs/$slug')({
  loader: async ({ params }) => {
    const song = await getSongBySlugFn({ data: params.slug })
    if (!song) {
      throw notFound()
    }
    return song
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — Cypher 2.0` },
          {
            name: 'description',
            content: `Community rating and listening links for ${loaderData.title} on Cypher 2.0.`,
          },
        ]
      : [{ title: 'Song — Cypher 2.0' }],
  }),
  component: SongDetailPage,
})

function SongDetailPage() {
  const song = Route.useLoaderData()
  const [aggregate, setAggregate] = useState<RatingAggregate>(song.aggregate)
  const [jantasTake, setJantasTake] = useState<JantasTakeSummary>(song.jantasTake)
  const [userRating, setUserRating] = useState<number | null>(song.userRating)

  const mainArtists = song.artists.filter((a) => a.role === 'main')
  const featuredArtists = song.artists.filter((a) => a.role === 'featured')

  const embed = song.links
    .map((link) => buildOfficialEmbed(link.provider, link.url, song.title))
    .find((candidate) => candidate !== null)

  const maxBucket = Math.max(1, ...aggregate.distribution)

  return (
    <div className="space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
        <Link to="/songs" className="hover:text-text-primary">
          Songs
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-secondary">{song.title}</span>
      </nav>

      <header className="grid gap-6 md:grid-cols-[240px_1fr] md:items-start">
        <div className="aspect-square w-full max-w-[240px] overflow-hidden rounded-lg border border-border-subtle bg-surface">
          {song.coverUrl ? (
            <img
              src={song.coverUrl}
              alt={`${song.title} cover art`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center px-4 text-center font-mono text-xs uppercase tracking-widest text-text-muted">
              {song.language}
              <br />
              {RELEASE_TYPE_LABELS[song.releaseType]}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-text-muted">
            <span className="rounded-sm border border-border-strong bg-surface px-2 py-0.5 text-text-secondary">
              {RELEASE_TYPE_LABELS[song.releaseType]}
            </span>
            <span>{song.language}</span>
            {song.releaseDate ? <span>· {song.releaseDate}</span> : null}
            {song.status !== 'published' ? (
              <span className="rounded-sm border border-status-warn/50 px-2 py-0.5 text-status-warn">
                {song.status}
              </span>
            ) : null}
          </div>

          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {song.title}
          </h1>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-base text-text-secondary">
            {mainArtists.length > 0 ? (
              mainArtists.map((artist, idx) => (
                <span key={artist.id}>
                  <Link
                    to="/artists/$slug"
                    params={{ slug: artist.slug }}
                    className="font-semibold text-text-primary underline decoration-border-strong underline-offset-4 hover:decoration-accent"
                  >
                    {artist.name}
                  </Link>
                  {idx < mainArtists.length - 1 ? ', ' : ''}
                </span>
              ))
            ) : (
              <span>Artist TBD</span>
            )}
            {featuredArtists.length > 0 ? (
              <span className="text-sm text-text-muted">
                feat.{' '}
                {featuredArtists.map((artist, idx) => (
                  <span key={artist.id}>
                    <Link
                      to="/artists/$slug"
                      params={{ slug: artist.slug }}
                      className="text-text-secondary underline decoration-border-subtle underline-offset-4 hover:text-text-primary hover:decoration-accent"
                    >
                      {artist.name}
                    </Link>
                    {idx < featuredArtists.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-6 rounded-lg border border-border-subtle bg-surface px-5 py-4">
            <div>
              <p className="font-mono text-[0.65rem] uppercase tracking-widest text-text-muted">
                Community Score
              </p>
              <p className="mt-0.5 font-display text-3xl font-bold tracking-tight">
                {aggregate.averageScore !== null ? (
                  <>
                    <span className="text-accent">{aggregate.averageScore.toFixed(1)}</span>
                    <span className="text-lg text-text-muted"> / 10</span>
                  </>
                ) : (
                  <span className="text-xl text-text-muted">Not rated yet</span>
                )}
              </p>
            </div>
            <div className="border-l border-border-subtle pl-6">
              <p className="font-mono text-[0.65rem] uppercase tracking-widest text-text-muted">
                Ratings
              </p>
              <p className="mt-0.5 font-mono text-xl font-semibold text-text-primary">
                {aggregate.ratingCount}
              </p>
            </div>
            {userRating !== null ? (
              <div className="border-l border-border-subtle pl-6">
                <p className="font-mono text-[0.65rem] uppercase tracking-widest text-text-muted">
                  Your Score
                </p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-accent">
                  {userRating}/10
                </p>
              </div>
            ) : null}
          </div>

          {song.producerCredits || song.lyricistCredits ? (
            <dl className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-text-secondary">
              {song.producerCredits ? (
                <div>
                  <dt className="inline font-mono uppercase tracking-wider text-text-muted">
                    Prod:{' '}
                  </dt>
                  <dd className="inline text-text-primary">{song.producerCredits}</dd>
                </div>
              ) : null}
              {song.lyricistCredits ? (
                <div>
                  <dt className="inline font-mono uppercase tracking-wider text-text-muted">
                    Lyrics:{' '}
                  </dt>
                  <dd className="inline text-text-primary">{song.lyricistCredits}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </div>
      </header>

      <QuickRatingWidget
        songId={song.id}
        songSlug={song.slug}
        songTitle={song.title}
        isAuthenticated={song.isAuthenticated}
        initialDetail={song.userRatingDetail}
        onUpdate={(nextAggregate, nextDetail, nextTake) => {
          setAggregate(nextAggregate)
          setUserRating(nextDetail?.score ?? null)
          if (nextTake) setJantasTake(nextTake)
        }}
      />

      <section
        aria-labelledby="jantas-take-heading"
        className="space-y-4 rounded-lg border border-border-subtle bg-surface p-5 sm:p-6"
      >
        <div>
          <h2 id="jantas-take-heading" className="text-lg font-semibold text-text-primary">
            The Janta&apos;s Take
          </h2>
          <p className="text-xs text-text-secondary">
            Optional overall vibes and listener reactions — separate from the 1–10 average.
          </p>
        </div>

        {jantasTake.verdicts.length === 0 && jantasTake.tags.length === 0 ? (
          <p className="text-sm text-text-muted">
            No optional reactions yet. After rating, expand &ldquo;Add quick reaction&rdquo; to
            share how this track hit.
          </p>
        ) : (
          <div className="space-y-4">
            {jantasTake.verdicts.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {jantasTake.verdicts.map((item) => {
                  const meta = VERDICT_BY_VALUE[item.verdict]
                  if (!meta) return null
                  return (
                    <span
                      key={item.verdict}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-canvas px-3 py-1 text-xs text-text-primary"
                    >
                      <span aria-hidden="true">{meta.emoji}</span>
                      <span>{meta.label}</span>
                      <span className="font-mono text-text-muted">({item.count})</span>
                    </span>
                  )
                })}
              </div>
            ) : null}

            {jantasTake.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {jantasTake.tags.map((tag) => (
                  <span
                    key={tag.slug}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${
                      tag.category === 'critical'
                        ? 'border-status-warn/40 bg-canvas text-text-secondary'
                        : 'border-accent/40 bg-accent/10 text-text-primary'
                    }`}
                  >
                    <span>{tag.label}</span>
                    <span className="font-mono text-text-muted">×{tag.count}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>

      <section
        aria-labelledby="distribution-heading"
        className="rounded-lg border border-border-subtle bg-surface p-5 sm:p-6"
      >
        <h2 id="distribution-heading" className="text-lg font-semibold text-text-primary">
          Rating distribution
        </h2>
        <p className="mt-1 text-xs text-text-secondary">
          {aggregate.ratingCount === 0
            ? 'Be the first listener to rate this track.'
            : `Based on ${aggregate.ratingCount} listener ${aggregate.ratingCount === 1 ? 'rating' : 'ratings'}.`}
        </p>

        <div
          className="mt-5 grid grid-cols-10 items-end gap-1.5 sm:gap-2"
          role="img"
          aria-label="Distribution of scores from 1 to 10"
        >
          {aggregate.distribution.map((count, index) => {
            const score = index + 1
            const heightPct = count === 0 ? 4 : Math.max(10, Math.round((count / maxBucket) * 100))
            return (
              <div key={score} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[0.65rem] text-text-muted">{count}</span>
                <div className="flex h-24 w-full items-end rounded-sm bg-canvas p-0.5">
                  <div
                    className={`w-full rounded-[2px] transition-all ${count > 0 ? 'bg-accent' : 'bg-border-subtle'}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-text-secondary">{score}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="listen-heading" className="space-y-4">
        <h2 id="listen-heading" className="text-lg font-semibold text-text-primary">
          Listen on official platforms
        </h2>

        {embed ? (
          <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface">
            <iframe
              src={embed.embedUrl}
              title={embed.title}
              className={
                embed.provider === 'spotify'
                  ? 'h-[152px] w-full border-0'
                  : 'aspect-video w-full border-0'
              }
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
            />
          </div>
        ) : null}

        {song.links.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {song.links.map((link) => (
              <a
                key={link.provider}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-md border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-elevated"
              >
                Open on {MUSIC_PROVIDER_LABELS[link.provider]} ↗
              </a>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-border-subtle bg-surface p-5 text-sm text-text-muted">
            No official listening links added yet.
          </p>
        )}
      </section>

      <SongReviewsSection
        songId={song.id}
        songSlug={song.slug}
        songTitle={song.title}
        isAuthenticated={song.isAuthenticated}
        initialReviews={song.reviews}
      />

      <PublicCommentsThread
        targetType="song"
        targetId={song.id}
        heading="Song discussion"
        loginNextPath={`/songs/${song.slug}`}
        isAuthenticated={song.isAuthenticated}
        initialComments={song.comments}
      />
    </div>
  )
}
