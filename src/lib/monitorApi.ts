// Pure, testable helpers for the background location monitor (no Supabase or DOM access at import time).

export const MONITOR_PASS_KEY = 'aoi_monitor_pass'
export const DEFAULT_MONITOR_INTERVAL: MonitorInterval = 5
export const MONITOR_INTERVALS: readonly MonitorInterval[] = [5, 15, 30, 60]

export type MonitorInterval = 5 | 15 | 30 | 60

export interface MonitorLocation {
  id: number
  created_at: string
  lat: number
  lng: number
  accuracy_m: number | null
  device_label: string
}

export interface MonitorCommand {
  id: number
  created_at: string
  action: 'start' | 'stop'
  interval_minutes: MonitorInterval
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
  if (value === 5 || value === 15 || value === 30 || value === 60) return value
  return null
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
