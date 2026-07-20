'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TypeWriter } from '@/components/TypeWriter'
import { NicknamePrompt } from '@/components/NicknamePrompt'
import { ParticleBackground } from '@/components/ParticleBackground'
import { SakuraPetals } from '@/components/SakuraPetals'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { openingLines } from '@/lib/messages'

export default function Landing() {
  const [introDone, setIntroDone] = useState(false)

  return (
    <>
      <ParticleBackground />
      <SakuraPetals count={25} />
      <AmbientAudio />
      <ThemeToggle />
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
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
              key="prompt"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-8"
              >
                <div className="text-5xl mb-4">🎉</div>
                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight via-cyan to-sakura bg-clip-text text-transparent">
                  This is for you
                </h1>
                <p className="text-white/40 text-sm mt-3 tracking-wider">
                  A little gift from across the stars
                </p>
              </motion.div>
              <NicknamePrompt />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  )
}
