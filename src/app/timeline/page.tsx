'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/ParticleBackground'
import { StageNavigation } from '@/components/StageNavigation'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useIntersectionReveal } from '@/hooks/useIntersectionReveal'
import { useStore, pageRoutes } from '@/store/useStore'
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
    <div ref={ref} className="min-h-screen flex items-center justify-center px-6 py-20">
      <motion.div
        className="max-w-xl w-full"
        initial={{ opacity: 0, y: 60 }}
        animate={isVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <div className="relative pl-8 sm:pl-12 border-l-2 border-white/10">
          <div
            className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full border-2"
            style={{
              borderColor: moment.color,
              backgroundColor: isVisible ? moment.color : 'transparent',
            }}
          />
          <div className="text-3xl mb-2">{moment.icon}</div>
          <h2
            className="font-serif text-2xl sm:text-3xl mb-1"
            style={{ color: moment.color }}
          >
            {moment.title}
          </h2>
          <p className="text-white/40 text-sm mb-4 tracking-wider uppercase">
            {moment.subtitle}
          </p>
          <p className="text-white/60 leading-relaxed">{moment.description}</p>
        </div>
      </motion.div>
    </div>
  )
}

export default function Timeline() {
  const setStage = useStore((s) => s.setStage)
  const completedStages = useStore((s) => s.completedStages)
  const router = useRouter()

  useEffect(() => { setStage(1) }, [setStage])

  useEffect(() => {
    if (completedStages.includes(1)) {
      const timer = setTimeout(() => {
        router.push(pageRoutes[2])
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [completedStages, router])

  return (
    <>
      <ParticleBackground />
      <AmbientAudio />
      <ThemeToggle />
      <StageNavigation />
      <main className="relative z-10">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="font-serif text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-starlight to-sakura bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Our Story
          </motion.h1>
          <motion.p
            className="text-white/40 text-sm mt-3"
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
    </>
  )
}
