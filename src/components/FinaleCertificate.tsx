'use client'

import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/store/useStore'

interface FinaleCertificateProps {
  name: string
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
  ctx.stroke()
}

export function FinaleCertificate({ name }: FinaleCertificateProps) {
  const candleBlown = useStore((s) => s.candleBlown)

  const handleDownload = useCallback(() => {
    const cvs = document.createElement('canvas')
    cvs.width = 800
    cvs.height = 600
    const ctx = cvs.getContext('2d')
    if (!ctx) return

    const grad = ctx.createRadialGradient(400, 300, 0, 400, 300, 500)
    grad.addColorStop(0, '#1a1040')
    grad.addColorStop(1, '#0a0520')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 800, 600)

    ctx.shadowColor = 'rgba(212, 163, 71, 0.25)'
    ctx.shadowBlur = 60
    ctx.strokeStyle = 'rgba(212, 163, 71, 0.06)'
    ctx.lineWidth = 1
    roundRect(ctx, 20, 20, 760, 560, 24)
    ctx.shadowBlur = 0

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.35)'
    ctx.lineWidth = 3
    roundRect(ctx, 24, 24, 752, 552, 22)

    ctx.fillStyle = '#d4a373'
    ctx.font = 'bold 30px "Great Vibes", "Playfair Display", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Certificate of Awesomeness', 400, 155)

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(300, 190)
    ctx.lineTo(500, 190)
    ctx.stroke()

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'
    ctx.font = '12px "Inter", sans-serif'
    ctx.fillText('Officially awarded to', 400, 240)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.font = 'bold 44px "Great Vibes", "Playfair Display", serif'
    ctx.fillText(name.toUpperCase(), 400, 310)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.font = '16px "Inter", sans-serif'
    ctx.fillText('For being absolutely, unequivocally, wonderfully', 400, 380)

    ctx.fillStyle = '#d4a373'
    ctx.font = 'bold 32px "Great Vibes", "Playfair Display", serif'
    ctx.fillText('One of a kind \u2728', 400, 450)

    cvs.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `certificate-${name.toLowerCase().replace(/\s+/g, '-')}.png`
      a.click()
      URL.revokeObjectURL(url)
    })
  }, [name])

  return (
    <>
      <motion.div
        className="relative px-8 py-12 sm:px-16 sm:py-16 rounded-2xl border-2 border-starlight/30 bg-deep-space/80 backdrop-blur-sm text-center max-w-lg w-full mx-auto overflow-hidden"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={
          candleBlown
            ? { opacity: 1, scale: 1 }
            : { opacity: 0.5, scale: 0.95 }
        }
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        {candleBlown && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            style={{
              boxShadow: '0 0 30px rgba(212, 163, 71, 0.3), 0 0 60px rgba(212, 163, 71, 0.15), 0 0 120px rgba(212, 163, 71, 0.06)',
            }}
          />
        )}
        {candleBlown && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background:
                'conic-gradient(from 0deg, transparent, rgba(212,163,71,0.08), transparent, rgba(212,163,71,0.08), transparent)',
            }}
          />
        )}
        <motion.div
          className="absolute inset-[2px] rounded-2xl border border-starlight/10 pointer-events-none"
          animate={
            candleBlown
              ? { borderColor: ['rgba(212,163,71,0.2)', 'rgba(212,163,71,0.5)', 'rgba(212,163,71,0.2)'] }
              : {}
          }
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative z-10">
          <div className="text-5xl mb-4">🎂</div>
          <h2 className="text-2xl sm:text-3xl text-starlight mb-2">
            Certificate of Awesomeness
          </h2>
          <div className="w-16 h-px bg-starlight/30 mx-auto my-4" />
          <p className="text-white/50 text-sm uppercase tracking-widest mb-2">
            Officially awarded to
          </p>
          <p className="font-heading text-3xl sm:text-4xl text-white/90 mb-4">
            {name}
          </p>
          <p className="text-white/40 text-sm">
            For being absolutely, unequivocally, wonderfully
          </p>
          <p className="text-starlight font-heading text-xl mt-2">
            One of a kind ✨
          </p>
          {!candleBlown && (
            <p className="text-white/30 text-xs mt-8 animate-pulse">
              Blow out the candle above to seal this certificate
            </p>
          )}
        </div>
      </motion.div>
      {candleBlown && (
        <button
          onClick={handleDownload}
          className="px-6 py-2 rounded-full border border-starlight/40 text-starlight text-sm tracking-wider hover:bg-starlight/10 hover:border-starlight transition-colors"
        >
          Download Certificate ↓
        </button>
      )}
    </>
  )
}
