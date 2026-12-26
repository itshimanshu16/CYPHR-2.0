import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import type {
  CommentTargetType,
  PostCategory,
  ReportReason,
  ReportStatus,
  ReportTargetType,
} from '@/lib/supabase/database.types'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  createCommentSchema,
  createPostSchema,
  createReportSchema,
  deleteIdSchema,
  listCommentsQuerySchema,
  listPostsQuerySchema,
  resolveReportSchema,
} from '@/features/community/schemas'

const POSTS_PAGE_SIZE = 20

export interface LinkedEntityRef {
  id: string
  slug: string
  label: string
}

export interface CommunityPostItem {
  id: string
  userId: string
  authorName: string
  authorUsername: string | null
  category: PostCategory
  body: string
  linkedSong: LinkedEntityRef | null
  linkedArtist: LinkedEntityRef | null
  likeCount: number
  commentCount: number
  isLikedByMe: boolean
  isMine: boolean
  createdAt: string
}

export interface CommentReplyItem {
  id: string
  parentCommentId: string
  userId: string
  authorName: string
  authorUsername: string | null
  body: string
  isMine: boolean
  createdAt: string
}

export interface CommentThreadItem {
  id: string
  userId: string
  authorName: string
  authorUsername: string | null
  body: string
  isMine: boolean
  createdAt: string
  replies: CommentReplyItem[]
}

export interface ModerationReportItem {
  id: string
  targetType: ReportTargetType
  targetId: string
  targetPreview: string
  reason: ReportReason
  details: string | null
  status: ReportStatus
  createdAt: string
}

async function requireStaffContext() {
  if (!isSupabaseConfigured(publicEnv)) {
    return { ok: false as const, isAuthenticated: false, reason: 'Database not configured.' }
  }
  const supabase = createSupabaseServerClient()
  const { data: userData, error } = await supabase.auth.getUser()
  if (error || !userData.user) {
    return { ok: false as const, isAuthenticated: false, reason: 'Authentication required.' }
  }

  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userData.user.id)

  const isStaff = Boolean(
    roles?.some((r) => r.role === 'moderator' || r.role === 'admin' || r.role === 'super_admin'),
  )
  if (!isStaff) {
    return {
      ok: false as const,
      isAuthenticated: true,
      reason: 'Moderator or admin role required.',
    }
  }
  return { ok: true as const, supabase, userId: userData.user.id }
}

async function hydratePosts(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  rows: Array<{
    id: string
    user_id: string
    category: PostCategory
    body: string
    linked_song_id: string | null
    linked_artist_id: string | null
    created_at: string
  }>,
  currentUserId: string | null,
): Promise<CommunityPostItem[]> {
  if (rows.length === 0) return []
  const authorIds = [...new Set(rows.map((r) => r.user_id))]
  const postIds = rows.map((r) => r.id)
  const songIds = [...new Set(rows.map((r) => r.linked_song_id).filter((v): v is string => !!v))]
  const artistIds = [
    ...new Set(rows.map((r) => r.linked_artist_id).filter((v): v is string => !!v)),
  ]

  const [
    { data: profiles },
    { data: songs },
    { data: artists },
    { data: reactions },
    { data: commentRows },
  ] = await Promise.all([
    supabase.from('profiles').select('id, display_name, username').in('id', authorIds),
    songIds.length > 0
      ? supabase.from('songs').select('id, slug, title').in('id', songIds).eq('status', 'published')
      : Promise.resolve({ data: [] as Array<{ id: string; slug: string; title: string }> }),
    artistIds.length > 0
      ? supabase
          .from('artists')
          .select('id, slug, name')
          .in('id', artistIds)
          .eq('status', 'published')
      : Promise.resolve({ data: [] as Array<{ id: string; slug: string; name: string }> }),
    supabase.from('post_reactions').select('post_id, user_id').in('post_id', postIds),
    supabase
      .from('comments')
      .select('target_id')
      .eq('target_type', 'post')
      .eq('status', 'published')
      .in('target_id', postIds),
  ])

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]))
  const songMap = new Map((songs ?? []).map((s) => [s.id, s]))
  const artistMap = new Map((artists ?? []).map((a) => [a.id, a]))
  const likeCounts = new Map<string, number>()
  const likedSet = new Set<string>()
  const commentCounts = new Map<string, number>()

  for (const rx of reactions ?? []) {
    likeCounts.set(rx.post_id, (likeCounts.get(rx.post_id) ?? 0) + 1)
    if (currentUserId && rx.user_id === currentUserId) likedSet.add(rx.post_id)
  }
  for (const c of commentRows ?? []) {
    commentCounts.set(c.target_id, (commentCounts.get(c.target_id) ?? 0) + 1)
  }

  return rows.map((row) => {
    const author = profileMap.get(row.user_id)
    const song = row.linked_song_id ? songMap.get(row.linked_song_id) : undefined
    const artist = row.linked_artist_id ? artistMap.get(row.linked_artist_id) : undefined
    return {
      id: row.id,
      userId: row.user_id,
      authorName: author?.display_name ?? 'Listener',
      authorUsername: author?.username ?? null,
      category: row.category,
      body: row.body,
      linkedSong: song ? { id: song.id, slug: song.slug, label: song.title } : null,
      linkedArtist: artist ? { id: artist.id, slug: artist.slug, label: artist.name } : null,
      likeCount: likeCounts.get(row.id) ?? 0,
      commentCount: commentCounts.get(row.id) ?? 0,
      isLikedByMe: likedSet.has(row.id),
      isMine: Boolean(currentUserId && row.user_id === currentUserId),
      createdAt: row.created_at,
    }
  })
}

