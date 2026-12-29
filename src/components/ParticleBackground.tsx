'use client'

import { useEffect, useRef } from 'react'

interface StarDot {
  x: number
  y: number
  r: number
  color: string
  alpha: number
}

const STAR_COLORS = [
  [167, 139, 250],
  [34, 211, 238],
  [255, 143, 163],
  [212, 120, 237],
]

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let stars: StarDot[] = []

    const resize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(28, Math.max(12, Math.round((width * height) / 50000)))
      stars = Array.from({ length: count }, () => {
        const rgb = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.6 + Math.random() * 0.8,
          color: rgb.join(', '),
          alpha: 0.12 + Math.random() * 0.14,
        }
      })

      ctx.clearRect(0, 0, width, height)
      for (const star of stars) {
        ctx.fillStyle = `rgba(${star.color}, ${star.alpha})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
