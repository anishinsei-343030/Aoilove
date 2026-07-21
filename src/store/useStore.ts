'use client'

import { create } from 'zustand'

export const pageRoutes = ['/', '/timeline', '/gallery', '/letter', '/wishes', '/finale']

export const tracks = [
  { src: '/music/track-1.mp3', label: 'Track 1' },
  { src: '/music/track-2.mp3', label: 'Track 2' },
  { src: '/music/track-3.mp3', label: 'Track 3' },
  { src: '/music/track-4.mp3', label: 'Track 4' },
]

interface Store {
  nickname: string
  setNickname: (name: string) => void
  audioEnabled: boolean
  toggleAudio: () => void
  currentTrack: number
  nextTrack: () => void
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
}

export const useStore = create<Store>((set) => ({
  nickname: '',
  setNickname: (name) => set({ nickname: name }),
  audioEnabled: false,
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  currentTrack: 0,
  nextTrack: () =>
    set((s) => ({ currentTrack: (s.currentTrack + 1) % tracks.length })),
  currentStage: 0,
  setStage: (stage) => set({ currentStage: stage }),
  paletteIndex: 0,
  cyclePalette: () =>
    set((s) => ({ paletteIndex: (s.paletteIndex + 1) % 3 })),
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
}))
