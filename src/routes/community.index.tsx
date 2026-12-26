import { Link, createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { PublicCommentsThread } from '@/features/community/components/PublicCommentsThread'
import { ReportButton } from '@/features/community/components/ReportButton'
import { POST_CATEGORIES, POST_CATEGORY_LABELS } from '@/features/community/constants'
import { postCategorySchema } from '@/features/community/schemas'
import {
  createPostFn,
  deletePostFn,
  listCommentsFn,
  listPostsFn,
  togglePostLikeFn,
  type CommentThreadItem,
} from '@/features/community/server'
import type { PostCategory } from '@/lib/supabase/database.types'

const communitySearchSchema = z.object({
  category: z.union([z.literal('all'), postCategorySchema]).optional(),
  page: z.coerce.number().int().min(1).optional(),
})

export const Route = createFileRoute('/community/')({
  validateSearch: communitySearchSchema,
  loaderDeps: ({ search }) => ({
    category: search.category ?? 'all',
    page: search.page ?? 1,
  }),
  loader: ({ deps }) => listPostsFn({ data: deps }),
  component: CommunityFeedPage,
})

function CommunityFeedPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const router = useRouter()
  const navigate = useNavigate()

  const activeCategory = search.category ?? 'all'
  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize))

  const [category, setCategory] = useState<PostCategory>('opinions')
  const [body, setBody] = useState('')
  const [linkedSongId, setLinkedSongId] = useState('')
  const [linkedArtistId, setLinkedArtistId] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>({})
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommentThreadItem[]>>({})
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({})
  const [countOverrides, setCountOverrides] = useState<Record<string, number>>({})

  async function handleToggleComments(postId: string) {
    const currentlyOpen = Boolean(expandedPostIds[postId])
    if (currentlyOpen) {
      setExpandedPostIds((prev) => ({ ...prev, [postId]: false }))
      return
    }
    setExpandedPostIds((prev) => ({ ...prev, [postId]: true }))
    if (commentsByPost[postId]) return

    setLoadingComments((prev) => ({ ...prev, [postId]: true }))
    try {
      const thread = await listCommentsFn({ data: { targetType: 'post', targetId: postId } })
      setCommentsByPost((prev) => ({ ...prev, [postId]: thread }))
    } finally {
      setLoadingComments((prev) => ({ ...prev, [postId]: false }))
    }
  }

  async function handleCreatePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)
    setIsPending(true)
    try {
      const result = await createPostFn({
        data: {
          category,
          body,
          linkedSongId: linkedSongId || null,
          linkedArtistId: linkedArtistId || null,
        },
      })
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? 'Could not publish post.' })
        return
      }
      setBody('')
      setLinkedSongId('')
      setLinkedArtistId('')
      setFeedback({ ok: true, text: 'Post published.' })
      await router.invalidate()
    } catch {
      setFeedback({ ok: false, text: 'Write between 3 and 1,500 characters.' })
    } finally {
      setIsPending(false)
    }
  }

  async function handleLike(postId: string) {
    if (!data.isAuthenticated) return
    const result = await togglePostLikeFn({ data: { id: postId } })
    if (result.ok) {
      await router.invalidate()
    }
  }

  async function handleDelete(postId: string) {
    setFeedback(null)
    const result = await deletePostFn({ data: { id: postId } })
    if (result.ok) {
      await router.invalidate()
    } else {
      setFeedback({ ok: false, text: result.message ?? 'Could not delete post.' })
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Public Community</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          DHH Feed &amp; Discussions
        </h1>
        <p className="text-sm text-text-secondary">
          Public posts, hot takes, and conversations tied to the music. No DMs or private chats —
          everything stays open around the culture.
        </p>
      </header>

      {data.isAuthenticated ? (
        <form
          onSubmit={handleCreatePost}
          className="space-y-4 rounded-lg border border-border-subtle bg-surface p-5"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-mono uppercase tracking-wider text-text-muted">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="min-h-10 w-full rounded-md border border-border-strong bg-canvas px-3 py-1.5 text-sm text-text-primary"
              >
                {POST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {POST_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-mono uppercase tracking-wider text-text-muted">
                Link song (opt.)
              </span>
              <select
                value={linkedSongId}
                onChange={(e) => setLinkedSongId(e.target.value)}
                className="min-h-10 w-full rounded-md border border-border-strong bg-canvas px-3 py-1.5 text-sm text-text-primary"
              >
                <option value="">None</option>
                {data.linkableSongs.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-mono uppercase tracking-wider text-text-muted">
                Link artist (opt.)
              </span>
              <select
                value={linkedArtistId}
                onChange={(e) => setLinkedArtistId(e.target.value)}
                className="min-h-10 w-full rounded-md border border-border-strong bg-canvas px-3 py-1.5 text-sm text-text-primary"
              >
                <option value="">None</option>
                {data.linkableArtists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <textarea
            rows={3}
            minLength={3}
            maxLength={1500}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Drop a take, highlight a bar, or start a DHH conversation…"
            className="w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-text-muted">{body.trim().length} / 1500</span>
            <button
              type="submit"
              disabled={isPending}
              className="min-h-10 cursor-pointer rounded-md bg-accent px-5 py-2 text-sm font-medium text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? 'Posting…' : 'Post publicly'}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-subtle bg-surface px-5 py-4">
          <p className="text-sm text-text-secondary">
            Sign in to publish posts, like takes, and reply in public threads.
          </p>
          <Link
            to="/login"
            search={{ next: '/community' }}
            className="inline-flex min-h-10 shrink-0 items-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast hover:bg-accent-hover"
          >
            Sign in to post
          </Link>
        </div>
      )}

      {feedback ? (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`text-sm ${feedback.ok ? 'text-status-ok' : 'text-status-error'}`}
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2" role="navigation" aria-label="Filter posts by category">
        <button
          type="button"
          onClick={() => void navigate({ to: '/community', search: {} })}
          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium ${
            activeCategory === 'all'
              ? 'border-accent bg-accent text-accent-contrast'
              : 'border-border-strong bg-surface text-text-secondary hover:text-text-primary'
          }`}
        >
          All
        </button>
        {POST_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => void navigate({ to: '/community', search: { category: cat, page: 1 } })}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium ${
              activeCategory === cat
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-border-strong bg-surface text-text-secondary hover:text-text-primary'
            }`}
          >
            {POST_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {data.error ? (
        <div
          role="alert"
          className="rounded-lg border border-status-warn/40 bg-surface p-6 text-sm text-status-warn"
        >
          {data.error}
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-lg border border-border-subtle bg-surface p-10 text-center">
          <h2 className="text-lg font-semibold text-text-primary">No posts yet</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Be the first listener to start a conversation in this feed.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.items.map((post) => (
            <article
              key={post.id}
              className="space-y-3 rounded-lg border border-border-subtle bg-surface p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-text-primary">{post.authorName}</span>
                  {post.authorUsername ? (
                    <span className="font-mono text-xs text-text-muted">
                      @{post.authorUsername}
                    </span>
                  ) : null}
                  <span className="rounded-sm border border-border-strong bg-canvas px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-text-secondary">
                    {POST_CATEGORY_LABELS[post.category]}
                  </span>
                </div>
                <time className="font-mono text-xs text-text-muted" dateTime={post.createdAt}>
                  {post.createdAt.slice(0, 10)}
                </time>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-text-primary">
                {post.body}
              </p>

              {post.linkedSong || post.linkedArtist ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {post.linkedSong ? (
                    <Link
                      to="/songs/$slug"
                      params={{ slug: post.linkedSong.slug }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-text-primary hover:bg-accent/20"
                    >
                      <span>Song:</span>
                      <span className="underline underline-offset-2">{post.linkedSong.label}</span>
                    </Link>
                  ) : null}
                  {post.linkedArtist ? (
                    <Link
                      to="/artists/$slug"
                      params={{ slug: post.linkedArtist.slug }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-canvas px-3 py-1 text-xs font-medium text-text-secondary hover:border-accent hover:text-text-primary"
                    >
                      <span>Artist:</span>
                      <span>{post.linkedArtist.label}</span>
                    </Link>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-wrap items-start justify-between gap-3 border-t border-border-subtle pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!data.isAuthenticated}
                    onClick={() => void handleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-mono transition-colors disabled:cursor-default disabled:opacity-60 ${
                      post.isLikedByMe
                        ? 'cursor-pointer border-accent bg-accent/15 text-text-primary'
                        : 'cursor-pointer border-border-strong text-text-secondary hover:border-accent hover:text-text-primary'
                    }`}
                  >
                    <span aria-hidden="true">▲</span>
                    <span>Like ({post.likeCount})</span>
                  </button>

                  <button
                    type="button"
                    aria-expanded={Boolean(expandedPostIds[post.id])}
                    onClick={() => void handleToggleComments(post.id)}
                    className={`cursor-pointer font-mono uppercase tracking-wider underline underline-offset-4 transition-colors ${
                      expandedPostIds[post.id]
                        ? 'text-accent'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {expandedPostIds[post.id] ? 'Hide replies' : 'Replies'} (
                    {countOverrides[post.id] ?? post.commentCount})
                  </button>

                  <Link
                    to="/community/$postId"
                    params={{ postId: post.id }}
                    className="font-mono uppercase tracking-wider text-text-muted hover:text-text-primary"
                  >
                    Link ↗
                  </Link>

                  {post.isMine ? (
                    <button
                      type="button"
                      onClick={() => void handleDelete(post.id)}
                      className="cursor-pointer font-mono uppercase tracking-wider text-text-muted underline underline-offset-4 hover:text-status-error"
                    >
                      Delete
                    </button>
                  ) : null}
                </div>

                {!post.isMine ? (
                  <ReportButton
                    targetType="post"
                    targetId={post.id}
                    isAuthenticated={data.isAuthenticated}
                  />
                ) : null}
              </div>

              {expandedPostIds[post.id] ? (
                <div className="border-t border-border-subtle pt-4">
                  {loadingComments[post.id] ? (
                    <p className="text-xs text-text-muted">Loading replies…</p>
                  ) : (
                    <PublicCommentsThread
                      targetType="post"
                      targetId={post.id}
                      compact
                      loginNextPath={`/community/${post.id}`}
                      isAuthenticated={data.isAuthenticated}
                      initialComments={commentsByPost[post.id] ?? []}
                      onTotalChange={(nextTotal) =>
                        setCountOverrides((prev) => ({ ...prev, [post.id]: nextTotal }))
                      }
                    />
                  )}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="Feed pagination"
          className="flex items-center justify-between border-t border-border-subtle pt-4 text-sm"
        >
          <span className="font-mono text-xs text-text-muted">
            Page {data.page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {data.page > 1 ? (
              <Link
                to="/community"
                search={{
                  category: activeCategory === 'all' ? undefined : activeCategory,
                  page: data.page - 1,
                }}
                className="rounded-md border border-border-strong px-3 py-1.5 hover:bg-surface-elevated"
              >
                Previous
              </Link>
            ) : null}
            {data.page < totalPages ? (
              <Link
                to="/community"
                search={{
                  category: activeCategory === 'all' ? undefined : activeCategory,
                  page: data.page + 1,
                }}
                className="rounded-md border border-border-strong px-3 py-1.5 hover:bg-surface-elevated"
              >
                Next
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  )
}
