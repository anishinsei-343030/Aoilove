'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  DEFAULT_MONITOR_INTERVAL,
  MONITOR_INTERVALS,
  clearMonitorPass,
  getStoredMonitorPass,
  mapsLinkFor,
  storeMonitorPass,
  type MonitorInterval,
  type MonitorLocation,
} from '@/lib/monitorApi'
import {
  fetchMonitorLocationsOwner,
  sendMonitorCommand,
  verifyMonitorPassphrase,
  type MonitorVerifyResult,
} from '@/lib/monitorClient'
import { formatTimestamp, ownerStatusNotice, unlockFailureNotice, type OwnerStatus } from '@/lib/manageUi'

function monitorUnlockNotice(result: MonitorVerifyResult): string | null {
  if (result === 'needs-sql') {
    return 'Monitor SQL is not installed yet — run supabase/monitor_locations.sql in the Supabase SQL Editor.'
  }
  return unlockFailureNotice(result)
}

export default function Monitor() {
  const [pass, setPass] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const passRef = useRef('')

  const [locations, setLocations] = useState<MonitorLocation[] | null>(null)
  const [locationsStatus, setLocationsStatus] = useState<OwnerStatus | 'loading'>('loading')
  const [selectedLabel, setSelectedLabel] = useState('')
  const [interval, setInterval] = useState<MonitorInterval>(DEFAULT_MONITOR_INTERVAL)
  const [busy, setBusy] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const lockRoom = useCallback((message: string | null = null) => {
    clearMonitorPass()
    passRef.current = ''
    setUnlocked(false)
    setPass('')
    setLocations(null)
    setLocationsStatus('loading')
    setError(message)
    setNotice(null)
  }, [])

  const loadLocations = useCallback(
    async (isActive: () => boolean = () => true) => {
      const result = await fetchMonitorLocationsOwner(passRef.current)
      if (!isActive()) return
      if (result.status === 'ok') {
        setLocations(result.items)
        setLocationsStatus('ok')
        return
      }
      setLocations(null)
      setLocationsStatus(result.status)
      if (result.status === 'wrong-pass') {
        lockRoom(ownerStatusNotice('wrong-pass'))
      }
    },
    [lockRoom]
  )

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      const stored = getStoredMonitorPass()
      if (!stored) {
        if (active) setAuthChecked(true)
        return
      }
      setPass(stored)
      passRef.current = stored
      void verifyMonitorPassphrase(stored).then((result) => {
        if (!active) return
        setAuthChecked(true)
        if (result === 'valid') {
          setUnlocked(true)
          return
        }
        if (result === 'invalid') {
          clearMonitorPass()
          passRef.current = ''
          setPass('')
        }
        setError(monitorUnlockNotice(result))
      })
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!unlocked) return
    let active = true
    void loadLocations(() => active)
    return () => {
      active = false
    }
  }, [unlocked, loadLocations])

  const labels = useMemo(
    () => Array.from(new Set(locations?.map((row) => row.device_label) ?? [])).sort(),
    [locations]
  )

  const visibleLocations = useMemo(
    () =>
      selectedLabel
        ? (locations ?? []).filter((row) => row.device_label === selectedLabel)
        : (locations ?? []),
    [locations, selectedLabel]
  )

  const handleUnlock = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const trimmed = pass.trim()
    const result = await verifyMonitorPassphrase(trimmed)
    setBusy(false)
    if (result === 'valid') {
      storeMonitorPass(trimmed)
      passRef.current = trimmed
      setUnlocked(true)
      return
    }
    setError(monitorUnlockNotice(result))
  }

  const handleRefresh = () => {
    setError(null)
    setNotice(null)
    setRefreshing(true)
    void loadLocations().finally(() => setRefreshing(false))
  }

  const applyCommand = async (action: 'start' | 'stop') => {
    if (!selectedLabel) return
    setBusy(true)
    setError(null)
    setNotice(null)
    const result = await sendMonitorCommand(passRef.current, selectedLabel, action, interval)
    setBusy(false)
    if (result === 'ok') {
      setNotice(action === 'start'
        ? `Sending every ${interval} min on ${selectedLabel} (applies on its next wake-up).`
        : `Stopped ${selectedLabel} (applies on its next wake-up).`)
      void loadLocations()
      return
    }
    if (result === 'wrong-pass') {
      lockRoom(ownerStatusNotice('wrong-pass'))
      return
    }
    setError(ownerStatusNotice(result))
  }

  return (
    <main className="min-h-screen px-6 pt-24 pb-24">
      <div className="max-w-2xl mx-auto">
        {!unlocked ? (
          <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-4xl bg-gradient-to-r from-starlight to-cyan bg-clip-text text-transparent py-2">
              Location monitor
            </h1>
            <p className="text-text-primary/40 text-sm mt-2">
              Enter the monitor passphrase
            </p>
          </div>
        ) : (
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl bg-gradient-to-r from-starlight to-cyan bg-clip-text text-transparent py-2">
                Location monitor
              </h1>
              <p className="text-text-primary/40 text-sm mt-2">
                Phones, intervals and last known locations
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm shrink-0">
              <Link href="/letter" className="text-starlight hover:text-starlight/70 transition-colors">
                Back to the letter
              </Link>
              <button
                onClick={() => lockRoom()}
                className="text-text-primary/40 hover:text-text-primary/70 transition-colors"
              >
                Lock
              </button>
            </div>
          </div>
        )}

        {!authChecked ? (
          <p className="text-center text-text-primary/40 text-sm">Checking…</p>
        ) : !unlocked ? (
          <form onSubmit={handleUnlock} className="rounded-2xl border border-glass-border bg-glass p-6 space-y-4">
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="Monitor passphrase"
              autoComplete="off"
              className="w-full rounded-xl border border-glass-border bg-deep-space/60 px-4 py-3 text-sm text-text-primary placeholder-text-primary/25 outline-none focus:border-starlight"
            />
            <button
              type="submit"
              disabled={busy || !pass.trim()}
              className="w-full rounded-xl border border-starlight/40 px-4 py-2.5 text-sm text-starlight hover:bg-starlight/10 disabled:opacity-40 transition-colors"
            >
              {busy ? 'Unlocking…' : 'Unlock'}
            </button>
            {error && <p className="text-sakura-dark text-sm">{error}</p>}
            <Link
              href="/letter"
              className="mt-1 block text-center text-sm text-text-primary/40 hover:text-starlight transition-colors"
            >
              ← Back to Letter
            </Link>
          </form>
        ) : (
          <div className="space-y-6">
            {error && <p className="text-sakura-dark text-sm">{error}</p>}
            {notice && <p className="text-starlight text-sm">{notice}</p>}

            <section className="rounded-2xl border border-glass-border bg-glass p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-heading text-text-primary/70">Phones</h2>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="text-xs text-starlight/70 hover:text-starlight disabled:opacity-40"
                >
                  {refreshing ? 'Refreshing…' : 'Refresh'}
                </button>
              </div>
              {locationsStatus === 'loading' && (
                <p className="text-sm text-text-primary/40">Loading locations…</p>
              )}
              {locationsStatus !== 'loading' && locationsStatus !== 'ok' && (
                <p className="text-sm text-sakura-dark">{ownerStatusNotice(locationsStatus)}</p>
              )}
              {locationsStatus === 'ok' && labels.length === 0 && (
                <p className="text-sm text-text-primary/40">No locations yet. On the tracked phone, set Location to “Allow all the time” in Settings; the background alarm starts on its own (default 5 min).</p>
              )}
              {labels.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLabel('')}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      selectedLabel === ''
                        ? 'border-starlight/60 text-starlight bg-starlight/10'
                        : 'border-glass-border text-text-primary/50 hover:text-text-primary/80'
                    }`}
                  >
                    All phones
                  </button>
                  {labels.map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setSelectedLabel(label)}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        selectedLabel === label
                          ? 'border-starlight/60 text-starlight bg-starlight/10'
                          : 'border-glass-border text-text-primary/50 hover:text-text-primary/80'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {selectedLabel && (
              <section className="rounded-2xl border border-glass-border bg-glass p-5 space-y-4">
                <h2 className="text-sm font-heading text-text-primary/70">Control {selectedLabel}</h2>
                <div>
                  <p className="text-xs text-text-primary/40 mb-2">Send location every</p>
                  <div className="flex gap-2">
                    {MONITOR_INTERVALS.map((minutes) => (
                      <button
                        key={minutes}
                        type="button"
                        onClick={() => setInterval(minutes)}
                        className={`rounded-lg border px-4 py-1.5 text-xs transition-colors ${
                          interval === minutes
                            ? 'border-starlight/60 text-starlight bg-starlight/10'
                            : 'border-glass-border text-text-primary/50 hover:text-text-primary/80'
                        }`}
                      >
                        {minutes} min
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void applyCommand('start')}
                    className="rounded-lg border border-starlight/40 px-4 py-2 text-xs text-starlight hover:bg-starlight/10 disabled:opacity-40"
                  >
                    Turn on / apply interval
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void applyCommand('stop')}
                    className="rounded-lg border border-sakura-dark/40 px-4 py-2 text-xs text-sakura hover:bg-sakura-dark/10 disabled:opacity-40"
                  >
                    Turn off
                  </button>
                </div>
                <p className="text-xs text-text-primary/30">
                  Changes apply when this phone next wakes up (up to one interval later, at most 60 min).
                </p>
              </section>
            )}

            <section className="space-y-2">
              <h2 className="text-sm font-heading text-text-primary/70">Last known locations</h2>
              {visibleLocations.length === 0 ? (
                <p className="text-sm text-text-primary/40">No location recorded for this selection yet.</p>
              ) : (
                visibleLocations.map((row) => (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-glass-border bg-glass p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-text-primary/50">
                      <span className="text-starlight">{row.device_label}</span>
                      <span>{formatTimestamp(row.created_at)}</span>
                    </div>
                    <p className="text-sm text-text-primary/80 mt-2 font-mono">
                      {row.lat.toFixed(4)}, {row.lng.toFixed(4)}
                    </p>
                    <p className="text-xs text-text-primary/40 mt-1">
                      {row.accuracy_m === null ? 'Accuracy unknown' : `Accuracy ±${Math.round(row.accuracy_m)} m`}
                    </p>
                    <a
                      href={mapsLinkFor(row.lat, row.lng)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-3 text-xs text-starlight underline underline-offset-2 hover:text-cyan"
                    >
                      Open in Maps
                    </a>
                  </motion.div>
                ))
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
