import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import type { ContentStatus, MusicProvider, ReleaseType } from '@/lib/supabase/database.types'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  emptyRatingAggregate,
  type JantasTakeSummary,
  type RatingAggregate,
  type UserRatingDetail,
} from '@/features/ratings/schemas'
import { loadCommentsThread, type CommentThreadItem } from '@/features/community/server'
import { fetchJantasTake } from '@/features/ratings/server'
import { loadSongReviews, type SongReviewItem } from '@/features/reviews/server'
import {
  createArtistSchema,
  createSongSchema,
  listSongsQuerySchema,
  slugify,
  slugSchema,
  updateSongStatusSchema,
} from '@/features/catalog/schemas'

const PAGE_SIZE = 12

export interface ArtistChip {
  id: string
  slug: string
  name: string
  role: 'main' | 'featured'
}

export interface SongCardItem {
  id: string
  slug: string
  title: string
  releaseDate: string | null
  releaseType: ReleaseType
  language: string
  coverUrl: string | null
  status: ContentStatus
  artists: ArtistChip[]
  ratingCount: number
  averageScore: number | null
}

export interface SongExternalLinkItem {
  provider: MusicProvider
  url: string
}

export interface SongDetailItem extends SongCardItem {
  producerCredits: string | null
  lyricistCredits: string | null
  links: SongExternalLinkItem[]
  aggregate: RatingAggregate
  jantasTake: JantasTakeSummary
  userRatingDetail: UserRatingDetail | null
  reviews: SongReviewItem[]
  comments: CommentThreadItem[]
  userRating: number | null
  isAuthenticated: boolean
}

export interface ArtistListItem {
  id: string
  slug: string
  name: string
  city: string | null
  country: string | null
  languages: string[]
  imageUrl: string | null
  status: ContentStatus
}

export interface ArtistDetailItem extends ArtistListItem {
  bio: string | null
  songs: SongCardItem[]
}

export interface AdminCatalogOverview {
  authorized: boolean
  isAuthenticated: boolean
  artists: ArtistListItem[]
  songs: SongCardItem[]
}

export interface MutationResult<T = undefined> {
  ok: boolean
  message?: string
  data?: T
}

function mapAggregateRow(
  row:
    | {
        rating_count: number
        average_score: number | null
        dist_1: number
        dist_2: number
        dist_3: number
        dist_4: number
        dist_5: number
        dist_6: number
        dist_7: number
        dist_8: number
        dist_9: number
        dist_10: number
      }
    | undefined,
): RatingAggregate {
  if (!row) return emptyRatingAggregate()
  return {
    ratingCount: row.rating_count,
    averageScore: row.average_score === null ? null : Number(row.average_score),
    distribution: [
      row.dist_1,
      row.dist_2,
      row.dist_3,
      row.dist_4,
      row.dist_5,
      row.dist_6,
      row.dist_7,
      row.dist_8,
      row.dist_9,
      row.dist_10,
    ],
  }
}

async function requireAdminContext() {
  if (!isSupabaseConfigured(publicEnv)) {
    return { ok: false as const, isAuthenticated: false, reason: 'Database not configured.' }
  }

  const supabase = createSupabaseServerClient()
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) {
    return { ok: false as const, isAuthenticated: false, reason: 'Authentication required.' }
  }

  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userData.user.id)

  const isAdmin = Boolean(roles?.some((r) => r.role === 'admin' || r.role === 'super_admin'))
  if (!isAdmin) {
    return { ok: false as const, isAuthenticated: true, reason: 'Admin access required.' }
  }

  return { ok: true as const, supabase, userId: userData.user.id }
}

