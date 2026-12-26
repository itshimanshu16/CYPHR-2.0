import { z } from 'zod'

export const upsertReviewSchema = z.object({
  songId: z.uuid('Invalid song ID'),
  body: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters for a review')
    .max(2000, 'Reviews must be 2,000 characters or fewer'),
})

export const deleteReviewSchema = z.object({
  reviewId: z.uuid('Invalid review ID'),
})

export const toggleReviewReactionSchema = z.object({
  reviewId: z.uuid('Invalid review ID'),
})

export const listReviewsQuerySchema = z.object({
  songId: z.uuid('Invalid song ID'),
  sort: z.enum(['recent', 'helpful']).default('recent'),
})
