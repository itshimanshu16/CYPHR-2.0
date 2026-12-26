import { Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { ReportButton } from '@/features/community/components/ReportButton'
import {
  createCommentFn,
  deleteCommentFn,
  type CommentThreadItem,
} from '@/features/community/server'
import type { CommentTargetType } from '@/lib/supabase/database.types'

interface PublicCommentsThreadProps {
  targetType: CommentTargetType
  targetId: string
  heading?: string
  compact?: boolean
  loginNextPath: string
  isAuthenticated: boolean
  initialComments: CommentThreadItem[]
  onTotalChange?: (nextTotal: number) => void
}

export function PublicCommentsThread({
  targetType,
  targetId,
  heading = 'Public discussion',
  compact = false,
  loginNextPath,
  isAuthenticated,
  initialComments,
  onTotalChange,
}: PublicCommentsThreadProps) {
  const [comments, setComments] = useState<CommentThreadItem[]>(initialComments)
  const [body, setBody] = useState('')
  const [replyingToId, setReplyingToId] = useState<string | null>(null)
  const [replyBody, setReplyBody] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  const totalCount = comments.reduce((acc, c) => acc + 1 + c.replies.length, 0)

  function applyComments(next: CommentThreadItem[]) {
    setComments(next)
    if (onTotalChange) {
      onTotalChange(next.reduce((acc, c) => acc + 1 + c.replies.length, 0))
    }
  }

  async function handleNewComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)
    setIsPending(true)
    try {
      const result = await createCommentFn({
        data: { targetType, targetId, body },
      })
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? 'Could not post comment.' })
        return
      }
      if (result.comments) applyComments(result.comments)
      setBody('')
      setFeedback({ ok: true, text: 'Comment posted.' })
    } catch {
      setFeedback({ ok: false, text: 'Write between 2 and 1,000 characters.' })
    } finally {
      setIsPending(false)
    }
  }

  async function handleReply(event: FormEvent<HTMLFormElement>, parentId: string) {
    event.preventDefault()
    setFeedback(null)
    setIsPending(true)
    try {
      const result = await createCommentFn({
        data: { targetType, targetId, parentCommentId: parentId, body: replyBody },
      })
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? 'Could not post reply.' })
        return
      }
      if (result.comments) applyComments(result.comments)
      setReplyBody('')
      setReplyingToId(null)
      setFeedback({ ok: true, text: 'Reply posted.' })
    } catch {
      setFeedback({ ok: false, text: 'Write between 2 and 1,000 characters.' })
    } finally {
      setIsPending(false)
    }
  }

  async function handleDelete(commentId: string) {
    setFeedback(null)
    setIsPending(true)
    try {
      const result = await deleteCommentFn({ data: { id: commentId } })
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? 'Could not delete comment.' })
        return
      }
      if (result.comments) applyComments(result.comments)
      setFeedback({ ok: true, text: 'Comment removed.' })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <section className={compact ? 'space-y-3' : 'space-y-5'}>
      {compact ? null : (
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            {heading} ({totalCount})
          </h2>
          <p className="text-xs text-text-secondary">
            Public thread attached to this page. Replies stay open and visible to everyone.
          </p>
        </div>
      )}

      {!isAuthenticated ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-subtle bg-surface px-5 py-4">
          <p className="text-sm text-text-secondary">Sign in to join this public discussion.</p>
          <Link
            to="/login"
            search={{ next: loginNextPath }}
            className="inline-flex min-h-10 shrink-0 items-center rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-elevated"
          >
            Sign in to comment
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleNewComment}
          className="space-y-3 rounded-lg border border-border-subtle bg-surface p-4"
        >
          <label htmlFor={`comment-${targetType}-${targetId}`} className="sr-only">
            Add a public comment
          </label>
          <textarea
            id={`comment-${targetType}-${targetId}`}
            rows={2}
            minLength={2}
            maxLength={1000}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share a thought, question, or bar breakdown publicly…"
            className="w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-text-muted">{body.trim().length} / 1000</span>
            <button
              type="submit"
              disabled={isPending}
              className="min-h-10 cursor-pointer rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? 'Posting…' : 'Comment'}
            </button>
          </div>
        </form>
      )}

      {feedback ? (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`text-sm ${feedback.ok ? 'text-status-ok' : 'text-status-error'}`}
        >
          {feedback.text}
        </p>
      ) : null}

      {comments.length === 0 ? (
        <p className="rounded-lg border border-border-subtle bg-surface p-5 text-sm text-text-muted">
          No comments yet. Start the thread above.
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <article
              key={comment.id}
              className="space-y-3 rounded-lg border border-border-subtle bg-surface p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-sm">
                  <span className="font-semibold text-text-primary">{comment.authorName}</span>
                  {comment.authorUsername ? (
                    <span className="ml-2 font-mono text-xs text-text-muted">
                      @{comment.authorUsername}
                    </span>
                  ) : null}
                </div>
                <time className="font-mono text-xs text-text-muted" dateTime={comment.createdAt}>
                  {comment.createdAt.slice(0, 10)}
                </time>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                {comment.body}
              </p>

              <div className="flex flex-wrap items-start justify-between gap-3 text-xs">
                <div className="flex gap-3 font-mono uppercase tracking-wider">
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingToId((prev) => (prev === comment.id ? null : comment.id))
                        setReplyBody('')
                      }}
                      className="cursor-pointer text-text-secondary underline underline-offset-4 hover:text-text-primary"
                    >
                      Reply
                    </button>
                  ) : null}
                  {comment.isMine ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => void handleDelete(comment.id)}
                      className="cursor-pointer text-text-muted underline underline-offset-4 hover:text-status-error disabled:opacity-50"
                    >
                      Delete
                    </button>
                  ) : null}
                </div>
                {!comment.isMine ? (
                  <ReportButton
                    targetType="comment"
                    targetId={comment.id}
                    isAuthenticated={isAuthenticated}
                  />
                ) : null}
              </div>

              {replyingToId === comment.id && isAuthenticated ? (
                <form
                  onSubmit={(e) => void handleReply(e, comment.id)}
                  className="ml-4 space-y-2 border-l border-border-strong pl-4 pt-2"
                >
                  <textarea
                    rows={2}
                    minLength={2}
                    maxLength={1000}
                    required
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={`Reply publicly to ${comment.authorName}…`}
                    className="w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="cursor-pointer rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
                    >
                      Post reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyingToId(null)}
                      className="cursor-pointer rounded-md border border-border-strong px-3 py-1.5 text-xs text-text-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}

              {comment.replies.length > 0 ? (
                <div className="ml-4 space-y-2 border-l border-border-strong pl-4 pt-1">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="space-y-1.5 rounded-md bg-canvas/60 p-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <div>
                          <span className="font-semibold text-text-primary">
                            {reply.authorName}
                          </span>
                          {reply.authorUsername ? (
                            <span className="ml-2 font-mono text-text-muted">
                              @{reply.authorUsername}
                            </span>
                          ) : null}
                        </div>
                        <time className="font-mono text-text-muted" dateTime={reply.createdAt}>
                          {reply.createdAt.slice(0, 10)}
                        </time>
                      </div>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                        {reply.body}
                      </p>
                      <div className="flex items-start justify-between gap-3 pt-1 text-[0.7rem]">
                        {reply.isMine ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => void handleDelete(reply.id)}
                            className="cursor-pointer font-mono uppercase tracking-wider text-text-muted underline underline-offset-4 hover:text-status-error disabled:opacity-50"
                          >
                            Delete
                          </button>
                        ) : (
                          <span />
                        )}
                        {!reply.isMine ? (
                          <ReportButton
                            targetType="comment"
                            targetId={reply.id}
                            isAuthenticated={isAuthenticated}
                          />
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
