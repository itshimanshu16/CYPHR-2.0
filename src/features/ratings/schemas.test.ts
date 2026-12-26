import { describe, expect, it } from 'vitest'
import { submitRatingSchema } from '@/features/ratings/schemas'

describe('submitRatingSchema', () => {
  const songId = '11111111-1111-4111-8111-111111111111'

  it('accepts boundary integer scores 1 and 10 without any tags or review', () => {
    expect(submitRatingSchema.parse({ songId, score: 1 })).toEqual({ songId, score: 1 })
    expect(submitRatingSchema.parse({ songId, score: 10 })).toEqual({ songId, score: 10 })
  })

  it('accepts optional verdict and up to 3 curated reaction tags (deduped)', () => {
    const parsed = submitRatingSchema.parse({
      songId,
      score: 9,
      verdict: 'banger',
      tagSlugs: ['bar_was_crazy', 'beat_goes_hard', 'bar_was_crazy'],
    })
    expect(parsed.verdict).toBe('banger')
    expect(parsed.tagSlugs).toEqual(['bar_was_crazy', 'beat_goes_hard'])
  })

  it('rejects more than 3 reaction tags or unknown tags', () => {
    expect(() =>
      submitRatingSchema.parse({
        songId,
        score: 8,
        tagSlugs: ['bar_was_crazy', 'beat_goes_hard', 'flow_too_smooth', 'catchy_hook'],
      }),
    ).toThrow()

    expect(() =>
      submitRatingSchema.parse({
        songId,
        score: 8,
        tagSlugs: ['not_a_real_tag'],
      }),
    ).toThrow()
  })

  it('rejects invalid verdicts', () => {
    expect(() =>
      submitRatingSchema.parse({
        songId,
        score: 8,
        verdict: 'invalid_verdict',
      }),
    ).toThrow()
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
