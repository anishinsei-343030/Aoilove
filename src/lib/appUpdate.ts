export const APP_VERSION = '1.1.4'
export const GITHUB_RELEASES_URL = 'https://github.com/anishinsei-343030/Aoilove/releases/latest'
export const GITHUB_LATEST_API_URL = 'https://api.github.com/repos/anishinsei-343030/Aoilove/releases/latest'

export function normalizeVersion(version: string): number[] {
  return version
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .map((part) => {
      const match = part.match(/^\d+/)
      return match ? Number(match[0]) : 0
    })
}

export function isVersionNewer(candidate: string, current: string): boolean {
  const latest = normalizeVersion(candidate)
  const installed = normalizeVersion(current)
  const length = Math.max(latest.length, installed.length)
  for (let i = 0; i < length; i++) {
    const left = latest[i] ?? 0
    const right = installed[i] ?? 0
    if (left !== right) return left > right
  }
  return false
}
