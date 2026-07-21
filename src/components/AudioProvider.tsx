'use client'

import { useEffect, useRef } from 'react'
import { useStore } from '@/store/useStore'

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const handlerRef = useRef<(() => void) | null>(null)
  const audioEnabled = useStore((s) => s.audioEnabled)
  const currentTrack = useStore((s) => s.currentTrack)
  const nextTrack = useStore((s) => s.nextTrack)

  useEffect(() => {
    if (audioRef.current) return
    const audio = new Audio()
    audio.loop = false
    audio.volume = 0.5
    audioRef.current = audio
    const handler = () => nextTrack()
    handlerRef.current = handler
    audio.addEventListener('ended', handler)
    return () => {
      audio.removeEventListener('ended', handler)
      audio.pause()
      audioRef.current = null
    }
  }, [nextTrack])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.src = `/music/track-${currentTrack + 1}.mp3`
    if (audioEnabled && audio.paused) {
      audio.play().catch(() => {})
    }
  }, [currentTrack])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audioEnabled) {
      if (audio.paused) {
        audio.play().catch(() => {})
      }
    } else {
      audio.pause()
    }
  }, [audioEnabled])

  return <>{children}</>
}
