import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import type { BeefStatus, ClaimType, DatePrecision } from '@/lib/supabase/database.types'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { slugify, slugSchema } from '@/features/catalog/schemas'
import {
  addBeefTimelineEventSchema,
  createBeefPollSchema,
  createBeefSchema,
  linkBeefTrackSchema,
  voteBeefPollSchema,
} from '@/features/beefs/schemas'

export interface BeefListItem {
  id: string
  slug: string
  title: string
  summary: string
  periodLabel: string | null
  status: BeefStatus
  artistNames: string[]
  trackCount: number
  eventCount: number
}

export interface BeefTimelineItem {
  id: string
  eventDate: string | null
  datePrecision: DatePrecision
  title: string
  summary: string
  claimType: ClaimType
  sourceTitle: string | null
  sourceUrl: string | null
}

export interface BeefTrackItem {
  songId: string
  slug: string
  title: string
  releaseDate: string | null
  contextNote: string | null
  averageScore: number | null
  ratingCount: number
}

export interface BeefPollItem {
  id: string
  question: string
  options: string[]
  totalVotes: number
  counts: Array<{ index: number; label: string; count: number }>
  myVoteIndex: number | null
}

export interface BeefDetailItem {
  id: string
  slug: string
  title: string
  summary: string
  originContext: string | null
  periodLabel: string | null
  status: BeefStatus
  artists: Array<{ id: string; slug: string; name: string; sideLabel: string | null }>
  tracks: BeefTrackItem[]
  timeline: BeefTimelineItem[]
  polls: BeefPollItem[]
  isAuthenticated: boolean
}

export interface RankedSongItem {
  id: string
  slug: string
  title: string
  language: string
  artistNames: string[]
  averageScore: number | null
  ratingCount: number
  discussionCount: number
}

export interface RankingsPayload {
  isConfigured: boolean
  highestRated: RankedSongItem[]
  mostRated: RankedSongItem[]
  mostDiscussed: RankedSongItem[]
  error?: string
}

async function requireAdmin() {
  if (!isSupabaseConfigured(publicEnv)) {
    return { ok: false as const, reason: 'Database not configured.' }
  }
  const supabase = createSupabaseServerClient()
  const { data: userData, error } = await supabase.auth.getUser()
  if (error || !userData.user) return { ok: false as const, reason: 'Authentication required.' }

  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userData.user.id)
  const isAdmin = Boolean(roles?.some((r) => r.role === 'admin' || r.role === 'super_admin'))
  if (!isAdmin) return { ok: false as const, reason: 'Admin access required.' }
  return { ok: true as const, supabase, userId: userData.user.id }
}

async function loadPollResults(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  pollId: string,
  fallbackOptions: string[],
): Promise<{ total: number; counts: Array<{ index: number; label: string; count: number }> }> {
  const { data, error } = await supabase.rpc('get_beef_poll_results', { _poll_id: pollId })
  if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      total: 0,
      counts: fallbackOptions.map((label, index) => ({ index, label, count: 0 })),
    }
  }
  const obj = data as {
    total?: number
    counts?: Array<{ index: number; label: string; count: number }>
  }
  return {
    total: typeof obj.total === 'number' ? obj.total : 0,
    counts: Array.isArray(obj.counts)
      ? obj.counts
      : fallbackOptions.map((label, index) => ({ index, label, count: 0 })),
  }
}

