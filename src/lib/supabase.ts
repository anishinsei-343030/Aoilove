import type { SupabaseClient } from '@supabase/supabase-js'
import { supabasePublishableKey, supabaseUrl } from '@/lib/config'

// Lazily load supabase-js so pages that never touch the database (Home, Timeline, etc.)
// don't download or initialize Supabase + GoTrue in their initial bundle.
let clientPromise: Promise<SupabaseClient> | null = null

export function getSupabase(): Promise<SupabaseClient> {
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabasePublishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    )
    // Do not cache a rejected promise forever (e.g. offline chunk load) — allow a later retry.
    clientPromise.catch(() => {
      clientPromise = null
    })
  }
  return clientPromise
}
