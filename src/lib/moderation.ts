import { supabase } from '@/lib/supabase'
import type { Wish } from '@/store/useStore'

const WISHES_TABLE = 'wishes'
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

export async function fetchWishes(): Promise<Wish[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from(WISHES_TABLE)
    .select('id, text, created_at')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data as Wish[]
}

export type DeleteResult = 'deleted' | 'wrong-pass' | 'failed'

export async function deleteWish(id: string, pass: string): Promise<DeleteResult> {
  if (!supabase) return 'failed'
  const { data, error } = await supabase.rpc('delete_wish_owner', {
    p_id: id,
    p_pass: pass.trim(),
  })
  if (error) return 'failed'
  return data === true ? 'deleted' : 'wrong-pass'
}

export type VerifyResult = 'valid' | 'invalid' | 'unavailable'

export async function verifyOwnerPassphrase(pass: string): Promise<VerifyResult> {
  if (!supabase) return 'unavailable'
  const { data, error } = await supabase.rpc('verify_owner_passphrase', {
    p_pass: pass.trim(),
  })
  if (error) return error.code === 'PGRST202' ? 'unavailable' : 'invalid'
  return data === true ? 'valid' : 'invalid'
}

type WishListener = () => void

let wishesChannel: ReturnType<typeof supabase.channel> | null = null
const wishesListeners = new Set<WishListener>()

function ensureWishesChannel(): void {
  if (!supabase || wishesChannel) return
  wishesChannel = supabase
    .channel('wishes-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: WISHES_TABLE }, () => {
      wishesListeners.forEach((listener) => listener())
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: WISHES_TABLE }, () => {
      wishesListeners.forEach((listener) => listener())
    })
  try {
    wishesChannel.subscribe()
  } catch {
    wishesChannel = null
  }
}

export function subscribeWishes(onChange: WishListener): () => void {
  if (!supabase) return () => {}
  ensureWishesChannel()
  wishesListeners.add(onChange)
  return () => {
    wishesListeners.delete(onChange)
  }
}