'use client'

import { useMemo } from 'react'

const butterflyFiles = [
  'download__1_-removebg-preview.png',
  'download__2_-removebg-preview.png',
  'download-removebg-preview.png',
  'I_M_YOUR_KING__BABY___kingkaisen__on_Tumblr-removebg-preview.png',
]

interface FloatingButterfliesProps {
  count?: number
}

export function FloatingButterflies({ count = 2 }: FloatingButterfliesProps) {
  const items = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      file: butterflyFiles[i % butterflyFiles.length],
      x: Math.random() * 80 + 8,
      y: Math.random() * 70 + 10,
      size: Math.random() * 15 + 25,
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