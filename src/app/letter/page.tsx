'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/ParticleBackground'
import { StageNavigation } from '@/components/StageNavigation'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ScratchCard } from '@/components/ScratchCard'
import { FloatingPandas } from '@/components/FloatingPandas'
import { SakuraPetals } from '@/components/SakuraPetals'
import { useStore, pageRoutes } from '@/store/useStore'
import { letterContent, reasonsList } from '@/lib/messages'

export default function Letter() {
  const setStage = useStore((s) => s.setStage)
  const letterRevealed = useStore((s) => s.letterRevealed)
  const completeStage = useStore((s) => s.completeStage)
  const completedStages = useStore((s) => s.completedStages)
  const router = useRouter()

  useEffect(() => { setStage(3) }, [setStage])

  useEffect(() => {
    if (letterRevealed) {
      completeStage(3)
    }
  }, [letterRevealed, completeStage])

  useEffect(() => {
    if (completedStages.includes(3)) {
      const timer = setTimeout(() => {
        router.push(pageRoutes[4])
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [completedStages, router])

  return (
    <>
      <ParticleBackground />
      <SakuraPetals count={20} />
      <FloatingPandas count={3} />
      <AmbientAudio />
      <ThemeToggle />
      <StageNavigation />
      <main className="relative z-10 min-h-screen">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="font-serif text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-sakura to-starlight bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            A Letter for You
          </motion.h1>
          <motion.p
            className="text-white/40 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Scratch to reveal what&apos;s underneath
          </motion.p>
        </div>

        <div className="max-w-xl mx-auto px-6 pb-16">
          <ScratchCard className="mb-8">
            <div className="font-serif text-white/80 leading-relaxed space-y-4 whitespace-pre-line">
              {letterContent}
            </div>
          </ScratchCard>

          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-center font-serif text-xl text-white/70 mb-6">
              Reasons today is special ✨
            </h2>
            <div className="space-y-4">
              {reasonsList.map((reason, i) => (
                <motion.div
                  key={i}
                  className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <p className="text-white/60 text-sm leading-relaxed">
                    {reason}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </>
  )
}
