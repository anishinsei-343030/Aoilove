'use client'

import { useStore } from '@/store/useStore'
import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

interface Stage {
  label: string
  href: string
  icon: string
}

const stages: Stage[] = [
  { label: 'Home', href: '/', icon: '🏠' },
  { label: 'Story', href: '/timeline', icon: '📖' },
  { label: 'Gallery', href: '/gallery', icon: '🖼' },
  { label: 'Letter', href: '/letter', icon: '💌' },
  { label: 'Wishes', href: '/wishes', icon: '⭐' },
  { label: 'Finale', href: '/finale', icon: '🎆' },
]

export function StageNavigation() {
  const currentStage = useStore((s) => s.currentStage)
  const setStage = useStore((s) => s.setStage)
  const router = useRouter()
  const pathname = usePathname()
  const activeIndex = stages.findIndex((s) => s.href === pathname)

  const navigate = (i: number, href: string) => {
    setStage(i)
    router.push(href)
  }

  return (
    <>
      {/* Desktop side nav */}
      <nav
        className="fixed right-6 top-1/2 -translate-y-1/2 z-50 hidden md:flex flex-col gap-4 items-center"
        aria-label="Page navigation"
      >
        {stages.map((stage, i) => (
          <motion.button
            key={stage.href}
            className="group relative flex items-center justify-center"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            aria-label={`Go to ${stage.label}`}
            onClick={() => navigate(i, stage.href)}
          >
            <div
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                activeIndex === i
                  ? 'bg-starlight shadow-[0_0_8px_rgba(167,139,250,0.6)] scale-125'
                  : 'bg-text-primary/20 hover:bg-text-primary/40 hover:scale-110'
              }`}
            />
            <span className="absolute right-full mr-3 px-2 py-1 rounded text-xs whitespace-nowrap bg-deep-space/80 backdrop-blur-sm text-starlight opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {stage.label}
            </span>
          </motion.button>
        ))}
        {stages.length > 1 && (
          <div className="w-px h-8 bg-text-primary/10 mt-1" />
        )}
      </nav>

      {/* Mobile bottom nav */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-deep-space/80 backdrop-blur-lg border-t border-text-primary/[0.06]"
        aria-label="Page navigation"
      >
        <div className="flex items-center justify-around px-2 py-1 safe-area-bottom">
          {stages.map((stage, i) => (
            <motion.button
              key={stage.href}
              className="flex flex-col items-center gap-0.5 py-2 px-1.5 rounded-lg transition-colors min-w-0 flex-1"
              onClick={() => navigate(i, stage.href)}
              aria-label={stage.label}
              aria-current={activeIndex === i ? 'page' : undefined}
            >
              <span className="text-lg leading-none">{stage.icon}</span>
              <span
                className={`text-[10px] leading-tight transition-colors ${
                  activeIndex === i
                    ? 'text-starlight'
                    : 'text-text-primary/35'
                }`}
              >
                {stage.label}
              </span>
              {activeIndex === i && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="w-6 h-0.5 rounded-full bg-starlight mt-0.5"
                />
              )}
            </motion.button>
          ))}
        </div>
      </nav>
    </>
  )
}
