import type { MusicProvider, ReleaseType } from '@/lib/supabase/database.types'

export const SUPPORTED_LANGUAGES = [
  'Hindi',
  'Punjabi',
  'Urdu',
  'English',
  'Haryanvi',
  'Marathi',
  'Bengali',
  'Tamil',
  'Malayalam',
] as const

export const RELEASE_TYPE_LABELS: Record<ReleaseType, string> = {
  single: 'Single',
  album_track: 'Album Track',
  ep_track: 'EP Track',
  mixtape_track: 'Mixtape Track',
  freestyle: 'Freestyle',
  cypher: 'Cypher',
  diss_track: 'Diss Track',
}

export const MUSIC_PROVIDER_LABELS: Record<MusicProvider, string> = {
  spotify: 'Spotify',
  youtube: 'YouTube',
  apple_music: 'Apple Music',
  soundcloud: 'SoundCloud',
}
