// Pure, testable helpers for the background location monitor (no Supabase or DOM access at import time).

export const MONITOR_PASS_KEY = 'aoi_monitor_pass'
export const DEFAULT_MONITOR_INTERVAL: Exclude<MonitorInterval, 1> = 5
export const MONITOR_INTERVALS: readonly Exclude<MonitorInterval, 1>[] = [5, 15, 30, 60]

export type MonitorInterval = 1 | 5 | 15 | 30 | 60
export type MonitorAction = 'start' | 'stop' | 'locate_now' | 'locate_off'

export interface MonitorLocation {
  id: number
  created_at: string
  lat: number
  lng: number
  accuracy_m: number | null
  device_label: string
  place_name: string | null
  battery_pct: number | null
  charging: boolean | null
}

export interface MonitorCommand {
  id: number
  created_at: string
  device_label: string
  action: MonitorAction
  interval_minutes: MonitorInterval
}

export interface MonitorNickname {
  device_label: string
  nickname: string
}

export function getStoredMonitorPass(): string {
  if (typeof window === 'undefined') return ''
  try {
    return sessionStorage.getItem(MONITOR_PASS_KEY) ?? ''
  } catch {
    return ''
  }
}

export function storeMonitorPass(pass: string): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(MONITOR_PASS_KEY, pass)
  } catch {
    return
  }
}

export function clearMonitorPass(): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.removeItem(MONITOR_PASS_KEY)
  } catch {
    return
  }
}

export function normalizeIntervalMinutes(value: unknown): MonitorInterval | null {
  if (value === 1 || value === 5 || value === 15 || value === 30 || value === 60) return value
  return null
}

export function formatMonitorTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function relativeMonitorTime(iso: string, nowMs = Date.now()): string {
  const diffMin = Math.floor((nowMs - new Date(iso).getTime()) / 60000)
  if (!Number.isFinite(diffMin)) return ''
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin} min ago`
  const hours = Math.floor(diffMin / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.floor(hours / 24)} d ago`
}

export function isStaleFix(
  iso: string,
  intervalMinutes: MonitorInterval,
  nowMs = Date.now()
): boolean {
  const threshold = Math.max(15, intervalMinutes * 2)
  return nowMs - new Date(iso).getTime() > threshold * 60000
}

export function isLowAccuracyFix(accuracyM: number | null): boolean {
  return accuracyM !== null && accuracyM >= 5000
}

export function displayMonitorName(
  label: string,
  nicknames: Record<string, string>
): string {
  const nick = nicknames[label]?.trim()
  return nick && nick !== label ? `${nick} (${label})` : label
}

export function monitorLabelsFrom(
  locations: readonly { device_label: string }[] | null,
  commands: readonly { device_label: string }[],
  nicknames: Record<string, string>
): string[] {
  return Array.from(new Set([
    ...(locations ?? []).map((row) => row.device_label),
    ...commands.map((command) => command.device_label),
    ...Object.keys(nicknames),
  ])).sort()
}

export function validateLocationFix(
  lat: unknown,
  lng: unknown,
  accuracy?: unknown
): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false
  if (accuracy !== undefined && accuracy !== null) {
    if (typeof accuracy !== 'number' || !Number.isFinite(accuracy) || accuracy < 0) return false
  }
  return true
}

export function normalizeDeviceLabel(label: unknown): string {
  if (typeof label !== 'string') return ''
  return label.trim().slice(0, 80)
}

export function mapsLinkFor(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`
}

export function shareTextFor(row: MonitorLocation): string {
  const place = row.place_name ? `${row.place_name} — ` : ''
  return `${place}${row.lat.toFixed(5)}, ${row.lng.toFixed(5)} (${mapsLinkFor(row.lat, row.lng)})`
}
