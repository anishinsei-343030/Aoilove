'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface StarDot {
  x: number
  y: number
  r: number
  glow: number
  vx: number
  vy: number
  color: string
  alpha: number
  phase: number
  twinkleSpeed: number
}

const STAR_COLORS = [
  [167, 139, 250],
  [34, 211, 238],
  [255, 143, 163],
  [212, 120, 237],
]

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let stars: StarDot[] = []
    let animId = 0

    const buildStars = () => {
      const count = Math.min(130, Math.max(60, Math.round((width * height) / 13000)))
      stars = Array.from({ length: count }, () => {
        const rgb = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + Math.random() * 2.2,
          glow: 6 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -0.05 - Math.random() * 0.14,
          color: rgb.join(', '),
          alpha: 0.25 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.4 + Math.random() * 0.8,
        }
      })
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (stars.length === 0) buildStars()
    }

    resize()
    window.addEventListener('resize', resize)

    let lastTime = performance.now()

    const draw = (now: number, animate: boolean) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      ctx.clearRect(0, 0, width, height)

      for (const s of stars) {
        if (animate) {
          s.x += s.vx * dt * 60
          s.y += s.vy * dt * 60
          if (s.x < -20) s.x = width + 20
          if (s.x > width + 20) s.x = -20
          if (s.y < -20) s.y = height + 20
          if (s.y > height + 20) s.y = -20
        }
        const twinkle = animate ? 0.65 + 0.35 * Math.sin(now * 0.001 * s.twinkleSpeed + s.phase) : 1
        const a = s.alpha * twinkle

        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.glow)
        grad.addColorStop(0, `rgba(${s.color}, ${a})`)
        grad.addColorStop(1, `rgba(${s.color}, 0)`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.glow, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `rgba(${s.color}, ${Math.min(1, a * 1.6)})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (reduced) {
      draw(performance.now(), false)
      const onResizeStatic = () => draw(performance.now(), false)
      window.addEventListener('resize', onResizeStatic)
      return () => {
        window.removeEventListener('resize', resize)
        window.removeEventListener('resize', onResizeStatic)
      }
    }

    const loop = (now: number) => {
      if (document.hidden) return
      draw(now, true)
      animId = requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      cancelAnimationFrame(animId)
      if (!document.hidden) {
        lastTime = performance.now()
        animId = requestAnimationFrame(loop)
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    animId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(animId)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', resize)
    }
  }, [reduced])

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
