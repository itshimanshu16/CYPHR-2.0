import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import type { RatingAggregate } from '@/features/ratings/schemas'
import { deleteRatingFn, submitRatingFn } from '@/features/ratings/server'

const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const

interface QuickRatingWidgetProps {
  songId: string
  songSlug: string
  songTitle: string
  isAuthenticated: boolean
  initialUserRating: number | null
  onAggregateUpdate: (aggregate: RatingAggregate, userRating: number | null) => void
}

export function QuickRatingWidget({
  songId,
  songSlug,
  songTitle,
  isAuthenticated,
  initialUserRating,
  onAggregateUpdate,
}: QuickRatingWidgetProps) {
  const [selectedScore, setSelectedScore] = useState<number | null>(initialUserRating)
  const [savedScore, setSavedScore] = useState<number | null>(initialUserRating)
  const [isPending, setIsPending] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleRate(score: number) {
    if (!isAuthenticated) return
    setSelectedScore(score)
    setErrorMessage(null)
    setStatusMessage(null)
    setIsPending(true)

    try {
      const result = await submitRatingFn({ data: { songId, score } })
      if (!result.ok || !result.aggregate) {
        setErrorMessage(result.message ?? 'Could not save your rating.')
        setSelectedScore(savedScore)
        return
      }
      setSavedScore(result.userRating ?? score)
      setSelectedScore(result.userRating ?? score)
      setStatusMessage(result.message ?? `Saved ${score}/10`)
      onAggregateUpdate(result.aggregate, result.userRating ?? score)
    } catch {
      setErrorMessage('Could not save your rating right now. Please try again.')
      setSelectedScore(savedScore)
    } finally {
      setIsPending(false)
    }
  }

  async function handleRemove() {
    if (!isAuthenticated || savedScore === null) return
    setErrorMessage(null)
    setStatusMessage(null)
    setIsPending(true)

    try {
      const result = await deleteRatingFn({ data: { songId } })
      if (!result.ok || !result.aggregate) {
        setErrorMessage(result.message ?? 'Could not remove your rating.')
        return
      }
      setSavedScore(null)
      setSelectedScore(null)
      setStatusMessage(result.message ?? 'Rating removed.')
      onAggregateUpdate(result.aggregate, null)
    } catch {
      setErrorMessage('Could not remove your rating right now.')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="space-y-4 rounded-lg border border-border-subtle bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Rate this track</h2>
          <p className="text-xs text-text-secondary">
            Pick a number from 1 to 10 — no tag or written review required.
          </p>
        </div>
        {savedScore !== null ? (
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            Your score: {savedScore}/10
          </span>
        ) : null}
      </div>

      {!isAuthenticated ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border-strong bg-canvas px-4 py-4">
          <p className="text-sm text-text-secondary">
            Sign in to rate <strong className="text-text-primary">{songTitle}</strong> (one active
            rating per account).
          </p>
          <Link
            to="/login"
            search={{ next: `/songs/${songSlug}` }}
            className="inline-flex min-h-10 shrink-0 items-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
          >
            Sign in to rate
          </Link>
        </div>
      ) : (
        <>
          <div
            role="radiogroup"
            aria-label={`Rate ${songTitle} from 1 to 10`}
            className="grid grid-cols-5 gap-2 sm:grid-cols-10"
          >
            {SCORES.map((score) => {
              const isSelected = selectedScore === score
              return (
                <button
                  key={score}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isPending}
                  onClick={() => handleRate(score)}
                  className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border font-mono text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-border-strong bg-canvas text-text-primary hover:border-accent hover:bg-surface-elevated'
                  }`}
                >
                  {score}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-text-muted">1 = didn’t hit · 10 = instant classic</span>
            {savedScore !== null ? (
              <button
                type="button"
                disabled={isPending}
                onClick={handleRemove}
                className="cursor-pointer font-mono uppercase tracking-wider text-text-muted underline underline-offset-4 transition-colors hover:text-status-error disabled:opacity-50"
              >
                Remove rating
              </button>
            ) : null}
          </div>
        </>
      )}

      {errorMessage ? (
        <p role="alert" className="text-sm text-status-error">
          {errorMessage}
        </p>
      ) : null}

      {statusMessage ? (
        <p role="status" className="text-sm text-status-ok">
          {statusMessage}
        </p>
      ) : null}
    </div>
  )
}
