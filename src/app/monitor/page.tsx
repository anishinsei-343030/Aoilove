'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  DEFAULT_MONITOR_INTERVAL,
  MONITOR_INTERVALS,
  clearMonitorPass,
  displayMonitorName,
  formatMonitorTime,
  getStoredMonitorPass,
  isLowAccuracyFix,
  isStaleFix,
  mapsLinkFor,
  monitorLabelsFrom,
  relativeMonitorTime,
  shareTextFor,
  storeMonitorPass,
  type MonitorAction,
  type MonitorCommand,
  type MonitorInterval,
  type MonitorLocation,
} from '@/lib/monitorApi'
import {
  clearMonitorLocationsOwner,
  deleteMonitorLocationOwner,
  fetchMonitorCommandsOwner,
  fetchMonitorLocationsOwner,
  fetchMonitorNicknamesOwner,
  sendMonitorCommand,
  setMonitorNicknameOwner,
  verifyMonitorPassphrase,
  type MonitorVerifyResult,
  type MonitorWriteResult,
} from '@/lib/monitorClient'
import { ownerStatusNotice, unlockFailureNotice, type OwnerStatus } from '@/lib/manageUi'

const AUTO_REFRESH_MS = 30000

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
  const [commands, setCommands] = useState<MonitorCommand[]>([])
  const [nicknames, setNicknames] = useState<Record<string, string>>({})
  const [selectedLabel, setSelectedLabel] = useState('')
  const [interval, setInterval] = useState<Exclude<MonitorInterval, 1>>(DEFAULT_MONITOR_INTERVAL)
  const [nicknameDrafts, setNicknameDrafts] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const lockRoom = useCallback((message: string | null = null) => {
    clearMonitorPass()
    passRef.current = ''
    setUnlocked(false)
    setPass('')
    setLocations(null)
    setLocationsStatus('loading')
    setCommands([])
    setNicknames({})
    setError(message)
    setNotice(null)
  }, [])

  const loadData = useCallback(
    async (isActive: () => boolean = () => true) => {
      const currentPass = passRef.current
      const [locResult, cmdResult, nickResult] = await Promise.all([
        fetchMonitorLocationsOwner(currentPass),
        fetchMonitorCommandsOwner(currentPass),
        fetchMonitorNicknamesOwner(currentPass),
      ])
      if (!isActive()) return
      for (const status of [locResult.status, cmdResult.status, nickResult.status]) {
        if (status === 'wrong-pass') {
          lockRoom(ownerStatusNotice('wrong-pass'))
          return
        }
      }
      if (locResult.status === 'ok') {
        setLocations(locResult.items)
        setLocationsStatus('ok')
      } else {
        setLocations(null)
        setLocationsStatus(locResult.status)
      }
      if (cmdResult.status === 'ok') setCommands(cmdResult.items)
      if (nickResult.status === 'ok') {
        setNicknames(Object.fromEntries(nickResult.items.map((n) => [n.device_label, n.nickname])))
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
    void loadData(() => active)
    return () => {
      active = false
    }
  }, [unlocked, loadData])

  useEffect(() => {
    if (!unlocked) return
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
      void loadData()
    }, AUTO_REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [unlocked, loadData])

  const nicknameInput = selectedLabel
    ? (nicknameDrafts[selectedLabel] ?? nicknames[selectedLabel] ?? '')
    : ''

  const labels = useMemo(
    () => monitorLabelsFrom(locations, commands, nicknames),
    [locations, commands, nicknames]
  )

  const visibleLocations = useMemo(
    () =>
      selectedLabel
        ? (locations ?? []).filter((row) => row.device_label === selectedLabel)
        : (locations ?? []),
    [locations, selectedLabel]
  )

  const derived = useMemo(() => {
    const intervalByLabel: Record<string, MonitorInterval> = {}
    const liveByLabel: Record<string, boolean> = {}
    const locateByLabel: Record<string, boolean> = {}
    for (const command of commands) {
      if (intervalByLabel[command.device_label] === undefined
          && (command.action === 'start' || command.action === 'stop')) {
        intervalByLabel[command.device_label] = command.action === 'start'
          ? command.interval_minutes
          : DEFAULT_MONITOR_INTERVAL
        liveByLabel[command.device_label] = command.action === 'start' && command.interval_minutes === 1
      }
      if (locateByLabel[command.device_label] === undefined
          && (command.action === 'locate_now' || command.action === 'locate_off')) {
        locateByLabel[command.device_label] = command.action === 'locate_now'
      }
    }
    return { intervalByLabel, liveByLabel, locateByLabel }
  }, [commands])

  const latestFixIds = useMemo(() => {
    const seen = new Set<string>()
    return new Set(
      (locations ?? []).filter((row) => {
        if (seen.has(row.device_label)) return false
        seen.add(row.device_label)
        return true
      }).map((row) => row.id)
    )
  }, [locations])

  const intervalFor = (label: string): MonitorInterval =>
    derived.intervalByLabel[label] ?? DEFAULT_MONITOR_INTERVAL

  const runWrite = async (fn: () => Promise<MonitorWriteResult>, success: string) => {
    setBusy(true)
    setError(null)
    setNotice(null)
    const result = await fn()
    setBusy(false)
    if (result === 'ok') {
      setNotice(success)
      void loadData()
      return
    }
    if (result === 'wrong-pass') {
      lockRoom(ownerStatusNotice('wrong-pass'))
      return
    }
    setError(ownerStatusNotice(result))
  }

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
    setNowMs(Date.now())
    setRefreshing(true)
    void loadData().finally(() => setRefreshing(false))
  }

  const applyCommand = (action: MonitorAction, minutes: MonitorInterval = interval) => {
    if (!selectedLabel) return
    const label = selectedLabel
    const message = action === 'locate_now'
      ? `Locate now is on for ${displayMonitorName(label, nicknames)} (fresh fix on each wake-up until turned off).`
      : action === 'locate_off'
        ? `Locate now is off for ${displayMonitorName(label, nicknames)}.`
        : action === 'stop'
          ? `Stopped ${displayMonitorName(label, nicknames)} (applies on its next wake-up).`
          : minutes === 1
            ? `Live tracking (1 min) on for ${displayMonitorName(label, nicknames)} (applies on its next wake-up).`
            : `Sending every ${minutes} min on ${displayMonitorName(label, nicknames)} (applies on its next wake-up).`
    void runWrite(
      () => sendMonitorCommand(passRef.current, label, action, minutes),
      message
    )
  }

  const saveNickname = () => {
    if (!selectedLabel) return
    const label = selectedLabel
    const value = nicknameInput
    void runWrite(
      () => setMonitorNicknameOwner(passRef.current, label, value),
      value.trim() ? `Renamed ${label}.` : `Removed nickname for ${label}.`
    ).then(() => {
      setNicknameDrafts((drafts) => {
        const next = { ...drafts }
        delete next[label]
        return next
      })
    })
  }

  const deleteOne = (id: number) => {
    if (!window.confirm('Delete this location entry?')) return
    void runWrite(
      () => deleteMonitorLocationOwner(passRef.current, id),
      'Location entry deleted.'
    )
  }

  const clearHistory = (label?: string) => {
    const scope = label ? displayMonitorName(label, nicknames) : 'all phones'
    if (!window.confirm(`Clear ${scope} location history? This cannot be undone.`)) return
    void runWrite(
      () => clearMonitorLocationsOwner(passRef.current, label),
      `Cleared location history for ${scope}.`
    )
  }

  const copyPoint = async (row: MonitorLocation) => {
    try {
      await navigator.clipboard.writeText(shareTextFor(row))
      setNotice('Copied location.')
    } catch {
      setError('Could not copy — clipboard is unavailable.')
    }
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
                <div className="flex items-center gap-3 text-xs">
                  {labels.length > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => clearHistory()}
                      className="text-sakura hover:text-sakura-dark disabled:opacity-40"
                    >
                      Clear all history
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="text-starlight/70 hover:text-starlight disabled:opacity-40"
                  >
                    {refreshing ? 'Refreshing…' : 'Refresh'}
                  </button>
                </div>
              </div>
              {locationsStatus === 'loading' && (
                <p className="text-sm text-text-primary/40">Loading locations…</p>
              )}
              {locationsStatus !== 'loading' && locationsStatus !== 'ok' && (
                <p className="text-sm text-sakura-dark">{ownerStatusNotice(locationsStatus)}</p>
              )}
              {locationsStatus === 'ok' && (locations ?? []).length === 0 && (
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
                      {displayMonitorName(label, nicknames)}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {selectedLabel && (
              <section className="rounded-2xl border border-glass-border bg-glass p-5 space-y-4">
                <h2 className="text-sm font-heading text-text-primary/70">
                  Control {displayMonitorName(selectedLabel, nicknames)}
                </h2>

                <div className="space-y-2">
                  <p className="text-xs text-text-primary/40">Nickname</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nicknameInput}
                      onChange={(e) => setNicknameDrafts((drafts) => ({ ...drafts, [selectedLabel]: e.target.value }))}
                      placeholder="Optional nickname"
                      maxLength={40}
                      className="flex-1 min-w-0 rounded-lg border border-glass-border bg-deep-space/60 px-3 py-1.5 text-xs text-text-primary placeholder-text-primary/25 outline-none focus:border-starlight"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={saveNickname}
                      className="rounded-lg border border-glass-border px-3 py-1.5 text-xs text-starlight hover:bg-starlight/10 disabled:opacity-40"
                    >
                      Save
                    </button>
                  </div>
                </div>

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

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void applyCommand('start', interval)}
                    className="rounded-lg border border-starlight/40 px-4 py-2 text-xs text-starlight hover:bg-starlight/10 disabled:opacity-40"
                  >
                    Turn on / apply interval
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void applyCommand('stop', interval)}
                    className="rounded-lg border border-sakura-dark/40 px-4 py-2 text-xs text-sakura hover:bg-sakura-dark/10 disabled:opacity-40"
                  >
                    Turn off
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void applyCommand('start', derived.liveByLabel[selectedLabel] ? interval : 1)}
                    className={`rounded-lg border px-4 py-2 text-xs disabled:opacity-40 ${
                      derived.liveByLabel[selectedLabel]
                        ? 'border-cyan/60 text-cyan bg-cyan/10'
                        : 'border-glass-border text-text-primary/60 hover:text-text-primary/90'
                    }`}
                  >
                    {derived.liveByLabel[selectedLabel] ? 'Live tracking: On (1 min)' : 'Live tracking: Off'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void applyCommand(derived.locateByLabel[selectedLabel] ? 'locate_off' : 'locate_now', interval)}
                    className={`rounded-lg border px-4 py-2 text-xs disabled:opacity-40 ${
                      derived.locateByLabel[selectedLabel]
                        ? 'border-starlight/60 text-starlight bg-starlight/10'
                        : 'border-glass-border text-text-primary/60 hover:text-text-primary/90'
                    }`}
                  >
                    {derived.locateByLabel[selectedLabel] ? 'Locate now: On' : 'Locate now: Off'}
                  </button>
                </div>

                <p className="text-xs text-text-primary/30">
                  Changes apply when this phone next wakes up; Android Doze can delay alarms beyond one interval. Live tracking (1 min) and Locate now use more battery.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => clearHistory(selectedLabel)}
                  className="text-xs text-sakura hover:text-sakura-dark disabled:opacity-40"
                >
                  Clear history for this phone
                </button>
              </section>
            )}

            <section className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-heading text-text-primary/70">Last known locations</h2>
                <span className="text-xs text-text-primary/30">Auto-refreshes every 30 s</span>
              </div>
              {visibleLocations.length === 0 ? (
                <p className="text-sm text-text-primary/40">No location recorded for this selection yet.</p>
              ) : (
                visibleLocations.map((row) => {
                  const stale = latestFixIds.has(row.id)
                    && isStaleFix(row.created_at, intervalFor(row.device_label), nowMs)
                  return (
                    <motion.div
                      key={row.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl border border-glass-border bg-glass p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-text-primary/50">
                        <span className="text-starlight">{displayMonitorName(row.device_label, nicknames)}</span>
                        <span>
                          {formatMonitorTime(row.created_at)} · {relativeMonitorTime(row.created_at, nowMs)}
                          {stale && <span className="ml-2 text-sakura">stale</span>}
                        </span>
                      </div>
                      {row.place_name && (
                        <p className="text-sm text-text-primary/80 mt-2">{row.place_name}</p>
                      )}
                      <p className="text-sm text-text-primary/80 mt-2 font-mono">
                        {row.lat.toFixed(4)}, {row.lng.toFixed(4)}
                      </p>
                      <p className="text-xs text-text-primary/40 mt-1">
                        {row.accuracy_m === null ? 'Accuracy unknown' : `Accuracy ±${Math.round(row.accuracy_m)} m`}
                        {isLowAccuracyFix(row.accuracy_m) && <span className="ml-2 text-sakura">low accuracy</span>}
                        {row.battery_pct !== null && (
                          <span className="ml-2">
                            · Battery {row.battery_pct}%{row.charging ? ' (charging)' : ''}
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs">
                        <a
                          href={mapsLinkFor(row.lat, row.lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-starlight underline underline-offset-2 hover:text-cyan"
                        >
                          Open in Maps
                        </a>
                        <button
                          type="button"
                          onClick={() => void copyPoint(row)}
                          className="text-text-primary/50 hover:text-starlight"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => deleteOne(row.id)}
                          className="text-sakura hover:text-sakura-dark disabled:opacity-40"
                        >
                          Delete
                        </button>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
