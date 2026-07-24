'use client'

import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

interface Stage {
  label: string
  href: string
  icon: string
}

const stages: Stage[] = [
  { label: 'Home', href: '/', icon: '/logos/Home.png' },
  { label: 'Story', href: '/timeline', icon: '/logos/Story.png' },
  { label: 'Gallery', href: '/gallery', icon: '/logos/Gallery.png' },
  { label: 'Letter', href: '/letter', icon: '/logos/Letter1.png' },
  { label: 'Wishes', href: '/wishes', icon: '/logos/Wishes.png' },
  { label: 'Finale', href: '/finale', icon: '/logos/Finale.png' },
]

export function StageNavigation() {
  const router = useRouter()
  const pathname = usePathname()
  const activeIndex = stages.findIndex((s) => s.href === pathname)

  const navigate = (href: string) => {
    router.push(href)
  }

  return (
    <>
      {/* Desktop side nav */}
      <nav
        className="fixed right-6 top-1/2 -translate-y-1/2 z-[110] hidden md:flex flex-col gap-4 items-center"
        aria-label="Page navigation"
      >
        {stages.map((stage, i) => (
          <motion.button
            key={stage.href}
            className={`group relative flex-col items-center p-2 rounded-lg transition-all duration-300 ${
              activeIndex === i ? 'bg-starlight/10 ring-1 ring-starlight/30' : ''
            }`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            aria-label={`Go to ${stage.label}`}
            onClick={() => navigate(stage.href)}
          >
            <img
              src={stage.icon}
              alt={stage.label}
              className={`w-7 h-7 object-contain transition-all duration-300 ${
                activeIndex === i
                  ? 'opacity-100 drop-shadow-[0_0_12px_rgba(167,139,250,1.0)] scale-110'
                  : 'opacity-40 hover:opacity-70 hover:scale-110'
              }`}
            />
            {activeIndex === i && (
              <motion.div
                layoutId="pc-nav-indicator"
                className="w-5 h-0.5 rounded-full bg-starlight shadow-[0_0_6px_rgba(167,139,250,0.6)]"
              />
            )}
            <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2 py-1 rounded text-xs whitespace-nowrap bg-deep-space/80 backdrop-blur-sm text-starlight opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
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
        className="fixed bottom-0 left-0 right-0 z-[110] md:hidden bg-deep-space/80 backdrop-blur-lg border-t border-text-primary/[0.06]"
        aria-label="Page navigation"
      >
        <div className="flex items-center justify-around px-2 py-1 safe-area-bottom">
          {stages.map((stage, i) => (
            <motion.button
              key={stage.href}
              className="flex flex-col items-center gap-0.5 py-2 px-1.5 rounded-lg transition-colors min-w-0 flex-1"
              onClick={() => navigate(stage.href)}
              aria-label={stage.label}
              aria-current={activeIndex === i ? 'page' : undefined}
            >
              <img src={stage.icon} alt={stage.label} className="w-7 h-7 object-contain" />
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
