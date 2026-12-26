import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { RELEASE_TYPE_LABELS, SUPPORTED_LANGUAGES } from '@/features/catalog/constants'
import {
  adminCreateArtistFn,
  adminCreateSongFn,
  adminGetCatalogOverviewFn,
  adminUpdateSongStatusFn,
} from '@/features/catalog/server'
import { REPORT_REASON_LABELS } from '@/features/community/constants'
import { staffListReportsFn, staffResolveReportFn } from '@/features/community/server'
import type { ContentStatus, ReleaseType } from '@/lib/supabase/database.types'

export const Route = createFileRoute('/admin')({
  loader: async () => {
    const [overview, reports] = await Promise.all([
      adminGetCatalogOverviewFn(),
      staffListReportsFn(),
    ])
    if (!overview.isAuthenticated) {
      throw redirect({ to: '/login', search: { next: '/admin' } })
    }
    return { overview, reports }
  },
  component: AdminPage,
})

function AdminPage() {
  const { overview, reports } = Route.useLoaderData()
  const router = useRouter()

  const [artistName, setArtistName] = useState('')
  const [artistCity, setArtistCity] = useState('')
  const [artistLanguage, setArtistLanguage] = useState<string>('Hindi')
  const [artistBio, setArtistBio] = useState('')
  const [artistImageUrl, setArtistImageUrl] = useState('')
  const [artistFeedback, setArtistFeedback] = useState<{ ok: boolean; text: string } | null>(null)
  const [artistPending, setArtistPending] = useState(false)

  const [songTitle, setSongTitle] = useState('')
  const [mainArtistId, setMainArtistId] = useState(overview.artists[0]?.id ?? '')
  const [songLanguage, setSongLanguage] = useState<string>('Hindi')
  const [releaseType, setReleaseType] = useState<ReleaseType>('single')
  const [releaseDate, setReleaseDate] = useState('')
  const [producerCredits, setProducerCredits] = useState('')
  const [lyricistCredits, setLyricistCredits] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [spotifyUrl, setSpotifyUrl] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [appleMusicUrl, setAppleMusicUrl] = useState('')
  const [songFeedback, setSongFeedback] = useState<{
    ok: boolean
    text: string
    slug?: string
  } | null>(null)
  const [songPending, setSongPending] = useState(false)

  if (!overview.authorized) {
    return (
      <section
        role="alert"
        className="mx-auto max-w-xl rounded-lg border border-status-error/40 bg-surface p-8 text-center"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-status-error">403</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Admin access required</h1>
        <p className="mt-3 text-sm text-text-secondary">
          Your account is signed in, but does not have an assigned admin role in{' '}
          <code className="font-mono text-xs">public.user_roles</code>.
        </p>
      </section>
    )
  }

  async function handleCreateArtist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setArtistFeedback(null)
    setArtistPending(true)
    try {
      const result = await adminCreateArtistFn({
        data: {
          name: artistName,
          city: artistCity,
          country: 'India',
          languages: [artistLanguage],
          bio: artistBio,
          imageUrl: artistImageUrl,
          status: 'published',
        },
      })
      if (!result.ok) {
        setArtistFeedback({ ok: false, text: result.message ?? 'Could not save artist.' })
        return
      }
      setArtistFeedback({ ok: true, text: result.message ?? 'Artist saved.' })
      setArtistName('')
      setArtistCity('')
      setArtistBio('')
      setArtistImageUrl('')
      if (result.data?.id && !mainArtistId) {
        setMainArtistId(result.data.id)
      }
      await router.invalidate()
    } catch {
      setArtistFeedback({ ok: false, text: 'Please check artist fields and try again.' })
    } finally {
      setArtistPending(false)
    }
  }

  async function handleCreateSong(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSongFeedback(null)
    setSongPending(true)
    try {
      const result = await adminCreateSongFn({
        data: {
          title: songTitle,
          mainArtistId: mainArtistId || overview.artists[0]?.id || '',
          featuredArtistIds: [],
          releaseDate,
          releaseType,
          language: songLanguage,
          producerCredits,
          lyricistCredits,
          coverUrl,
          spotifyUrl,
          youtubeUrl,
          appleMusicUrl,
          status: 'published',
        },
      })
      if (!result.ok) {
        setSongFeedback({ ok: false, text: result.message ?? 'Could not save song.' })
        return
      }
      setSongFeedback({
        ok: true,
        text: result.message ?? 'Song saved.',
        slug: result.data?.slug,
      })
      setSongTitle('')
      setReleaseDate('')
      setProducerCredits('')
      setLyricistCredits('')
      setCoverUrl('')
      setSpotifyUrl('')
      setYoutubeUrl('')
      setAppleMusicUrl('')
      await router.invalidate()
    } catch {
      setSongFeedback({ ok: false, text: 'Please check song fields and URLs.' })
    } finally {
      setSongPending(false)
    }
  }

  async function handleToggleStatus(songId: string, nextStatus: ContentStatus) {
    await adminUpdateSongStatusFn({ data: { songId, status: nextStatus } })
    await router.invalidate()
  }

  async function handleResolveReport(reportId: string, resolution: 'dismiss' | 'hide_content') {
    await staffResolveReportFn({ data: { reportId, resolution } })
    await router.invalidate()
  }

  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Admin Console</p>
        <h1 className="font-display text-3xl font-bold tracking-tight">Catalogue Management</h1>
        <p className="text-sm text-text-secondary">
          Server-verified admin actions only; all mutations are enforced by PostgreSQL RLS and
          logged to <code className="font-mono text-xs">public.audit_logs</code>.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <form
          onSubmit={handleCreateArtist}
          className="space-y-4 rounded-lg border border-border-subtle bg-surface p-6"
        >
          <h2 className="text-lg font-semibold text-text-primary">Add Artist</h2>
          {artistFeedback ? (
            <p
              role={artistFeedback.ok ? 'status' : 'alert'}
              className={`text-sm ${artistFeedback.ok ? 'text-status-ok' : 'text-status-error'}`}
            >
              {artistFeedback.text}
            </p>
          ) : null}

          <div className="space-y-1">
            <label htmlFor="artist-name" className="block text-sm font-medium">
              Stage name *
            </label>
            <input
              id="artist-name"
              required
              maxLength={100}
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="artist-city" className="block text-sm font-medium">
                City
              </label>
              <input
                id="artist-city"
                maxLength={80}
                value={artistCity}
                onChange={(e) => setArtistCity(e.target.value)}
                placeholder="Delhi, Mumbai…"
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="artist-lang" className="block text-sm font-medium">
                Primary language
              </label>
              <select
                id="artist-lang"
                value={artistLanguage}
                onChange={(e) => setArtistLanguage(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="artist-image" className="block text-sm font-medium">
              Image URL (https://)
            </label>
            <input
              id="artist-image"
              type="url"
              value={artistImageUrl}
              onChange={(e) => setArtistImageUrl(e.target.value)}
              placeholder="https://…"
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="artist-bio" className="block text-sm font-medium">
              Short bio
            </label>
            <textarea
              id="artist-bio"
              rows={2}
              maxLength={1200}
              value={artistBio}
              onChange={(e) => setArtistBio(e.target.value)}
              className="w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={artistPending}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
          >
            {artistPending ? 'Saving…' : 'Create artist'}
          </button>
        </form>

        <form
          onSubmit={handleCreateSong}
          className="space-y-4 rounded-lg border border-border-subtle bg-surface p-6"
        >
          <h2 className="text-lg font-semibold text-text-primary">Add Song</h2>
          {songFeedback ? (
            <p
              role={songFeedback.ok ? 'status' : 'alert'}
              className={`text-sm ${songFeedback.ok ? 'text-status-ok' : 'text-status-error'}`}
            >
              {songFeedback.text}{' '}
              {songFeedback.slug ? (
                <Link
                  to="/songs/$slug"
                  params={{ slug: songFeedback.slug }}
                  className="underline underline-offset-4"
                >
                  Open song page ↗
                </Link>
              ) : null}
            </p>
          ) : null}

          <div className="space-y-1">
            <label htmlFor="song-title" className="block text-sm font-medium">
              Song title *
            </label>
            <input
              id="song-title"
              required
              maxLength={140}
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="song-artist" className="block text-sm font-medium">
              Main artist *
            </label>
            <select
              id="song-artist"
              required
              value={mainArtistId || overview.artists[0]?.id || ''}
              onChange={(e) => setMainArtistId(e.target.value)}
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            >
              {overview.artists.length === 0 ? (
                <option value="">Create an artist first</option>
              ) : (
                overview.artists.map((artist) => (
                  <option key={artist.id} value={artist.id}>
                    {artist.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="song-lang-admin" className="block text-sm font-medium">
                Language
              </label>
              <select
                id="song-lang-admin"
                value={songLanguage}
                onChange={(e) => setSongLanguage(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="song-type" className="block text-sm font-medium">
                Type
              </label>
              <select
                id="song-type"
                value={releaseType}
                onChange={(e) => setReleaseType(e.target.value as ReleaseType)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              >
                {(Object.keys(RELEASE_TYPE_LABELS) as ReleaseType[]).map((type) => (
                  <option key={type} value={type}>
                    {RELEASE_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="song-date" className="block text-sm font-medium">
                Release date
              </label>
              <input
                id="song-date"
                type="date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="song-producer" className="block text-sm font-medium">
                Producer credits
              </label>
              <input
                id="song-producer"
                maxLength={240}
                value={producerCredits}
                onChange={(e) => setProducerCredits(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="song-lyricist" className="block text-sm font-medium">
                Lyricist credits
              </label>
              <input
                id="song-lyricist"
                maxLength={240}
                value={lyricistCredits}
                onChange={(e) => setLyricistCredits(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="song-cover" className="block text-sm font-medium">
              Cover art URL (https://)
            </label>
            <input
              id="song-cover"
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://…"
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="song-spotify" className="block text-sm font-medium">
              Spotify URL (official)
            </label>
            <input
              id="song-spotify"
              type="url"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              placeholder="https://open.spotify.com/track/…"
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="song-youtube" className="block text-sm font-medium">
              YouTube URL (official)
            </label>
            <input
              id="song-youtube"
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=…"
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="song-apple" className="block text-sm font-medium">
              Apple Music URL (optional)
            </label>
            <input
              id="song-apple"
              type="url"
              value={appleMusicUrl}
              onChange={(e) => setAppleMusicUrl(e.target.value)}
              placeholder="https://music.apple.com/…"
              className="min-h-11 w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={songPending || overview.artists.length === 0}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {songPending ? 'Saving…' : 'Create & publish song'}
          </button>
          {overview.artists.length === 0 ? (
            <p className="text-xs text-status-warn">
              Add at least one artist using the &ldquo;Add Artist&rdquo; form on the left to unlock
              song creation.
            </p>
          ) : null}
        </form>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Recent songs ({overview.songs.length})
        </h2>
        {overview.songs.length === 0 ? (
          <p className="rounded-lg border border-border-subtle bg-surface p-6 text-sm text-text-muted">
            No songs in the catalogue yet.
          </p>
        ) : (
          <div className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
            {overview.songs.map((song) => (
              <div
                key={song.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <Link
                    to="/songs/$slug"
                    params={{ slug: song.slug }}
                    className="font-semibold text-text-primary hover:text-accent"
                  >
                    {song.title}
                  </Link>
                  <p className="font-mono text-xs text-text-muted">
                    {song.language} · {song.ratingCount} rating(s) · status: {song.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  {song.status !== 'published' ? (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(song.id, 'published')}
                      className="cursor-pointer rounded-md border border-status-ok/50 px-3 py-1.5 text-xs font-medium text-status-ok hover:bg-status-ok/10"
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(song.id, 'draft')}
                      className="cursor-pointer rounded-md border border-border-strong px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-elevated"
                    >
                      Move to draft
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Moderation queue ({reports.items.filter((r) => r.status === 'open').length} open)
        </h2>
        {reports.items.length === 0 ? (
          <p className="rounded-lg border border-border-subtle bg-surface p-6 text-sm text-text-muted">
            No user reports filed yet.
          </p>
        ) : (
          <div className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
            {reports.items.map((report) => (
              <div
                key={report.id}
                className="flex flex-wrap items-start justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider">
                    <span className="text-status-warn">{REPORT_REASON_LABELS[report.reason]}</span>
                    <span className="text-text-muted">· {report.targetType}</span>
                    <span className="text-text-muted">· {report.status}</span>
                  </div>
                  <p className="text-sm text-text-primary">&ldquo;{report.targetPreview}&rdquo;</p>
                  {report.details ? (
                    <p className="text-xs text-text-secondary">Note: {report.details}</p>
                  ) : null}
                </div>

                {report.status === 'open' ? (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleResolveReport(report.id, 'hide_content')}
                      className="cursor-pointer rounded-md border border-status-error/50 px-3 py-1.5 text-xs font-medium text-status-error hover:bg-status-error/10"
                    >
                      Hide content
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleResolveReport(report.id, 'dismiss')}
                      className="cursor-pointer rounded-md border border-border-strong px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-elevated"
                    >
                      Dismiss
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
