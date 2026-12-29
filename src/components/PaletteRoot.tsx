'use client'

import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { palettes } from '@/lib/palette'

export function PaletteRoot({ children }: { children: React.ReactNode }) {
  const paletteIndex = useStore((s) => s.paletteIndex)
  const palette = palettes[paletteIndex]

  useEffect(() => {
    // Hydrate persisted local preferences on mount (never in useState on statically exported pages).
    useStore.getState().hydrateLocalPrefs()
  }, [])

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
    root.style.setProperty('--text-primary', palette.text)
    root.style.setProperty('--text-secondary', palette.textMuted)
    root.style.setProperty('--text-muted', palette.textDim)
    root.style.setProperty('--glow-purple', `0 0 20px ${palette.primary}80`)
    root.style.setProperty('--glow-cyan', `0 0 20px ${palette.secondary}80`)
    root.style.setProperty('--glow-sakura', `0 0 20px ${palette.atmosphere}80`)

    if (palette.mode === 'light') {
      root.style.setProperty('--glass', 'rgba(255,255,255,0.7)')
      root.style.setProperty('--glass-border', 'rgba(124,58,237,0.15)')
      root.style.setProperty('--glass-hover', 'rgba(255,255,255,0.85)')
      root.setAttribute('data-mode', 'light')
    } else {
      root.style.setProperty('--glass', 'rgba(255,255,255,0.06)')
      root.style.setProperty('--glass-border', 'rgba(255,255,255,0.1)')
      root.style.setProperty('--glass-hover', 'rgba(255,255,255,0.1)')
      root.setAttribute('data-mode', 'dark')
    }
  }, [paletteIndex, palette])

  return <>{children}</>
}
