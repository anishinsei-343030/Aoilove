'use client'

import { useStore } from '@/store/useStore'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

interface Stage {
  label: string
  href: string
}

const stages: Stage[] = [
  { label: 'Home', href: '/' },
  { label: 'Story', href: '/timeline' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Letter', href: '/letter' },
  { label: 'Wishes', href: '/wishes' },
  { label: 'Finale', href: '/finale' },
]

export function StageNavigation() {
  const currentStage = useStore((s) => s.currentStage)
  const setStage = useStore((s) => s.setStage)
  const router = useRouter()

  return (
    <nav className="fixed right-6 top-1/2 -translate-y-1/2 z-50 hidden md:flex flex-col gap-4 items-center">
      {stages.map((stage, i) => (
        <motion.button
          key={stage.href}
          className="group relative flex items-center justify-center"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          aria-label={`Go to ${stage.label}`}
          onClick={() => {
            setStage(i)
            router.push(stage.href)
          }}
        >
          <div
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              currentStage === i
                ? 'bg-starlight shadow-[0_0_8px_rgba(167,139,250,0.6)] scale-125'
                : 'bg-white/20 hover:bg-white/40 hover:scale-110'
            }`}
          />
          <span className="absolute right-full mr-3 px-2 py-1 rounded text-xs whitespace-nowrap bg-deep-space/80 backdrop-blur-sm text-starlight opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {stage.label}
          </span>
        </motion.button>
      ))}
      {stages.length > 1 && (
        <div className="w-px h-8 bg-white/10 mt-1" />
      )}
    </nav>
  )
}
