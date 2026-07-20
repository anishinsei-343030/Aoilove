'use client'

import { create } from 'zustand'

interface Store {
  nickname: string
  setNickname: (name: string) => void
  audioEnabled: boolean
  toggleAudio: () => void
  currentStage: number
  setStage: (stage: number) => void
  paletteIndex: number
  cyclePalette: () => void
  candleBlown: boolean
  blowCandle: () => void
  letterRevealed: boolean
  revealLetter: () => void
}

export const useStore = create<Store>((set) => ({
  nickname: '',
  setNickname: (name) => set({ nickname: name }),
  audioEnabled: false,
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  currentStage: 0,
  setStage: (stage) => set({ currentStage: stage }),
  paletteIndex: 0,
  cyclePalette: () =>
    set((s) => ({ paletteIndex: (s.paletteIndex + 1) % 3 })),
  candleBlown: false,
  blowCandle: () => set({ candleBlown: true }),
  letterRevealed: false,
  revealLetter: () => set({ letterRevealed: true }),
}))
