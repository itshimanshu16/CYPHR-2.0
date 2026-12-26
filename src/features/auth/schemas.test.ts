import { describe, expect, it } from 'vitest'
import {
  sanitizeRedirectPath,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from '@/features/auth/schemas'

describe('auth schemas', () => {
  it('normalizes valid sign-in input', () => {
    const parsed = signInSchema.parse({
      email: '  Listener@Example.com ',
      password: 'strongpassword',
    })
    expect(parsed.email).toBe('listener@example.com')
  })

  it('rejects short passwords on sign-up', () => {
    expect(() =>
      signUpSchema.parse({
        displayName: 'Test User',
        email: 'user@example.com',
        password: '123',
      }),
    ).toThrow()
  })

  it('validates optional lowercase usernames and empty bio cleanup', () => {
    const parsed = updateProfileSchema.parse({
      displayName: '  DHH Listener  ',
      username: '  Desi_Fan01 ',
      bio: '   ',
    })
    expect(parsed).toEqual({
      displayName: 'DHH Listener',
      username: 'desi_fan01',
      bio: null,
    })
  })

  it('rejects invalid username characters', () => {
    expect(() =>
      updateProfileSchema.parse({
        displayName: 'Listener',
        username: 'bad name!',
        bio: '',
      }),
    ).toThrow()
  })
})

describe('sanitizeRedirectPath', () => {
  it('allows safe same-origin relative paths', () => {
    expect(sanitizeRedirectPath('/songs/demo')).toBe('/songs/demo')
    expect(sanitizeRedirectPath('/account')).toBe('/account')
  })

  it('blocks open redirects and malformed values', () => {
    expect(sanitizeRedirectPath('//evil.example')).toBe('/account')
    expect(sanitizeRedirectPath('https://evil.example/phish')).toBe('/account')
    expect(sanitizeRedirectPath('javascript:alert(1)')).toBe('/account')
    expect(sanitizeRedirectPath('/\\evil')).toBe('/account')
    expect(sanitizeRedirectPath(undefined)).toBe('/account')
  })
})
