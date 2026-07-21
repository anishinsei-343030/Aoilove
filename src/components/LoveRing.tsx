'use client'

import { useRef, useState, useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function LoveRing() {
  const reduced = useReducedMotion()
  const ringRef = useRef<HTMLDivElement>(null)
  const [radius, setRadius] = useState(48)

  useEffect(() => {
    const el = ringRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setRadius(entry.contentRect.width / 2)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  if (reduced) return null

  const text = 'forever yours • always & always • '.split('')

  return (
    <div className="relative w-24 h-24 sm:w-28 sm:h-28">
      <div
        ref={ringRef}
        className="absolute inset-0 rounded-full border-2 border-starlight/20"
        style={{ animation: 'spin 10s linear infinite' }}
      >
        {text.map((char, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-0 text-[9px] sm:text-[10px] font-bold text-starlight/40 uppercase tracking-widest"
            style={{
              transformOrigin: `0 ${radius}px`,
              transform: `translateX(-50%) rotate(${i * 13.8}deg)`,
            }}
          >
            {char}
          </span>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-sakura">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
    </div>
  )
}
