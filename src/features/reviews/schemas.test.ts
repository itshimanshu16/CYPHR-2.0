import { describe, expect, it } from 'vitest'
import { upsertReviewSchema } from '@/features/reviews/schemas'

describe('upsertReviewSchema', () => {
  const songId = '11111111-1111-4111-8111-111111111111'

  it('trims and accepts valid written reviews', () => {
    const parsed = upsertReviewSchema.parse({
      songId,
      body: '   The second verse switch-up caught me off guard.   ',
    })
    expect(parsed.body).toBe('The second verse switch-up caught me off guard.')
  })

  it('rejects too-short or oversized reviews', () => {
    expect(() => upsertReviewSchema.parse({ songId, body: 'Fire' })).toThrow()
    expect(() => upsertReviewSchema.parse({ songId, body: 'a'.repeat(2001) })).toThrow()
  })
})
