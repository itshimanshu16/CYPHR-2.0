import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  deleteReviewSchema,
  listReviewsQuerySchema,
  toggleReviewReactionSchema,
  upsertReviewSchema,
} from '@/features/reviews/schemas'

export interface SongReviewItem {
  id: string
  songId: string
  userId: string
  authorName: string
  authorUsername: string | null
  body: string
  helpfulCount: number
  isLikedByMe: boolean
  isMine: boolean
  createdAt: string
  updatedAt: string
}

export interface ReviewActionResult {
  ok: boolean
  message?: string
  reviews?: SongReviewItem[]
}

export async function loadSongReviews(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  songId: string,
  sort: 'recent' | 'helpful' = 'recent',
  currentUserId: string | null = null,
): Promise<SongReviewItem[]> {
  const { data: reviewRows, error } = await supabase
    .from('reviews')
    .select('id, song_id, user_id, body, created_at, updated_at')
    .eq('song_id', songId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error || !reviewRows || reviewRows.length === 0) return []

  const authorIds = [...new Set(reviewRows.map((r) => r.user_id))]
  const reviewIds = reviewRows.map((r) => r.id)

  const [{ data: profiles }, { data: reactions }] = await Promise.all([
    // profiles table strictly exposes public-safe fields only (no email/role).
    supabase.from('profiles').select('id, display_name, username').in('id', authorIds),
    supabase.from('review_reactions').select('review_id, user_id').in('review_id', reviewIds),
  ])

  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]))
  const countByReview = new Map<string, number>()
  const likedByMe = new Set<string>()

  for (const rx of reactions ?? []) {
    countByReview.set(rx.review_id, (countByReview.get(rx.review_id) ?? 0) + 1)
    if (currentUserId && rx.user_id === currentUserId) {
      likedByMe.add(rx.review_id)
    }
  }

  const items: SongReviewItem[] = reviewRows.map((row) => {
    const author = profileById.get(row.user_id)
    return {
      id: row.id,
      songId: row.song_id,
      userId: row.user_id,
      authorName: author?.display_name ?? 'Listener',
      authorUsername: author?.username ?? null,
      body: row.body,
      helpfulCount: countByReview.get(row.id) ?? 0,
      isLikedByMe: likedByMe.has(row.id),
      isMine: Boolean(currentUserId && row.user_id === currentUserId),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  })

  if (sort === 'helpful') {
    items.sort((a, b) =>
      b.helpfulCount !== a.helpfulCount
        ? b.helpfulCount - a.helpfulCount
        : b.createdAt.localeCompare(a.createdAt),
    )
  }

  return items
}

export const listSongReviewsFn = createServerFn({ method: 'GET' })
  .validator(listReviewsQuerySchema)
  .handler(async ({ data }): Promise<SongReviewItem[]> => {
    if (!isSupabaseConfigured(publicEnv)) return []
    const supabase = createSupabaseServerClient()
    const { data: userData } = await supabase.auth.getUser()
    return loadSongReviews(supabase, data.songId, data.sort, userData.user?.id ?? null)
  })

export const upsertReviewFn = createServerFn({ method: 'POST' })
  .validator(upsertReviewSchema)
  .handler(async ({ data }): Promise<ReviewActionResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Reviews are not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Please sign in to post a review.' }
    }

    // Check existing review first so UPDATE only touches `body` (keeping song_id, user_id, and
    // status immutable under column-scoped PostgreSQL grants).
    const { data: existing } = await supabase
      .from('reviews')
      .select('id')
      .eq('song_id', data.songId)
      .eq('user_id', userData.user.id)
      .maybeSingle()

    const { error } = existing
      ? await supabase
          .from('reviews')
          .update({ body: data.body })
          .eq('id', existing.id)
          .eq('user_id', userData.user.id)
      : await supabase.from('reviews').insert({
          song_id: data.songId,
          user_id: userData.user.id,
          body: data.body,
          status: 'published',
        })

    if (error) {
      return { ok: false, message: 'Could not save your review. Please try again.' }
    }

    const reviews = await loadSongReviews(supabase, data.songId, 'recent', userData.user.id)
    return { ok: true, message: 'Your review is live.', reviews }
  })

export const deleteReviewFn = createServerFn({ method: 'POST' })
  .validator(deleteReviewSchema)
  .handler(async ({ data }): Promise<ReviewActionResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Reviews are not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Please sign in to delete your review.' }
    }

    const { data: existing } = await supabase
      .from('reviews')
      .select('song_id')
      .eq('id', data.reviewId)
      .maybeSingle()

    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', data.reviewId)
      .eq('user_id', userData.user.id)

    if (error) {
      return { ok: false, message: 'Could not delete review.' }
    }

    const reviews = existing?.song_id
      ? await loadSongReviews(supabase, existing.song_id, 'recent', userData.user.id)
      : []
    return { ok: true, message: 'Review removed.', reviews }
  })

export const toggleReviewReactionFn = createServerFn({ method: 'POST' })
  .validator(toggleReviewReactionSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Reviews are not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Sign in to mark reviews as helpful.' }
    }

    const { data: existing } = await supabase
      .from('review_reactions')
      .select('review_id')
      .eq('review_id', data.reviewId)
      .eq('user_id', userData.user.id)
      .maybeSingle()

    if (existing) {
      const { error } = await supabase
        .from('review_reactions')
        .delete()
        .eq('review_id', data.reviewId)
        .eq('user_id', userData.user.id)
      if (error) return { ok: false, message: 'Could not update reaction.' }
      return { ok: true }
    }

    const { error } = await supabase
      .from('review_reactions')
      .insert({ review_id: data.reviewId, user_id: userData.user.id })
    if (error) return { ok: false, message: 'Could not update reaction.' }
    return { ok: true }
  })
