import { z } from 'zod'

export const submitRatingSchema = z.object({
  songId: z.uuid('Invalid song ID'),
  score: z
    .number({ message: 'Choose a score from 1 to 10' })
    .int('Score must be a whole number between 1 and 10')
    .min(1, 'Minimum score is 1')
    .max(10, 'Maximum score is 10'),
})

export const deleteRatingSchema = z.object({
  songId: z.uuid('Invalid song ID'),
})

export interface RatingAggregate {
  ratingCount: number
  averageScore: number | null
  distribution: readonly number[] // index 0 = score 1 ... index 9 = score 10
}

export function emptyRatingAggregate(): RatingAggregate {
  return {
    ratingCount: 0,
    averageScore: null,
    distribution: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  }
}
