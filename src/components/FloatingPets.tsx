'use client'

import { useMemo } from 'react'

const petFiles = Array.from({ length: 7 }, (_, i) => `Pet${i + 1}.png`)

interface FloatingPetsProps {
  count?: number
}

export function FloatingPets({ count = 2 }: FloatingPetsProps) {
  const items = useMemo(() =>
    Array.from({ length: count }, () => ({
      file: petFiles[Math.floor(Math.random() * petFiles.length)],
      x: Math.random() * 80 + 8,
      y: Math.random() * 70 + 10,
      size: Math.random() * 20 + 30,
      delay: Math.random() * 4,
      duration: 5 + Math.random() * 3,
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
            opacity: 0.35,
            animation: `petFloat ${item.duration}s ease-in-out ${item.delay}s infinite`,
          }}
        >
          <img
            src={`/Pets/${encodeURIComponent(item.file)}`}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      ))}
    </>
  )
}
