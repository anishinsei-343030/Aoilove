'use client'

import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/ParticleBackground'
import { StageNavigation } from '@/components/StageNavigation'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { PolaroidGrid } from '@/components/PolaroidGrid'

export default function Gallery() {
  return (
    <>
      <ParticleBackground />
      <AmbientAudio />
      <ThemeToggle />
      <StageNavigation />
      <main className="relative z-10 min-h-screen">
        <div className="pt-24 pb-12 text-center px-6">
          <motion.h1
            className="font-serif text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight to-cyan bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Our Gallery
          </motion.h1>
          <motion.p
            className="text-white/40 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Click any photo to take a closer look
          </motion.p>
          <motion.p
            className="text-white/20 text-xs mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Drop your photos into <code className="text-white/30">public/photos/</code> as photo-1.jpg through photo-10.jpg
          </motion.p>
        </div>
        <div className="max-w-5xl mx-auto px-6 pb-20">
          <PolaroidGrid />
        </div>
      </main>
    </>
  )
}
