'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  clearPass,
  deleteLetterReplyOwner,
  deleteWish,
  fetchDiagnosticsOwner,
  fetchLetterRepliesOwner,
  fetchWishes,
  getStoredPass,
  storePass,
  subscribeWishes,
  verifyOwnerPassphrase,
  type DeleteResult,
  type DiagnosticRow,
  type LetterReply,
} from '@/lib/moderation'
import type { Wish } from '@/store/useStore'
import { reportDiagnostic } from '@/lib/diagnostics'
import { formatTimestamp, ownerStatusNotice, unlockFailureNotice, type OwnerStatus } from '@/lib/manageUi'

type Tab = 'wishes' | 'replies' | 'diagnostics'

export default function Manage() {
  // Start locked and empty on both server and client; verify any stored pass on mount.
  const [pass, setPass] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const passRef = useRef('')

  const [tab, setTab] = useState<Tab>('wishes')
  const [refreshingTab, setRefreshingTab] = useState<Tab | null>(null)

  const [wishes, setWishes] = useState<Wish[] | null>(null)
  const [wishesError, setWishesError] = useState<string | null>(null)
  const [replies, setReplies] = useState<LetterReply[] | null>(null)
  const [repliesStatus, setRepliesStatus] = useState<OwnerStatus | 'loading'>('loading')
  const [diagnostics, setDiagnostics] = useState<DiagnosticRow[] | null>(null)
  const [diagnosticsStatus, setDiagnosticsStatus] = useState<OwnerStatus | 'loading'>('loading')

  const [busy, setBusy] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletingReplyId, setDeletingReplyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const lockRoom = useCallback((message: string | null = null) => {
    clearPass()
    passRef.current = ''
    setUnlocked(false)
    setPass('')
    setWishes(null)
    setWishesError(null)
    setReplies(null)
    setRepliesStatus('loading')
    setDiagnostics(null)
    setDiagnosticsStatus('loading')
    setError(message)
    setNotice(null)
  }, [])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      const stored = getStoredPass()
      if (!stored) {
        if (active) setAuthChecked(true)
        return
      }
      setPass(stored)
      passRef.current = stored
      void verifyOwnerPassphrase(stored).then((result) => {
        if (!active) return
        setAuthChecked(true)
        if (result === 'valid') {
          setUnlocked(true)
          return
        }
        if (result === 'invalid') {
          clearPass()
          passRef.current = ''
          setPass('')
        }
        setError(unlockFailureNotice(result))
      })
    })
    return () => {
      active = false
    }
  }, [])

  const loadWishes = useCallback(
    async (isActive: () => boolean = () => true) => {
      try {
        const rows = await fetchWishes()
        if (!isActive()) return
        setWishes(rows)
        setWishesError(null)
      } catch {
        if (!isActive()) return
        setWishesError('Could not load wishes right now — the jar may still have wishes in it.')
        void reportDiagnostic('wishes-fetch-fail', 'manage')
      }
    },
    []
  )

  useEffect(() => {
    if (!unlocked) return
    let active = true
    void Promise.resolve().then(() => loadWishes(() => active))
    const unsub = subscribeWishes(() => {
      void loadWishes(() => active)
    })
    const poll = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      void loadWishes(() => active)
    }, 15000)
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      void loadWishes(() => active)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      unsub()
      window.clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [unlocked, loadWishes])

  const loadReplies = useCallback(async () => {
    setRepliesStatus('loading')
    const result = await fetchLetterRepliesOwner(passRef.current)
    if (result.status === 'ok') {
      setReplies(result.items)
      setRepliesStatus('ok')
      return
    }
    setReplies(null)
    setRepliesStatus(result.status)
    if (result.status === 'wrong-pass') {
      lockRoom(ownerStatusNotice('wrong-pass'))
    }
  }, [lockRoom])

  const loadDiagnostics = useCallback(async () => {
    setDiagnosticsStatus('loading')
    const result = await fetchDiagnosticsOwner(passRef.current)
    if (result.status === 'ok') {
      setDiagnostics(result.items)
      setDiagnosticsStatus('ok')
      return
    }
    setDiagnostics(null)
    setDiagnosticsStatus(result.status)
    if (result.status === 'wrong-pass') {
      lockRoom(ownerStatusNotice('wrong-pass'))
    }
  }, [lockRoom])

  useEffect(() => {
    if (!unlocked) return
    void Promise.resolve().then(() => {
      if (tab === 'replies') void loadReplies()
      if (tab === 'diagnostics') void loadDiagnostics()
    })
  }, [unlocked, tab, loadReplies, loadDiagnostics])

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
    if (result !== 'valid') {
      setError(unlockFailureNotice(result))
      return
    }
    storePass(trimmed)
    passRef.current = trimmed
    setPass(trimmed)
    setUnlocked(true)
    setAuthChecked(true)
    setNotice(null)
  }

  const handleDeleteWish = async (wish: Wish) => {
    if (!window.confirm(`Delete this wish forever?\n\n"${wish.text}"`)) return
    setDeletingId(wish.id)
    setError(null)
    setNotice(null)
    const result: DeleteResult = await deleteWish(wish.id, passRef.current)
    setDeletingId(null)
    if (result === 'deleted') {
      setWishes((rows) => (rows ?? []).filter((x) => x.id !== wish.id))
      setNotice('Wish removed.')
    } else if (result === 'wrong-pass') {
      lockRoom('Passphrase not accepted — check capitals and spaces, then retry.')
    } else {
      setError('Connection lost — the wish is still in the jar. Try again.')
      void reportDiagnostic('rpc-delete-fail', 'delete wish')
    }
  }

  const handleDeleteReply = async (reply: LetterReply) => {
    if (!window.confirm(`Delete this reply forever?\n\n"${reply.text}"`)) return
    setDeletingReplyId(reply.id)
    setError(null)
    setNotice(null)
    const result: DeleteResult = await deleteLetterReplyOwner(reply.id, passRef.current)
    setDeletingReplyId(null)
    if (result === 'deleted') {
      setReplies((rows) => (rows ?? []).filter((x) => x.id !== reply.id))
      setNotice('Reply removed.')
    } else if (result === 'wrong-pass') {
      lockRoom('Passphrase not accepted — check capitals and spaces, then retry.')
    } else {
      setError('Connection lost — the reply is still there. Try again.')
      void reportDiagnostic('rpc-delete-fail', 'delete letter reply')
    }
  }

  const handleRefresh = () => {
    setError(null)
    setNotice(null)
    setRefreshingTab(tab)
    const done = () => setRefreshingTab((current) => (current === tab ? null : current))
    if (tab === 'wishes') {
      void loadWishes().finally(done)
    } else if (tab === 'replies') {
      void loadReplies().finally(done)
    } else {
      void loadDiagnostics().finally(done)
    }
  }

  const statusText = (status: OwnerStatus | 'loading') =>
    status === 'loading' ? 'Loading…' : ownerStatusNotice(status)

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
            disabled={busy || !authChecked}
            className="mt-4 w-full px-8 py-3 rounded-xl bg-starlight/20 border border-starlight/40 text-starlight hover:bg-starlight/30 transition-all font-heading disabled:opacity-50"
          >
            {busy ? 'Checking…' : 'Unlock the room'}
          </button>
          <Link
            href="/wishes"
            className="mt-5 block text-center text-sm text-text-primary/40 hover:text-starlight transition-colors"
          >
            ← Back to Wishes
          </Link>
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
                onClick={() => lockRoom()}
                className="text-text-primary/40 hover:text-text-primary/70 transition-colors"
              >
                Lock
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mb-4 border-b border-text-primary/10">
            <div className="flex gap-1">
              {([
                ['wishes', 'Wishes'],
                ['replies', 'Letter replies'],
                ['diagnostics', 'Diagnostics'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key)
                    setError(null)
                    setNotice(null)
                  }}
                  aria-current={tab === key ? 'page' : undefined}
                  className={`px-3 py-2 text-sm transition-colors ${
                    tab === key
                      ? 'text-starlight border-b-2 border-starlight'
                      : 'text-text-primary/45 hover:text-text-primary/75'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshingTab === tab}
              className="text-xs text-text-primary/50 hover:text-starlight transition-colors disabled:opacity-40 mb-1"
            >
              {refreshingTab === tab ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {notice && <p className="text-starlight text-sm mb-3">{notice}</p>}
          {error && <p className="text-sakura-dark text-sm mb-3">{error}</p>}

          {tab === 'wishes' && (
            <>
              {wishesError && (
                <p className="text-sakura-dark text-sm mb-3">{wishesError}</p>
              )}
              {wishes === null && !wishesError && (
                <p className="text-text-primary/40 text-sm mb-3">Loading…</p>
              )}
              {wishes !== null &&
                (wishes.length === 0 && !wishesError ? (
                  <div className="p-8 text-center rounded-2xl bg-gradient-to-b from-text-primary/[0.04] to-transparent border border-text-primary/[0.06]">
                    <p className="text-3xl mb-2">🫙</p>
                    <p className="text-text-primary/50 text-sm">
                      The jar is empty — wishes cast here will appear.
                    </p>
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
                            <p className="text-text-primary/80 text-sm leading-relaxed break-words">
                              {wish.text}
                            </p>
                            <p className="text-text-primary/25 text-xs mt-1">
                              {formatTimestamp(wish.created_at)}{wish.user_name ? ` · ${wish.user_name}` : ' · anonymous/local'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteWish(wish)}
                            disabled={deletingId === wish.id}
                            className="shrink-0 px-3 py-1.5 rounded-lg text-xs border border-sakura-dark/50 text-sakura hover:bg-sakura/10 transition-all disabled:opacity-50"
                          >
                            {deletingId === wish.id ? '…' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
            </>
          )}

          {tab === 'replies' && (
            <>
              {statusText(repliesStatus) && repliesStatus !== 'ok' && (
                <p className="text-sakura-dark text-sm mb-3">{statusText(repliesStatus)}</p>
              )}
              {repliesStatus === 'ok' && replies?.length === 0 && (
                <div className="p-8 text-center rounded-2xl border border-text-primary/[0.06]">
                  <p className="text-text-primary/50 text-sm">No letter replies yet.</p>
                </div>
              )}
              {replies && replies.length > 0 && (
                <div className="space-y-3">
                  {replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="p-4 rounded-xl bg-glass border border-glass-border"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-text-primary/80 text-sm leading-relaxed break-words">
                            {reply.text}
                          </p>
                          <p className="text-text-primary/25 text-xs mt-1">
                            {formatTimestamp(reply.created_at)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteReply(reply)}
                          disabled={deletingReplyId === reply.id}
                          className="shrink-0 px-3 py-1.5 rounded-lg text-xs border border-sakura-dark/50 text-sakura hover:bg-sakura/10 transition-all disabled:opacity-50"
                        >
                          {deletingReplyId === reply.id ? '…' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'diagnostics' && (
            <>
              {statusText(diagnosticsStatus) && diagnosticsStatus !== 'ok' && (
                <p className="text-sakura-dark text-sm mb-3">{statusText(diagnosticsStatus)}</p>
              )}
              {diagnosticsStatus === 'ok' && diagnostics?.length === 0 && (
                <div className="p-8 text-center rounded-2xl border border-text-primary/[0.06]">
                  <p className="text-text-primary/50 text-sm">No diagnostic events recorded.</p>
                </div>
              )}
              {diagnostics && diagnostics.length > 0 && (
                <div className="space-y-2">
                  {diagnostics.map((row) => (
                    <div
                      key={row.id}
                      className="p-3 rounded-xl bg-glass border border-glass-border text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 text-text-primary/60">
                        <span className="font-medium text-starlight">{row.kind}</span>
                        <span>{formatTimestamp(row.created_at)}</span>
                      </div>
                      {row.note && (
                        <p className="text-text-primary/70 mt-1 break-words">{row.note}</p>
                      )}
                      {row.sw && (
                        <p className="text-text-primary/30 mt-1">sw: {row.sw}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </main>
  )
}
