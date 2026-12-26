import { z } from 'zod'

export const postCategorySchema = z.enum([
  'releases',
  'lyrics_bars',
  'artists',
  'beef_diss',
  'underground',
  'opinions',
  'culture',
])

export const createPostSchema = z.object({
  category: postCategorySchema.default('opinions'),
  body: z
    .string()
    .trim()
    .min(3, 'Write at least 3 characters to post')
    .max(1500, 'Posts must be 1,500 characters or fewer'),
  linkedSongId: z.uuid().nullable().optional(),
  linkedArtistId: z.uuid().nullable().optional(),
})

export const listPostsQuerySchema = z.object({
  category: z.union([z.literal('all'), postCategorySchema]).default('all'),
  page: z.number().int().min(1).max(200).default(1),
})

export const createCommentSchema = z.object({
  targetType: z.enum(['post', 'song']),
  targetId: z.uuid('Invalid target ID'),
  parentCommentId: z.uuid('Invalid parent comment ID').nullable().optional(),
  body: z
    .string()
    .trim()
    .min(2, 'Write at least 2 characters')
    .max(1000, 'Comments must be 1,000 characters or fewer'),
})

export const listCommentsQuerySchema = z.object({
  targetType: z.enum(['post', 'song']),
  targetId: z.uuid('Invalid target ID'),
})

export const deleteIdSchema = z.object({
  id: z.uuid('Invalid ID'),
})

export const createReportSchema = z.object({
  targetType: z.enum(['post', 'comment', 'review']),
  targetId: z.uuid('Invalid target ID'),
  reason: z.enum([
    'spam',
    'harassment',
    'hate',
    'misinformation',
    'impersonation',
    'copyright',
    'other',
  ]),
  details: z
    .string()
    .trim()
    .max(500, 'Details must be 500 characters or fewer')
    .transform((v) => (v === '' ? null : v))
    .optional(),
})

export const resolveReportSchema = z.object({
  reportId: z.uuid('Invalid report ID'),
  resolution: z.enum(['dismiss', 'hide_content']),
})
