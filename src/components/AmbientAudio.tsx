'use client'

import { useStore } from '@/store/useStore'
import { motion } from 'framer-motion'
import { resumeAudio } from '@/components/AudioProvider'

export function AmbientAudio() {
  const audioEnabled = useStore((s) => s.audioEnabled)
  const toggleAudio = useStore((s) => s.toggleAudio)
  const currentTrack = useStore((s) => s.currentTrack)
  const nextTrack = useStore((s) => s.nextTrack)

  const handleClick = () => {
    if (audioEnabled) {
      nextTrack()
    } else {
      toggleAudio()
      resumeAudio()
    }
  }

  return (
    <motion.button
      className="fixed top-6 right-6 z-50 w-10 h-10 rounded-full bg-glass border border-glass-border backdrop-blur-sm flex items-center justify-center text-text-primary/60 hover:text-text-primary/90 hover:bg-glass-hover transition-colors"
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