export const listBeefsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ isConfigured: boolean; items: BeefListItem[]; error?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) return { isConfigured: false, items: [] }
    try {
      const supabase = createSupabaseServerClient()
      const { data: beefs, error } = await supabase
        .from('beefs')
        .select('id, slug, title, summary, period_label, status')
        .eq('content_status', 'published')
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) {
        return {
          isConfigured: true,
          items: [],
          error: 'Beef archive tables may not be migrated yet in cypher-dev.',
        }
      }
      if (!beefs || beefs.length === 0) return { isConfigured: true, items: [] }

      const beefIds = beefs.map((b) => b.id)
      const [{ data: bArtists }, { data: bTracks }, { data: bEvents }] = await Promise.all([
        supabase.from('beef_artists').select('beef_id, artist_id').in('beef_id', beefIds),
        supabase.from('beef_tracks').select('beef_id').in('beef_id', beefIds),
        supabase.from('beef_timeline_events').select('beef_id').in('beef_id', beefIds),
      ])

      const artistIds = [...new Set((bArtists ?? []).map((ba) => ba.artist_id))]
      const { data: artists } =
        artistIds.length > 0
          ? await supabase.from('artists').select('id, name').in('id', artistIds)
          : { data: [] as Array<{ id: string; name: string }> }

      const artistNameById = new Map((artists ?? []).map((a) => [a.id, a.name]))
      const artistsByBeef = new Map<string, string[]>()
      for (const ba of bArtists ?? []) {
        const name = artistNameById.get(ba.artist_id)
        if (!name) continue
        const list = artistsByBeef.get(ba.beef_id) ?? []
        list.push(name)
        artistsByBeef.set(ba.beef_id, list)
      }

      const trackCounts = new Map<string, number>()
      for (const t of bTracks ?? []) {
        trackCounts.set(t.beef_id, (trackCounts.get(t.beef_id) ?? 0) + 1)
      }
      const eventCounts = new Map<string, number>()
      for (const e of bEvents ?? []) {
        eventCounts.set(e.beef_id, (eventCounts.get(e.beef_id) ?? 0) + 1)
      }

      return {
        isConfigured: true,
        items: beefs.map((b) => ({
          id: b.id,
          slug: b.slug,
          title: b.title,
          summary: b.summary,
          periodLabel: b.period_label,
          status: b.status,
          artistNames: artistsByBeef.get(b.id) ?? [],
          trackCount: trackCounts.get(b.id) ?? 0,
          eventCount: eventCounts.get(b.id) ?? 0,
        })),
      }
    } catch {
      return { isConfigured: true, items: [], error: 'Could not load beef archive.' }
    }
  },
)

