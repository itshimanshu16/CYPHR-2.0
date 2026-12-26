import type { RatingVerdict } from '@/lib/supabase/database.types'

export const MAX_REACTION_TAGS = 3

export interface VerdictOption {
  value: RatingVerdict
  label: string
  emoji: string
  description: string
}

export const VERDICT_OPTIONS: readonly VerdictOption[] = [
  { value: 'banger', label: 'Banger', emoji: '🔥', description: 'Absolutely loved it' },
  { value: 'on_repeat', label: 'On Repeat', emoji: '🔁', description: 'Cannot stop playing it' },
  {
    value: 'hits_different',
    label: 'Hits Different',
    emoji: '🖤',
    description: 'Something feels special',
  },
  { value: 'solid_track', label: 'Solid Track', emoji: '🤝', description: 'Pretty good overall' },
  { value: 'not_my_vibe', label: 'Not My Vibe', emoji: '🎧', description: 'Not really my taste' },
  { value: 'didnt_hit', label: "Didn't Hit", emoji: '🤷', description: 'Did not work for me' },
] as const

export const VERDICT_BY_VALUE: Record<RatingVerdict, VerdictOption> = VERDICT_OPTIONS.reduce(
  (acc, opt) => {
    acc[opt.value] = opt
    return acc
  },
  {} as Record<RatingVerdict, VerdictOption>,
)

export interface ReactionTagOption {
  slug: string
  label: string
  category: 'lyrics' | 'flow' | 'beat' | 'hook' | 'vibe' | 'critical'
}

export const CURATED_REACTION_TAGS: readonly ReactionTagOption[] = [
  { slug: 'bar_was_crazy', label: 'That Bar Was Crazy', category: 'lyrics' },
  { slug: 'lyrics_hit_home', label: 'Lyrics Hit Home', category: 'lyrics' },
  { slug: 'mad_wordplay', label: 'Mad Wordplay', category: 'lyrics' },
  { slug: 'flow_too_smooth', label: 'Flow Too Smooth', category: 'flow' },
  { slug: 'bro_went_off', label: 'Went Off On The Verse', category: 'flow' },
  { slug: 'crazy_delivery', label: 'Crazy Delivery', category: 'flow' },
  { slug: 'beat_goes_hard', label: 'Beat Goes Hard', category: 'beat' },
  { slug: 'production_clean', label: 'Production Is Clean', category: 'beat' },
  { slug: 'insane_switchup', label: 'Insane Switch-up', category: 'beat' },
  { slug: 'hook_stuck', label: 'Hook Stuck In My Head', category: 'hook' },
  { slug: 'catchy_hook', label: 'Super Catchy', category: 'hook' },
  { slug: 'gave_me_chills', label: 'Gave Me Chills', category: 'vibe' },
  { slug: 'straight_vibes', label: 'Straight Vibes', category: 'vibe' },
  { slug: 'beat_carried_it', label: 'Beat Carried It', category: 'critical' },
  { slug: 'hook_fell_flat', label: 'Hook Fell Flat', category: 'critical' },
  { slug: 'felt_repetitive', label: 'Felt Repetitive', category: 'critical' },
] as const

export const ALLOWED_REACTION_TAG_SLUGS = new Set(CURATED_REACTION_TAGS.map((t) => t.slug))