export async function loadCommentsThread(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  targetType: CommentTargetType,
  targetId: string,
  currentUserId: string | null,
): Promise<CommentThreadItem[]> {
  const { data: rows, error } = await supabase
    .from('comments')
    .select('id, user_id, parent_comment_id, body, created_at')
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .eq('status', 'published')
    .order('created_at', { ascending: true })
    .limit(200)

  if (error || !rows || rows.length === 0) return []

  const authorIds = [...new Set(rows.map((r) => r.user_id))]
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, display_name, username')
    .in('id', authorIds)
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]))

  const topLevel = new Map<string, CommentThreadItem>()
  const replies: Array<(typeof rows)[number]> = []

  for (const row of rows) {
    if (row.parent_comment_id) {
      replies.push(row)
      continue
    }
    const author = profileMap.get(row.user_id)
    topLevel.set(row.id, {
      id: row.id,
      userId: row.user_id,
      authorName: author?.display_name ?? 'Listener',
      authorUsername: author?.username ?? null,
      body: row.body,
      isMine: Boolean(currentUserId && row.user_id === currentUserId),
      createdAt: row.created_at,
      replies: [],
    })
  }

  for (const reply of replies) {
    const parent = reply.parent_comment_id ? topLevel.get(reply.parent_comment_id) : undefined
    if (!parent || !reply.parent_comment_id) continue
    const author = profileMap.get(reply.user_id)
    parent.replies.push({
      id: reply.id,
      parentCommentId: reply.parent_comment_id,
      userId: reply.user_id,
      authorName: author?.display_name ?? 'Listener',
      authorUsername: author?.username ?? null,
      body: reply.body,
      isMine: Boolean(currentUserId && reply.user_id === currentUserId),
      createdAt: reply.created_at,
    })
  }

  return [...topLevel.values()]
}

