'use client'

import { useReducedMotion } from '@/hooks/useReducedMotion'

interface FloatingBalloonsProps {
  count?: number
}

export function FloatingBalloons({ count = 4 }: FloatingBalloonsProps) {
  const reduced = useReducedMotion()

  if (reduced) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const isLeft = i % 2 === 0
        return (
          <div
            key={i}
            className="absolute"
            style={{
              [isLeft ? 'left' : 'right']: `${5 + Math.random() * 15}%`,
              top: `${20 + Math.random() * 50}%`,
              fontSize: `${32 + Math.random() * 24}px`,
              animation: `balloonSway ${3 + Math.random() * 2}s ease-in-out ${Math.random() * 2}s infinite`,
              transformOrigin: isLeft ? 'bottom center' : 'bottom center',
            }}
          >
            <div className="flex flex-col items-center">
              <span className="leading-none drop-shadow-lg opacity-30">🎈</span>
              <div
                className="w-px h-16 bg-gradient-to-b from-text-primary/20 to-transparent"
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
