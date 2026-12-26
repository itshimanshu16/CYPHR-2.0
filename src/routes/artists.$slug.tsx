import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { getArtistBySlugFn } from '@/features/catalog/server'

export const Route = createFileRoute('/artists/$slug')({
  loader: async ({ params }) => {
    const artist = await getArtistBySlugFn({ data: params.slug })
    if (!artist) {
      throw notFound()
    }
    return artist
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.name} — Cypher 2.0` }]
      : [{ title: 'Artist — Cypher 2.0' }],
  }),
  component: ArtistDetailPage,
})

function ArtistDetailPage() {
  const artist = Route.useLoaderData()

  return (
    <div className="space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
        <Link to="/artists" className="hover:text-text-primary">
          Artists
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-secondary">{artist.name}</span>
      </nav>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface font-display text-3xl font-bold text-text-secondary">
          {artist.imageUrl ? (
            <img src={artist.imageUrl} alt={artist.name} className="h-full w-full object-cover" />
          ) : (
            artist.name.slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-bold tracking-tight">{artist.name}</h1>
          <p className="text-sm text-text-secondary">
            {[artist.city, artist.country].filter(Boolean).join(', ') || 'Location TBD'}
            {artist.languages.length > 0 ? ` · ${artist.languages.join(', ')}` : ''}
          </p>
          {artist.bio ? (
            <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">{artist.bio}</p>
          ) : null}
        </div>
      </header>

      <section aria-labelledby="discography-heading" className="space-y-4">
        <h2 id="discography-heading" className="text-lg font-semibold text-text-primary">
          Discography ({artist.songs.length})
        </h2>

        {artist.songs.length === 0 ? (
          <p className="rounded-lg border border-border-subtle bg-surface p-6 text-sm text-text-muted">
            No published songs linked to this artist yet.
          </p>
        ) : (
          <div className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
            {artist.songs.map((song) => (
              <Link
                key={song.id}
                to="/songs/$slug"
                params={{ slug: song.slug }}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-elevated"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-text-primary">{song.title}</p>
                  <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
                    {song.language}
                    {song.releaseDate ? ` · ${song.releaseDate}` : ''}
                  </p>
                </div>
                {song.averageScore !== null ? (
                  <span className="shrink-0 font-mono text-sm font-semibold text-text-primary">
                    <span className="text-accent">{song.averageScore.toFixed(1)}</span>/10 (
                    {song.ratingCount})
                  </span>
                ) : (
                  <span className="shrink-0 font-mono text-xs text-text-muted">No ratings</span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
