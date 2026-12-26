import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { getAuthStatusFn } from '@/features/auth/server'
import { publicEnv } from '@/lib/env'
import appCss from '@/styles/app.css?url'

export const Route = createRootRoute({
  loader: async () => {
    const auth = await getAuthStatusFn()
    return {
      isAuthenticated: Boolean(auth.user),
      isAuthConfigured: auth.isConfigured,
      isAdmin: auth.roles.includes('admin') || auth.roles.includes('super_admin'),
    }
  },
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: `${publicEnv.VITE_APP_NAME} — Desi Hip Hop Discovery & Community` },
      {
        name: 'description',
        content:
          'A community-driven home for Desi Hip Hop discovery, quick audience ratings, reviews and public discussion.',
      },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootLayout,
  notFoundComponent: NotFoundView,
  errorComponent: RootErrorView,
})

function RootLayout() {
  const { isAuthenticated, isAuthConfigured, isAdmin } = Route.useLoaderData()

  return (
    <RootDocument>
      <div className="flex min-h-screen flex-col bg-canvas text-text-primary">
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>

        <header className="border-b border-border-subtle bg-surface/90">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6 sm:py-4">
            <Link
              to="/"
              className="inline-flex shrink-0 items-baseline gap-1.5 whitespace-nowrap font-display text-lg font-bold tracking-tight text-text-primary no-underline sm:gap-2 sm:text-xl"
            >
              <span>{publicEnv.VITE_APP_NAME}</span>
              <span className="font-mono text-[0.65rem] font-medium uppercase tracking-widest text-accent">
                DHH
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="flex flex-wrap items-center gap-2 text-sm sm:gap-4"
            >
              <Link
                to="/songs"
                className="whitespace-nowrap rounded-sm px-1.5 py-1 text-text-secondary transition-colors hover:text-text-primary sm:px-2 [&.active]:text-text-primary [&.active]:underline [&.active]:decoration-accent [&.active]:underline-offset-4"
              >
                Songs
              </Link>
              <Link
                to="/artists"
                className="whitespace-nowrap rounded-sm px-1.5 py-1 text-text-secondary transition-colors hover:text-text-primary sm:px-2 [&.active]:text-text-primary [&.active]:underline [&.active]:decoration-accent [&.active]:underline-offset-4"
              >
                Artists
              </Link>
              <Link
                to="/community"
                className="whitespace-nowrap rounded-sm px-1.5 py-1 text-text-secondary transition-colors hover:text-text-primary sm:px-2 [&.active]:text-text-primary [&.active]:underline [&.active]:decoration-accent [&.active]:underline-offset-4"
              >
                Community
              </Link>
              <Link
                to="/beefs"
                className="whitespace-nowrap rounded-sm px-1.5 py-1 text-text-secondary transition-colors hover:text-text-primary sm:px-2 [&.active]:text-text-primary [&.active]:underline [&.active]:decoration-accent [&.active]:underline-offset-4"
              >
                Beefs
              </Link>
              <Link
                to="/rankings"
                className="whitespace-nowrap rounded-sm px-1.5 py-1 text-text-secondary transition-colors hover:text-text-primary sm:px-2 [&.active]:text-text-primary [&.active]:underline [&.active]:decoration-accent [&.active]:underline-offset-4"
              >
                Rankings
              </Link>
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="whitespace-nowrap rounded-sm px-1.5 py-1 text-accent transition-colors hover:text-accent-hover sm:px-2 [&.active]:underline [&.active]:underline-offset-4"
                >
                  Admin
                </Link>
              ) : null}
              <Link
                to="/health"
                className="whitespace-nowrap rounded-sm px-1.5 py-1 text-text-secondary transition-colors hover:text-text-primary sm:px-2 [&.active]:text-text-primary [&.active]:underline [&.active]:decoration-accent [&.active]:underline-offset-4"
              >
                Status
              </Link>
              {isAuthenticated ? (
                <Link
                  to="/account"
                  className="whitespace-nowrap rounded-md border border-border-strong px-2.5 py-1.5 text-text-primary transition-colors hover:bg-surface-elevated sm:px-3 [&.active]:border-accent"
                >
                  Account
                </Link>
              ) : isAuthConfigured ? (
                <Link
                  to="/login"
                  className="whitespace-nowrap rounded-md bg-accent px-2.5 py-1.5 font-medium text-accent-contrast transition-colors hover:bg-accent-hover sm:px-3"
                >
                  Sign in
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="whitespace-nowrap rounded-md border border-border-strong px-2.5 py-1.5 text-text-secondary transition-colors hover:text-text-primary sm:px-3"
                >
                  Sign in
                </Link>
              )}
            </nav>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
          <Outlet />
        </main>

        <footer className="border-t border-border-subtle bg-surface">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              {publicEnv.VITE_APP_NAME} — Public, content-centred Desi Hip Hop discovery &amp;
              ratings.
            </p>
            <p className="font-mono uppercase tracking-wider">Env: {publicEnv.VITE_APP_ENV}</p>
          </div>
        </footer>
      </div>
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function NotFoundView() {
  return (
    <section className="mx-auto max-w-xl rounded-lg border border-border-subtle bg-surface p-8 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 text-sm text-text-secondary">
        That route does not exist in this foundation build. Head back to the overview page to
        continue.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          Back to overview
        </Link>
      </div>
    </section>
  )
}

function RootErrorView({ reset }: ErrorComponentProps) {
  return (
    <section
      role="alert"
      className="mx-auto max-w-xl rounded-lg border border-status-error/40 bg-surface p-8 text-center"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-status-error">Error</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-sm text-text-secondary">
        An unexpected error occurred while rendering this page. Please try again.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          Try again
        </button>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-elevated"
        >
          Return home
        </Link>
      </div>
    </section>
  )
}
