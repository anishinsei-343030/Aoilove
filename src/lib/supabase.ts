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

// Owner RPCs are granted to anon only (see supabase/full_owner_setup.sql).
// A session-free client keeps them callable even when a Google account is signed in.
let ownerClientPromise: Promise<SupabaseClient> | null = null

export function getOwnerSupabase(): Promise<SupabaseClient> {
  if (!ownerClientPromise) {
    ownerClientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabasePublishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    )
    ownerClientPromise.catch(() => {
      ownerClientPromise = null
    })
  }
  return ownerClientPromise
}
