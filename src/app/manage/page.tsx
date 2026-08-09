'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  clearPass,
  deleteWish,
  fetchWishes,
  getStoredPass,
  storePass,
  subscribeWishes,
  verifyOwnerPassphrase,
} from '@/lib/moderation'
import type { Wish } from '@/store/useStore'
import { reportDiagnostic } from '@/lib/diagnostics'

export default function Manage() {
  const [pass, setPass] = useState(() => getStoredPass())
  const [unlocked, setUnlocked] = useState(() => getStoredPass().length > 0)
  const [wishes, setWishes] = useState<Wish[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      void reportDiagnostic('pageerror', e.message)
    }
    const onRejection = (e: PromiseRejectionEvent) => {
      void reportDiagnostic('pageerror', String(e.reason))
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  useEffect(() => {
    if (!unlocked) return
    let active = true
    fetchWishes()
      .then((w) => {
        if (active) setWishes(w)
      })
      .catch(() => {
        if (active) {
          setError('Could not load wishes.')
          void reportDiagnostic('wishes-fetch-fail', 'initial load')
        }
      })
    const unsub = subscribeWishes(() => {
      fetchWishes()
        .then((w) => setWishes(w))
        .catch(() => setError('Could not load wishes.'))
    })
    const poll = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      fetchWishes()
        .then((w) => setWishes(w))
        .catch(() => undefined)
    }, 15000)
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      void fetchWishes()
        .then((w) => setWishes(w))
        .catch(() => undefined)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      unsub()
      window.clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [unlocked])

  const handleUnlock = async () => {
    const trimmed = pass.trim()
    if (trimmed.length < 3) {
      setError('Enter the owner passphrase to open the management room.')
      return
    }
    setBusy(true)
    setError(null)
    const result = await verifyOwnerPassphrase(trimmed)
    setBusy(false)
    if (result === 'invalid') {
      setError('Passphrase not accepted — check capitals and spaces, then try again.')
      return
    }
    storePass(trimmed)
    setUnlocked(true)
  }

  const handleLock = () => {
    clearPass()
    setUnlocked(false)
    setPass('')
    setWishes(null)
  }

  const handleDelete = async (wish: Wish) => {
    if (!window.confirm(`Delete this wish forever?\n\n"${wish.text}"`)) return
    setBusy(true)
    setError(null)
    setNotice(null)
    const result = await deleteWish(wish.id, getStoredPass())
    setBusy(false)
    if (result === 'deleted') {
      setWishes((w) => (w ?? []).filter((x) => x.id !== wish.id))
      setNotice('Wish removed.')
    } else if (result === 'wrong-pass') {
      setError('Passphrase not accepted — check capitals and spaces, then retry.')
    } else {
      setError('Connection lost — the wish is still in the jar. Try again.')
      void reportDiagnostic('rpc-delete-fail', 'delete wish')
    }
  }

  return (
    <main className="relative z-10 min-h-screen">
      <div className="pt-16 pb-4 text-center px-6">
        <motion.h1
          className="text-2xl sm:text-3xl bg-gradient-to-r from-cyan to-starlight bg-clip-text text-transparent py-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Wishes for You
        </motion.h1>
        <p className="text-text-primary/40 text-sm mt-1">owner view</p>
      </div>

      {!unlocked ? (
        <motion.div
          className="max-w-sm mx-auto px-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <input
            type="password"
            value={pass}
            onChange={(e) => {
              setPass(e.target.value)
              setError(null)
            }}
            placeholder="Owner passphrase"
            autoComplete="off"
            className="w-full block bg-glass border border-glass-border rounded-xl px-5 py-3 text-text-primary placeholder-text-primary/25 outline-none transition-all focus:border-starlight"
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleUnlock()
            }}
          />
          {error && <p className="text-sakura-dark text-sm mt-2">{error}</p>}
          <button
            onClick={() => void handleUnlock()}
            disabled={busy}
            className="mt-4 w-full px-8 py-3 rounded-xl bg-starlight/20 border border-starlight/40 text-starlight hover:bg-starlight/30 transition-all font-heading disabled:opacity-50"
          >
            {busy ? 'Checking…' : 'Unlock the room'}
          </button>
        </motion.div>
      ) : (
        <div className="max-w-2xl mx-auto px-6 pb-16">
          <div className="flex items-center justify-between mb-4">
            <p className="text-text-primary/50 text-sm">
              {wishes === null ? '…' : `${wishes.length} wish${wishes.length === 1 ? '' : 'es'} in the jar`}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-starlight hover:text-starlight/70 transition-colors">
                Back to the site
              </Link>
              <button
                onClick={handleLock}
                className="text-text-primary/40 hover:text-text-primary/70 transition-colors"
              >
                Lock
              </button>
            </div>
          </div>

          {notice && <p className="text-starlight text-sm mb-3">{notice}</p>}
          {error && <p className="text-sakura-dark text-sm mb-3">{error}</p>}
          {wishes === null && <p className="text-text-primary/40 text-sm mb-3">Loading…</p>}

          {wishes !== null &&
            (wishes.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-gradient-to-b from-text-primary/[0.04] to-transparent border border-text-primary/[0.06]">
                <p className="text-3xl mb-2">🫙</p>
                <p className="text-text-primary/50 text-sm">The jar is empty — wishes cast here will appear.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {wishes.map((wish) => (
                  <div
                    key={wish.id}
                    className="p-4 rounded-xl bg-gradient-to-br from-starlight/[0.08] to-rose-400/[0.06] border border-starlight/15"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-lg mt-0.5">💭</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-text-primary/80 text-sm leading-relaxed break-words">{wish.text}</p>
                        <p className="text-text-primary/25 text-xs mt-1">
                          {new Date(wish.created_at).toLocaleString()}
                        </p>
                      </div>
<button
            onClick={() => void handleDelete(wish)}
            disabled={busy}
            className="shrink-0 px-3 py-1.5 rounded-lg text-xs border border-sakura-dark/50 text-sakura hover:bg-sakura/10 transition-all disabled:opacity-50"
          >
            {busy ? '…' : 'Delete'}
          </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
        </div>
      )}
    </main>
  )
}