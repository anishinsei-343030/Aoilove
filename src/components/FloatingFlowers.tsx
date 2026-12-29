'use client'

import { useEffect, useState } from 'react'

const flowerFiles = [
  'download-removebg-preview.png',
  'Flor_de_Margarita_Gerbera_png_aislado_sobre_fondo_transparente___PSD_generado_con_IA-removebg-preview.png',
  'Flower-removebg-preview.png',
  'gerbera_red-removebg-preview.png',
  'Luxury_fashion___independent_designers___SSENSE-removebg-preview.png',
  'purple_lotus_jelly_png-removebg-preview.png',
  'Sunflower_PNG__Free_AI-Generated_PSD-removebg-preview.png',
]

interface FloatingFlowersProps {
  count?: number
}

export function FloatingFlowers({ count = 3 }: FloatingFlowersProps) {
  const [items, setItems] = useState(() => [] as Array<{ file: string; x: number; y: number; size: number; delay: number; duration: number }>)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setItems(Array.from({ length: count }, () => ({
        file: flowerFiles[Math.floor(Math.random() * flowerFiles.length)],
        x: Math.random() * 80 + 8,
        y: Math.random() * 70 + 10,
        size: Math.random() * 40 + 60,
        delay: Math.random() * 3,
        duration: 4 + Math.random() * 2,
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
            opacity: 0.25,
            animation: `gerberaSway ${item.duration}s ease-in-out ${item.delay}s infinite alternate`,
          }}
        >
          <img
            src={`/Flowers/${encodeURIComponent(item.file)}`}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      ))}
    </>
  )
}