export const getBeefBySlugFn = createServerFn({ method: 'GET' })
  .validator(slugSchema)
  .handler(async ({ data: slug }): Promise<BeefDetailItem | null> => {
    if (!isSupabaseConfigured(publicEnv)) return null
    try {
      const supabase = createSupabaseServerClient()
      const { data: beef, error } = await supabase
        .from('beefs')
        .select('id, slug, title, summary, origin_context, period_label, status')
        .eq('slug', slug)
        .eq('content_status', 'published')
        .maybeSingle()

      if (error || !beef) return null

      const [
        { data: bArtists },
        { data: bTracks },
        { data: events },
        { data: polls },
        { data: ud },
      ] = await Promise.all([
        supabase.from('beef_artists').select('artist_id, side_label').eq('beef_id', beef.id),
        supabase
          .from('beef_tracks')
          .select('song_id, context_note, position')
          .eq('beef_id', beef.id)
          .order('position', { ascending: true }),
        supabase
          .from('beef_timeline_events')
          .select(
            'id, event_date, date_precision, title, summary, claim_type, source_title, source_url, position',
          )
          .eq('beef_id', beef.id)
          .order('event_date', { ascending: true, nullsFirst: false })
          .order('position', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('beef_polls')
          .select('id, question, options')
          .eq('beef_id', beef.id)
          .eq('is_active', true)
          .order('created_at', { ascending: true }),
        supabase.auth.getUser(),
      ])

      const userId = ud.user?.id ?? null
      const artistIds = (bArtists ?? []).map((ba) => ba.artist_id)
      const songIds = (bTracks ?? []).map((bt) => bt.song_id)

      const [{ data: artists }, { data: songs }, { data: aggs }] = await Promise.all([
        artistIds.length > 0
          ? supabase.from('artists').select('id, slug, name').in('id', artistIds)
          : Promise.resolve({ data: [] as Array<{ id: string; slug: string; name: string }> }),
        songIds.length > 0
          ? supabase
              .from('songs')
              .select('id, slug, title, release_date')
              .in('id', songIds)
              .eq('status', 'published')
          : Promise.resolve({
              data: [] as Array<{
                id: string
                slug: string
                title: string
                release_date: string | null
              }>,
            }),
        songIds.length > 0
          ? supabase
              .from('song_rating_aggregates')
              .select('song_id, rating_count, average_score')
              .in('song_id', songIds)
          : Promise.resolve({
              data: [] as Array<{
                song_id: string
                rating_count: number
                average_score: number | null
              }>,
            }),
      ])

      const artistById = new Map((artists ?? []).map((a) => [a.id, a]))
      const songById = new Map((songs ?? []).map((s) => [s.id, s]))
      const aggBySong = new Map((aggs ?? []).map((a) => [a.song_id, a]))

      const pollItems: BeefPollItem[] = await Promise.all(
        (polls ?? []).map(async (poll) => {
          const [results, myVote] = await Promise.all([
            loadPollResults(supabase, poll.id, poll.options),
            userId
              ? supabase
                  .from('beef_poll_votes')
                  .select('option_index')
                  .eq('poll_id', poll.id)
                  .eq('user_id', userId)
                  .maybeSingle()
              : Promise.resolve({ data: null }),
          ])
          return {
            id: poll.id,
            question: poll.question,
            options: poll.options,
            totalVotes: results.total,
            counts: results.counts,
            myVoteIndex: myVote.data?.option_index ?? null,
          }
        }),
      )

      return {
        id: beef.id,
        slug: beef.slug,
        title: beef.title,
        summary: beef.summary,
        originContext: beef.origin_context,
        periodLabel: beef.period_label,
        status: beef.status,
        artists: (bArtists ?? []).flatMap((ba) => {
          const a = artistById.get(ba.artist_id)
          return a ? [{ id: a.id, slug: a.slug, name: a.name, sideLabel: ba.side_label }] : []
        }),
        tracks: (bTracks ?? []).flatMap((bt) => {
          const s = songById.get(bt.song_id)
          if (!s) return []
          const agg = aggBySong.get(s.id)
          return [
            {
              songId: s.id,
              slug: s.slug,
              title: s.title,
              releaseDate: s.release_date,
              contextNote: bt.context_note,
              averageScore:
                agg?.average_score === null || agg?.average_score === undefined
                  ? null
                  : Number(agg.average_score),
              ratingCount: agg?.rating_count ?? 0,
            },
          ]
        }),
        timeline: (events ?? []).map((e) => ({
          id: e.id,
          eventDate: e.event_date,
          datePrecision: e.date_precision,
          title: e.title,
          summary: e.summary,
          claimType: e.claim_type,
          sourceTitle: e.source_title,
          sourceUrl: e.source_url,
        })),
        polls: pollItems,
        isAuthenticated: Boolean(userId),
      }
    } catch {
      return null
    }
  })

export const voteBeefPollFn = createServerFn({ method: 'POST' })
  .validator(voteBeefPollSchema)
  .handler(
    async ({
      data,
    }): Promise<{
      ok: boolean
      message?: string
      totalVotes?: number
      counts?: Array<{ index: number; label: string; count: number }>
      myVoteIndex?: number
    }> => {
      if (!isSupabaseConfigured(publicEnv)) return { ok: false, message: 'Not configured.' }
      const supabase = createSupabaseServerClient()
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError || !userData.user) {
        return { ok: false, message: 'Please sign in to vote in this audience poll.' }
      }

      const { data: existing } = await supabase
        .from('beef_poll_votes')
        .select('option_index')
        .eq('poll_id', data.pollId)
        .eq('user_id', userData.user.id)
        .maybeSingle()

      const { error } = existing
        ? await supabase
            .from('beef_poll_votes')
            .update({ option_index: data.optionIndex })
            .eq('poll_id', data.pollId)
            .eq('user_id', userData.user.id)
        : await supabase.from('beef_poll_votes').insert({
            poll_id: data.pollId,
            user_id: userData.user.id,
            option_index: data.optionIndex,
          })

      if (error) {
        return { ok: false, message: 'Could not save vote. Please try again.' }
      }

      const { data: poll } = await supabase
        .from('beef_polls')
        .select('options')
        .eq('id', data.pollId)
        .maybeSingle()
      const results = await loadPollResults(supabase, data.pollId, poll?.options ?? [])

      return {
        ok: true,
        message: 'Vote recorded.',
        totalVotes: results.total,
        counts: results.counts,
        myVoteIndex: data.optionIndex,
      }
    },
  )

