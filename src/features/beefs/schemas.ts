import { z } from 'zod'

const optionalHttpsUrl = z
  .string()
  .trim()
  .transform((v) => (v === '' ? null : v))
  .refine(
    (v) => {
      if (v === null) return true
      try {
        return new URL(v).protocol === 'https:' && v.length <= 500
      } catch {
        return false
      }
    },
    { message: 'Source URL must use https://' },
  )

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))

export const createBeefSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  summary: z.string().trim().min(10, 'Summary must be at least 10 characters').max(600),
  originContext: optionalText(2000).default(null),
  periodLabel: optionalText(60).default(null),
  status: z.enum(['ongoing', 'inactive', 'resolved']).default('inactive'),
  artistIds: z.array(z.uuid()).min(1, 'Select at least 1 involved artist').max(10),
})

export const addBeefTimelineEventSchema = z.object({
  beefId: z.uuid(),
  eventDate: z
    .string()
    .trim()
    .transform((v) => (v === '' ? null : v))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), {
      message: 'Use YYYY-MM-DD date format',
    })
    .default(null),
  datePrecision: z.enum(['day', 'month', 'year', 'approx']).default('day'),
  title: z.string().trim().min(3).max(140),
  summary: z.string().trim().min(5).max(800),
  claimType: z
    .enum(['documented_fact', 'public_statement', 'media_report', 'lyric_reference', 'allegation'])
    .default('documented_fact'),
  sourceTitle: optionalText(120).default(null),
  sourceUrl: optionalHttpsUrl.default(null),
})

export const linkBeefTrackSchema = z.object({
  beefId: z.uuid(),
  songId: z.uuid(),
  contextNote: optionalText(240).default(null),
})

export const createBeefPollSchema = z.object({
  beefId: z.uuid(),
  question: z.string().trim().min(5).max(200),
  options: z
    .array(z.string().trim().min(1).max(60))
    .min(2, 'Provide at least 2 options')
    .max(4, 'Maximum 4 options'),
})

export const voteBeefPollSchema = z.object({
  pollId: z.uuid(),
  optionIndex: z.number().int().min(0).max(3),
})
