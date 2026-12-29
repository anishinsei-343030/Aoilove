import type { VerifyResult } from '@/lib/moderation'

export type OwnerStatus = 'ok' | 'wrong-pass' | 'needs-sql' | 'unavailable'

/** Safe date formatting for rows coming from Supabase (never renders "Invalid Date"). */
export function formatTimestamp(value: string | null | undefined): string {
  if (!value) return 'Unknown date'
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Unknown date'
  return date.toLocaleString()
}

export function ownerStatusNotice(status: OwnerStatus): string | null {
  switch (status) {
    case 'needs-sql':
      return 'Owner SQL is not installed yet — run the SQL files in supabase/ first.'
    case 'unavailable':
      return 'Supabase is unreachable right now — check the connection and refresh.'
    case 'wrong-pass':
      return 'Passphrase not accepted — lock the room and try again.'
    case 'ok':
      return null
  }
}

export function unlockFailureNotice(result: VerifyResult): string | null {
  switch (result) {
    case 'invalid':
      return 'Passphrase not accepted — check capitals and spaces, then try again.'
    case 'unavailable':
      return 'Supabase is unreachable right now — the room stays locked until the connection returns.'
    case 'valid':
      return null
  }
}
