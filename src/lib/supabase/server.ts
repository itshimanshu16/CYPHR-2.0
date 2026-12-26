import { createServerClient } from '@supabase/ssr'
import { getCookies, setCookie, setResponseHeader } from '@tanstack/react-start/server'
import { getSupabasePublicConfig } from '@/lib/env'
import type { Database } from '@/lib/supabase/database.types'

/**
 * Server-side Supabase client wired to TanStack Start request/response cookies.
 * Always verify authenticated identity using `supabase.auth.getUser()`, never `getSession()` alone.
 */
export function createSupabaseServerClient() {
  const config = getSupabasePublicConfig()
  if (!config) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  }

  return createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return Object.entries(getCookies()).map(([name, value]) => ({
          name,
          value,
        }))
      },
      setAll(cookies, headers) {
        for (const { name, value, options } of cookies) {
          setCookie(name, value, options)
        }
        for (const [name, value] of Object.entries(headers)) {
          setResponseHeader(name, value)
        }
      },
    },
  })
}
