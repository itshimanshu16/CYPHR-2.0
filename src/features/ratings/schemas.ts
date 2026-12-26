import { z } from 'zod'
import { ALLOWED_REACTION_TAG_SLUGS, MAX_REACTION_TAGS } from '@/features/ratings/constants'
import type { RatingVerdict } from '@/lib/supabase/database.types'

export const ratingVerdictSchema = z.enum([
  'banger',
  'on_repeat',
  'hits_different',
  'solid_track',
  'not_my_vibe',
  'didnt_hit',
])

export const submitRatingSchema = z.object({
  songId: z.uuid('Invalid song ID'),
  score: z
    .number({ message: 'Choose a score from 1 to 10' })
    .int('Score must be a whole number between 1 and 10')
    .min(1, 'Minimum score is 1')
    .max(10, 'Maximum score is 10'),
  // Optional fields — a quick 1-10 score alone is always valid!
  verdict: ratingVerdictSchema.nullable().optional(),
  tagSlugs: z
    .array(z.string().trim().toLowerCase())
    .transform((items) => [...new Set(items)])
    .refine((items) => items.length <= MAX_REACTION_TAGS, {
      message: `Select at most ${MAX_REACTION_TAGS} reaction tags`,
    })
    .refine((items) => items.every((slug) => ALLOWED_REACTION_TAG_SLUGS.has(slug)), {
      message: 'One or more reaction tags are invalid',
    })
    .optional(),
})

export const deleteRatingSchema = z.object({
  songId: z.uuid('Invalid song ID'),
})

export interface RatingAggregate {
  ratingCount: number
  averageScore: number | null
  distribution: readonly number[] // index 0 = score 1 ... index 9 = score 10
}

export interface JantasTakeSummary {
  verdicts: Array<{ verdict: RatingVerdict; count: number }>
  tags: Array<{ slug: string; label: string; category: string; count: number }>
}

export interface UserRatingDetail {
  score: number
  verdict: RatingVerdict | null
  tagSlugs: string[]
}

export function emptyRatingAggregate(): RatingAggregate {
  return {
    ratingCount: 0,
    averageScore: null,
    distribution: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  }
}

export function emptyJantasTake(): JantasTakeSummary {
  return { verdicts: [], tags: [] }
}
