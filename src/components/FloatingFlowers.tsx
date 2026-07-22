'use client'

import { useMemo } from 'react'

const flowerFiles = [
  'Download_premium_png_of_PNG_Spring_flowers_backgrounds_outdoors_blossom__by_Jigsaw_about_blur_flower_png__flowers__flowers_blur__purple_botanical_background_transparent_frame__and_lilac_15569104-.png',
  'download-removebg-preview.png',
  'Flor_de_Margarita_Gerbera_png_aislado_sobre_fondo_transparente___PSD_generado_con_IA-removebg-preview.png',
  'Flower-removebg-preview.png',
  'Luxury_fashion___independent_designers___SSENSE-removebg-preview.png',
  'purple_lotus_jelly_png-removebg-preview.png',
  'Sunflower_PNG__Free_AI-Generated_PSD-removebg-preview.png',
]

interface FloatingFlowersProps {
  count?: number
}

export function FloatingFlowers({ count = 3 }: FloatingFlowersProps) {
  const items = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      file: flowerFiles[i % flowerFiles.length],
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
            src={`/Flowers/${encodeURIComponent(item.file)}`}
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      ))}
    </>
  )
}