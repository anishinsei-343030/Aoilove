'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'

export default function AuthCallback() {
  const router = useRouter()
  const [message, setMessage] = useState('Signing you in…')

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const supabase = await getSupabase()
        const { data } = await supabase.auth.getSession()
        if (!active) return
        if (!data.session) setMessage('Sign-in did not complete. Returning to Wishes…')
        router.replace('/wishes/')
      } catch {
        if (!active) return
        setMessage('Sign-in did not complete. Returning to Wishes…')
        router.replace('/wishes/')
      }
    })()
    return () => {
      active = false
    }
  }, [router])

  return (
    <main className="relative z-10 min-h-screen flex items-center justify-center px-6 text-center">
      <p className="text-text-primary/60 text-sm">{message}</p>
    </main>
  )
}
