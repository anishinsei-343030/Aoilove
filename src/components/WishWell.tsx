'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { celebrate } from '@/lib/celebrate'
import { getUser, installAuthDeepLink, signInWithGoogle, signOut, subscribeAuthChanges, userLabel } from '@/lib/auth'
import { useStore } from '@/store/useStore'
import { wishStatusCopy, type WishStatus } from '@/lib/wishStatus'
import type { User } from '@supabase/supabase-js'

const MAX_LENGTH = 300

export function WishWell({ onWishSent }: { onWishSent?: () => void }) {
  const [wish, setWish] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(false)
  const [offline, setOffline] = useState(false)
  const [sending, setSending] = useState(false)
  const [wishStatus, setWishStatus] = useState<WishStatus | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [authBusy, setAuthBusy] = useState(false)
  const addWish = useStore((s) => s.addWish)

  useEffect(() => {
    let mounted = true
    let removeDeepLink: (() => void) | undefined
    let unsubscribeAuth: (() => void) | undefined
    void subscribeAuthChanges((u) => { if (mounted) setUser(u) }).then((unsub) => {
      unsubscribeAuth = unsub
    })
    void installAuthDeepLink().then((remove) => {
      removeDeepLink = remove
      void getUser().then((u) => { if (mounted) setUser(u) })
    })
    return () => {
      mounted = false
      unsubscribeAuth?.()
      removeDeepLink?.()
    }
  }, [])

  const handleSend = async () => {
    const trimmed = wish.trim()
    if (trimmed.length < 3) {
      setError(true)
      return
    }
    setSending(true)
    setOffline(false)
    const saved = await addWish(trimmed)
    setSending(false)
    if (saved) {
      setWishStatus(saved)
      setSent(true)
      setOffline(false)
      onWishSent?.()
      celebrate({ particleCount: 80, spread: 70, origin: { y: 0.7 } })
    } else {
      setOffline(true)
    }
  }

  const handleGoogle = async () => {
    setAuthBusy(true)
    const err = await signInWithGoogle()
    setAuthBusy(false)
    if (err) setOffline(true)
  }

  const handleSignOut = async () => {
    setAuthBusy(true)
    await signOut()
    setUser(null)
    setAuthBusy(false)
  }

  return (
    <div className="my-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-text-primary/[0.04] to-transparent border border-text-primary/[0.06]">
      {!sent ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="bg-gradient-to-r from-starlight to-cyan bg-clip-text text-transparent font-heading text-lg mb-2">
            Cast your own wish into the universe 🌃
          </p>
          <p className="text-text-primary/30 text-sm mb-3">
            Write your wish
          </p>
          <div className="mb-5 flex flex-col items-center gap-2">
            {user ? (
              <>
                <p className="text-text-primary/45 text-xs">Signed in as {userLabel(user)} — your wish can be shared everywhere.</p>
                <button type="button" onClick={handleSignOut} disabled={authBusy} className="text-xs text-text-primary/35 underline underline-offset-2 hover:text-text-primary/60 transition-colors">
                  {authBusy ? 'Signing out…' : 'Sign out'}
                </button>
              </>
            ) : (
              <>
                <p className="text-text-primary/40 text-xs">Sign in with Google to see shared wishes and sync yours everywhere. Without sign-in, wishes stay only on this device.</p>
                <button type="button" onClick={handleGoogle} disabled={authBusy} className="px-4 py-2 rounded-lg border border-glass-border text-text-primary/70 text-xs hover:border-starlight/40 hover:text-starlight transition-colors">
                  {authBusy ? 'Opening Google…' : 'Sign in with Google'}
                </button>
              </>
            )}
          </div>
          <div className="relative w-full max-w-md mx-auto">
            <textarea
              value={wish}
              onChange={(e) => {
                setWish(e.target.value.slice(0, MAX_LENGTH))
                setError(false)
              }}
              placeholder="Dear universe, I wish for Aoi..."
              rows={3}
              maxLength={MAX_LENGTH}
              className={`w-full block bg-glass border ${
                error ? 'border-sakura-dark' : 'border-glass-border'
              } rounded-xl px-5 py-3 text-text-primary placeholder-text-primary/20 outline-none transition-all resize-none focus:border-starlight`}
            />
            <div
              className={`absolute bottom-3 right-3 text-xs transition-colors ${
                wish.length >= MAX_LENGTH
                  ? 'text-sakura-dark'
                  : wish.length > MAX_LENGTH * 0.8
                    ? 'text-amber-400/60'
                    : 'text-text-primary/25'
              }`}
            >
              {wish.length}/{MAX_LENGTH}
            </div>
          </div>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sakura-dark text-sm mt-2"
            >
              Write at least 3 characters for your wish ✨
            </motion.p>
          )}
          {offline && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-amber-400/70 text-sm mt-2"
            >
              Couldn&rsquo;t reach the stars right now. Signed-in wishes retry when you&rsquo;re back online; local wishes stay on this device. ✨
            </motion.p>
          )}
          <motion.button
            className="mt-4 px-8 py-3 rounded-xl bg-starlight/20 border border-starlight/40 text-starlight hover:bg-starlight/30 transition-all font-heading relative overflow-hidden"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSend}
            disabled={sending}
          >
            {sending ? (
              <span className="flex items-center gap-2">
                <motion.span
                  className="inline-block w-4 h-4 border-2 border-starlight/60 border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
                />
                Sending...
              </span>
            ) : (
              '✨ Send Wish'
            )}
          </motion.button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-6"
        >
          <motion.div
            className="text-4xl mb-3"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 0.6 }}
          >
            🌟
          </motion.div>
          <p className="text-starlight font-heading text-lg">
            {wishStatus ? wishStatusCopy(wishStatus) : 'Your wish has been cast into the stars'}
          </p>
          <p className="text-text-primary/30 text-sm mt-2">
            &ldquo;{wish.trim()}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setWish('')
              setSent(false)
              setWishStatus(null)
            }}
            className="mt-5 px-5 py-2 rounded-xl border border-starlight/30 text-starlight text-sm hover:bg-starlight/10 transition-colors"
          >
            Write another wish
          </button>
        </motion.div>
      )}
    </div>
  )
}
