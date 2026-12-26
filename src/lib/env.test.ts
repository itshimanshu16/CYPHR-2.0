import { describe, expect, it } from 'vitest'
import { getSupabasePublicConfig, isSupabaseConfigured, parsePublicEnv } from '@/lib/env'

describe('parsePublicEnv', () => {
  it('returns safe defaults when optional public variables are omitted', () => {
    const env = parsePublicEnv({})
    expect(env).toEqual({
      VITE_APP_NAME: 'Cypher 2.0',
      VITE_APP_ENV: 'development',
      VITE_APP_URL: 'http://localhost:3000',
    })
    expect(isSupabaseConfigured(env)).toBe(false)
    expect(getSupabasePublicConfig(env)).toBeNull()
  })

  it('accepts valid explicit values including optional Supabase config', () => {
    const env = parsePublicEnv({
      VITE_APP_NAME: 'Cypher Preview',
      VITE_APP_ENV: 'preview',
      VITE_APP_URL: 'https://preview.example.com',
      VITE_SUPABASE_URL: 'https://example.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_key',
    })
    expect(env.VITE_APP_NAME).toBe('Cypher Preview')
    expect(env.VITE_APP_ENV).toBe('preview')
    expect(env.VITE_APP_URL).toBe('https://preview.example.com')
    expect(isSupabaseConfigured(env)).toBe(true)
    expect(getSupabasePublicConfig(env)).toEqual({
      url: 'https://example.supabase.co',
      publishableKey: 'sb_publishable_test_key',
    })
  })

  it('rejects unsupported URL schemes', () => {
    expect(() =>
      parsePublicEnv({
        VITE_APP_URL: 'javascript:alert(1)',
      }),
    ).toThrow()

    expect(() =>
      parsePublicEnv({
        VITE_SUPABASE_URL: 'ftp://example.supabase.co',
      }),
    ).toThrow()
  })

  it('rejects unknown environment names', () => {
    expect(() =>
      parsePublicEnv({
        VITE_APP_ENV: 'staging-unknown',
      }),
    ).toThrow()
  })
})
