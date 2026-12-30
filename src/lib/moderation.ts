import type { RealtimeChannel } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabase'
import { reportDiagnostic } from '@/lib/diagnostics'
import type { Wish } from '@/store/useStore'

const WISHES_TABLE = 'wishes'
const REPLIES_TABLE = 'letter_replies'
const PASS_KEY = 'aoi_manage_pass'

export function getStoredPass(): string {
  if (typeof window === 'undefined') return ''
  try {
    return sessionStorage.getItem(PASS_KEY) ?? ''
  } catch {
    return ''
  }
}

export function storePass(pass: string): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(PASS_KEY, pass)
  } catch {
    return
  }
}

export function clearPass(): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.removeItem(PASS_KEY)
  } catch {
    return
  }
}

/** Throws on network/RLS/server errors so callers can tell "empty jar" from "cannot reach server". */
export async function fetchWishes(): Promise<Wish[]> {
  const supabase = await getSupabase()
  const withUser = await supabase
    .from(WISHES_TABLE)
    .select('id, text, created_at, user_id, user_name')
    .order('created_at', { ascending: false })
  if (!withUser.error) return (withUser.data ?? []) as Wish[]
  // Fallback before identity columns are migrated.
  const { data, error } = await supabase
    .from(WISHES_TABLE)
    .select('id, text, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as Wish[]
}

export type DeleteResult = 'deleted' | 'wrong-pass' | 'failed'

export async function deleteWish(id: string, pass: string): Promise<DeleteResult> {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.rpc('delete_wish_owner', {
      p_id: id,
      p_pass: pass.trim(),
    })
    if (error) return 'failed'
    return data === true ? 'deleted' : 'wrong-pass'
  } catch {
    return 'failed'
  }
}

export type VerifyResult = 'valid' | 'invalid' | 'unavailable'

export async function verifyOwnerPassphrase(pass: string): Promise<VerifyResult> {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.rpc('verify_owner_passphrase', {
      p_pass: pass.trim(),
    })
    // Only a completed RPC returning boolean false means "wrong passphrase".
    // Any error (network down, project paused, function missing, timeout) means "unavailable".
    if (error) return 'unavailable'
    if (data === true) return 'valid'
    if (data === false) return 'invalid'
    return 'unavailable'
  } catch {
    return 'unavailable'
  }
}

export type OwnerFetchResult<T> =
  | { status: 'ok'; items: T[] }
  | { status: 'wrong-pass' }
  | { status: 'needs-sql' }
  | { status: 'unavailable' }

export function mapOwnerError(code?: string): 'wrong-pass' | 'needs-sql' | 'unavailable' {
  if (code === 'PGRST202' || code === 'PGRST205' || code === '42P01') return 'needs-sql'
  if (code === '42501') return 'wrong-pass'
  return 'unavailable'
}

// ---------- Letter replies (private to the owner; anon can only INSERT) ----------

export interface LetterReply {
  id: string
  text: string
  created_at: string
}

export async function sendLetterReply(text: string): Promise<'sent' | 'unavailable'> {
  const trimmed = text.trim()
  if (trimmed.length < 1 || trimmed.length > 1000) return 'unavailable'
  try {
    const supabase = await getSupabase()
    const { error } = await supabase.from(REPLIES_TABLE).insert({ text: trimmed })
    if (error) {
      void reportDiagnostic('reply-send-fail', error.code ?? error.message)
      return 'unavailable'
    }
    return 'sent'
  } catch {
    return 'unavailable'
  }
}

export async function fetchLetterRepliesOwner(pass: string): Promise<OwnerFetchResult<LetterReply>> {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.rpc('get_letter_replies_owner', {
      p_pass: pass.trim(),
    })
    if (error) {
      const status = mapOwnerError(error.code)
      return { status }
    }
    return { status: 'ok', items: (data ?? []) as LetterReply[] }
  } catch {
    return { status: 'unavailable' }
  }
}

export async function deleteLetterReplyOwner(id: string, pass: string): Promise<DeleteResult> {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.rpc('delete_letter_reply_owner', {
      p_id: id,
      p_pass: pass.trim(),
    })
    if (error) return 'failed'
    return data === true ? 'deleted' : 'wrong-pass'
  } catch {
    return 'failed'
  }
}

// ---------- Diagnostics viewer (owner-only RPC; run supabase/diagnostics.sql) ----------

export interface DiagnosticRow {
  id: string
  kind: string
  note: string | null
  sw: string | null
  created_at: string
}

export async function fetchDiagnosticsOwner(pass: string): Promise<OwnerFetchResult<DiagnosticRow>> {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.rpc('get_diagnostics_owner', {
      p_pass: pass.trim(),
      p_limit: 50,
    })
    if (error) {
      const status = mapOwnerError(error.code)
      return { status }
    }
    return { status: 'ok', items: (data ?? []) as DiagnosticRow[] }
  } catch {
    return { status: 'unavailable' }
  }
}

// ---------- Crash-proof singleton realtime hub (keep single .on() before .subscribe()) ----------

type WishListener = () => void

let wishesChannel: RealtimeChannel | null = null
let channelPromise: Promise<void> | null = null
const wishesListeners = new Set<WishListener>()

function ensureWishesChannel(): Promise<void> {
  if (wishesChannel) return Promise.resolve()
  if (!channelPromise) {
    channelPromise = getSupabase()
      .then((sb) => {
        if (wishesChannel) return
        const channel = sb
          .channel('wishes-live')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: WISHES_TABLE }, () => {
            wishesListeners.forEach((listener) => listener())
          })
          .on('postgres_changes', { event: 'DELETE', schema: 'public', table: WISHES_TABLE }, () => {
            wishesListeners.forEach((listener) => listener())
          })
        try {
          channel.subscribe()
          wishesChannel = channel
        } catch (err) {
          wishesChannel = null
          void sb.removeChannel(channel)
          throw err
        }
      })
      .catch(() => {
        channelPromise = null
      })
  }
  return channelPromise
}

export function subscribeWishes(onChange: WishListener): () => void {
  wishesListeners.add(onChange)
  void ensureWishesChannel()
  return () => {
    wishesListeners.delete(onChange)
  }
}
