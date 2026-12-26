import { z } from 'zod'

const httpUrlSchema = z
  .url()
  .refine((value) => value.startsWith('http://') || value.startsWith('https://'), {
    message: 'URL must use http or https protocol',
  })

export const publicEnvSchema = z.object({
  VITE_APP_NAME: z.string().trim().min(1).max(80).default('Cypher 2.0'),
  VITE_APP_ENV: z.enum(['development', 'preview', 'production', 'test']).default('development'),
  VITE_APP_URL: httpUrlSchema.default('http://localhost:3000'),
  VITE_SUPABASE_URL: httpUrlSchema.optional(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().trim().min(1).optional(),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

/**
 * Validates public client-safe runtime variables only.
 * Never add private secrets or service-role keys to this schema.
 */
export function parsePublicEnv(raw: Record<string, unknown>): PublicEnv {
  return publicEnvSchema.parse(raw)
}

export function isSupabaseConfigured(
  env: Pick<PublicEnv, 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'>,
): boolean {
  return Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY)
}

export function getSupabasePublicConfig(
  env: Pick<PublicEnv, 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'> = publicEnv,
): { url: string; publishableKey: string } | null {
  if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_PUBLISHABLE_KEY) {
    return null
  }
  return {
    url: env.VITE_SUPABASE_URL,
    publishableKey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
  }
}

export const publicEnv: PublicEnv = parsePublicEnv({
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME || undefined,
  VITE_APP_ENV: import.meta.env.VITE_APP_ENV || undefined,
  VITE_APP_URL: import.meta.env.VITE_APP_URL || undefined,
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || undefined,
  VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || undefined,
})
