'use client'

import { useEffect, useRef } from 'react'

const petalColors = ['#ff8fa3', '#ffb3c6', '#ff4d6d', '#ffc2d1', '#fb6f92', '#ffd6e0']

interface PetalData {
  el: HTMLDivElement
  startTime: number
  duration: number
  drift: number
  rotationSpeed: number
  size: number
}

export function SakuraPetals({ count = 30 }: { count?: number }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const container = containerRef.current
    if (!container) return

    const petals: PetalData[] = []
    container.innerHTML = ''

    function createPetal() {
      const el = document.createElement('div')
      const size = 10 + Math.random() * 16
      const color = petalColors[Math.floor(Math.random() * petalColors.length)]
      const delay = Math.random() * 10
      const left = Math.random() * 100

      el.style.cssText = `
        position: absolute;
        top: -${size}px;
        left: ${left}%;
        width: ${size}px;
        height: ${size * 0.7}px;
        background: ${color};
        border-radius: 50% 0 50% 0;
        opacity: ${0.3 + Math.random() * 0.4};
        pointer-events: none;
      `

      container!.appendChild(el)

      return {
        el,
        startTime: Date.now() + delay * 1000,
        duration: 6 + Math.random() * 8,
        drift: -30 + Math.random() * 60,
        rotationSpeed: 1 + Math.random() * 2,
        size,
      }
    }

    for (let i = 0; i < count; i++) {
      const p = createPetal()
      petals.push(p)
    }

    let animId: number
    let hidden = false

    const onVisibility = () => {
      hidden = document.hidden
      if (!hidden) animId = requestAnimationFrame(animate)
    }
    document.addEventListener('visibilitychange', onVisibility)

    function animate() {
      if (hidden) return
      const now = Date.now()
      const vh = window.innerHeight

      for (const p of petals) {
        const elapsed = (now - p.startTime) / 1000
        if (elapsed < 0) continue

        const t = Math.min(elapsed / p.duration, 1)
        if (t >= 1) {
          p.startTime = Date.now()
          p.duration = 6 + Math.random() * 8
          p.drift = -30 + Math.random() * 60
          p.rotationSpeed = 1 + Math.random() * 2
          p.el.style.left = `${Math.random() * 100}%`
          continue
        }

        const y = t * (vh + 50)
        const wobble = Math.sin(t * Math.PI * 3) * p.drift * 0.3
        const rotate = t * 360 * p.rotationSpeed

        p.el.style.transform = `translateX(${wobble}px) rotate(${rotate}deg)`
        p.el.style.top = `${y}px`
      }

      animId = requestAnimationFrame(animate)
    }

    animId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animId)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [count])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-[120] overflow-hidden"
    />
  )
}
