'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { TypeWriter } from '@/components/TypeWriter'
import { ParticleBackground } from '@/components/ParticleBackground'
import { SakuraPetals } from '@/components/SakuraPetals'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useStore, pageRoutes } from '@/store/useStore'
import { openingLines } from '@/lib/messages'

export default function Landing() {
  const [introDone, setIntroDone] = useState(false)
  const completeStage = useStore((s) => s.completeStage)
  const router = useRouter()

  useEffect(() => {
    if (!introDone) return
    completeStage(0)
    const timer = setTimeout(() => {
      router.push(pageRoutes[1])
    }, 2500)
    return () => clearTimeout(timer)
  }, [introDone, completeStage, router])

  return (
    <>
      <ParticleBackground />
      <SakuraPetals count={25} />
      <AmbientAudio />
      <ThemeToggle />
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
            >
              <motion.div className="text-center">
                <div className="text-5xl mb-4">🎉</div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight via-cyan to-sakura bg-clip-text text-transparent">
                  This is for you
                </h1>
                <p className="text-white/40 text-sm mt-3 tracking-wider">
                  A little gift from across the stars
                </p>
                <p className="text-white/20 text-xs mt-6 animate-pulse">
                  Taking you to your story...
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  )
}
