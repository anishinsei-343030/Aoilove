'use client'

import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/ParticleBackground'
import { StageNavigation } from '@/components/StageNavigation'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { WishCard } from '@/components/WishCard'
import { FloatingPandas } from '@/components/FloatingPandas'
import { WishWell } from '@/components/WishWell'
import { wishesList } from '@/lib/messages'

export default function Wishes() {
  return (
    <>
      <ParticleBackground />
      <FloatingPandas count={4} />
      <AmbientAudio />
      <ThemeToggle />
      <StageNavigation />
      <main className="relative z-10 min-h-screen">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="font-serif text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-cyan to-starlight bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Birthday Wishes
          </motion.h1>
          <motion.p
            className="text-white/40 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Wishes cast into the stars, just for you
          </motion.p>
        </div>

        <div className="max-w-4xl mx-auto px-6 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {wishesList.map((wish, i) => (
              <WishCard key={i} {...wish} index={i} />
            ))}
          </div>
        </div>

        <div className="max-w-xl mx-auto px-6 pb-20">
          <WishWell />
        </div>
      </main>
    </>
  )
}
