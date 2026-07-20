'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface PolaroidProps {
  src: string
  index: number
  onClick: () => void
}

function Polaroid({ src, index, onClick }: PolaroidProps) {
  const rotations = [-3, 2, -1, 4, -2, 1, -4, 3, -1, 2]
  const rotation = rotations[index % rotations.length]

  return (
    <motion.button
      className="group cursor-pointer"
      initial={{ opacity: 0, y: 40, rotate: rotation }}
      whileInView={{ opacity: 1, y: 0, rotate: rotation }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      whileHover={{ scale: 1.05, rotate: 0, z: 10 }}
      onClick={onClick}
    >
      <div className="bg-white/10 backdrop-blur-sm p-3 pb-8 rounded-sm shadow-lg hover:shadow-xl transition-shadow">
        <div className="w-48 sm:w-56 h-48 sm:h-56 bg-white/5 rounded-sm overflow-hidden mb-3 flex items-center justify-center">
          <div className="text-center p-4">
            <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-gradient-to-br from-starlight/30 to-cyan/30 flex items-center justify-center text-2xl">
              📸
            </div>
            <p className="text-white/40 text-xs">
              Photo {index + 1}
            </p>
            <p className="text-white/20 text-[10px] mt-1">
              add your photo here
            </p>
          </div>
        </div>
        <p className="text-white/50 text-xs text-center tracking-wide">
          ✨ A special moment
        </p>
      </div>
    </motion.button>
  )
}

interface LightboxProps {
  index: number
  onClose: () => void
}

function Lightbox({ index, onClose }: LightboxProps) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative max-w-2xl w-full"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors text-xl"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="bg-white/10 backdrop-blur-sm p-6 pb-10 rounded-sm shadow-2xl">
          <div className="w-full aspect-square bg-white/5 rounded-sm flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-starlight/30 to-cyan/30 flex items-center justify-center text-4xl">
                📸
              </div>
              <p className="text-white/60 text-sm">
                Place your photo here
              </p>
              <p className="text-white/30 text-xs mt-2">
                public/photos/photo-{index + 1}.jpg
              </p>
            </div>
          </div>
          <p className="text-white/70 text-center mt-4 font-serif text-lg">
            A beautiful memory ✨
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function PolaroidGrid() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 justify-items-center">
        {Array.from({ length: 10 }, (_, i) => (
          <Polaroid
            key={i}
            src={`/photos/photo-${i + 1}.jpg`}
            index={i}
            onClick={() => setLightboxIndex(i)}
          />
        ))}
      </div>
      {lightboxIndex !== null && (
        <Lightbox
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  )
}
