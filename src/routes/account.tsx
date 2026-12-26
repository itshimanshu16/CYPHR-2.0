import { createFileRoute, redirect, useNavigate, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { getAuthStatusFn, signOutFn, updateProfileFn } from '@/features/auth/server'

export const Route = createFileRoute('/account')({
  beforeLoad: async () => {
    const auth = await getAuthStatusFn()
    if (!auth.user) {
      throw redirect({ to: '/login', search: { next: '/account' } })
    }
    return { auth }
  },
  component: AccountPage,
})

function AccountPage() {
  const { auth } = Route.useRouteContext()
  const router = useRouter()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState(auth.profile?.displayName ?? 'Listener')
  const [username, setUsername] = useState(auth.profile?.username ?? '')
  const [bio, setBio] = useState(auth.profile?.bio ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)
    setIsSaving(true)

    try {
      const result = await updateProfileFn({
        data: {
          displayName,
          username,
          bio,
        },
      })

      if (!result.ok) {
        setErrorMessage(result.message ?? 'Could not save profile.')
        return
      }

      setSuccessMessage(result.message ?? 'Profile updated.')
      await router.invalidate()
    } catch {
      setErrorMessage('Please check your profile fields and try again.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSignOut() {
    setIsSigningOut(true)
    try {
      await signOutFn()
      await router.invalidate()
      await navigate({ to: '/', replace: true })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Account</p>
          <h1 className="font-display text-3xl font-bold tracking-tight">Your Profile</h1>
          <p className="text-sm text-text-secondary">
            Your email is private and never stored in your public profile.
          </p>
        </div>
        <button
          type="button"
          disabled={isSigningOut}
          onClick={handleSignOut}
          className="inline-flex min-h-10 cursor-pointer items-center rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated disabled:opacity-60"
        >
          {isSigningOut ? 'Signing out…' : 'Sign out'}
        </button>
      </header>

      <dl className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Private Email
          </dt>
          <dd className="text-sm text-text-primary">{auth.user?.email ?? 'Unavailable'}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Assigned Roles (server-managed)
          </dt>
          <dd className="flex flex-wrap gap-2">
            {auth.roles.map((role) => (
              <span
                key={role}
                className="rounded-sm border border-border-strong bg-canvas px-2.5 py-0.5 font-mono text-xs text-text-primary"
              >
                {role}
              </span>
            ))}
          </dd>
        </div>
      </dl>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-lg border border-border-subtle bg-surface p-6"
      >
        <h2 className="text-lg font-semibold text-text-primary">Public profile details</h2>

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

        <div className="space-y-1.5">
          <label htmlFor="profile-displayName" className="block text-sm font-medium">
            Display name
          </label>
          <input
            id="profile-displayName"
            type="text"
            required
            maxLength={60}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="w-full min-h-11 rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-username" className="block text-sm font-medium">
            Username <span className="text-text-muted">(optional)</span>
          </label>
          <input
            id="profile-username"
            type="text"
            maxLength={24}
            pattern="^[a-z0-9_]{3,24}$"
            value={username}
            onChange={(event) => setUsername(event.target.value.toLowerCase())}
            className="w-full min-h-11 rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
            placeholder="lowercase_letters_123"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-bio" className="block text-sm font-medium">
            Short bio <span className="text-text-muted">(optional)</span>
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={280}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className="w-full rounded-md border border-border-strong bg-canvas px-3 py-2 text-sm text-text-primary placeholder:text-text-muted"
            placeholder="Your taste in DHH…"
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {isSaving ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}
