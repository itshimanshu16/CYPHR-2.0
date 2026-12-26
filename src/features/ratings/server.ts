import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import type { RatingVerdict } from '@/lib/supabase/database.types'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  deleteRatingSchema,
  emptyJantasTake,
  emptyRatingAggregate,
  submitRatingSchema,
  type JantasTakeSummary,
  type RatingAggregate,
  type UserRatingDetail,
} from '@/features/ratings/schemas'

export interface RatingMutationResult {
  ok: boolean
  message?: string
  userRatingDetail?: UserRatingDetail | null
  aggregate?: RatingAggregate
  jantasTake?: JantasTakeSummary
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

export async function fetchJantasTake(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  songId: string,
): Promise<JantasTakeSummary> {
  try {
    const { data, error } = await supabase.rpc('get_song_jantas_take', { _song_id: songId })
    if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
      return emptyJantasTake()
    }
    const obj = data as {
      verdicts?: Array<{ verdict: RatingVerdict; count: number }>
      tags?: Array<{ slug: string; label: string; category: string; count: number }>
    }
    return {
      verdicts: Array.isArray(obj.verdicts) ? obj.verdicts : [],
      tags: Array.isArray(obj.tags) ? obj.tags : [],
    }
  } catch {
    return emptyJantasTake()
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

    // Preserve existing verdict when a user taps a new quick score without specifying verdict.
    const payload: {
      song_id: string
      user_id: string
      score: number
      verdict?: RatingVerdict | null
    } = {
      song_id: data.songId,
      user_id: userData.user.id,
      score: data.score,
    }
    if (data.verdict !== undefined) {
      payload.verdict = data.verdict
    }

    const { data: savedRow, error } = await supabase
      .from('ratings')
      .upsert(payload, { onConflict: 'user_id,song_id' })
      .select('id, score, verdict')
      .single()

    if (error || !savedRow) {
      return { ok: false, message: 'Could not save your rating. Please try again.' }
    }

    let currentTagSlugs: string[]
    if (data.tagSlugs !== undefined) {
      // Replace tags atomically from the client's validated set (max 3 also enforced by DB trigger).
      const { error: deleteErr } = await supabase
        .from('rating_tags')
        .delete()
        .eq('rating_id', savedRow.id)
      if (deleteErr) {
        return { ok: false, message: 'Score saved, but updating tags failed.' }
      }
      if (data.tagSlugs.length > 0) {
        const { error: insertErr } = await supabase.from('rating_tags').insert(
          data.tagSlugs.map((tagSlug) => ({
            rating_id: savedRow.id,
            tag_slug: tagSlug,
          })),
        )
        if (insertErr) {
          return { ok: false, message: 'Score saved, but one or more tags could not be saved.' }
        }
      }
      currentTagSlugs = data.tagSlugs
    } else {
      const { data: existingTags } = await supabase
        .from('rating_tags')
        .select('tag_slug')
        .eq('rating_id', savedRow.id)
      currentTagSlugs = (existingTags ?? []).map((t) => t.tag_slug)
    }

    const [aggregate, jantasTake] = await Promise.all([
      fetchAggregate(supabase, data.songId),
      fetchJantasTake(supabase, data.songId),
    ])

    return {
      ok: true,
      message: `Saved your rating: ${data.score}/10`,
      userRatingDetail: {
        score: savedRow.score,
        verdict: savedRow.verdict,
        tagSlugs: currentTagSlugs,
      },
      aggregate,
      jantasTake,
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

    const [aggregate, jantasTake] = await Promise.all([
      fetchAggregate(supabase, data.songId),
      fetchJantasTake(supabase, data.songId),
    ])

    return {
      ok: true,
      message: 'Your rating was removed.',
      userRatingDetail: null,
      aggregate,
      jantasTake,
    }
  })
