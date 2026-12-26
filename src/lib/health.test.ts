import { describe, expect, it } from 'vitest'
import { buildHealthSnapshot } from '@/lib/health'

describe('buildHealthSnapshot', () => {
  it('returns not configured when Supabase env vars are missing', () => {
    const now = new Date('2026-12-26T17:00:00.000Z')
    const snapshot = buildHealthSnapshot({ VITE_APP_NAME: 'Cypher 2.0', VITE_APP_ENV: 'test' }, now)

    expect(snapshot).toEqual({
      status: 'ok',
      service: 'Cypher 2.0',
      environment: 'test',
      stage: 'gate-2-backend-foundation',
      database: 'not configured',
      timestamp: '2026-12-26T17:00:00.000Z',
    })
  })

  it('supports explicit reachable/unreachable overrides without leaking secrets', () => {
    const now = new Date('2026-12-26T17:00:00.000Z')
    const snapshot = buildHealthSnapshot(
      {
        VITE_APP_NAME: 'Cypher 2.0',
        VITE_APP_ENV: 'development',
        VITE_SUPABASE_URL: 'https://example.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fake',
      },
      now,
      'reachable',
    )

    expect(snapshot.database).toBe('reachable')
    expect(JSON.stringify(snapshot)).not.toContain('supabase.co')
    expect(JSON.stringify(snapshot)).not.toContain('sb_publishable')
  })
})
