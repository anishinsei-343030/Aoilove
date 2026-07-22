'use client'

import { useMemo } from 'react'

const gerberaFiles = ['pink.webp', 'red.webp', 'yellow.webp']

interface FloatingGerberasProps {
  count?: number
}

export function FloatingGerberas({ count = 3 }: FloatingGerberasProps) {
  const items = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      file: gerberaFiles[i % gerberaFiles.length],
      x: Math.random() * 80 + 8,
      y: Math.random() * 70 + 10,
      size: Math.random() * 30 + 50,
      delay: Math.random() * 3,
      duration: 4 + Math.random() * 2,
    })),
  [count])

  return (
    <>
      {items.map((item, i) => (
        <div
          key={i}
          className="fixed pointer-events-none z-0"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: item.size,
            height: item.size,
            opacity: 0.25,
            animation: `gerberaSway ${item.duration}s ease-in-out ${item.delay}s infinite alternate`,
          }}
        >
          <img
            src={`/gerberas/${item.file}`}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      ))}
    </>
  )
}