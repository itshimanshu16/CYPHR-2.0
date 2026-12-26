import { describe, expect, it } from 'vitest'
import {
  createCommentSchema,
  createPostSchema,
  createReportSchema,
} from '@/features/community/schemas'

describe('community schemas', () => {
  const validUuid = '11111111-1111-4111-8111-111111111111'

  it('validates public post creation with optional song link', () => {
    const parsed = createPostSchema.parse({
      category: 'releases',
      body: '  New track goes hard on first listen.  ',
      linkedSongId: validUuid,
    })
    expect(parsed.body).toBe('New track goes hard on first listen.')
    expect(parsed.linkedSongId).toBe(validUuid)
  })

  it('rejects too-short or oversized posts and invalid categories', () => {
    expect(() => createPostSchema.parse({ category: 'opinions', body: 'hi' })).toThrow()
    expect(() => createPostSchema.parse({ category: 'opinions', body: 'a'.repeat(1501) })).toThrow()
    expect(() => createPostSchema.parse({ category: 'private_dm', body: 'not allowed' })).toThrow()
  })

  it('validates comments and reports', () => {
    expect(
      createCommentSchema.parse({
        targetType: 'song',
        targetId: validUuid,
        body: '  Crazy flow switch! ',
      }).body,
    ).toBe('Crazy flow switch!')

    expect(
      createReportSchema.parse({
        targetType: 'post',
        targetId: validUuid,
        reason: 'spam',
        details: '   ',
      }).details,
    ).toBeNull()
  })
})
