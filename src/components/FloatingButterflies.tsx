'use client'

import { useEffect, useState } from 'react'

const butterflyFiles = Array.from({ length: 13 }, (_, i) => `butterfly${i + 1}.png`)

interface FloatingButterfliesProps {
  count?: number
  scale?: number
}

export function FloatingButterflies({ count = 2, scale = 1 }: FloatingButterfliesProps) {
  const [items, setItems] = useState(() => [] as Array<{ file: string; x: number; y: number; size: number; delay: number; duration: number }>)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setItems(Array.from({ length: count }, () => ({
        file: butterflyFiles[Math.floor(Math.random() * butterflyFiles.length)],
        x: Math.random() * 80 + 8,
        y: Math.random() * 70 + 10,
        size: (Math.random() * 25 + 35) * scale,
        delay: Math.random() * 4,
        duration: 5 + Math.random() * 3,
      })))
    }, 0)
    return () => clearTimeout(timeout)
  }, [count, scale])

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
            opacity: 0.3,
            animation: `butterflyFlutter ${item.duration}s ease-in-out ${item.delay}s infinite alternate`,
          }}
        >
          <img
            src={`/Butterflies/${encodeURIComponent(item.file)}`}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      ))}
    </>
  )
}