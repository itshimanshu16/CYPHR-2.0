import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { RELEASE_TYPE_LABELS, SUPPORTED_LANGUAGES } from '@/features/catalog/constants'
import { listSongsFn } from '@/features/catalog/server'

const songsSearchSchema = z.object({
  q: z.string().optional(),
  language: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
})

export const Route = createFileRoute('/songs/')({
  validateSearch: songsSearchSchema,
  loaderDeps: ({ search }) => ({
    q: search.q ?? '',
    language: search.language ?? 'all',
    page: search.page ?? 1,
  }),
  loader: ({ deps }) => listSongsFn({ data: deps }),
  component: SongsPage,
})

function SongsPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [queryInput, setQueryInput] = useState(search.q ?? '')
  const activeLanguage = search.language ?? 'all'
  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize))

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await navigate({
      to: '/songs',
      search: {
        q: queryInput.trim() || undefined,
        language: activeLanguage === 'all' ? undefined : activeLanguage,
        page: 1,
      },
    })
  }

  async function handleLanguageChange(language: string) {
    await navigate({
      to: '/songs',
      search: {
        q: search.q || undefined,
        language: language === 'all' ? undefined : language,
        page: 1,
      },
    })
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Music Catalogue</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Discover Songs
        </h1>
        <p className="max-w-2xl text-sm text-text-secondary">
          Browse Desi Hip Hop tracks, check honest community scores, and drop a quick 1–10 rating.
        </p>
      </header>

      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-1">
          <label
            htmlFor="song-search"
            className="block font-mono text-[0.7rem] uppercase tracking-wider text-text-muted"
          >
            Search
          </label>
          <input
            id="song-search"
            type="search"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Title, producer, lyricist…"
            className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
          />
        </div>

        <div className="space-y-1 sm:w-48">
          <label
            htmlFor="song-language"
            className="block font-mono text-[0.7rem] uppercase tracking-wider text-text-muted"
          >
            Language
          </label>
          <select
            id="song-language"
            value={activeLanguage}
            onChange={(event) => void handleLanguageChange(event.target.value)}
            className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary"
          >
            <option value="all">All languages</option>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          Filter
        </button>
      </form>

      {data.error ? (
        <div
          role="alert"
          className="rounded-lg border border-status-warn/40 bg-surface p-6 text-sm text-status-warn"
        >
          {data.error}
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-lg border border-border-subtle bg-surface p-10 text-center">
          <h2 className="text-lg font-semibold text-text-primary">No songs found yet</h2>
          <p className="mt-2 text-sm text-text-secondary">
            {search.q || activeLanguage !== 'all'
              ? 'Try clearing your search or choosing another language.'
              : 'Add the first artist and song from the Admin console to start collecting ratings.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((song) => {
            const artistLine = song.artists.map((a) => a.name).join(', ') || 'Artist TBD'
            return (
              <Link
                key={song.id}
                to="/songs/$slug"
                params={{ slug: song.slug }}
                className="group flex flex-col justify-between overflow-hidden rounded-lg border border-border-subtle bg-surface transition-colors hover:border-accent"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-surface-elevated">
                  {song.coverUrl ? (
                    <img
                      src={song.coverUrl}
                      alt={`${song.title} cover art`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-widest text-text-muted">
                      {song.language} · {RELEASE_TYPE_LABELS[song.releaseType]}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-1">
                    <h2 className="line-clamp-1 text-base font-semibold text-text-primary group-hover:text-accent">
                      {song.title}
                    </h2>
                    <p className="line-clamp-1 text-sm text-text-secondary">{artistLine}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs">
                    <span className="font-mono uppercase tracking-wider text-text-muted">
                      {song.language}
                      {song.releaseDate ? ` · ${song.releaseDate.slice(0, 4)}` : ''}
                    </span>
                    {song.averageScore !== null ? (
                      <span className="font-mono font-semibold text-text-primary">
                        <span className="text-accent">{song.averageScore.toFixed(1)}</span>/10
                        <span className="ml-1 font-normal text-text-muted">
                          ({song.ratingCount})
                        </span>
                      </span>
                    ) : (
                      <span className="font-mono text-text-muted">No ratings</span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-between border-t border-border-subtle pt-4 text-sm"
        >
          <span className="font-mono text-xs text-text-muted">
            Page {data.page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {data.page > 1 ? (
              <Link
                to="/songs"
                search={{
                  q: search.q || undefined,
                  language: activeLanguage === 'all' ? undefined : activeLanguage,
                  page: data.page - 1,
                }}
                className="rounded-md border border-border-strong px-3 py-1.5 text-text-primary hover:bg-surface-elevated"
              >
                Previous
              </Link>
            ) : null}
            {data.page < totalPages ? (
              <Link
                to="/songs"
                search={{
                  q: search.q || undefined,
                  language: activeLanguage === 'all' ? undefined : activeLanguage,
                  page: data.page + 1,
                }}
                className="rounded-md border border-border-strong px-3 py-1.5 text-text-primary hover:bg-surface-elevated"
              >
                Next
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  )
}