export const listPostsFn = createServerFn({ method: 'GET' })
  .validator(listPostsQuerySchema)
  .handler(
    async ({
      data,
    }): Promise<{
      isConfigured: boolean
      isAuthenticated: boolean
      items: CommunityPostItem[]
      total: number
      page: number
      pageSize: number
      linkableSongs: LinkedEntityRef[]
      linkableArtists: LinkedEntityRef[]
      error?: string
    }> => {
      if (!isSupabaseConfigured(publicEnv)) {
        return {
          isConfigured: false,
          isAuthenticated: false,
          items: [],
          total: 0,
          page: data.page,
          pageSize: POSTS_PAGE_SIZE,
          linkableSongs: [],
          linkableArtists: [],
        }
      }

      try {
        const supabase = createSupabaseServerClient()
        const { data: userData } = await supabase.auth.getUser()
        const currentUserId = userData.user?.id ?? null

        const from = (data.page - 1) * POSTS_PAGE_SIZE
        const to = from + POSTS_PAGE_SIZE - 1

        let query = supabase
          .from('posts')
          .select('id, user_id, category, body, linked_song_id, linked_artist_id, created_at', {
            count: 'exact',
          })
          .eq('status', 'published')
          .order('created_at', { ascending: false })
          .range(from, to)

        if (data.category !== 'all') {
          query = query.eq('category', data.category)
        }

        const [{ data: rows, error, count }, { data: songs }, { data: artists }] =
          await Promise.all([
            query,
            supabase
              .from('songs')
              .select('id, slug, title')
              .eq('status', 'published')
              .order('title', { ascending: true })
              .limit(50),
            supabase
              .from('artists')
              .select('id, slug, name')
              .eq('status', 'published')
              .order('name', { ascending: true })
              .limit(50),
          ])

        if (error) {
          return {
            isConfigured: true,
            isAuthenticated: Boolean(currentUserId),
            items: [],
            total: 0,
            page: data.page,
            pageSize: POSTS_PAGE_SIZE,
            linkableSongs: [],
            linkableArtists: [],
            error: 'Community tables may not be migrated yet in cypher-dev.',
          }
        }

        const items = await hydratePosts(supabase, rows ?? [], currentUserId)
        return {
          isConfigured: true,
          isAuthenticated: Boolean(currentUserId),
          items,
          total: count ?? items.length,
          page: data.page,
          pageSize: POSTS_PAGE_SIZE,
          linkableSongs: (songs ?? []).map((s) => ({ id: s.id, slug: s.slug, label: s.title })),
          linkableArtists: (artists ?? []).map((a) => ({ id: a.id, slug: a.slug, label: a.name })),
        }
      } catch {
        return {
          isConfigured: true,
          isAuthenticated: false,
          items: [],
          total: 0,
          page: data.page,
          pageSize: POSTS_PAGE_SIZE,
          linkableSongs: [],
          linkableArtists: [],
          error: 'Could not load community posts right now.',
        }
      }
    },
  )

export const getPostDetailFn = createServerFn({ method: 'GET' })
  .validator(deleteIdSchema)
  .handler(
    async ({
      data,
    }): Promise<{
      post: CommunityPostItem
      comments: CommentThreadItem[]
      isAuthenticated: boolean
    } | null> => {
      if (!isSupabaseConfigured(publicEnv)) return null
      try {
        const supabase = createSupabaseServerClient()
        const { data: userData } = await supabase.auth.getUser()
        const userId = userData.user?.id ?? null

        const { data: row, error } = await supabase
          .from('posts')
          .select('id, user_id, category, body, linked_song_id, linked_artist_id, created_at')
          .eq('id', data.id)
          .eq('status', 'published')
          .maybeSingle()

        if (error || !row) return null
        const [hydrated, comments] = await Promise.all([
          hydratePosts(supabase, [row], userId),
          loadCommentsThread(supabase, 'post', row.id, userId),
        ])
        const post = hydrated[0]
        if (!post) return null
        return { post, comments, isAuthenticated: Boolean(userId) }
      } catch {
        return null
      }
    },
  )

export const createPostFn = createServerFn({ method: 'POST' })
  .validator(createPostSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string; postId?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Community is not configured yet.' }
    }
    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Please sign in to post.' }
    }

    const { data: created, error } = await supabase
      .from('posts')
      .insert({
        user_id: userData.user.id,
        category: data.category,
        body: data.body,
        linked_song_id: data.linkedSongId ?? null,
        linked_artist_id: data.linkedArtistId ?? null,
        status: 'published',
      })
      .select('id')
      .single()

    if (error || !created) {
      return { ok: false, message: 'Could not publish post. Please try again.' }
    }

    return { ok: true, message: 'Post published.', postId: created.id }
  })

