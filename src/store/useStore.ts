'use client'

import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

const WISHES_TABLE = 'wishes'

export interface Wish {
  id: string
  text: string
  created_at: string
  synced?: boolean
}

export const pageRoutes = ['/', '/timeline', '/gallery', '/letter', '/wishes', '/finale']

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

interface Store {
  nickname: string
  setNickname: (name: string) => void
  audioEnabled: boolean
  toggleAudio: () => void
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
  addWish: (text: string) => Promise<boolean>
  hydrateWishes: () => Promise<void>
}

const initialOrder = shuffleArray(tracks.length)

async function insertCloudWish(text: string): Promise<Wish | null> {
  if (!supabase) return null
  try {
    const { data, error } = await supabase
      .from(WISHES_TABLE)
      .insert({ text })
      .select('id, text, created_at')
      .single()
    if (error) return null
    return { id: data.id, text: data.text, created_at: data.created_at }
  } catch {
    return null
  }
}

export const useStore = create<Store>((set) => ({
  nickname: '',
  setNickname: (name) => set({ nickname: name }),
  audioEnabled: true,
  shuffleOrder: initialOrder,
  shufflePos: 0,
  currentTrack: initialOrder[0] ?? 0,
  toggleAudio: () =>
    set((s) => {
      const enabling = !s.audioEnabled
      const order = enabling && s.shuffleOrder.length === 0 ? shuffleArray(tracks.length, s.currentTrack) : s.shuffleOrder
      return { audioEnabled: enabling, shuffleOrder: order, shufflePos: enabling && order.length > 0 ? 0 : s.shufflePos, currentTrack: enabling && order.length > 0 ? order[0] : s.currentTrack }
    }),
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
  revealLetter: () => set({ letterRevealed: true }),
  completedStages: [],
  completeStage: (stage) =>
    set((s) => ({
      completedStages: s.completedStages.includes(stage)
        ? s.completedStages
        : [...s.completedStages, stage],
    })),
  wishes: [],
  addWish: async (text) => {
    const local: Wish = {
      id: crypto.randomUUID(),
      text,
      created_at: new Date().toISOString(),
      synced: false,
    }
    set((s) => ({ wishes: [...s.wishes, local] }))
    const cloud = await insertCloudWish(text)
    if (!cloud) return false
    set((s) => ({
      wishes: [...s.wishes.filter((w) => w.id !== local.id), cloud],
    }))
    return true
  },
  hydrateWishes: async () => {
    if (!supabase) return
    try {
      const { data, error } = await supabase
        .from(WISHES_TABLE)
        .select('id, text, created_at')
        .order('created_at', { ascending: true })
      if (error) return
      const cloud = (data ?? []) as Wish[]
      const cloudIds = new Set(cloud.map((w) => w.id))
      const state = useStore.getState()
      const merged = [...cloud, ...state.wishes.filter((w) => !cloudIds.has(w.id))]
      set({ wishes: merged })
      for (const w of merged) {
        if (w.synced !== false) continue
        const current = useStore.getState().wishes.find((x) => x.id === w.id)
        if (!current || current.synced !== false) continue
        set((s) => ({
          wishes: s.wishes.map((x) => (x.id === w.id ? { ...x, synced: true } : x)),
        }))
        const inserted = await insertCloudWish(w.text)
        if (!inserted) {
          set((s) => ({
            wishes: s.wishes.map((x) => (x.id === w.id ? { ...x, synced: false } : x)),
          }))
          continue
        }
        set((s) => ({
          wishes: [...s.wishes.filter((x) => x.id !== w.id), inserted],
        }))
      }
    } catch {
      // keep local wishes when offline
    }
  },
}))
