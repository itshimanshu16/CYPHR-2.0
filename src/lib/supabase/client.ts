import { createBrowserClient } from '@supabase/ssr'
import { getSupabasePublicConfig } from '@/lib/env'
import type { Database } from '@/lib/supabase/database.types'

/**
 * Browser Supabase client using only the public publishable key.
 * Never trust client-side state for authorization or admin access.
 */
export function createSupabaseBrowserClient() {
  const config = getSupabasePublicConfig()
  if (!config) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.',
    )
  }

  return createBrowserClient<Database>(config.url, config.publishableKey)
}
