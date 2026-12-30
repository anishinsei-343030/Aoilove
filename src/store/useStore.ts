'use client'

import { create } from 'zustand'
import { getSupabase } from '@/lib/supabase'

const WISHES_TABLE = 'wishes'
const OUTBOX_KEY = 'aoi_wish_outbox_v1'
const NICKNAME_KEY = 'aoi_nickname'
const LETTER_KEY = 'aoi_letter_revealed'

export interface Wish {
  id: string
  text: string
  created_at: string
  synced?: boolean
  user_id?: string | null
  user_name?: string | null
}

export const tracks = [
  { src: '/music/track-1.mp3', label: 'Track 1' },
  { src: '/music/track-2.mp3', label: 'Track 2' },
  { src: '/music/track-3.mp3', label: 'Track 3' },
  { src: '/music/track-4.mp3', label: 'Track 4' },
]

function shuffleArray(len: number, avoid?: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  if (avoid !== undefined && arr[0] === avoid && len > 1) {
    const swap = 1 + Math.floor(Math.random() * (len - 1))
    ;[arr[0], arr[swap]] = [arr[swap], arr[0]]
  }
  return arr
}

// ---------- Persistent offline wish outbox (localStorage) ----------

function readOutbox(): Wish[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(OUTBOX_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is Wish =>
        !!item &&
        typeof item === 'object' &&
        typeof (item as Wish).id === 'string' &&
        typeof (item as Wish).text === 'string' &&
        typeof (item as Wish).created_at === 'string'
    )
  } catch {
    return []
  }
}

function writeOutbox(items: Wish[]): void {
  if (typeof window === 'undefined') return
  try {
    const unsynced = items.filter((w) => w.synced === false)
    if (unsynced.length === 0) localStorage.removeItem(OUTBOX_KEY)
    else localStorage.setItem(OUTBOX_KEY, JSON.stringify(unsynced))
  } catch {
    // storage full or unavailable — never crash the app
  }
}

function removeFromOutbox(id: string): void {
  writeOutbox(readOutbox().filter((w) => w.id !== id))
}

function mergeById(lists: Wish[][]): Wish[] {
  const map = new Map<string, Wish>()
  for (const list of lists) {
    for (const w of list) {
      if (!map.has(w.id)) map.set(w.id, w)
    }
  }
  return Array.from(map.values()).sort((a, b) => a.created_at.localeCompare(b.created_at))
}

async function insertCloudWish(text: string, id?: string): Promise<Wish | null> {
  try {
    const supabase = await getSupabase()
    let userId: string | undefined
    let userName: string | undefined
    try {
      const { data } = await supabase.auth.getSession()
      const u = data.session?.user
      if (u) {
        userId = u.id
        const meta = (u.user_metadata ?? {}) as Record<string, unknown>
        userName =
          (typeof meta.full_name === 'string' && meta.full_name) ||
          (typeof meta.name === 'string' && meta.name) ||
          u.email ||
          undefined
      }
    } catch {}
    const payload: { id?: string; text: string; user_id?: string; user_name?: string } = id ? { id, text } : { text }
    if (userId) payload.user_id = userId
    if (userName) payload.user_name = userName.slice(0, 120)
    let { data, error } = await supabase
      .from(WISHES_TABLE)
      .insert(payload)
      .select('id, text, created_at')
      .single()
    // Fallback before identity columns/policies are migrated.
    if (error && (payload.user_id || payload.user_name)) {
      const retry = await supabase
        .from(WISHES_TABLE)
        .insert(id ? { id, text } : { text })
        .select('id, text, created_at')
        .single()
      data = retry.data
      error = retry.error
    }
    if (error || !data) {
      // Unique constraint hit on client-generated UUID -> already saved on server (idempotent retry).
      if (id && error?.code === '23505') {
        return { id, text, created_at: new Date().toISOString(), synced: true }
      }
      return null
    }
    return { id: data.id, text: data.text, created_at: data.created_at, synced: true }
  } catch {
    return null
  }
}

