import { z } from 'zod'

export const publicEnvSchema = z.object({
  VITE_APP_NAME: z.string().trim().min(1).max(80).default('Cypher 2.0'),
  VITE_APP_ENV: z.enum(['development', 'preview', 'production', 'test']).default('development'),
  VITE_APP_URL: z
    .url()
    .refine((value) => value.startsWith('http://') || value.startsWith('https://'), {
      message: 'VITE_APP_URL must use http or https protocol',
    })
    .default('http://localhost:3000'),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

/**
 * Validates public client-safe runtime variables only.
 * Never add private secrets or service-role keys to this schema.
 */
export function parsePublicEnv(raw: Record<string, unknown>): PublicEnv {
  return publicEnvSchema.parse(raw)
}

export const publicEnv: PublicEnv = parsePublicEnv({
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || undefined,
  VITE_APP_ENV: import.meta.env.VITE_APP_ENV || undefined,
  VITE_APP_URL: import.meta.env.VITE_APP_URL || undefined,
})
