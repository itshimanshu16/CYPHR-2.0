import type { MusicProvider } from '@/lib/supabase/database.types'

export interface SafeEmbed {
  provider: 'spotify' | 'youtube'
  embedUrl: string
  title: string
}

const PROVIDER_HOSTS: Record<MusicProvider, readonly string[]> = {
  spotify: ['open.spotify.com'],
  youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'],
  apple_music: ['music.apple.com'],
  soundcloud: ['soundcloud.com', 'www.soundcloud.com'],
}

/**
 * Validates that an external music URL uses https:// and belongs to an allowlisted host for its provider.
 */
export function isAllowedMusicUrl(provider: MusicProvider, rawUrl: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(rawUrl.trim())
  } catch {
    return false
  }
  if (parsed.protocol !== 'https:') return false
  const allowedHosts = PROVIDER_HOSTS[provider]
  return allowedHosts.includes(parsed.hostname.toLowerCase())
}

/**
 * Converts an official Spotify or YouTube listening URL into a safe, allowlisted embed URL.
 * Returns null if the URL is unsupported or fails validation — never renders arbitrary iframes.
 */
export function buildOfficialEmbed(
  provider: MusicProvider,
  rawUrl: string,
  songTitle: string,
): SafeEmbed | null {
  if (!isAllowedMusicUrl(provider, rawUrl)) return null
  const parsed = new URL(rawUrl.trim())

  if (provider === 'spotify') {
    const match = parsed.pathname.match(/^\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})(?:\/|$)/)
    if (!match?.[1]) return null
    return {
      provider: 'spotify',
      embedUrl: `https://open.spotify.com/embed/track/${match[1]}`,
      title: `Listen to ${songTitle} on Spotify`,
    }
  }

  if (provider === 'youtube') {
    let videoId: string | null = null
    if (parsed.hostname.toLowerCase() === 'youtu.be') {
      const candidate = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? ''
      if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) {
        videoId = candidate
      }
    } else if (parsed.pathname === '/watch') {
      const v = parsed.searchParams.get('v') ?? ''
      if (/^[A-Za-z0-9_-]{11}$/.test(v)) {
        videoId = v
      }
    } else {
      const embedMatch = parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})(?:\/|$)/)
      if (embedMatch?.[1]) {
        videoId = embedMatch[1]
      }
    }

    if (!videoId) return null
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      title: `Watch ${songTitle} on YouTube`,
    }
  }

  return null
}
