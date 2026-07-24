'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/ParticleBackground'
import { StageNavigation } from '@/components/StageNavigation'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { FloatingFlowers } from '@/components/FloatingFlowers'
import { FloatingButterflies } from '@/components/FloatingButterflies'
import { FloatingFish } from '@/components/FloatingFish'
import { FloatingPets } from '@/components/FloatingPets'
import { FloatingBalloons } from '@/components/FloatingBalloons'
import { useIntersectionReveal } from '@/hooks/useIntersectionReveal'
import { useAutoScrollNav } from '@/hooks/useAutoScrollNav'
import { ScrollIndicator } from '@/components/ScrollIndicator'
import { useStore } from '@/store/useStore'
import { timelineMoments } from '@/lib/messages'

function TimelineSection({
  moment,
  index,
  isLast,
}: {
  moment: (typeof timelineMoments)[number]
  index: number
  isLast: boolean
}) {
  const { ref, isVisible } = useIntersectionReveal(0.2)

  const completeStage = useStore((s) => s.completeStage)

  useEffect(() => {
    if (isLast && isVisible) {
      completeStage(1)
    }
  }, [isLast, isVisible, completeStage])

  return (
    <div ref={ref} className="min-h-[55vh] flex items-center justify-center px-6 py-10">
      <motion.div
        className="max-w-xl w-full"
        initial={{ opacity: 0, y: 60 }}
        animate={isVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <div className="relative pl-8 sm:pl-12 border-l-2 border-text-primary/10">
          <div
            className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full border-2"
            style={{
              borderColor: moment.color,
              backgroundColor: isVisible ? moment.color : 'transparent',
            }}
          />
          <div className="bg-gradient-to-br from-starlight/[0.12] to-rose-400/[0.08] backdrop-blur-md border border-starlight/20 rounded-xl p-5">
            <div className="text-3xl mb-2">{moment.icon}</div>
            <h2
              className="text-2xl sm:text-3xl mb-1"
              style={{ color: moment.color }}
            >
              {moment.title}
            </h2>
            <p className="text-text-primary/50 text-sm mb-4 tracking-wider uppercase">
              {moment.subtitle}
            </p>
            <p className="text-text-primary/70 leading-relaxed">{moment.description}</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function Timeline() {
  const setStage = useStore((s) => s.setStage)
  const { dir, progress } = useAutoScrollNav()
  useEffect(() => { setStage(1) }, [setStage])

  return (
    <>
      <ParticleBackground />
      <FloatingFlowers count={2} />
      <FloatingButterflies count={2} />
      <FloatingFish count={2} />
      <FloatingPets count={2} />
      <FloatingBalloons count={4} />
      <AmbientAudio />
      <ThemeToggle />
      <StageNavigation />
      <main className="relative z-[100] pb-24 md:pb-12">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight to-sakura bg-clip-text text-transparent py-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Our Story
          </motion.h1>
          <motion.p
            className="text-text-primary/50 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            A timeline of moments that matter
          </motion.p>
        </div>
        {timelineMoments.map((moment, i) => (
          <TimelineSection key={i} moment={moment} index={i} isLast={i === timelineMoments.length - 1} />
        ))}
      </main>
      <ScrollIndicator dir={dir} progress={progress} />
    </>
  )
}
