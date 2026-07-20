'use client'

import { useEffect, useRef } from 'react'

const petalColors = ['#ff8fa3', '#ffb3c6', '#ff4d6d', '#ffc2d1', '#fb6f92', '#ffd6e0']

interface Petal {
  el: HTMLDivElement
  startTime: number
  reset: () => void
}

export function SakuraPetals({ count = 30 }: { count?: number }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const petals: Petal[] = []
    container.innerHTML = ''

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div')
      const size = 10 + Math.random() * 16
      const color = petalColors[Math.floor(Math.random() * petalColors.length)]
      const drift = -30 + Math.random() * 60
      const duration = 6 + Math.random() * 8
      const delay = Math.random() * 10
      const left = Math.random() * 100
      const rotation = Math.random() * 360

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
        will-change: transform;
      `

      container.appendChild(el)

      const startX = left
      let startTime = Date.now() + delay * 1000

      const petal: Petal = {
        el,
        startTime: startTime,
        reset() {
          petal.startTime = Date.now()
          el.style.left = `${Math.random() * 100}%`
          el.style.top = `-${size}px`
          el.style.transform = `rotate(${Math.random() * 360}deg)`
        },
      }

      petals.push(petal)
    }

    let animId: number

    function animate() {
      const now = Date.now()
      for (const p of petals) {
        const elapsed = (now - p.startTime) / 1000
        if (elapsed < 0) continue

        const progress = elapsed / (6 + Math.random() * 8)
        if (progress > 1) {
          p.reset()
          continue
        }

        const y = progress * (window.innerHeight + 50)
        const sway = Math.sin(progress * Math.PI * 4) * 20
        const rotate = progress * 360 * 2

        p.el.style.transform = `translateX(${sway}px) rotate(${rotate}deg)`
        p.el.style.top = `${y}px`
      }
      animId = requestAnimationFrame(animate)
    }

    animId = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(animId)
  }, [count])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      style={{ willChange: 'transform' }}
    />
  )
}
