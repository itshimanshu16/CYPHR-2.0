import { Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { ReportButton } from '@/features/community/components/ReportButton'
import {
  deleteReviewFn,
  listSongReviewsFn,
  toggleReviewReactionFn,
  upsertReviewFn,
  type SongReviewItem,
} from '@/features/reviews/server'

interface SongReviewsSectionProps {
  songId: string
  songSlug: string
  songTitle: string
  isAuthenticated: boolean
  initialReviews: SongReviewItem[]
}

export function SongReviewsSection({
  songId,
  songSlug,
  songTitle,
  isAuthenticated,
  initialReviews,
}: SongReviewsSectionProps) {
  const [reviews, setReviews] = useState<SongReviewItem[]>(initialReviews)
  const myExisting = reviews.find((r) => r.isMine) ?? null

  const [sort, setSort] = useState<'recent' | 'helpful'>('recent')
  const [body, setBody] = useState(myExisting?.body ?? '')
  const [isEditing, setIsEditing] = useState(!myExisting)
  const [isPending, setIsPending] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  async function refreshList(nextSort: 'recent' | 'helpful') {
    const fresh = await listSongReviewsFn({ data: { songId, sort: nextSort } })
    setReviews(fresh)
  }

  async function handleSortChange(nextSort: 'recent' | 'helpful') {
    setSort(nextSort)
    await refreshList(nextSort)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)
    setIsPending(true)
    try {
      const result = await upsertReviewFn({ data: { songId, body } })
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? 'Could not save review.' })
        return
      }
      if (result.reviews) {
        setReviews(result.reviews)
      } else {
        await refreshList(sort)
      }
      setIsEditing(false)
      setFeedback({ ok: true, text: result.message ?? 'Review saved.' })
    } catch {
      setFeedback({ ok: false, text: 'Write between 10 and 2,000 characters.' })
    } finally {
      setIsPending(false)
    }
  }

  async function handleDelete(reviewId: string) {
    setFeedback(null)
    setIsPending(true)
    try {
      const result = await deleteReviewFn({ data: { reviewId } })
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? 'Could not delete review.' })
        return
      }
      setReviews(result.reviews ?? [])
      setBody('')
      setIsEditing(true)
      setFeedback({ ok: true, text: result.message ?? 'Review removed.' })
    } finally {
      setIsPending(false)
    }
  }

  async function handleToggleHelpful(reviewId: string) {
    if (!isAuthenticated) return
    const result = await toggleReviewReactionFn({ data: { reviewId } })
    if (result.ok) {
      await refreshList(sort)
    }
  }

  return (
    <section aria-labelledby="reviews-heading" className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 id="reviews-heading" className="text-lg font-semibold text-text-primary">
            Reviews ({reviews.length})
          </h2>
          <p className="text-xs text-text-secondary">
            Optional written opinions — separate from quick 1–10 ratings.
          </p>
        </div>

        {reviews.length > 1 ? (
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => void handleSortChange('recent')}
              className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono uppercase tracking-wider ${
                sort === 'recent'
                  ? 'border-accent text-text-primary'
                  : 'border-border-subtle text-text-muted hover:text-text-primary'
              }`}
            >
              Recent
            </button>
            <button
              type="button"
              onClick={() => void handleSortChange('helpful')}
              className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono uppercase tracking-wider ${
                sort === 'helpful'
                  ? 'border-accent text-text-primary'
                  : 'border-border-subtle text-text-muted hover:text-text-primary'
              }`}
            >
              Helpful
            </button>
          </div>
        ) : null}
      </div>

      {!isAuthenticated ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-subtle bg-surface px-5 py-4">
          <p className="text-sm text-text-secondary">
            Have thoughts on <strong className="text-text-primary">{songTitle}</strong>? Sign in to
            share a review.
          </p>
          <Link
            to="/login"
            search={{ next: `/songs/${songSlug}` }}
            className="inline-flex min-h-10 shrink-0 items-center rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-elevated"
          >
            Sign in to review
          </Link>
        </div>
      ) : isEditing || !myExisting ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border border-border-subtle bg-surface p-5"
        >
          <label htmlFor="review-body" className="block text-sm font-medium text-text-primary">
            {myExisting ? 'Edit your review' : 'Tell the Janta what you thought about this track'}
          </label>
          <textarea
            id="review-body"
            rows={4}
            minLength={10}
            maxLength={2000}
            required
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="What stood out to you — a bar, the beat, the mood, or why it didn't click?"
            className="w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-text-muted">{body.trim().length} / 2000</span>
            <div className="flex gap-2">
              {myExisting ? (
                <button
                  type="button"
                  onClick={() => {
                    setBody(myExisting.body)
                    setIsEditing(false)
                  }}
                  className="min-h-10 cursor-pointer rounded-md border border-border-strong px-4 py-2 text-sm text-text-secondary hover:text-text-primary"
                >
                  Cancel
                </button>
              ) : null}
              <button
                type="submit"
                disabled={isPending}
                className="min-h-10 cursor-pointer rounded-md bg-accent px-5 py-2 text-sm font-medium text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
              >
                {isPending ? 'Posting…' : myExisting ? 'Update review' : 'Post review'}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {feedback ? (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`text-sm ${feedback.ok ? 'text-status-ok' : 'text-status-error'}`}
        >
          {feedback.text}
        </p>
      ) : null}

      {reviews.length === 0 ? (
        <p className="rounded-lg border border-border-subtle bg-surface p-6 text-sm text-text-muted">
          No written reviews yet. Be the first to share your take.
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="space-y-3 rounded-lg border border-border-subtle bg-surface p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-sm">
                  <span className="font-semibold text-text-primary">{review.authorName}</span>
                  {review.authorUsername ? (
                    <span className="ml-2 font-mono text-xs text-text-muted">
                      @{review.authorUsername}
                    </span>
                  ) : null}
                  {review.isMine ? (
                    <span className="ml-2 rounded-sm border border-accent/50 px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-accent">
                      You
                    </span>
                  ) : null}
                </div>
                <time className="font-mono text-xs text-text-muted" dateTime={review.createdAt}>
                  {review.createdAt.slice(0, 10)}
                </time>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                {review.body}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <button
                  type="button"
                  disabled={!isAuthenticated}
                  onClick={() => void handleToggleHelpful(review.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-mono transition-colors disabled:cursor-default disabled:opacity-60 ${
                    review.isLikedByMe
                      ? 'cursor-pointer border-accent bg-accent/15 text-text-primary'
                      : 'cursor-pointer border-border-strong text-text-secondary hover:border-accent hover:text-text-primary'
                  }`}
                >
                  <span aria-hidden="true">▲</span>
                  <span>Helpful</span>
                  <span>({review.helpfulCount})</span>
                </button>

                {review.isMine ? (
                  <div className="flex gap-3 font-mono uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => {
                        setBody(review.body)
                        setIsEditing(true)
                      }}
                      className="cursor-pointer text-text-secondary underline underline-offset-4 hover:text-text-primary"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => void handleDelete(review.id)}
                      className="cursor-pointer text-text-muted underline underline-offset-4 hover:text-status-error disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <ReportButton
                    targetType="review"
                    targetId={review.id}
                    isAuthenticated={isAuthenticated}
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
