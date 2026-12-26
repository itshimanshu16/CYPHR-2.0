import { describe, expect, it } from 'vitest'
import {
  addBeefTimelineEventSchema,
  createBeefPollSchema,
  createBeefSchema,
} from '@/features/beefs/schemas'

describe('beef schemas', () => {
  const validId = '11111111-1111-4111-8111-111111111111'

  it('requires at least one artist and valid summary', () => {
    expect(
      createBeefSchema.parse({
        title: 'Example Rivalry',
        summary: 'Neutral overview of a documented public rivalry in DHH.',
        artistIds: [validId],
      }).status,
    ).toBe('inactive')

    expect(() =>
      createBeefSchema.parse({
        title: 'No Artists',
        summary: 'This should fail because artistIds is empty.',
        artistIds: [],
      }),
    ).toThrow()
  })

  it('enforces https:// source URLs on timeline events', () => {
    expect(
      addBeefTimelineEventSchema.parse({
        beefId: validId,
        title: 'Track released',
        summary: 'Released officially on streaming platforms.',
        claimType: 'documented_fact',
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      }).claimType,
    ).toBe('documented_fact')

    expect(() =>
      addBeefTimelineEventSchema.parse({
        beefId: validId,
        title: 'Bad source',
        summary: 'Insecure source URL must be rejected.',
        sourceUrl: 'http://insecure.example',
      }),
    ).toThrow()
  })

  it('limits poll options between 2 and 4', () => {
    expect(() =>
      createBeefPollSchema.parse({
        beefId: validId,
        question: 'Which track hit harder?',
        options: ['Only one'],
      }),
    ).toThrow()

    expect(
      createBeefPollSchema.parse({
        beefId: validId,
        question: 'Who connected more with you?',
        options: ['Side A', 'Side B', 'Draw / Neither'],
      }).options.length,
    ).toBe(3)
  })
})
