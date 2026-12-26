import { describe, expect, it } from 'vitest'
import { buildHealthSnapshot } from '@/lib/health'

describe('buildHealthSnapshot', () => {
  it('returns a deterministic, secret-free foundation health snapshot', () => {
    const now = new Date('2026-12-26T17:00:00.000Z')
    const snapshot = buildHealthSnapshot({ VITE_APP_NAME: 'Cypher 2.0', VITE_APP_ENV: 'test' }, now)

    expect(snapshot).toEqual({
      status: 'ok',
      service: 'Cypher 2.0',
      environment: 'test',
      stage: 'gate-1-foundation',
      timestamp: '2026-12-26T17:00:00.000Z',
    })
  })
})
