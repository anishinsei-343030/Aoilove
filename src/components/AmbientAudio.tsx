'use client'

import { useRef, useEffect, useState } from 'react'
import { useStore } from '@/store/useStore'
import { motion } from 'framer-motion'

export function AmbientAudio() {
  const audioEnabled = useStore((s) => s.audioEnabled)
  const toggleAudio = useStore((s) => s.toggleAudio)
  const currentTrack = useStore((s) => s.currentTrack)
  const nextTrack = useStore((s) => s.nextTrack)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.loop = true
      audioRef.current.volume = 0.5
    }
    return () => {
      audioRef.current?.pause()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.src = `/music/track-${currentTrack + 1}.mp3`
    if (audioEnabled && unlocked) {
      audioRef.current.play().catch(() => {})
    }
  }, [currentTrack])

  useEffect(() => {
    if (!audioRef.current) return
    if (audioEnabled) {
      if (unlocked) {
        audioRef.current.play().catch(() => {})
      }
    } else {
      audioRef.current.pause()
    }
  }, [audioEnabled, unlocked])

  const handleClick = () => {
    if (!audioEnabled) {
      setUnlocked(true)
      toggleAudio()
    } else {
      nextTrack()
    }
  }

  return (
    <motion.button
      className="fixed top-6 right-6 z-50 w-10 h-10 rounded-full bg-glass border border-glass-border backdrop-blur-sm flex items-center justify-center text-white/60 hover:text-white/90 hover:bg-glass-hover transition-all"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.5 }}
      onClick={handleClick}
      aria-label={
        audioEnabled
          ? `Now playing: Track ${currentTrack + 1}. Click to switch.`
          : 'Play music'
      }
    >
      {audioEnabled ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
    </motion.button>
  )
}