export const adminListBeefsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ authorized: boolean; items: BeefListItem[] }> => {
    const auth = await requireAdmin()
    if (!auth.ok) return { authorized: false, items: [] }

    const { data: beefs } = await auth.supabase
      .from('beefs')
      .select('id, slug, title, summary, period_label, status')
      .order('created_at', { ascending: false })
      .limit(50)

    return {
      authorized: true,
      items: (beefs ?? []).map((b) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        summary: b.summary,
        periodLabel: b.period_label,
        status: b.status,
        artistNames: [],
        trackCount: 0,
        eventCount: 0,
      })),
    }
  },
)

export const adminCreateBeefFn = createServerFn({ method: 'POST' })
  .validator(createBeefSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string; slug?: string }> => {
    const auth = await requireAdmin()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const slug = slugify(data.title)
    if (!slug) return { ok: false, message: 'Invalid beef title.' }

    const { data: created, error } = await auth.supabase
      .from('beefs')
      .insert({
        slug,
        title: data.title,
        summary: data.summary,
        origin_context: data.originContext,
        period_label: data.periodLabel,
        status: data.status,
        content_status: 'published',
        created_by: auth.userId,
      })
      .select('id, slug')
      .single()

    if (error || !created) {
      return {
        ok: false,
        message:
          error?.code === '23505'
            ? `A beef archive entry with slug "${slug}" already exists.`
            : 'Could not create beef entry. Verify migration 006 is applied.',
      }
    }

    await auth.supabase.from('beef_artists').insert(
      [...new Set(data.artistIds)].map((artistId) => ({
        beef_id: created.id,
        artist_id: artistId,
      })),
    )

    await auth.supabase.rpc('record_staff_audit', {
      _action: 'beef.create',
      _target_type: 'beef',
      _target_id: created.id,
      _metadata: { slug: created.slug, title: data.title },
    })

    return { ok: true, message: `Beef entry "${data.title}" published.`, slug: created.slug }
  })

export const adminAddBeefTimelineEventFn = createServerFn({ method: 'POST' })
  .validator(addBeefTimelineEventSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    const auth = await requireAdmin()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const { error } = await auth.supabase.from('beef_timeline_events').insert({
      beef_id: data.beefId,
      event_date: data.eventDate,
      date_precision: data.datePrecision,
      title: data.title,
      summary: data.summary,
      claim_type: data.claimType,
      source_title: data.sourceTitle,
      source_url: data.sourceUrl,
    })

    if (error) return { ok: false, message: 'Could not add timeline event.' }
    await auth.supabase.rpc('record_staff_audit', {
      _action: 'beef.timeline_add',
      _target_type: 'beef',
      _target_id: data.beefId,
      _metadata: { title: data.title, claim_type: data.claimType },
    })
    return { ok: true, message: 'Timeline event added.' }
  })

export const adminLinkBeefTrackFn = createServerFn({ method: 'POST' })
  .validator(linkBeefTrackSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    const auth = await requireAdmin()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const { error } = await auth.supabase.from('beef_tracks').insert({
      beef_id: data.beefId,
      song_id: data.songId,
      context_note: data.contextNote,
    })

    if (error) {
      return {
        ok: false,
        message: error.code === '23505' ? 'Track already linked.' : 'Could not link track.',
      }
    }
    return { ok: true, message: 'Track linked to beef archive.' }
  })

export const adminCreateBeefPollFn = createServerFn({ method: 'POST' })
  .validator(createBeefPollSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    const auth = await requireAdmin()
    if (!auth.ok) return { ok: false, message: auth.reason }

    const { error } = await auth.supabase.from('beef_polls').insert({
      beef_id: data.beefId,
      question: data.question,
      options: data.options,
      is_active: true,
    })

    if (error) return { ok: false, message: 'Could not create poll.' }
    return { ok: true, message: 'Audience poll created.' }
  })

