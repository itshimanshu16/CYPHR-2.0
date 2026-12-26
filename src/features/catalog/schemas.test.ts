import { describe, expect, it } from 'vitest'
import { createArtistSchema, createSongSchema, slugify } from '@/features/catalog/schemas'

describe('slugify', () => {
  it('normalizes titles into safe lowercase slugs', () => {
    expect(slugify('Krsna — No Cap (Live)!')).toBe('krsna-no-cap-live')
    expect(slugify('  Seedhe Maut  ')).toBe('seedhe-maut')
  })
})

describe('createArtistSchema', () => {
  it('accepts valid artist payloads', () => {
    const parsed = createArtistSchema.parse({
      name: 'Demo Artist',
      city: 'Delhi',
      languages: ['Hindi'],
      imageUrl: '',
      bio: '',
    })
    expect(parsed.imageUrl).toBeNull()
    expect(parsed.bio).toBeNull()
    expect(parsed.country).toBe('India')
  })

  it('rejects non-https artist image URLs', () => {
    expect(() =>
      createArtistSchema.parse({
        name: 'Demo Artist',
        imageUrl: 'http://insecure.example/img.jpg',
      }),
    ).toThrow()
  })
})

describe('createSongSchema', () => {
  const validArtistId = '11111111-1111-4111-8111-111111111111'

  it('accepts valid song payloads with official Spotify link', () => {
    const parsed = createSongSchema.parse({
      title: 'Demo Song',
      mainArtistId: validArtistId,
      language: 'Hindi',
      spotifyUrl: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
      youtubeUrl: '',
      appleMusicUrl: '',
      coverUrl: '',
      producerCredits: '',
      lyricistCredits: '',
      releaseDate: '2026-12-01',
    })
    expect(parsed.spotifyUrl).toContain('open.spotify.com')
    expect(parsed.youtubeUrl).toBeNull()
  })

  it('rejects spoofed Spotify links', () => {
    expect(() =>
      createSongSchema.parse({
        title: 'Demo Song',
        mainArtistId: validArtistId,
        language: 'Hindi',
        spotifyUrl: 'https://phish.example/track/4uLU6hMCjMI75M1A2tKUQC',
      }),
    ).toThrow()
  })
})
