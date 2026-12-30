'use client'

import type { Session, User } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabase'

export async function getSession(): Promise<Session | null> {
  try {
    const supabase = await getSupabase()
    const { data } = await supabase.auth.getSession()
    return data.session ?? null
  } catch {
    return null
  }
}

export async function getUser(): Promise<User | null> {
  const session = await getSession()
  return session?.user ?? null
}

export async function signInWithGoogle(): Promise<string | null> {
  try {
    const supabase = await getSupabase()
    const redirectTo = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : undefined
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: redirectTo ? { redirectTo } : undefined,
    })
    if (error) return error.message
    return null
  } catch {
    return 'Could not start Google sign-in.'
  }
}

export async function signOut(): Promise<void> {
  try {
    const supabase = await getSupabase()
    await supabase.auth.signOut()
  } catch {
    // ignore
  }
}

export function userLabel(user: User | null): string {
  if (!user) return ''
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>
  const name = typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : ''
  return name || user.email || user.id.slice(0, 8)
}
