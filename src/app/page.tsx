'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { TypeWriter } from '@/components/TypeWriter'
import { ParticleBackground } from '@/components/ParticleBackground'
import { SakuraPetals } from '@/components/SakuraPetals'
import { LoveRing } from '@/components/LoveRing'
import { AmbientAudio } from '@/components/AmbientAudio'
import { StageNavigation } from '@/components/StageNavigation'
import { useStore } from '@/store/useStore'
import { openingLines } from '@/lib/messages'

export default function Landing() {
  const [introDone, setIntroDone] = useState(false)
  const [navigating, setNavigating] = useState(false)
  const router = useRouter()
  const completeStage = useStore((s) => s.completeStage)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const goToTimeline = () => {
    setNavigating(true)
    setTimeout(() => router.push('/timeline'), 600)
  }

  useEffect(() => {
    if (!introDone) return
    completeStage(0)
    timerRef.current = setTimeout(goToTimeline, 3500)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [introDone, completeStage])

  return (
    <>
      <ParticleBackground />
      <SakuraPetals count={25} />
      <AmbientAudio />
      <StageNavigation />
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pb-24 md:pb-0">
        <AnimatePresence mode="wait">
          {!introDone ? (
            <motion.div
              key="typewriter"
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <TypeWriter
                lines={openingLines}
                onComplete={() => setIntroDone(true)}
                className="text-white/80"
              />
            </motion.div>
          ) : (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center"
            >
              <motion.div className="text-center flex flex-col items-center gap-3">
                <LoveRing />
                <h1 className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight via-cyan to-sakura bg-clip-text text-transparent">
                  This is for you
                </h1>
                <p className="text-white/40 text-sm mt-3 tracking-wider">
                  A little gift from across the stars
                </p>
              </motion.div>

              <motion.button
                className="mt-10 px-8 py-3 rounded-full border border-starlight/40 text-starlight text-sm tracking-wider hover:bg-starlight/10 hover:border-starlight transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (timerRef.current) clearTimeout(timerRef.current)
                  goToTimeline()
                }}
              >
                {navigating ? 'Opening...' : 'Begin the Journey'}
              </motion.button>

              {!navigating && (
                <p className="text-white/15 text-xs mt-4 animate-pulse">
                  Auto-advancing in a moment...
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  )
}