export const deletePostFn = createServerFn({ method: 'POST' })
  .validator(deleteIdSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) return { ok: false, message: 'Not configured.' }
    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) return { ok: false, message: 'Sign in required.' }

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', data.id)
      .eq('user_id', userData.user.id)

    if (error) return { ok: false, message: 'Could not delete post.' }
    return { ok: true, message: 'Post deleted.' }
  })

export const togglePostLikeFn = createServerFn({ method: 'POST' })
  .validator(deleteIdSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) return { ok: false, message: 'Not configured.' }
    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) return { ok: false, message: 'Sign in to like posts.' }

    const { data: existing } = await supabase
      .from('post_reactions')
      .select('post_id')
      .eq('post_id', data.id)
      .eq('user_id', userData.user.id)
      .maybeSingle()

    if (existing) {
      const { error } = await supabase
        .from('post_reactions')
        .delete()
        .eq('post_id', data.id)
        .eq('user_id', userData.user.id)
      return error ? { ok: false, message: 'Could not update like.' } : { ok: true }
    }

    const { error } = await supabase
      .from('post_reactions')
      .insert({ post_id: data.id, user_id: userData.user.id })
    return error ? { ok: false, message: 'Could not update like.' } : { ok: true }
  })

export const listCommentsFn = createServerFn({ method: 'GET' })
  .validator(listCommentsQuerySchema)
  .handler(async ({ data }): Promise<CommentThreadItem[]> => {
    if (!isSupabaseConfigured(publicEnv)) return []
    const supabase = createSupabaseServerClient()
    const { data: userData } = await supabase.auth.getUser()
    return loadCommentsThread(supabase, data.targetType, data.targetId, userData.user?.id ?? null)
  })

export const createCommentFn = createServerFn({ method: 'POST' })
  .validator(createCommentSchema)
  .handler(
    async ({
      data,
    }): Promise<{ ok: boolean; message?: string; comments?: CommentThreadItem[] }> => {
      if (!isSupabaseConfigured(publicEnv)) {
        return { ok: false, message: 'Comments are not configured yet.' }
      }
      const supabase = createSupabaseServerClient()
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError || !userData.user) {
        return { ok: false, message: 'Please sign in to comment.' }
      }

      const { error } = await supabase.from('comments').insert({
        user_id: userData.user.id,
        target_type: data.targetType,
        target_id: data.targetId,
        parent_comment_id: data.parentCommentId ?? null,
        body: data.body,
        status: 'published',
      })

      if (error) {
        return { ok: false, message: 'Could not post comment. Please try again.' }
      }

      const comments = await loadCommentsThread(
        supabase,
        data.targetType,
        data.targetId,
        userData.user.id,
      )
      return { ok: true, comments }
    },
  )

export const deleteCommentFn = createServerFn({ method: 'POST' })
  .validator(deleteIdSchema)
  .handler(
    async ({
      data,
    }): Promise<{ ok: boolean; message?: string; comments?: CommentThreadItem[] }> => {
      if (!isSupabaseConfigured(publicEnv)) return { ok: false, message: 'Not configured.' }
      const supabase = createSupabaseServerClient()
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError || !userData.user) return { ok: false, message: 'Sign in required.' }

      const { data: existing } = await supabase
        .from('comments')
        .select('target_type, target_id')
        .eq('id', data.id)
        .maybeSingle()

      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', data.id)
        .eq('user_id', userData.user.id)

      if (error) return { ok: false, message: 'Could not delete comment.' }

      const comments = existing
        ? await loadCommentsThread(
            supabase,
            existing.target_type,
            existing.target_id,
            userData.user.id,
          )
        : []
      return { ok: true, comments }
    },
  )

