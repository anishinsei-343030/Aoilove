'use client'

import { useEffect, useRef } from 'react'
import { tracks, useStore } from '@/store/useStore'

let _resumeAudio: (() => void) | null = null

/** Resume music only if music is enabled (respects an explicit pause). */
export function resumeAudio() {
  _resumeAudio?.()
}

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioEnabled = useStore((s) => s.audioEnabled)
  const currentTrack = useStore((s) => s.currentTrack)

  // Create one streaming <audio> element for the whole app session.
  // Streams MP3s over HTTP instead of downloading + decoding the entire file into RAM.
  useEffect(() => {
    useStore.getState().shuffleOnClient()
    const audio = new Audio()
    audio.preload = 'auto'
    audio.volume = 0.5
    audioRef.current = audio

    const handleEnded = () => {
      useStore.getState().nextTrack()
    }
    audio.addEventListener('ended', handleEnded)

    const playCurrent = () => {
      const s = useStore.getState()
      if (!s.audioEnabled) return
      const trackSrc = tracks[s.currentTrack]?.src ?? tracks[0].src
      if (audio.getAttribute('src') !== trackSrc) {
        audio.src = trackSrc
      }
      void audio.play().catch(() => {
        // Autoplay policy may block until a user gesture; the pointerdown listener below retries.
      })
    }

    _resumeAudio = playCurrent

    // Auto-start on first user interaction anywhere (except taps on the audio buttons themselves).
    const onPointerDown = (e: PointerEvent) => {
      if (!audio.paused) return
      const target = e.target as Element | null
      if (target && target.closest('[data-audio-control]')) return
      playCurrent()
    }
    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      audio.removeEventListener('ended', handleEnded)
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
      _resumeAudio = null
    }
  }, [])

  // React to play/pause toggle or track change. Pausing keeps playback position in the same song.
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const trackSrc = tracks[useStore.getState().currentTrack]?.src ?? tracks[0].src
    if (audio.getAttribute('src') !== trackSrc) {
      audio.src = trackSrc
    }
    if (audioEnabled) {
      void audio.play().catch(() => {
        // Will be resumed by the next pointerdown gesture if autoplay is blocked.
      })
    } else {
      audio.pause()
    }
  }, [currentTrack, audioEnabled])

  return <>{children}</>
}
