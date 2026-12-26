import { z } from 'zod'

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email('Enter a valid email address'))

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

export const signUpSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required')
    .max(60, 'Display name must be 60 characters or fewer'),
  email: emailField,
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required')
    .max(60, 'Display name must be 60 characters or fewer'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .transform((value) => (value === '' ? null : value))
    .refine((value) => value === null || /^[a-z0-9_]{3,24}$/.test(value), {
      message: 'Username must be 3–24 chars using lowercase letters, numbers, or underscores',
    }),
  bio: z
    .string()
    .trim()
    .max(280, 'Bio must be 280 characters or fewer')
    .transform((value) => (value === '' ? null : value)),
})

export const oauthCallbackSchema = z.object({
  code: z.string().trim().min(1).max(512),
  next: z.string().optional(),
})

/**
 * Only allows same-origin relative paths to prevent open-redirect vulnerabilities.
 */
export function sanitizeRedirectPath(raw: string | undefined | null): string {
  if (!raw) return '/account'
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return '/account'
  }
  if (/[\r\n]/.test(trimmed)) {
    return '/account'
  }
  return trimmed
}
