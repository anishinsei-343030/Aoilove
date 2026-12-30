'use client'

import type { Session, User } from '@supabase/supabase-js'
import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { getSupabase } from '@/lib/supabase'

const ANDROID_CALLBACK = 'com.foraoi.app://auth/callback'

function isNativeApp(): boolean {
  return typeof window !== 'undefined' && (/Capacitor/.test(navigator.userAgent) || window.location.protocol === 'https:' && window.location.hostname === 'localhost')
}

export async function installAuthDeepLink(): Promise<() => void> {
  if (!isNativeApp()) return () => {}
  const supabase = await getSupabase()
  const handle = await App.addListener('appUrlOpen', async (event) => {
    if (!event.url.startsWith(ANDROID_CALLBACK)) return
    await Browser.close().catch(() => {})
    const hashIndex = event.url.indexOf('#')
    if (hashIndex < 0) return
    const params = new URLSearchParams(event.url.slice(hashIndex + 1))
    const accessToken = params.get('access_token')
    const refreshToken = params.get('refresh_token')
    if (!accessToken || !refreshToken) return
    await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
  })
  return () => handle.remove()
}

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
    const redirectTo = isNativeApp()
      ? ANDROID_CALLBACK
      : typeof window !== 'undefined'
        ? window.location.origin + window.location.pathname
        : undefined
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: isNativeApp() },
    })
    if (error) return error.message
    if (isNativeApp() && data?.url) {
      await Browser.open({ url: data.url })
    }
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
