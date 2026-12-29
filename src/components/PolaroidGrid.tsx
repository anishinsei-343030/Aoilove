'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { galleryCaptions, galleryLightboxCaptions } from '@/lib/messages'

interface PolaroidProps {
  src: string
  index: number
  onClick: () => void
}

function Polaroid({ src, index, onClick }: PolaroidProps) {
  const rotations = [-3, 2, -1, 4, -2, 1, -4, 3, -1, 2]
  const rotation = rotations[index % rotations.length]
  const [imgError, setImgError] = useState(false)

  return (
    <motion.button
      className="group cursor-pointer"
      initial={{ opacity: 0, y: 40, rotate: rotation }}
      whileInView={{ opacity: 1, y: 0, rotate: rotation, transition: { delay: index * 0.08, duration: 0.5 } }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.05, rotate: 0, z: 10 }}
      onClick={onClick}
    >
      <div className="bg-gradient-to-br from-starlight/[0.12] to-rose-400/[0.08] backdrop-blur-md border border-starlight/20 p-3 pb-8 rounded-sm shadow-lg hover:shadow-xl transition-shadow">
        <div className="w-48 sm:w-56 h-48 sm:h-56 bg-text-primary/5 rounded-sm overflow-hidden mb-3">
          {imgError ? (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center p-4">
                <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-gradient-to-br from-starlight/30 to-cyan/30 flex items-center justify-center text-2xl">
                  📸
                </div>
                <p className="text-text-primary/40 text-xs">Photo {index + 1}</p>
              </div>
            </div>
          ) : (
            <img
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          )}
        </div>
        <p className="text-text-primary/60 text-xs text-center tracking-wide">
          {galleryCaptions[index % galleryCaptions.length].emoji} {galleryCaptions[index % galleryCaptions.length].word}
        </p>
      </div>
    </motion.button>
  )
}

interface LightboxProps {
  index: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

function Lightbox({ index, total, onClose, onPrev, onNext }: LightboxProps) {
  const touchX = useRef(0)
  const touchDelta = useRef(0)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose, onPrev, onNext])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    touchDelta.current = e.touches[0].clientX - touchX.current
  }
  const handleTouchEnd = () => {
    if (touchDelta.current > 80) onPrev()
    else if (touchDelta.current < -80) onNext()
    touchDelta.current = 0
  }

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <motion.div
        className="relative max-w-2xl w-full"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        key={index}
      >
        <button
          className="absolute -top-12 right-0 text-text-primary/60 hover:text-text-primary transition-colors text-xl z-10"
          onClick={onClose}
          aria-label="Close lightbox"
        >
          ✕
        </button>
        {total > 1 && (
          <>
            <button
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-text-primary/10 hover:bg-text-primary/20 text-text-primary/60 hover:text-text-primary flex items-center justify-center transition-all backdrop-blur-sm z-10"
              onClick={(e) => { e.stopPropagation(); onPrev() }}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-text-primary/10 hover:bg-text-primary/20 text-text-primary/60 hover:text-text-primary flex items-center justify-center transition-all backdrop-blur-sm z-10"
              onClick={(e) => { e.stopPropagation(); onNext() }}
              aria-label="Next photo"
            >
              ›
            </button>
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-text-primary/40 text-xs tracking-wider">
              {index + 1} / {total}
            </div>
          </>
        )}
          <div className="bg-gradient-to-br from-starlight/[0.12] to-rose-400/[0.08] backdrop-blur-md border border-starlight/20 p-6 pb-10 rounded-sm shadow-2xl">
            <div className="w-full aspect-square bg-text-primary/5 rounded-sm flex items-center justify-center overflow-hidden" key={index}>
              {imgError ? (
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-starlight/30 to-cyan/30 flex items-center justify-center text-4xl">
                    📸
                  </div>
                  <p className="text-text-primary/60 text-sm">Could not load photo</p>
                </div>
              ) : (
                <img
                  key={index}
                  src={`/photos/photo-${index + 1}.jpg`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                  onError={() => setImgError(true)}
                />
              )}
            </div>
          <p className="text-center mt-4 text-sm font-heading bg-gradient-to-r from-starlight to-sakura bg-clip-text text-transparent">
            {galleryLightboxCaptions[index % galleryLightboxCaptions.length]}
          </p>
          </div>
      </motion.div>
    </motion.div>,
    document.body
  )
}

export function PolaroidGrid() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const total = 37

  const handlePrev = () => {
    setLightboxIndex((i) => (i !== null ? (i - 1 + total) % total : 0))
  }
  const handleNext = () => {
    setLightboxIndex((i) => (i !== null ? (i + 1) % total : 0))
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 justify-items-center">
        {Array.from({ length: total }, (_, i) => (
          <Polaroid
            key={i}
            src={`/photos/photo-${i + 1}.jpg`}
            index={i}
            onClick={() => setLightboxIndex(i)}
          />
        ))}
      </div>
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            key={lightboxIndex}
            index={lightboxIndex}
            total={total}
            onClose={() => setLightboxIndex(null)}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )}
      </AnimatePresence>
    </>
  )
}
