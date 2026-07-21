'use client'

import { useRef, useState, useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function LoveRing() {
  const reduced = useReducedMotion()
  const ringRef = useRef<HTMLDivElement>(null)
  const [textRadius, setTextRadius] = useState(36)

  useEffect(() => {
    const el = ringRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setTextRadius(entry.contentRect.width / 2 - 10)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  if (reduced) return null

  const chars = 'forever yours • always • '.split('')
  const angleStep = (2 * Math.PI) / chars.length

  return (
    <div className="relative w-24 h-24 sm:w-28 sm:h-28">
      <div
        ref={ringRef}
        className="absolute inset-0 rounded-full border-2 border-starlight/20"
        style={{ animation: 'spin 10s linear infinite' }}
      >
        {chars.map((char, i) => {
          const angle = i * angleStep - Math.PI / 2
          const x = Math.cos(angle) * textRadius
          const y = Math.sin(angle) * textRadius
          const rotation = angle * (180 / Math.PI) + 90

          return (
            <span
              key={i}
              className="absolute text-[10px] sm:text-[12px] font-bold text-starlight/40 uppercase leading-none"
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              }}
            >
              {char}
            </span>
          )
        })}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-sakura">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
    </div>
  )
}
