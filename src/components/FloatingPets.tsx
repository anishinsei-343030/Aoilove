'use client'

import { useEffect, useState } from 'react'

const petFiles = Array.from({ length: 5 }, (_, i) => `Pet${i + 1}.png`)

interface FloatingPetsProps {
  count?: number
}

export function FloatingPets({ count = 2 }: FloatingPetsProps) {
  const [items, setItems] = useState(() => [] as Array<{ file: string; x: number; y: number; size: number; delay: number; duration: number }>)

  useEffect(() => {
    const timeout = setTimeout(() => {
      const shuffled = [...petFiles].sort(() => Math.random() - 0.5)
      const selected = shuffled.slice(0, Math.min(count, petFiles.length))
      setItems(selected.map((file) => ({
        file,
        x: Math.random() * 80 + 8,
        y: Math.random() * 70 + 10,
        size: Math.random() * 40 + 60,
        delay: Math.random() * 4,
        duration: 5 + Math.random() * 3,
      })))
    }, 0)
    return () => clearTimeout(timeout)
  }, [count])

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
