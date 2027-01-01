'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { StageNavigation } from '@/components/StageNavigation'
import { ScratchCard } from '@/components/ScratchCard'
import { FloatingPandas } from '@/components/FloatingPandas'
import { FloatingFlowers } from '@/components/FloatingFlowers'
import { FloatingButterflies } from '@/components/FloatingButterflies'
import { FloatingFish } from '@/components/FloatingFish'
import { FloatingPets } from '@/components/FloatingPets'
import { FloatingBalloons } from '@/components/FloatingBalloons'
import { SakuraPetals } from '@/components/SakuraPetals'
import { useStore } from '@/store/useStore'
import { useAutoScrollNav } from '@/hooks/useAutoScrollNav'
import { ScrollIndicator } from '@/components/ScrollIndicator'
import { letterContent, reasonsList } from '@/lib/messages'

export default function Letter() {
  const setStage = useStore((s) => s.setStage)
  const { dir, progress } = useAutoScrollNav()
  const completeStage = useStore((s) => s.completeStage)
  const letterRevealed = useStore((s) => s.letterRevealed)
  const revealLetter = useStore((s) => s.revealLetter)
  const router = useRouter()
  const titleTaps = useRef<number[]>([])

  const handleTitleTap = () => {
    const now = Date.now()
    titleTaps.current = [...titleTaps.current.filter((t) => now - t < 1500), now]
    if (titleTaps.current.length >= 3) {
      titleTaps.current = []
      router.push('/monitor')
    }
  }

  useEffect(() => { setStage(3) }, [setStage])

  return (
    <>
      <SakuraPetals count={20} />
      <FloatingPandas count={3} />
      <FloatingFlowers count={2} />
      <FloatingButterflies count={1} />
      <FloatingFish count={1} />
      <FloatingPets count={2} />
      <FloatingBalloons count={4} />
      <StageNavigation />
      <main className="relative z-[100]">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-sakura to-starlight bg-clip-text text-transparent py-2 cursor-default"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleTitleTap}
          >
            A Letter for You
          </motion.h1>
          <motion.p
            className="text-text-primary/50 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Scratch to reveal what&apos;s underneath
          </motion.p>
        </div>

        <div className="max-w-xl mx-auto px-6 pb-24 md:pb-16">
          <ScratchCard className="mb-8" initialRevealed={letterRevealed} onRevealed={() => { completeStage(3); revealLetter() }}>
            <div className="font-body-serif text-text-primary/80 leading-relaxed space-y-4 whitespace-pre-line">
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
            <h2 className="text-center text-xl text-text-primary/70 mb-6">
              Reasons today is special ✨
            </h2>
            <div className="space-y-4">
              {reasonsList.map((reason, i) => (
                <motion.div
                  key={i}
                  className="p-5 rounded-xl bg-gradient-to-br from-starlight/[0.12] to-rose-400/[0.08] backdrop-blur-md border border-starlight/20"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <p className="text-text-primary/75 text-sm leading-relaxed">
                    {reason}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
      <ScrollIndicator dir={dir} progress={progress} />
    </>
  )
}
