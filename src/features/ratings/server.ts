import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  deleteRatingSchema,
  emptyRatingAggregate,
  submitRatingSchema,
  type RatingAggregate,
} from '@/features/ratings/schemas'

export interface RatingMutationResult {
  ok: boolean
  message?: string
  userRating?: number | null
  aggregate?: RatingAggregate
}

async function fetchAggregate(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  songId: string,
): Promise<RatingAggregate> {
  const { data: row } = await supabase
    .from('song_rating_aggregates')
    .select(
      'rating_count, average_score, dist_1, dist_2, dist_3, dist_4, dist_5, dist_6, dist_7, dist_8, dist_9, dist_10',
    )
    .eq('song_id', songId)
    .maybeSingle()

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

export const submitRatingFn = createServerFn({ method: 'POST' })
  .validator(submitRatingSchema)
  .handler(async ({ data }): Promise<RatingMutationResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Ratings are not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    // P-02: Always verify user server-side; never trust client-supplied user IDs.
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Please sign in to rate this track.' }
    }

    // One active rating per (user_id, song_id); P-03 allows updating existing score.
    // Aggregate is recomputed atomically by PostgreSQL trigger `ratings_refresh_aggregate`.
    const { error } = await supabase.from('ratings').upsert(
      {
        song_id: data.songId,
        user_id: userData.user.id,
        score: data.score,
      },
      { onConflict: 'user_id,song_id' },
    )

    if (error) {
      return { ok: false, message: 'Could not save your rating. Please try again.' }
    }

    const aggregate = await fetchAggregate(supabase, data.songId)
    return {
      ok: true,
      message: `Saved your rating: ${data.score}/10`,
      userRating: data.score,
      aggregate,
    }
  })

export const deleteRatingFn = createServerFn({ method: 'POST' })
  .validator(deleteRatingSchema)
  .handler(async ({ data }): Promise<RatingMutationResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Ratings are not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Please sign in to manage your rating.' }
    }

    const { error } = await supabase
      .from('ratings')
      .delete()
      .eq('song_id', data.songId)
      .eq('user_id', userData.user.id)

    if (error) {
      return { ok: false, message: 'Could not remove your rating. Please try again.' }
    }

    const aggregate = await fetchAggregate(supabase, data.songId)
    return {
      ok: true,
      message: 'Your rating was removed.',
      userRating: null,
      aggregate,
    }
  })
