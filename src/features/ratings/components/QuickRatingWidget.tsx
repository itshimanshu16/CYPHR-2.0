import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import {
  CURATED_REACTION_TAGS,
  MAX_REACTION_TAGS,
  VERDICT_OPTIONS,
} from '@/features/ratings/constants'
import type {
  JantasTakeSummary,
  RatingAggregate,
  UserRatingDetail,
} from '@/features/ratings/schemas'
import { deleteRatingFn, submitRatingFn } from '@/features/ratings/server'
import type { RatingVerdict } from '@/lib/supabase/database.types'

const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const

interface QuickRatingWidgetProps {
  songId: string
  songSlug: string
  songTitle: string
  isAuthenticated: boolean
  initialDetail: UserRatingDetail | null
  onUpdate: (
    aggregate: RatingAggregate,
    detail: UserRatingDetail | null,
    jantasTake?: JantasTakeSummary,
  ) => void
}

export function QuickRatingWidget({
  songId,
  songSlug,
  songTitle,
  isAuthenticated,
  initialDetail,
  onUpdate,
}: QuickRatingWidgetProps) {
  const [selectedScore, setSelectedScore] = useState<number | null>(initialDetail?.score ?? null)
  const [savedScore, setSavedScore] = useState<number | null>(initialDetail?.score ?? null)
  const [selectedVerdict, setSelectedVerdict] = useState<RatingVerdict | null>(
    initialDetail?.verdict ?? null,
  )
  const [selectedTags, setSelectedTags] = useState<string[]>(initialDetail?.tagSlugs ?? [])
  const [showOptional, setShowOptional] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleQuickScore(score: number) {
    if (!isAuthenticated) return
    setSelectedScore(score)
    setErrorMessage(null)
    setStatusMessage(null)
    setIsPending(true)

    try {
      // Score alone always submits immediately; existing verdict/tags are preserved server-side.
      const result = await submitRatingFn({ data: { songId, score } })
      if (!result.ok || !result.aggregate) {
        setErrorMessage(result.message ?? 'Could not save your rating.')
        setSelectedScore(savedScore)
        return
      }
      const nextDetail = result.userRatingDetail ?? {
        score,
        verdict: selectedVerdict,
        tagSlugs: selectedTags,
      }
      setSavedScore(nextDetail.score)
      setSelectedScore(nextDetail.score)
      setSelectedVerdict(nextDetail.verdict)
      setSelectedTags(nextDetail.tagSlugs)
      setStatusMessage(result.message ?? `Saved ${score}/10`)
      onUpdate(result.aggregate, nextDetail, result.jantasTake)
    } catch {
      setErrorMessage('Could not save your rating right now. Please try again.')
      setSelectedScore(savedScore)
    } finally {
      setIsPending(false)
    }
  }

  function handleToggleTag(slug: string) {
    setSelectedTags((prev) => {
      if (prev.includes(slug)) return prev.filter((item) => item !== slug)
      if (prev.length >= MAX_REACTION_TAGS) return prev
      return [...prev, slug]
    })
  }

  async function handleSaveReactions() {
    if (!isAuthenticated || savedScore === null) return
    setErrorMessage(null)
    setStatusMessage(null)
    setIsPending(true)

    try {
      const result = await submitRatingFn({
        data: {
          songId,
          score: savedScore,
          verdict: selectedVerdict,
          tagSlugs: selectedTags,
        },
      })
      if (!result.ok || !result.aggregate) {
        setErrorMessage(result.message ?? 'Could not save reactions.')
        return
      }
      const nextDetail = result.userRatingDetail ?? {
        score: savedScore,
        verdict: selectedVerdict,
        tagSlugs: selectedTags,
      }
      setSelectedVerdict(nextDetail.verdict)
      setSelectedTags(nextDetail.tagSlugs)
      setStatusMessage('Reaction saved.')
      onUpdate(result.aggregate, nextDetail, result.jantasTake)
    } catch {
      setErrorMessage('Could not save your reaction right now.')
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
      setSelectedVerdict(null)
      setSelectedTags([])
      setShowOptional(false)
      setStatusMessage(result.message ?? 'Rating removed.')
      onUpdate(result.aggregate, null, result.jantasTake)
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
                  onClick={() => void handleQuickScore(score)}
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
            <div className="flex flex-wrap items-center gap-4">
              {savedScore !== null ? (
                <>
                  <button
                    type="button"
                    aria-expanded={showOptional}
                    onClick={() => setShowOptional((prev) => !prev)}
                    className="cursor-pointer font-mono uppercase tracking-wider text-text-secondary underline underline-offset-4 transition-colors hover:text-text-primary"
                  >
                    {showOptional
                      ? 'Hide quick reaction'
                      : selectedVerdict || selectedTags.length > 0
                        ? 'Edit quick reaction (optional)'
                        : '+ Add quick reaction (optional)'}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => void handleRemove()}
                    className="cursor-pointer font-mono uppercase tracking-wider text-text-muted underline underline-offset-4 transition-colors hover:text-status-error disabled:opacity-50"
                  >
                    Remove rating
                  </button>
                </>
              ) : null}
            </div>
          </div>

          {showOptional && savedScore !== null ? (
            <div className="space-y-5 border-t border-border-subtle pt-5">
              <div className="space-y-2.5">
                <p className="font-mono text-[0.7rem] uppercase tracking-widest text-text-muted">
                  Overall vibe (optional)
                </p>
                <div className="flex flex-wrap gap-2">
                  {VERDICT_OPTIONS.map((option) => {
                    const active = selectedVerdict === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setSelectedVerdict((prev) =>
                            prev === option.value ? null : option.value,
                          )
                        }
                        title={option.description}
                        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                          active
                            ? 'border-accent bg-accent/20 text-text-primary'
                            : 'border-border-strong bg-canvas text-text-secondary hover:border-accent hover:text-text-primary'
                        }`}
                      >
                        <span aria-hidden="true">{option.emoji}</span>
                        <span>{option.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-mono text-[0.7rem] uppercase tracking-widest text-text-muted">
                    Reaction tags (optional)
                  </p>
                  <span className="font-mono text-[0.7rem] text-text-muted">
                    {selectedTags.length} / {MAX_REACTION_TAGS} selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {CURATED_REACTION_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag.slug)
                    const atLimit = !active && selectedTags.length >= MAX_REACTION_TAGS
                    return (
                      <button
                        key={tag.slug}
                        type="button"
                        aria-pressed={active}
                        disabled={atLimit}
                        onClick={() => handleToggleTag(tag.slug)}
                        className={`inline-flex min-h-9 cursor-pointer items-center rounded-md border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          active
                            ? 'border-accent bg-accent text-accent-contrast'
                            : tag.category === 'critical'
                              ? 'border-border-strong bg-canvas text-text-secondary hover:border-status-warn hover:text-text-primary'
                              : 'border-border-strong bg-canvas text-text-secondary hover:border-accent hover:text-text-primary'
                        }`}
                      >
                        {tag.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={() => void handleSaveReactions()}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {isPending ? 'Saving…' : 'Save reaction'}
              </button>
            </div>
          ) : null}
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
