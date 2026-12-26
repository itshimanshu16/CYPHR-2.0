import { Link, createFileRoute } from '@tanstack/react-router'
import { listArtistsFn } from '@/features/catalog/server'

export const Route = createFileRoute('/artists/')({
  loader: () => listArtistsFn(),
  component: ArtistsPage,
})

function ArtistsPage() {
  const data = Route.useLoaderData()

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Artists</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          DHH Artist Directory
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Explore artist profiles and discographies. Artist records are separate from user accounts.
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
          <h2 className="text-lg font-semibold text-text-primary">No artists added yet</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Admins can add artists from the Admin console to start building the catalogue.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((artist) => (
            <Link
              key={artist.id}
              to="/artists/$slug"
              params={{ slug: artist.slug }}
              className="group flex items-center gap-4 rounded-lg border border-border-subtle bg-surface p-4 transition-colors hover:border-accent"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface-elevated font-display text-lg font-bold text-text-secondary">
                {artist.imageUrl ? (
                  <img
                    src={artist.imageUrl}
                    alt={artist.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  artist.name.slice(0, 2).toUpperCase()
                )}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-text-primary group-hover:text-accent">
                  {artist.name}
                </h2>
                <p className="truncate text-xs text-text-secondary">
                  {[artist.city, artist.country].filter(Boolean).join(', ') || 'Location TBD'}
                </p>
                {artist.languages.length > 0 ? (
                  <p className="mt-1 truncate font-mono text-[0.65rem] uppercase tracking-wider text-text-muted">
                    {artist.languages.join(' · ')}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
