import { describe, expect, it } from 'vitest'
import { buildOfficialEmbed, isAllowedMusicUrl } from '@/features/catalog/embeds'

describe('isAllowedMusicUrl', () => {
  it('accepts official https URLs for each provider', () => {
    expect(
      isAllowedMusicUrl('spotify', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC'),
    ).toBe(true)
    expect(isAllowedMusicUrl('youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true)
    expect(isAllowedMusicUrl('youtube', 'https://youtu.be/dQw4w9WgXcQ')).toBe(true)
    expect(isAllowedMusicUrl('apple_music', 'https://music.apple.com/in/album/example/123')).toBe(
      true,
    )
  })

  it('rejects non-https, spoofed hosts, and javascript URLs', () => {
    expect(
      isAllowedMusicUrl('spotify', 'http://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC'),
    ).toBe(false)
    expect(
      isAllowedMusicUrl('spotify', 'https://evil-open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC'),
    ).toBe(false)
    expect(isAllowedMusicUrl('youtube', 'javascript:alert(1)')).toBe(false)
    expect(isAllowedMusicUrl('youtube', 'https://evil.example/watch?v=dQw4w9WgXcQ')).toBe(false)
  })
})

describe('buildOfficialEmbed', () => {
  it('converts Spotify track URLs into official embed URLs', () => {
    const embed = buildOfficialEmbed(
      'spotify',
      'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=abc',
      'Demo Track',
    )
    expect(embed).toEqual({
      provider: 'spotify',
      embedUrl: 'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC',
      title: 'Listen to Demo Track on Spotify',
    })
  })

  it('converts YouTube watch and short URLs to privacy-enhanced embeds', () => {
    expect(
      buildOfficialEmbed('youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'Demo')
        ?.embedUrl,
    ).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
    expect(buildOfficialEmbed('youtube', 'https://youtu.be/dQw4w9WgXcQ', 'Demo')?.embedUrl).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    )
  })

  it('returns null for unsupported or malformed URLs', () => {
    expect(
      buildOfficialEmbed('apple_music', 'https://music.apple.com/in/song/1', 'Demo'),
    ).toBeNull()
    expect(
      buildOfficialEmbed(
        'spotify',
        'https://open.spotify.com/artist/4uLU6hMCjMI75M1A2tKUQC',
        'Demo',
      ),
    ).toBeNull()
    expect(
      buildOfficialEmbed('youtube', 'https://www.youtube.com/watch?v=short', 'Demo'),
    ).toBeNull()
  })
})
