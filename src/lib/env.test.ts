import { describe, expect, it } from 'vitest'
import { parsePublicEnv } from '@/lib/env'

describe('parsePublicEnv', () => {
  it('returns safe defaults when optional public variables are omitted', () => {
    const env = parsePublicEnv({})
    expect(env).toEqual({
      VITE_APP_NAME: 'Cypher 2.0',
      VITE_APP_ENV: 'development',
      VITE_APP_URL: 'http://localhost:3000',
    })
  })

  it('accepts valid explicit values', () => {
    const env = parsePublicEnv({
      VITE_APP_NAME: 'Cypher Preview',
      VITE_APP_ENV: 'preview',
      VITE_APP_URL: 'https://preview.example.com',
    })
    expect(env.VITE_APP_NAME).toBe('Cypher Preview')
    expect(env.VITE_APP_ENV).toBe('preview')
    expect(env.VITE_APP_URL).toBe('https://preview.example.com')
  })

  it('rejects unsupported URL schemes', () => {
    expect(() =>
      parsePublicEnv({
        VITE_APP_URL: 'javascript:alert(1)',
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
