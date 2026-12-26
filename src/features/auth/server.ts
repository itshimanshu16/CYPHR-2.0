import { createServerFn } from '@tanstack/react-start'
import { isSupabaseConfigured, publicEnv } from '@/lib/env'
import type { AppRole } from '@/lib/supabase/database.types'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  oauthCallbackSchema,
  sanitizeRedirectPath,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from '@/features/auth/schemas'

export interface AuthProfileSummary {
  id: string
  username: string | null
  displayName: string
  avatarUrl: string | null
  bio: string | null
}

export interface AuthStatusPayload {
  isConfigured: boolean
  user: {
    id: string
    email: string | null
  } | null
  profile: AuthProfileSummary | null
  roles: AppRole[]
}

export interface ActionResult {
  ok: boolean
  message?: string
  needsEmailConfirmation?: boolean
}

export const getAuthStatusFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AuthStatusPayload> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { isConfigured: false, user: null, profile: null, roles: [] }
    }

    try {
      const supabase = createSupabaseServerClient()
      // Always verify with getUser() on the server rather than trusting raw cookies/getSession().
      const { data: userData, error: userError } = await supabase.auth.getUser()

      if (userError || !userData.user) {
        return { isConfigured: true, user: null, profile: null, roles: [] }
      }

      const userId = userData.user.id

      const [{ data: profileRow }, { data: roleRows }] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, username, display_name, avatar_url, bio')
          .eq('id', userId)
          .maybeSingle(),
        supabase.from('user_roles').select('role').eq('user_id', userId),
      ])

      const roles: AppRole[] =
        roleRows && roleRows.length > 0 ? roleRows.map((row) => row.role) : ['user']

      return {
        isConfigured: true,
        user: {
          id: userId,
          email: userData.user.email ?? null,
        },
        profile: profileRow
          ? {
              id: profileRow.id,
              username: profileRow.username,
              displayName: profileRow.display_name,
              avatarUrl: profileRow.avatar_url,
              bio: profileRow.bio,
            }
          : null,
        roles,
      }
    } catch {
      return { isConfigured: true, user: null, profile: null, roles: [] }
    }
  },
)

export const signInWithPasswordFn = createServerFn({ method: 'POST' })
  .validator(signInSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Authentication is not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      return { ok: false, message: 'Invalid email or password.' }
    }

    return { ok: true }
  })

export const signUpWithPasswordFn = createServerFn({ method: 'POST' })
  .validator(signUpSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Authentication is not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.displayName,
        },
      },
    })

    if (error) {
      return { ok: false, message: 'Could not create account. Please check your details.' }
    }

    const needsEmailConfirmation = !result.session
    return {
      ok: true,
      needsEmailConfirmation,
      message: needsEmailConfirmation
        ? 'Account created. Check your inbox to confirm your email before signing in.'
        : 'Account created and signed in.',
    }
  })

export const signOutFn = createServerFn({ method: 'POST' }).handler(
  async (): Promise<ActionResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: true }
    }

    const supabase = createSupabaseServerClient()
    const { error } = await supabase.auth.signOut()
    if (error) {
      return { ok: false, message: 'Could not sign out. Please try again.' }
    }
    return { ok: true }
  },
)

export const updateProfileFn = createServerFn({ method: 'POST' })
  .validator(updateProfileSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, message: 'Database is not configured yet.' }
    }

    const supabase = createSupabaseServerClient()
    const { data: userData, error: userError } = await supabase.auth.getUser()

    if (userError || !userData.user) {
      return { ok: false, message: 'Please sign in to update your profile.' }
    }

    // Never accept role, id, or email from the client; scope update strictly to verified auth.uid().
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: data.displayName,
        username: data.username,
        bio: data.bio,
      })
      .eq('id', userData.user.id)

    if (error) {
      if (error.code === '23505') {
        return { ok: false, message: 'That username is already taken.' }
      }
      return { ok: false, message: 'Could not save profile changes. Please try again.' }
    }

    return { ok: true, message: 'Profile updated.' }
  })

export const exchangeOAuthCodeFn = createServerFn({ method: 'POST' })
  .validator(oauthCallbackSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; redirectTo: string; message?: string }> => {
    const safeRedirect = sanitizeRedirectPath(data.next)
    if (!isSupabaseConfigured(publicEnv)) {
      return { ok: false, redirectTo: '/login', message: 'Authentication is not configured.' }
    }

    const supabase = createSupabaseServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(data.code)
    if (error) {
      return {
        ok: false,
        redirectTo: '/login',
        message: 'Sign-in link expired or invalid. Please try again.',
      }
    }

    return { ok: true, redirectTo: safeRedirect }
  })
