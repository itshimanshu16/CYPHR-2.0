import { createFileRoute, redirect, useNavigate, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { sanitizeRedirectPath } from '@/features/auth/schemas'
import { getAuthStatusFn, signInWithPasswordFn, signUpWithPasswordFn } from '@/features/auth/server'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

const loginSearchSchema = z.object({
  next: z.string().optional(),
})

type AuthMode = 'signin' | 'signup'

export const Route = createFileRoute('/login')({
  validateSearch: loginSearchSchema,
  beforeLoad: async ({ search }) => {
    const auth = await getAuthStatusFn()
    if (auth.user) {
      throw redirect({ to: sanitizeRedirectPath(search.next) })
    }
    return { isAuthConfigured: auth.isConfigured }
  },
  component: LoginPage,
})

function LoginPage() {
  const { isAuthConfigured } = Route.useRouteContext()
  const { next } = Route.useSearch()
  const router = useRouter()
  const navigate = useNavigate()
  const safeNext = sanitizeRedirectPath(next)

  const [mode, setMode] = useState<AuthMode>('signin')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)
    setIsPending(true)

    try {
      const result =
        mode === 'signin'
          ? await signInWithPasswordFn({ data: { email, password } })
          : await signUpWithPasswordFn({ data: { displayName, email, password } })

      if (!result.ok) {
        setErrorMessage(result.message ?? 'Authentication failed.')
        return
      }

      if (result.needsEmailConfirmation) {
        setSuccessMessage(
          result.message ?? 'Check your inbox to confirm your email before signing in.',
        )
        return
      }

      await router.invalidate()
      await navigate({ to: safeNext, replace: true })
    } catch {
      setErrorMessage('Please check your input and try again.')
    } finally {
      setIsPending(false)
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null)
    setSuccessMessage(null)
    setIsPending(true)

    try {
      const supabase = createSupabaseBrowserClient()
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      })
      if (error) {
        setErrorMessage('Google sign-in could not start. Verify Google OAuth is enabled.')
      }
    } catch {
      setErrorMessage('Google sign-in is unavailable right now.')
    } finally {
      setIsPending(false)
    }
  }

  if (!isAuthConfigured) {
    return (
      <section className="mx-auto max-w-md rounded-lg border border-status-warn/40 bg-surface p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-status-warn">
          Setup required
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">
          Authentication not configured
        </h1>
        <p className="mt-3 text-sm text-text-secondary">
          Set <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
          <code className="font-mono text-xs">.env.local</code> to enable sign-in.
        </p>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-md space-y-6 rounded-lg border border-border-subtle bg-surface p-6 sm:p-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Cypher 2.0</p>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </h1>
        <p className="text-sm text-text-secondary">
          Guests can browse public music pages freely. Sign in when you want to rate songs or join
          public discussions.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 rounded-md border border-border-subtle bg-canvas p-1 text-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          onClick={() => {
            setMode('signin')
            setErrorMessage(null)
            setSuccessMessage(null)
          }}
          className={`min-h-10 cursor-pointer rounded-sm font-medium transition-colors ${
            mode === 'signin'
              ? 'bg-surface-elevated text-text-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          onClick={() => {
            setMode('signup')
            setErrorMessage(null)
            setSuccessMessage(null)
          }}
          className={`min-h-10 cursor-pointer rounded-sm font-medium transition-colors ${
            mode === 'signup'
              ? 'bg-surface-elevated text-text-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Sign up
        </button>
      </div>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-md border border-status-error/40 bg-status-error/10 px-4 py-3 text-sm text-status-error"
        >
          {errorMessage}
        </p>
      ) : null}

      {successMessage ? (
        <p
          role="status"
          className="rounded-md border border-status-ok/40 bg-status-ok/10 px-4 py-3 text-sm text-status-ok"
        >
          {successMessage}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' ? (
          <div className="space-y-1.5">
            <label htmlFor="displayName" className="block text-sm font-medium text-text-primary">
              Display name
            </label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              required
              maxLength={60}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="w-full min-h-11 rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
              placeholder="How listeners see you"
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-text-primary">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full min-h-11 rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-text-primary">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full min-h-11 rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
            placeholder="At least 8 characters"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Working…' : mode === 'signin' ? 'Sign in with email' : 'Create account'}
        </button>
      </form>

      <div className="relative flex items-center py-1" aria-hidden="true">
        <div className="flex-1 border-t border-border-subtle" />
        <span className="px-3 font-mono text-[0.7rem] uppercase tracking-widest text-text-muted">
          or
        </span>
        <div className="flex-1 border-t border-border-subtle" />
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={handleGoogleSignIn}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md border border-border-strong bg-canvas px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-60"
      >
        Continue with Google
      </button>
    </section>
  )
}