async function hydrateSongCards(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  songRows: Array<{
    id: string
    slug: string
    title: string
    release_date: string | null
    release_type: ReleaseType
    language: string
    cover_url: string | null
    status: ContentStatus
  }>,
): Promise<SongCardItem[]> {
  if (songRows.length === 0) return []
  const songIds = songRows.map((s) => s.id)

  const [{ data: linkRows }, { data: aggRows }] = await Promise.all([
    supabase
      .from('song_artists')
      .select('song_id, artist_id, role, position')
      .in('song_id', songIds)
      .order('position', { ascending: true }),
    supabase
      .from('song_rating_aggregates')
      .select('song_id, rating_count, average_score')
      .in('song_id', songIds),
  ])

  const artistIds = [...new Set((linkRows ?? []).map((r) => r.artist_id))]
  const { data: artistRows } =
    artistIds.length > 0
      ? await supabase.from('artists').select('id, slug, name').in('id', artistIds)
      : { data: [] as Array<{ id: string; slug: string; name: string }> }

  const artistById = new Map((artistRows ?? []).map((a) => [a.id, a]))
  const aggBySong = new Map((aggRows ?? []).map((a) => [a.song_id, a]))
  const artistsBySong = new Map<string, ArtistChip[]>()

  for (const link of linkRows ?? []) {
    const artist = artistById.get(link.artist_id)
    if (!artist) continue
    const list = artistsBySong.get(link.song_id) ?? []
    list.push({ id: artist.id, slug: artist.slug, name: artist.name, role: link.role })
    artistsBySong.set(link.song_id, list)
  }

  return songRows.map((s) => {
    const agg = aggBySong.get(s.id)
    const chips = artistsBySong.get(s.id) ?? []
    chips.sort((a, b) => (a.role === b.role ? 0 : a.role === 'main' ? -1 : 1))
    return {
      id: s.id,
      slug: s.slug,
      title: s.title,
      releaseDate: s.release_date,
      releaseType: s.release_type,
      language: s.language,
      coverUrl: s.cover_url,
      status: s.status,
      artists: chips,
      ratingCount: agg?.rating_count ?? 0,
      averageScore:
        agg?.average_score === null || agg?.average_score === undefined
          ? null
          : Number(agg.average_score),
    }
  })
}

export const listSongsFn = createServerFn({ method: 'GET' })
  .validator(listSongsQuerySchema)
  .handler(
    async ({
      data,
    }): Promise<{
      isConfigured: boolean
      items: SongCardItem[]
      total: number
      page: number
      pageSize: number
      error?: string
    }> => {
      if (!isSupabaseConfigured(publicEnv)) {
        return { isConfigured: false, items: [], total: 0, page: data.page, pageSize: PAGE_SIZE }
      }

      try {
        const supabase = createSupabaseServerClient()
        const from = (data.page - 1) * PAGE_SIZE
        const to = from + PAGE_SIZE - 1

        let query = supabase
          .from('songs')
          .select('id, slug, title, release_date, release_type, language, cover_url, status', {
            count: 'exact',
          })
          .eq('status', 'published')
          .order('release_date', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })
          .range(from, to)

        if (data.language && data.language !== 'all') {
          query = query.eq('language', data.language)
        }
        if (data.q && data.q.length > 0) {
          query = query.textSearch('search_vector', data.q, {
            type: 'websearch',
            config: 'simple',
          })
        }

        const { data: rows, error, count } = await query
        if (error) {
          return {
            isConfigured: true,
            items: [],
            total: 0,
            page: data.page,
            pageSize: PAGE_SIZE,
            error: 'Catalogue tables may not be migrated yet in cypher-dev.',
          }
        }

        const items = await hydrateSongCards(supabase, rows ?? [])
        return {
          isConfigured: true,
          items,
          total: count ?? items.length,
          page: data.page,
          pageSize: PAGE_SIZE,
        }
      } catch {
        return {
          isConfigured: true,
          items: [],
          total: 0,
          page: data.page,
          pageSize: PAGE_SIZE,
          error: 'Could not load songs right now.',
        }
      }
    },
  )

export const getSongBySlugFn = createServerFn({ method: 'GET' })
  .validator(slugSchema)
  .handler(async ({ data: slug }): Promise<SongDetailItem | null> => {
    if (!isSupabaseConfigured(publicEnv)) return null

    try {
      const supabase = createSupabaseServerClient()
      const { data: song, error } = await supabase
        .from('songs')
        .select(
          'id, slug, title, release_date, release_type, language, producer_credits, lyricist_credits, cover_url, status',
        )
        .eq('slug', slug)
        .maybeSingle()

      if (error || !song) return null

      const [hydrated, { data: links }, { data: aggRow }, { data: userData }] = await Promise.all([
        hydrateSongCards(supabase, [song]),
        supabase
          .from('song_external_links')
          .select('provider, url')
          .eq('song_id', song.id)
          .order('provider', { ascending: true }),
        supabase
          .from('song_rating_aggregates')
          .select(
            'rating_count, average_score, dist_1, dist_2, dist_3, dist_4, dist_5, dist_6, dist_7, dist_8, dist_9, dist_10',
          )
          .eq('song_id', song.id)
          .maybeSingle(),
        supabase.auth.getUser(),
      ])

      const base = hydrated[0]
      if (!base) return null

      let userRatingDetail: UserRatingDetail | null = null
      const userId = userData.user?.id ?? null
      if (userId) {
        const { data: myRating } = await supabase
          .from('ratings')
          .select('id, score, verdict')
          .eq('song_id', song.id)
          .eq('user_id', userId)
          .maybeSingle()

        if (myRating) {
          const { data: myTags } = await supabase
            .from('rating_tags')
            .select('tag_slug')
            .eq('rating_id', myRating.id)
          userRatingDetail = {
            score: myRating.score,
            verdict: myRating.verdict ?? null,
            tagSlugs: (myTags ?? []).map((t) => t.tag_slug),
          }
        }
      }

      const [jantasTake, reviews, comments] = await Promise.all([
        fetchJantasTake(supabase, song.id),
        loadSongReviews(supabase, song.id, 'recent', userId),
        loadCommentsThread(supabase, 'song', song.id, userId),
      ])

      const aggregate = mapAggregateRow(aggRow ?? undefined)
      return {
        ...base,
        producerCredits: song.producer_credits,
        lyricistCredits: song.lyricist_credits,
        links: (links ?? []).map((l) => ({ provider: l.provider, url: l.url })),
        aggregate,
        jantasTake,
        userRatingDetail,
        reviews,
        comments,
        ratingCount: aggregate.ratingCount,
        averageScore: aggregate.averageScore,
        userRating: userRatingDetail?.score ?? null,
        isAuthenticated: Boolean(userId),
      }
    } catch {
      return null
    }
  })

