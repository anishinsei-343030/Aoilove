'use client'

import { useEffect, useState } from 'react'

interface FloatingHeartsProps {
  count?: number
}

export function FloatingHearts({ count = 8 }: FloatingHeartsProps) {
  const [items, setItems] = useState(() => [] as Array<{ key: number; left: string; bottom: string; fontSize: string; opacity: number; animation: string }>)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setItems(Array.from({ length: count }, (_, i) => ({
        key: i,
        left: `${10 + Math.random() * 80}%`,
        bottom: `${Math.random() * 20}%`,
        fontSize: `${16 + Math.random() * 24}px`,
        opacity: 0.2 + Math.random() * 0.3,
        animation: `heartFloat ${12 + Math.random() * 12}s ease-in-out ${Math.random() * 10}s infinite`,
      })))
    }, 0)
    return () => clearTimeout(timeout)
  }, [count])

  return (
    <div className="fixed inset-0 pointer-events-none z-[120] overflow-hidden">
      {items.map((item) => (
        <div
          key={item.key}
          className="absolute"
          style={{
            left: item.left,
            bottom: item.bottom,
            fontSize: item.fontSize,
            opacity: item.opacity,
            animation: item.animation,
          }}
        >
          <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" className="text-sakura">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  )
}