const syncingIds = new Set<string>()
let hydratePromise: Promise<void> | null = null
let didClientShuffle = false

interface Store {
  nickname: string
  setNickname: (name: string) => void
  hydrateLocalPrefs: () => void
  audioEnabled: boolean
  toggleAudio: () => void
  shuffleOnClient: () => void
  currentTrack: number
  nextTrack: () => void
  shuffleOrder: number[]
  shufflePos: number
  currentStage: number
  setStage: (stage: number) => void
  paletteIndex: number
  cyclePalette: () => void
  candleBlown: boolean
  blowCandle: () => void
  letterRevealed: boolean
  revealLetter: () => void
  completedStages: number[]
  completeStage: (stage: number) => void
  wishes: Wish[]
  addWish: (text: string) => Promise<'synced' | 'queued' | 'local'>
  hydrateWishes: () => Promise<void>
}

// Deterministic initial order so server-rendered HTML and first client render match.
const initialOrder = Array.from({ length: tracks.length }, (_, i) => i)

export const useStore = create<Store>((set) => ({
  nickname: '',
  setNickname: (name) => {
    set({ nickname: name })
    try {
      localStorage.setItem(NICKNAME_KEY, name)
    } catch {}
  },
  hydrateLocalPrefs: () => {
    if (typeof window === 'undefined') return
    try {
      const patch: { nickname?: string; letterRevealed?: boolean } = {}
      const savedNick = localStorage.getItem(NICKNAME_KEY)
      if (savedNick !== null) patch.nickname = savedNick
      if (localStorage.getItem(LETTER_KEY) === '1') patch.letterRevealed = true
      if (Object.keys(patch).length > 0) set(patch)
    } catch {
      // Storage unavailable — keep defaults.
    }
  },
  // True play/pause toggle — does NOT reset the current track or shuffle position.
  audioEnabled: true,
  shuffleOrder: initialOrder,
  shufflePos: 0,
  currentTrack: initialOrder[0] ?? 0,
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  shuffleOnClient: () => {
    if (didClientShuffle || typeof window === 'undefined') return
    didClientShuffle = true
    set((s) => {
      const order = shuffleArray(tracks.length, s.currentTrack)
      return { shuffleOrder: order, shufflePos: 0, currentTrack: order[0] ?? 0 }
    })
  },
  nextTrack: () =>
    set((s) => {
      const nextPos = s.shufflePos + 1
      if (nextPos >= s.shuffleOrder.length) {
        const newOrder = shuffleArray(tracks.length, s.currentTrack)
        return { shuffleOrder: newOrder, shufflePos: 0, currentTrack: newOrder[0] }
      }
      return { shufflePos: nextPos, currentTrack: s.shuffleOrder[nextPos] }
    }),
  currentStage: 0,
  setStage: (stage) => set({ currentStage: stage }),
  paletteIndex: 0,
  cyclePalette: () =>
    set((s) => ({ paletteIndex: (s.paletteIndex + 1) % 2 })),
  candleBlown: false,
  blowCandle: () => set({ candleBlown: true }),
  letterRevealed: false,
  revealLetter: () => {
    set({ letterRevealed: true })
    try {
      localStorage.setItem(LETTER_KEY, '1')
    } catch {}
  },
  completedStages: [],
  completeStage: (stage) =>
    set((s) => ({
      completedStages: s.completedStages.includes(stage)
        ? s.completedStages
        : [...s.completedStages, stage],
    })),
  wishes: [],
  addWish: async (text) => {
    const trimmed = text.trim().slice(0, 300)
    const local: Wish = {
      id: crypto.randomUUID(),
      text: trimmed,
      created_at: new Date().toISOString(),
      synced: false,
    }

    // 1. Persist locally FIRST so the wish survives refresh/close.
    set((s) => ({ wishes: mergeById([s.wishes, [local]]) }))

    // 2. Cloud publish only for signed-in users (so shared wishes are identified).
    let signedIn = false
    let hasAuth = false
    try {
      const supabase = await getSupabase()
      if (supabase.auth && typeof supabase.auth.getSession === 'function') {
        hasAuth = true
        const { data } = await supabase.auth.getSession()
        signedIn = !!data.session?.user
      } else {
        // Legacy/test client without auth: keep previous cloud-sync behavior.
        signedIn = true
      }
    } catch {
      // If session check fails but auth API exists, don't leak anonymous wishes to cloud.
      signedIn = !hasAuth
    }
    if (!signedIn) return 'local'

    // 3. Queue and sync for signed-in users.
    writeOutbox(mergeById([readOutbox(), [local]]))
    const cloud = await insertCloudWish(trimmed, local.id)
    if (!cloud) return 'queued'

    removeFromOutbox(local.id)
    set((s) => ({
      wishes: mergeById([
        s.wishes.filter((w) => w.id !== local.id),
        [{ ...cloud, synced: true }],
      ]),
    }))
    return 'synced'
  },
  hydrateWishes: () => {
    // Single-flight lock prevents concurrent hydrate/realtime/online events from duplicating inserts.
    if (hydratePromise) return hydratePromise

    hydratePromise = (async () => {
      // Restore locally saved offline wishes into memory right away (client-only, no SSR mismatch).
      const savedOutbox = readOutbox().map((w) => ({ ...w, synced: false }))
      set((s) => {
        const unsyncedInState = s.wishes.filter((w) => w.synced === false)
        const mergedLocal = mergeById([s.wishes.filter((w) => w.synced !== false), savedOutbox, unsyncedInState])
        return { wishes: mergedLocal }
      })

      let cloud: Wish[] = []
      try {
        const supabase = await getSupabase()
        const withUser = await supabase
          .from(WISHES_TABLE)
          .select('id, text, created_at, user_id, user_name')
          .order('created_at', { ascending: true })
        if (!withUser.error) {
          cloud = (withUser.data ?? []).map((w) => ({ ...w, synced: true }))
        } else {
          const { data, error } = await supabase
            .from(WISHES_TABLE)
            .select('id, text, created_at')
            .order('created_at', { ascending: true })
          if (error) return
          cloud = (data ?? []).map((w) => ({ ...w, synced: true }))
        }
      } catch {
        // Offline / unreachable — keep local wishes visible.
        return
      }

      const cloudIds = new Set(cloud.map((w) => w.id))
      // Server already has these IDs — prune them from the persistent outbox so they never linger.
      writeOutbox(readOutbox().filter((w) => !cloudIds.has(w.id)))
      const stillLocal = mergeById([readOutbox(), useStore.getState().wishes.filter((w) => w.synced === false)])
        .filter((w) => !cloudIds.has(w.id))
        .map((w) => ({ ...w, synced: false }))

      set({ wishes: mergeById([cloud, stillLocal]) })

      // Only upload queued wishes when signed in (cloud wishes must be identified).
      let canSyncCloud = true
      try {
        const supabase = await getSupabase()
        if (supabase.auth && typeof supabase.auth.getSession === 'function') {
          const { data } = await supabase.auth.getSession()
          canSyncCloud = !!data.session?.user
        } // no auth API => legacy/test client keeps previous behavior
      } catch {
        canSyncCloud = false
      }
      if (!canSyncCloud) return

      // Upload queued offline wishes one by one; only remove from outbox AFTER confirmed insert.
      for (const w of stillLocal) {
        if (syncingIds.has(w.id)) continue
        syncingIds.add(w.id)
        try {
          const inserted = await insertCloudWish(w.text, w.id)
          if (!inserted) continue
          removeFromOutbox(w.id)
          set((s) => ({
            wishes: mergeById([
              s.wishes.filter((x) => x.id !== w.id),
              [{ ...inserted, synced: true }],
            ]),
          }))
        } finally {
          syncingIds.delete(w.id)
        }
      }
    })().finally(() => {
      hydratePromise = null
    })

    return hydratePromise
  },
}))