export const listArtistsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ isConfigured: boolean; items: ArtistListItem[]; error?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { isConfigured: false, items: [] }
    }

    try {
      const supabase = createSupabaseServerClient()
      const { data: rows, error } = await supabase
        .from('artists')
        .select('id, slug, name, city, country, languages, image_url, status')
        .eq('status', 'published')
        .order('name', { ascending: true })
        .limit(100)

      if (error) {
        return {
          isConfigured: true,
          items: [],
          error: 'Catalogue tables may not be migrated yet in cypher-dev.',
        }
      }

      return {
        isConfigured: true,
        items: (rows ?? []).map((a) => ({
          id: a.id,
          slug: a.slug,
          name: a.name,
          city: a.city,
          country: a.country,
          languages: a.languages,
          imageUrl: a.image_url,
          status: a.status,
        })),
      }
    } catch {
      return { isConfigured: true, items: [], error: 'Could not load artists right now.' }
    }
  },
)

export const getArtistBySlugFn = createServerFn({ method: 'GET' })
  .validator(slugSchema)
  .handler(async ({ data: slug }): Promise<ArtistDetailItem | null> => {
    if (!isSupabaseConfigured(publicEnv)) return null

    try {
      const supabase = createSupabaseServerClient()
      const { data: artist, error } = await supabase
        .from('artists')
        .select('id, slug, name, bio, city, country, languages, image_url, status')
        .eq('slug', slug)
        .maybeSingle()

      if (error || !artist) return null

      const { data: links } = await supabase
        .from('song_artists')
        .select('song_id')
        .eq('artist_id', artist.id)

      const songIds = (links ?? []).map((l) => l.song_id)
      const { data: songRows } =
        songIds.length > 0
          ? await supabase
              .from('songs')
              .select('id, slug, title, release_date, release_type, language, cover_url, status')
              .in('id', songIds)
              .eq('status', 'published')
              .order('release_date', { ascending: false, nullsFirst: false })
          : { data: [] }

      const songs = await hydrateSongCards(supabase, songRows ?? [])
      return {
        id: artist.id,
        slug: artist.slug,
        name: artist.name,
        bio: artist.bio,
        city: artist.city,
        country: artist.country,
        languages: artist.languages,
        imageUrl: artist.image_url,
        status: artist.status,
        songs,
      }
    } catch {
      return null
    }
  })

export const adminGetCatalogOverviewFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AdminCatalogOverview> => {
    const auth = await requireAdminContext()
    if (!auth.ok) {
      return {
        authorized: false,
        isAuthenticated: auth.isAuthenticated,
        artists: [],
        songs: [],
      }
    }

    const [{ data: artistRows }, { data: songRows }] = await Promise.all([
      auth.supabase
        .from('artists')
        .select('id, slug, name, city, country, languages, image_url, status')
        .order('name', { ascending: true }),
      auth.supabase
        .from('songs')
        .select('id, slug, title, release_date, release_type, language, cover_url, status')
        .order('created_at', { ascending: false })
        .limit(100),
    ])

    const songs = await hydrateSongCards(auth.supabase, songRows ?? [])
    return {
      authorized: true,
      isAuthenticated: true,
      artists: (artistRows ?? []).map((a) => ({
        id: a.id,
        slug: a.slug,
        name: a.name,
        city: a.city,
        country: a.country,
        languages: a.languages,
        imageUrl: a.image_url,
        status: a.status,
      })),
      songs,
    }
  },
)

