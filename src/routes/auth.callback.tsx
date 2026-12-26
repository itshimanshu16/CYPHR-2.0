import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { z } from 'zod'
import { exchangeOAuthCodeFn } from '@/features/auth/server'

const callbackSearchSchema = z.object({
  code: z.string().optional(),
  next: z.string().optional(),
  error_description: z.string().optional(),
})

export const Route = createFileRoute('/auth/callback')({
  validateSearch: callbackSearchSchema,
  component: AuthCallbackPage,
})

function AuthCallbackPage() {
  const { code, next, error_description } = Route.useSearch()
  const navigate = useNavigate()
  const [statusMessage, setStatusMessage] = useState('Completing sign-in…')
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function completeAuth() {
      if (error_description) {
        if (!cancelled) {
          setHasError(true)
          setStatusMessage('Sign-in was cancelled or failed. Please try again.')
        }
        return
      }

      if (!code) {
        if (!cancelled) {
          setHasError(true)
          setStatusMessage('Missing authentication code. Please restart sign-in.')
        }
        return
      }

      try {
        const result = await exchangeOAuthCodeFn({ data: { code, next } })
        if (cancelled) return

        if (!result.ok) {
          setHasError(true)
          setStatusMessage(result.message ?? 'Could not complete sign-in.')
          return
        }

        await navigate({ to: result.redirectTo, replace: true })
      } catch {
        if (!cancelled) {
          setHasError(true)
          setStatusMessage('Something went wrong while completing sign-in.')
        }
      }
    }

    void completeAuth()
    return () => {
      cancelled = true
    }
  }, [code, error_description, navigate, next])

  return (
    <section className="mx-auto max-w-md rounded-lg border border-border-subtle bg-surface p-8 text-center">
      <h1 className="font-display text-2xl font-bold tracking-tight">
        {hasError ? 'Sign-in failed' : 'Signing you in'}
      </h1>
      <p
        role={hasError ? 'alert' : 'status'}
        className={`mt-3 text-sm ${hasError ? 'text-status-error' : 'text-text-secondary'}`}
      >
        {statusMessage}
      </p>
      {hasError ? (
        <div className="mt-6">
          <a
            href="/login"
            className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
          >
            Back to sign in
          </a>
        </div>
      ) : null}
    </section>
  )
}
