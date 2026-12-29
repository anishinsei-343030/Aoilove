'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface FloatingBalloonsProps {
  count?: number
}

export function FloatingBalloons({ count = 4 }: FloatingBalloonsProps) {
  const reduced = useReducedMotion()
  const [items, setItems] = useState(() => [] as Array<{ isLeft: boolean; side: string; top: string; fontSize: string; animation: string }>)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setItems(Array.from({ length: count }, (_, i) => {
        const isLeft = i % 2 === 0
        return {
          isLeft,
          side: `${5 + Math.random() * 15}%`,
          top: `${20 + Math.random() * 50}%`,
          fontSize: `${32 + Math.random() * 24}px`,
          animation: `balloonSway ${3 + Math.random() * 2}s ease-in-out ${Math.random() * 2}s infinite`,
        }
      }))
    }, 0)
    return () => clearTimeout(timeout)
  }, [count])

  if (reduced) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {items.map((item, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            [item.isLeft ? 'left' : 'right']: item.side,
            top: item.top,
            fontSize: item.fontSize,
            animation: item.animation,
            transformOrigin: 'bottom center',
          }}
        >
          <div className="flex flex-col items-center">
            <span className="leading-none drop-shadow-lg opacity-30">🎈</span>
            <div
              className="w-px h-16 bg-gradient-to-b from-text-primary/20 to-transparent"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
