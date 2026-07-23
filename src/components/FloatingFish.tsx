'use client'

import { useMemo } from 'react'

const fishFiles = Array.from({ length: 7 }, (_, i) => `fish${i + 1}.png`)

interface FloatingFishProps {
  count?: number
  scale?: number
}

export function FloatingFish({ count = 2, scale = 1 }: FloatingFishProps) {
  const items = useMemo(() =>
    Array.from({ length: count }, () => ({
      file: fishFiles[Math.floor(Math.random() * fishFiles.length)],
      x: Math.random() * 80 + 8,
      y: Math.random() * 70 + 10,
      size: (Math.random() * 30 + 40) * scale,
      delay: Math.random() * 4,
      duration: 6 + Math.random() * 4,
    })),
  [count, scale])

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
            animation: `fishSwim ${item.duration}s ease-in-out ${item.delay}s infinite alternate`,
          }}
        >
          <img
            src={`/Fish/${encodeURIComponent(item.file)}`}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      ))}
    </>
  )
}
