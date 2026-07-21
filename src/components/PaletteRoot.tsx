'use client'

import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { palettes } from '@/lib/palette'

export function PaletteRoot({ children }: { children: React.ReactNode }) {
  const paletteIndex = useStore((s) => s.paletteIndex)
  const palette = palettes[paletteIndex]

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--starlight', palette.accent)
    root.style.setProperty('--violet', palette.primary)
    root.style.setProperty('--purple', palette.primary)
    root.style.setProperty('--cosmic-cyan', palette.secondary)
    root.style.setProperty('--cyan', palette.secondary)
    root.style.setProperty('--sakura', palette.atmosphere)
    root.style.setProperty('--deep-space', palette.bg)
    root.style.setProperty('--twilight', palette.bgAlt)
    root.style.setProperty('--glow-purple', `0 0 20px ${palette.primary}80`)
    root.style.setProperty('--glow-cyan', `0 0 20px ${palette.secondary}80`)
    root.style.setProperty('--glow-sakura', `0 0 20px ${palette.atmosphere}80`)
  }, [paletteIndex, palette])

  return <>{children}</>
}
