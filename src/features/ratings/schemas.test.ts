import { describe, expect, it } from 'vitest'
import { submitRatingSchema } from '@/features/ratings/schemas'

describe('submitRatingSchema', () => {
  const songId = '11111111-1111-4111-8111-111111111111'

  it('accepts boundary integer scores 1 and 10 without any tags or review', () => {
    expect(submitRatingSchema.parse({ songId, score: 1 })).toEqual({ songId, score: 1 })
    expect(submitRatingSchema.parse({ songId, score: 10 })).toEqual({ songId, score: 10 })
  })

  it('rejects out-of-range, decimal, non-numeric, and null scores', () => {
    for (const badScore of [0, 11, -3, 7.5, '8', null, Number.NaN]) {
      expect(() => submitRatingSchema.parse({ songId, score: badScore })).toThrow()
    }
  })

  it('rejects invalid song UUIDs', () => {
    expect(() => submitRatingSchema.parse({ songId: 'not-a-uuid', score: 8 })).toThrow()
  })
})
