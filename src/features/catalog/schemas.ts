import { z } from 'zod'
import { isAllowedMusicUrl } from '@/features/catalog/embeds'

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
}

const optionalHttpsUrl = z
  .string()
  .trim()
  .transform((value) => (value === '' ? null : value))
  .refine(
    (value) => {
      if (value === null) return true
      try {
        return new URL(value).protocol === 'https:' && value.length <= 500
      } catch {
        return false
      }
    },
    { message: 'Must be a valid https:// URL' },
  )

const optionalTrimmedText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value === '' ? null : value))

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only')

export const createArtistSchema = z.object({
  name: z.string().trim().min(1, 'Artist name is required').max(100),
  slug: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .optional(),
  bio: optionalTrimmedText(1200).default(null),
  city: optionalTrimmedText(80).default(null),
  country: optionalTrimmedText(80).default('India'),
  languages: z.array(z.string().trim().min(2).max(40)).max(10).default([]),
  imageUrl: optionalHttpsUrl.default(null),
  status: z.enum(['draft', 'published']).default('published'),
})

const optionalProviderUrl = (provider: 'spotify' | 'youtube' | 'apple_music') =>
  z
    .string()
    .trim()
    .transform((value) => (value === '' ? null : value))
    .refine((value) => value === null || isAllowedMusicUrl(provider, value), {
      message: `Enter an official https:// ${provider.replace('_', ' ')} URL`,
    })

export const createSongSchema = z.object({
  title: z.string().trim().min(1, 'Song title is required').max(140),
  slug: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .optional(),
  mainArtistId: z.uuid('Select a main artist'),
  featuredArtistIds: z.array(z.uuid()).max(10).default([]),
  releaseDate: z
    .string()
    .trim()
    .transform((value) => (value === '' ? null : value))
    .refine((value) => value === null || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: 'Use YYYY-MM-DD date format',
    })
    .default(null),
  releaseType: z
    .enum([
      'single',
      'album_track',
      'ep_track',
      'mixtape_track',
      'freestyle',
      'cypher',
      'diss_track',
    ])
    .default('single'),
  language: z.string().trim().min(2, 'Language is required').max(40),
  producerCredits: optionalTrimmedText(240).default(null),
  lyricistCredits: optionalTrimmedText(240).default(null),
  coverUrl: optionalHttpsUrl.default(null),
  spotifyUrl: optionalProviderUrl('spotify').default(null),
  youtubeUrl: optionalProviderUrl('youtube').default(null),
  appleMusicUrl: optionalProviderUrl('apple_music').default(null),
  status: z.enum(['draft', 'published']).default('published'),
})

export const listSongsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  language: z.string().trim().max(40).optional(),
  page: z.number().int().min(1).max(200).default(1),
})

export const updateSongStatusSchema = z.object({
  songId: z.uuid(),
  status: z.enum(['draft', 'published', 'hidden']),
})