export const adminCreateArtistFn = createServerFn({ method: 'POST' })
  .validator(createArtistSchema)
  .handler(async ({ data }): Promise<MutationResult<{ id: string; slug: string }>> => {
    const auth = await requireAdminContext()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const slug = slugify(data.slug && data.slug.length > 0 ? data.slug : data.name)
    if (!slug) return { ok: false, message: 'Could not derive a valid slug from artist name.' }

    const { data: created, error } = await auth.supabase
      .from('artists')
      .insert({
        name: data.name,
        slug,
        bio: data.bio,
        city: data.city,
        country: data.country,
        languages: data.languages,
        image_url: data.imageUrl,
        status: data.status,
        created_by: auth.userId,
      })
      .select('id, slug')
      .single()

    if (error || !created) {
      if (error?.code === '23505') {
        return { ok: false, message: `An artist with slug "${slug}" already exists.` }
      }
      return { ok: false, message: 'Could not create artist. Verify migration 003 is applied.' }
    }

    await auth.supabase.rpc('record_admin_audit', {
      _action: 'artist.create',
      _target_type: 'artist',
      _target_id: created.id,
      _metadata: { slug: created.slug, name: data.name, status: data.status },
    })

    return { ok: true, message: `Artist "${data.name}" saved.`, data: created }
  })

export const adminCreateSongFn = createServerFn({ method: 'POST' })
  .validator(createSongSchema)
  .handler(async ({ data }): Promise<MutationResult<{ id: string; slug: string }>> => {
    const auth = await requireAdminContext()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const slug = slugify(data.slug && data.slug.length > 0 ? data.slug : data.title)
    if (!slug) return { ok: false, message: 'Could not derive a valid slug from song title.' }

    const { data: created, error } = await auth.supabase
      .from('songs')
      .insert({
        title: data.title,
        slug,
        release_date: data.releaseDate,
        release_type: data.releaseType,
        language: data.language,
        producer_credits: data.producerCredits,
        lyricist_credits: data.lyricistCredits,
        cover_url: data.coverUrl,
        status: data.status,
        created_by: auth.userId,
      })
      .select('id, slug')
      .single()

    if (error || !created) {
      if (error?.code === '23505') {
        return { ok: false, message: `A song with slug "${slug}" already exists.` }
      }
      return { ok: false, message: 'Could not create song. Verify migration 003 is applied.' }
    }

    const featured = data.featuredArtistIds.filter((id) => id !== data.mainArtistId)
    const artistLinks = [
      { song_id: created.id, artist_id: data.mainArtistId, role: 'main' as const, position: 0 },
      ...featured.map((artistId, index) => ({
        song_id: created.id,
        artist_id: artistId,
        role: 'featured' as const,
        position: index + 1,
      })),
    ]

    const { error: artistLinkError } = await auth.supabase.from('song_artists').insert(artistLinks)
    if (artistLinkError) {
      return {
        ok: false,
        message: 'Song created, but linking artist credits failed. Please check artist selection.',
      }
    }

    const externalLinks: Array<{ song_id: string; provider: MusicProvider; url: string }> = []
    if (data.spotifyUrl) {
      externalLinks.push({ song_id: created.id, provider: 'spotify', url: data.spotifyUrl })
    }
    if (data.youtubeUrl) {
      externalLinks.push({ song_id: created.id, provider: 'youtube', url: data.youtubeUrl })
    }
    if (data.appleMusicUrl) {
      externalLinks.push({
        song_id: created.id,
        provider: 'apple_music',
        url: data.appleMusicUrl,
      })
    }

    if (externalLinks.length > 0) {
      await auth.supabase.from('song_external_links').insert(externalLinks)
    }

    await auth.supabase.rpc('record_admin_audit', {
      _action: 'song.create',
      _target_type: 'song',
      _target_id: created.id,
      _metadata: { slug: created.slug, title: data.title, status: data.status },
    })

    return { ok: true, message: `Song "${data.title}" saved.`, data: created }
  })

export const adminUpdateSongStatusFn = createServerFn({ method: 'POST' })
  .validator(updateSongStatusSchema)
  .handler(async ({ data }): Promise<MutationResult> => {
    const auth = await requireAdminContext()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const { error } = await auth.supabase
      .from('songs')
      .update({ status: data.status })
      .eq('id', data.songId)

    if (error) {
      return { ok: false, message: 'Could not update song status.' }
    }

    await auth.supabase.rpc('record_admin_audit', {
      _action: 'song.status_update',
      _target_type: 'song',
      _target_id: data.songId,
      _metadata: { status: data.status },
    })

    return { ok: true, message: `Song marked ${data.status}.` }
  })