export const listRankingsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<RankingsPayload> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { isConfigured: false, highestRated: [], mostRated: [], mostDiscussed: [] }
    }

    try {
      const supabase = createSupabaseServerClient()
      const { data: songs, error } = await supabase
        .from('songs')
        .select('id, slug, title, language')
        .eq('status', 'published')
        .limit(100)

      if (error) {
        return {
          isConfigured: true,
          highestRated: [],
          mostRated: [],
          mostDiscussed: [],
          error: 'Could not load rankings right now.',
        }
      }
      if (!songs || songs.length === 0) {
        return { isConfigured: true, highestRated: [], mostRated: [], mostDiscussed: [] }
      }

      const songIds = songs.map((s) => s.id)
      const [{ data: aggs }, { data: songArtists }, { data: reviews }, { data: comments }] =
        await Promise.all([
          supabase
            .from('song_rating_aggregates')
            .select('song_id, rating_count, average_score')
            .in('song_id', songIds),
          supabase.from('song_artists').select('song_id, artist_id, role').in('song_id', songIds),
          supabase
            .from('reviews')
            .select('song_id')
            .eq('status', 'published')
            .in('song_id', songIds),
          supabase
            .from('comments')
            .select('target_id')
            .eq('target_type', 'song')
            .eq('status', 'published')
            .in('target_id', songIds),
        ])

      const artistIds = [...new Set((songArtists ?? []).map((sa) => sa.artist_id))]
      const { data: artists } =
        artistIds.length > 0
          ? await supabase.from('artists').select('id, name').in('id', artistIds)
          : { data: [] as Array<{ id: string; name: string }> }

      const artistById = new Map((artists ?? []).map((a) => [a.id, a.name]))
      const artistsBySong = new Map<string, string[]>()
      for (const sa of songArtists ?? []) {
        const name = artistById.get(sa.artist_id)
        if (!name) continue
        const list = artistsBySong.get(sa.song_id) ?? []
        list.push(name)
        artistsBySong.set(sa.song_id, list)
      }

      const aggMap = new Map((aggs ?? []).map((a) => [a.song_id, a]))
      const discussionCounts = new Map<string, number>()
      for (const r of reviews ?? []) {
        discussionCounts.set(r.song_id, (discussionCounts.get(r.song_id) ?? 0) + 1)
      }
      for (const c of comments ?? []) {
        discussionCounts.set(c.target_id, (discussionCounts.get(c.target_id) ?? 0) + 1)
      }

      const items: RankedSongItem[] = songs.map((s) => {
        const agg = aggMap.get(s.id)
        return {
          id: s.id,
          slug: s.slug,
          title: s.title,
          language: s.language,
          artistNames: artistsBySong.get(s.id) ?? [],
          averageScore:
            agg?.average_score === null || agg?.average_score === undefined
              ? null
              : Number(agg.average_score),
          ratingCount: agg?.rating_count ?? 0,
          discussionCount: discussionCounts.get(s.id) ?? 0,
        }
      })

      // Keep Highest-Rated, Most-Rated, and Most-Discussed strictly separate per PRODUCT_VISION.md.
      const highestRated = [...items]
        .filter((i) => i.ratingCount >= 1 && i.averageScore !== null)
        .sort((a, b) =>
          (b.averageScore ?? 0) !== (a.averageScore ?? 0)
            ? (b.averageScore ?? 0) - (a.averageScore ?? 0)
            : b.ratingCount - a.ratingCount,
        )
        .slice(0, 25)

      const mostRated = [...items]
        .filter((i) => i.ratingCount >= 1)
        .sort((a, b) =>
          b.ratingCount !== a.ratingCount
            ? b.ratingCount - a.ratingCount
            : (b.averageScore ?? 0) - (a.averageScore ?? 0),
        )
        .slice(0, 25)

      const mostDiscussed = [...items]
        .filter((i) => i.discussionCount >= 1)
        .sort((a, b) => b.discussionCount - a.discussionCount)
        .slice(0, 25)

      return { isConfigured: true, highestRated, mostRated, mostDiscussed }
    } catch {
      return {
        isConfigured: true,
        highestRated: [],
        mostRated: [],
        mostDiscussed: [],
        error: 'Could not load rankings right now.',
      }
    }
  },
)
