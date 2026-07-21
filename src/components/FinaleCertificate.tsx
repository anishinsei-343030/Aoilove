'use client'

import { useCallback, useEffect, useRef } from 'react'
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

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r1: number, r2: number, alpha: number) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#d4a373'
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? r1 : r2
    const a = (i * Math.PI) / 4 - Math.PI / 2
    const x = cx + r * Math.cos(a)
    const y = cy + r * Math.sin(a)
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save()
  ctx.fillStyle = 'rgba(212, 163, 71, 0.4)'
  ctx.beginPath()
  ctx.moveTo(cx, cy - size)
  ctx.lineTo(cx + size, cy)
  ctx.lineTo(cx, cy + size)
  ctx.lineTo(cx - size, cy)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function FinaleCertificate({ name }: FinaleCertificateProps) {
  const candleBlown = useStore((s) => s.candleBlown)
  const pandaImagesRef = useRef<HTMLImageElement[]>([])

  useEffect(() => {
    const srcs = ['/pandas/cilukba.gif', '/pandas/pandaputih.gif', '/pandas/pusn.gif', '/pandas/mndkat.gif']
    srcs.forEach((src) => {
      const img = new Image()
      img.src = src
      pandaImagesRef.current.push(img)
    })
  }, [])

  const pandaPositions = [
    { x: 24, y: 16, w: 64, rot: -0.26 },
    { x: 712, y: 18, w: 56, rot: 0.21 },
    { x: 28, y: 504, w: 52, rot: 0.26 },
    { x: 704, y: 500, w: 56, rot: -0.1 },
  ]

  const handleDownload = useCallback(() => {
    const cvs = document.createElement('canvas')
    cvs.width = 800
    cvs.height = 600
    const ctx = cvs.getContext('2d')
    if (!ctx) return

    const grad = ctx.createRadialGradient(400, 300, 0, 400, 300, 500)
    grad.addColorStop(0, '#1f1250')
    grad.addColorStop(1, '#080310')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 800, 600)

    ctx.fillStyle = 'rgba(212, 163, 71, 0.15)'
    ;[[60,80],[740,60],[120,520],[680,540],[40,300],[760,300],[400,45],[400,565],[200,80],[600,80],[150,490],[650,490],[320,65],[480,65],[70,160],[730,160],[70,440],[730,440],[200,560],[600,560]].forEach(([x,y]) => {
      ctx.beginPath()
      ctx.arc(x, y, 2, 0, Math.PI * 2)
      ctx.fill()
    })

    ctx.save()
    ctx.shadowColor = 'rgba(212, 163, 71, 0.3)'
    ctx.shadowBlur = 100
    ctx.strokeStyle = 'rgba(212, 163, 71, 0.06)'
    ctx.lineWidth = 1
    roundRect(ctx, 20, 20, 760, 560, 24)
    ctx.restore()

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.2)'
    ctx.lineWidth = 1
    roundRect(ctx, 28, 28, 744, 544, 20)

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.5)'
    ctx.lineWidth = 3
    roundRect(ctx, 32, 32, 736, 536, 18)

    drawStar(ctx, 44, 44, 12, 6, 0.55)
    drawStar(ctx, 756, 44, 12, 6, 0.55)
    drawStar(ctx, 44, 556, 12, 6, 0.55)
    drawStar(ctx, 756, 556, 12, 6, 0.55)
    drawStar(ctx, 400, 38, 6, 3, 0.35)
    drawStar(ctx, 400, 562, 6, 3, 0.35)

    ctx.save()
    ctx.font = '28px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('\uD83D\uDC95', 400, 112)
    ctx.restore()

    ctx.save()
    ctx.shadowColor = 'rgba(212, 163, 71, 0.4)'
    ctx.shadowBlur = 20
    ctx.fillStyle = '#d4a373'
    ctx.font = 'bold 32px "Great Vibes", "Playfair Display", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Certificate of Awesomeness', 400, 170)
    ctx.restore()

    drawStar(ctx, 245, 170, 5, 2.5, 0.25)
    drawStar(ctx, 555, 170, 5, 2.5, 0.25)

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(270, 210)
    ctx.lineTo(370, 210)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(430, 210)
    ctx.lineTo(530, 210)
    ctx.stroke()
    drawDiamond(ctx, 400, 210, 5)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.font = '13px "Inter", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Officially awarded to', 400, 260)

    ctx.save()
    ctx.shadowColor = 'rgba(212, 163, 71, 0.25)'
    ctx.shadowBlur = 10
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.font = 'bold 48px "Great Vibes", "Playfair Display", serif'
    ctx.fillText(name.toUpperCase(), 400, 330)
    ctx.restore()

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.15)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(180, 330)
    ctx.lineTo(260, 330)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(540, 330)
    ctx.lineTo(620, 330)
    ctx.stroke()
    drawStar(ctx, 270, 330, 3, 1.5, 0.2)
    drawStar(ctx, 530, 330, 3, 1.5, 0.2)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.font = '17px "Inter", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('For being absolutely, unequivocally, wonderfully', 400, 400)

    ctx.save()
    ctx.shadowColor = 'rgba(212, 163, 71, 0.25)'
    ctx.shadowBlur = 8
    ctx.fillStyle = '#d4a373'
    ctx.font = 'bold 34px "Great Vibes", "Playfair Display", serif'
    ctx.fillText('One of a kind \u2728', 400, 470)
    ctx.restore()

    ctx.strokeStyle = 'rgba(212, 163, 71, 0.2)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(300, 510)
    ctx.lineTo(500, 510)
    ctx.stroke()
    drawDiamond(ctx, 400, 510, 4)

    pandaPositions.forEach((p, i) => {
      const img = pandaImagesRef.current[i]
      if (!img || !img.complete) return
      ctx.save()
      ctx.globalAlpha = 0.35
      ctx.translate(p.x + p.w / 2, p.y + p.w / 2)
      ctx.rotate(p.rot)
      ctx.drawImage(img, -p.w / 2, -p.w / 2, p.w, p.w)
      ctx.restore()
    })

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
          <div className="text-5xl mb-4">💕</div>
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
        <img src="/pandas/cilukba.gif" alt="" className="absolute top-2 left-2 w-14 opacity-40 -rotate-12 pointer-events-none z-0" />
        <img src="/pandas/pandaputih.gif" alt="" className="absolute top-2 right-2 w-12 opacity-35 rotate-12 pointer-events-none z-0" />
        <img src="/pandas/pusn.gif" alt="" className="absolute bottom-2 left-2 w-11 opacity-35 rotate-15 pointer-events-none z-0" />
        <img src="/pandas/mndkat.gif" alt="" className="absolute bottom-2 right-2 w-12 opacity-40 -rotate-6 pointer-events-none z-0" />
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