'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/ParticleBackground'
import { StageNavigation } from '@/components/StageNavigation'
import { AmbientAudio } from '@/components/AmbientAudio'
import { ThemeToggle } from '@/components/ThemeToggle'
import { WishCard } from '@/components/WishCard'
import { WishWell } from '@/components/WishWell'
import { FloatingPandas } from '@/components/FloatingPandas'
import { useStore, pageRoutes } from '@/store/useStore'
import { wishesList } from '@/lib/messages'

export default function Wishes() {
  const setStage = useStore((s) => s.setStage)
  const completeStage = useStore((s) => s.completeStage)
  const completedStages = useStore((s) => s.completedStages)
  const router = useRouter()

  useEffect(() => { setStage(4) }, [setStage])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = bottomRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          completeStage(4)
          observer.unobserve(el)
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [completeStage])

  useEffect(() => {
    if (completedStages.includes(4)) {
      const timer = setTimeout(() => {
        router.push(pageRoutes[5])
      }, 2500)
      return () => clearTimeout(timer)
    }
  }, [completedStages, router])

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

        <div ref={bottomRef} className="h-4" />
      </main>
    </>
  )
}
