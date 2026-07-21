'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useStore } from '@/store/useStore'

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const unlocked = useRef(false)
  const audioEnabled = useStore((s) => s.audioEnabled)
  const currentTrack = useStore((s) => s.currentTrack)
  const nextTrack = useStore((s) => s.nextTrack)

  const tryPlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || unlocked.current) return
    unlocked.current = true
    audio.play().catch(() => {
      unlocked.current = false
    })
  }, [])

  useEffect(() => {
    const audio = new Audio()
    audio.loop = false
    audio.volume = 0.5
    audio.preload = 'auto'
    audioRef.current = audio

    const endedHandler = () => nextTrack()
    audio.addEventListener('ended', endedHandler)

    const unlock = () => tryPlay()
    document.addEventListener('pointerdown', unlock)
    document.addEventListener('touchend', unlock)
    document.addEventListener('keydown', unlock)

    audio.play().catch(() => {})

    return () => {
      audio.removeEventListener('ended', endedHandler)
      document.removeEventListener('pointerdown', unlock)
      document.removeEventListener('touchend', unlock)
      document.removeEventListener('keydown', unlock)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [nextTrack, tryPlay])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const expected = `/music/track-${currentTrack + 1}.mp3`
    if (audio.src && audio.src.endsWith(`track-${currentTrack + 1}.mp3`)) return
    audio.src = expected
    audio.load()
    if (audioEnabled) tryPlay()
  }, [currentTrack, audioEnabled, tryPlay])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audioEnabled) {
      tryPlay()
    } else {
      audio.pause()
    }
  }, [audioEnabled, tryPlay])

  return <>{children}</>
}
