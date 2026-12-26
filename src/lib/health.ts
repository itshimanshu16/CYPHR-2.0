import { isSupabaseConfigured, publicEnv, type PublicEnv } from '@/lib/env'

export type DatabaseStatus = 'not configured' | 'configured' | 'reachable' | 'unreachable'

export interface HealthSnapshot {
  status: 'ok'
  service: string
  environment: PublicEnv['VITE_APP_ENV']
  stage: 'gate-2-backend-foundation'
  database: DatabaseStatus
  timestamp: string
}

/**
 * Builds a minimal, secret-free health payload.
 * Never returns database URLs, API keys, or internal error messages.
 */
export function buildHealthSnapshot(
  env: Pick<
    PublicEnv,
    'VITE_APP_NAME' | 'VITE_APP_ENV' | 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'
  > = publicEnv,
  now: Date = new Date(),
  databaseStatusOverride?: DatabaseStatus,
): HealthSnapshot {
  const database: DatabaseStatus =
    databaseStatusOverride ?? (isSupabaseConfigured(env) ? 'configured' : 'not configured')

  return {
    status: 'ok',
    service: env.VITE_APP_NAME,
    environment: env.VITE_APP_ENV,
    stage: 'gate-2-backend-foundation',
    database,
    timestamp: now.toISOString(),
  }
}
