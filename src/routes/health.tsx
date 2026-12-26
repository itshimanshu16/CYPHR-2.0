import { createFileRoute } from '@tanstack/react-router'
import { buildHealthSnapshot } from '@/lib/health'

export const Route = createFileRoute('/health')({
  loader: () => buildHealthSnapshot(),
  component: HealthPage,
})

function HealthPage() {
  const snapshot = Route.useLoaderData()

  return (
    <section className="max-w-2xl space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-status-ok">
          Application Health
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">System Status</h1>
        <p className="text-sm text-text-secondary">
          Confirms the Cypher 2.0 foundation shell and routing layer are responding. Database,
          authentication and storage checks are not wired yet (planned for Gate 2).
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
          <dd className="font-mono text-sm text-status-warn">not configured</dd>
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
