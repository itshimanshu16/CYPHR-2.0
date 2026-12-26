import { publicEnv, type PublicEnv } from '@/lib/env'

export interface HealthSnapshot {
  status: 'ok'
  service: string
  environment: PublicEnv['VITE_APP_ENV']
  stage: 'gate-1-foundation'
  timestamp: string
}

/**
 * Builds a minimal, secret-free health payload for foundation checks.
 * Database and auth readiness checks will be added in Gate 2.
 */
export function buildHealthSnapshot(
  env: Pick<PublicEnv, 'VITE_APP_NAME' | 'VITE_APP_ENV'> = publicEnv,
  now: Date = new Date(),
): HealthSnapshot {
  return {
    status: 'ok',
    service: env.VITE_APP_NAME,
    environment: env.VITE_APP_ENV,
    stage: 'gate-1-foundation',
    timestamp: now.toISOString(),
  }
}
