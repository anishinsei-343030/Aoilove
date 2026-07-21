'use client'

import { useStore } from '@/store/useStore'
import { palettes } from '@/lib/palette'
import { motion } from 'framer-motion'

export function ThemeToggle() {
  const paletteIndex = useStore((s) => s.paletteIndex)
  const cyclePalette = useStore((s) => s.cyclePalette)
  const current = palettes[paletteIndex]

  return (
    <motion.button
      className="fixed top-6 left-6 z-50 w-10 h-10 rounded-full bg-glass border border-glass-border backdrop-blur-sm flex items-center justify-center text-lg hover:bg-glass-hover transition-colors"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.5 }}
      onClick={cyclePalette}
      aria-label={`Current theme: ${current.name}. Click to change.`}
      title={current.name}
    >
      {current.icon}
    </motion.button>
  )
}