export const submitReportFn = createServerFn({ method: 'POST' })
  .validator(createReportSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Reporting is not configured yet.' }
    }
    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      return { ok: false, message: 'Sign in to report content.' }
    }

    const { error } = await supabase.from('reports').insert({
      reporter_id: userData.user.id,
      target_type: data.targetType,
      target_id: data.targetId,
      reason: data.reason,
      details: data.details ?? null,
      status: 'open',
    })

    if (error) {
      if (error.code === '23505') {
        return { ok: true, message: 'You already reported this item.' }
      }
      return { ok: false, message: 'Could not submit report.' }
    }

    return { ok: true, message: 'Reported for moderator review.' }
  })

export const staffListReportsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ authorized: boolean; items: ModerationReportItem[] }> => {
    const staff = await requireStaffContext()
    if (!staff.ok) return { authorized: false, items: [] }

    const { data: rows, error } = await staff.supabase
      .from('reports')
      .select('id, target_type, target_id, reason, details, status, created_at')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error || !rows || rows.length === 0) return { authorized: true, items: [] }

    const postIds = rows.filter((r) => r.target_type === 'post').map((r) => r.target_id)
    const commentIds = rows.filter((r) => r.target_type === 'comment').map((r) => r.target_id)
    const reviewIds = rows.filter((r) => r.target_type === 'review').map((r) => r.target_id)

    const [{ data: posts }, { data: comments }, { data: reviews }] = await Promise.all([
      postIds.length > 0
        ? staff.supabase.from('posts').select('id, body').in('id', postIds)
        : Promise.resolve({ data: [] as Array<{ id: string; body: string }> }),
      commentIds.length > 0
        ? staff.supabase.from('comments').select('id, body').in('id', commentIds)
        : Promise.resolve({ data: [] as Array<{ id: string; body: string }> }),
      reviewIds.length > 0
        ? staff.supabase.from('reviews').select('id, body').in('id', reviewIds)
        : Promise.resolve({ data: [] as Array<{ id: string; body: string }> }),
    ])

    const previews = new Map<string, string>()
    for (const p of posts ?? []) previews.set(`post:${p.id}`, p.body.slice(0, 140))
    for (const c of comments ?? []) previews.set(`comment:${c.id}`, c.body.slice(0, 140))
    for (const r of reviews ?? []) previews.set(`review:${r.id}`, r.body.slice(0, 140))

    return {
      authorized: true,
      items: rows.map((row) => ({
        id: row.id,
        targetType: row.target_type,
        targetId: row.target_id,
        targetPreview: previews.get(`${row.target_type}:${row.target_id}`) ?? '[deleted/missing]',
        reason: row.reason,
        details: row.details,
        status: row.status,
        createdAt: row.created_at,
      })),
    }
  },
)

export const staffResolveReportFn = createServerFn({ method: 'POST' })
  .validator(resolveReportSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; message?: string }> => {
    const staff = await requireStaffContext()
    if (!staff.ok) return { ok: false, message: staff.reason }

    const { data: report } = await staff.supabase
      .from('reports')
      .select('id, target_type, target_id, reason')
      .eq('id', data.reportId)
      .maybeSingle()

    if (!report) return { ok: false, message: 'Report not found.' }

    if (data.resolution === 'hide_content') {
      const table =
        report.target_type === 'post'
          ? 'posts'
          : report.target_type === 'comment'
            ? 'comments'
            : 'reviews'
      await staff.supabase.from(table).update({ status: 'hidden' }).eq('id', report.target_id)
    }

    const nextStatus: ReportStatus = data.resolution === 'hide_content' ? 'actioned' : 'dismissed'
    const { error } = await staff.supabase
      .from('reports')
      .update({
        status: nextStatus,
        resolved_by: staff.userId,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', report.id)

    if (error) return { ok: false, message: 'Could not update report status.' }

    await staff.supabase.rpc('record_staff_audit', {
      _action: data.resolution === 'hide_content' ? 'moderation.hide' : 'moderation.dismiss',
      _target_type: report.target_type,
      _target_id: report.target_id,
      _reason: report.reason,
      _metadata: { report_id: report.id },
    })

    return {
      ok: true,
      message:
        data.resolution === 'hide_content'
          ? 'Content hidden and report resolved.'
          : 'Report dismissed.',
    }
  })
