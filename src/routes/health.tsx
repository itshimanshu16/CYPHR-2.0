import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getSupabasePublicConfig, publicEnv } from '@/lib/env'
import { buildHealthSnapshot, type DatabaseStatus, type HealthSnapshot } from '@/lib/health'

const getHealthSnapshotFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<HealthSnapshot> => {
    const config = getSupabasePublicConfig()
    let dbStatus: DatabaseStatus = 'not configured'

    if (config) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 2500)
      try {
        const res = await fetch(`${config.url}/auth/v1/health`, {
          headers: { apikey: config.publishableKey },
          signal: controller.signal,
        })
        dbStatus = res.ok ? 'reachable' : 'unreachable'
      } catch {
        dbStatus = 'unreachable'
      } finally {
        clearTimeout(timer)
      }
    }

    return buildHealthSnapshot(publicEnv, new Date(), dbStatus)
  },
)

export const Route = createFileRoute('/health')({
  loader: () => getHealthSnapshotFn(),
  component: HealthPage,
})

function HealthPage() {
  const snapshot = Route.useLoaderData()
  const dbColorClass =
    snapshot.database === 'reachable'
      ? 'text-status-ok'
      : snapshot.database === 'unreachable'
        ? 'text-status-error'
        : 'text-status-warn'

  return (
    <section className="max-w-2xl space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-status-ok">
          Application Health
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">System Status</h1>
        <p className="text-sm text-text-secondary">
          Confirms the Cypher 2.0 application shell, routing layer, and backend connectivity status
          without exposing secrets or URLs.
        </p>
      </header>

      <dl className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">Status</dt>
          <dd className="inline-flex items-center gap-2 font-mono text-sm text-status-ok">
            <span className="h-2 w-2 rounded-full bg-status-ok" aria-hidden="true" />
            {snapshot.status}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">Service</dt>
          <dd className="font-mono text-sm text-text-primary">{snapshot.service}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Environment
          </dt>
          <dd className="font-mono text-sm text-text-primary">{snapshot.environment}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">Stage</dt>
          <dd className="font-mono text-sm text-text-primary">{snapshot.stage}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Database (Gate 2)
          </dt>
          <dd className={`font-mono text-sm ${dbColorClass}`}>{snapshot.database}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <dt className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Rendered at (UTC)
          </dt>
          <dd className="font-mono text-sm text-text-secondary">{snapshot.timestamp}</dd>
        </div>
      </dl>
    </section>
  )
}
