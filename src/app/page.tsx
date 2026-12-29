'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { TypeWriter } from '@/components/TypeWriter'
import { SakuraPetals } from '@/components/SakuraPetals'
import { LoveRing } from '@/components/LoveRing'
import { StageNavigation } from '@/components/StageNavigation'
import { resumeAudio } from '@/components/AudioProvider'
import { openingLines } from '@/lib/messages'

export default function Landing() {
  const [introDone, setIntroDone] = useState(false)
  const [navigating, setNavigating] = useState(false)
  const [skipSignal, setSkipSignal] = useState(0)
  const router = useRouter()

  const goToTimeline = () => {
    resumeAudio()
    setNavigating(true)
    setTimeout(() => router.push('/timeline'), 600)
  }

  return (
    <>
      <SakuraPetals count={10} />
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
                skipSignal={skipSignal}
                className="bg-gradient-to-r from-starlight via-cyan to-sakura bg-clip-text text-transparent"
              />
              <button
                type="button"
                onClick={() => setSkipSignal((v) => v + 1)}
                className="mt-6 text-text-primary/40 text-xs tracking-wider hover:text-starlight transition-colors"
              >
                Tap to skip
              </button>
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
                <h1 className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight via-cyan to-sakura bg-clip-text text-transparent py-2">
                  This is for you
                </h1>
                <p className="text-text-primary/40 text-sm mt-3 tracking-wider">
                  A little gift from your beloved Shin
                </p>
              </motion.div>

              <motion.button
                className="mt-10 px-8 py-3 rounded-full border border-starlight/40 text-starlight text-sm tracking-wider hover:bg-starlight/10 hover:border-starlight transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToTimeline}
              >
                {navigating ? 'Opening...' : 'Begin the Journey'}
              </motion.button>


            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-10 flex justify-center gap-8 pb-20"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.5 }}
      >
        <motion.img
          src="/Pets/LandingPagePet1.png"
          alt=""
          className="h-16 w-auto object-contain"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.img
          src="/Pets/LandingPagePet2.png"
          alt=""
          className="h-16 w-auto object-contain"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </motion.div>
    </>
  )
}
