'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/store/useStore'
import { downloadCertificate } from '@/lib/certificateDownload'
import { CERTIFICATE_PANDA_SOURCES, CANVAS_HEIGHT, CANVAS_WIDTH, hasVisibleCertificatePixels, isImageDrawable, sanitizeDownloadName } from '@/lib/certificateLayout'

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
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawFiligreeCorner(ctx: CanvasRenderingContext2D, cx: number, cy: number, dirX: number, dirY: number, alpha: number) {
  ctx.save()
  ctx.globalAlpha = alpha
  const col = '#d4a373'
  ctx.strokeStyle = col
  ctx.fillStyle = col
  ctx.lineWidth = 1.5

  ctx.beginPath()
  ctx.arc(cx, cy, 3, 0, Math.PI * 2)
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(cx + dirX * 4, cy)
  ctx.bezierCurveTo(cx + dirX * 16, cy, cx + dirX * 22, cy - dirY * 10, cx + dirX * 32, cy - dirY * 6)
  ctx.bezierCurveTo(cx + dirX * 38, cy - dirY * 3, cx + dirX * 34, cy + dirY * 2, cx + dirX * 28, cy + dirY * 1)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(cx, cy + dirY * 4)
  ctx.bezierCurveTo(cx, cy + dirY * 16, cx - dirX * 10, cy + dirY * 22, cx - dirX * 6, cy + dirY * 32)
  ctx.bezierCurveTo(cx - dirX * 3, cy + dirY * 38, cx + dirX * 2, cy + dirY * 34, cx + dirX * 1, cy + dirY * 28)
  ctx.stroke()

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

const petalColors = ['#ff8fa3', '#ffb3c6', '#ff4d6d', '#ffc2d1', '#fb6f92']

function drawPetal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, color: string, alpha: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(size * 0.3, -size * 0.5, size * 0.7, -size * 0.4, size, 0)
  ctx.bezierCurveTo(size * 0.7, size * 0.4, size * 0.3, size * 0.5, 0, 0)
  ctx.fill()
  ctx.restore()
}

const floralPetals = [
  { x: 85, y: 85, s: 16, r: 0.8, c: petalColors[0] },
  { x: 715, y: 85, s: 14, r: -0.5, c: petalColors[1] },
  { x: 55, y: 145, s: 11, r: 1.2, c: petalColors[3] },
  { x: 745, y: 140, s: 12, r: -0.8, c: petalColors[2] },
  { x: 80, y: 420, s: 13, r: 0.3, c: petalColors[4] },
  { x: 720, y: 400, s: 15, r: -1.0, c: petalColors[0] },
  { x: 60, y: 490, s: 12, r: -0.4, c: petalColors[2] },
  { x: 740, y: 495, s: 11, r: 0.6, c: petalColors[3] },
  { x: 400, y: 530, s: 10, r: 1.1, c: petalColors[1] },
  { x: 400, y: 55, s: 10, r: -0.2, c: petalColors[4] },
  { x: 200, y: 100, s: 9, r: 0.9, c: petalColors[0] },
  { x: 600, y: 98, s: 10, r: -0.7, c: petalColors[2] },
]

function hexToRgba(hex: string, a: number) {
  const c = hex.replace('#', '')
  return `rgba(${parseInt(c.substring(0, 2), 16)},${parseInt(c.substring(2, 4), 16)},${parseInt(c.substring(4, 6), 16)},${a})`
}

const pandaPositions = [
  { x: 75, y: 55, w: 120, rot: -0.22 },
  { x: 605, y: 55, w: 120, rot: 0.2 },
  { x: 70, y: 410, w: 115, rot: 0.25 },
  { x: 615, y: 410, w: 115, rot: -0.15 },
]

export function FinaleCertificate({ name }: FinaleCertificateProps) {
  const pandaImagesRef = useRef<HTMLImageElement[]>([])
  const flowerImagesRef = useRef<HTMLImageElement[]>([])
  const petImagesRef = useRef<HTMLImageElement[]>([])
  const candleBlown = useStore((s) => s.candleBlown)
  const [downloadError, setDownloadError] = useState(false)

  useEffect(() => {
    const srcs = CERTIFICATE_PANDA_SOURCES
    srcs.forEach((src) => {
      const img = new Image()
      img.src = src
      pandaImagesRef.current.push(img)
    })
    const flowerSrcs = [
      '/Flowers/Flor_de_Margarita_Gerbera_png_aislado_sobre_fondo_transparente___PSD_generado_con_IA-removebg-preview.png',
      '/Flowers/Sunflower_PNG__Free_AI-Generated_PSD-removebg-preview.png',
    ]
    flowerSrcs.forEach((src) => {
      const img = new Image()
      img.src = src
      flowerImagesRef.current.push(img)
    })
    const petSrcs = ['/Pets/CertificatePet1.png', '/Pets/CertificatePet2.png']
    petSrcs.forEach((src) => {
      const img = new Image()
      img.src = src
      petImagesRef.current.push(img)
    })
  }, [])

  const downloadInProgressRef = useRef(false)

  const handleDownload = useCallback(async () => {
    if (downloadInProgressRef.current) return
    downloadInProgressRef.current = true
    setDownloadError(false)
    try {
      const allImages = [...pandaImagesRef.current, ...flowerImagesRef.current, ...petImagesRef.current]
      await Promise.all(allImages.map((img) => {
        if (img.complete) return Promise.resolve()
        return new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true })
          img.addEventListener('error', () => resolve(), { once: true })
        })
      }))
      const cvs = document.createElement('canvas')
      cvs.width = CANVAS_WIDTH
      cvs.height = CANVAS_HEIGHT
      const ctx = cvs.getContext('2d')
      if (!ctx) throw new Error('Certificate canvas is unavailable')
      ctx.scale(2, 2)
      await document.fonts.ready
      const root = getComputedStyle(document.documentElement)
      const bgDeep = root.getPropertyValue('--deep-space').trim()
      const bgTwilight = root.getPropertyValue('--twilight').trim()
      const textColor = root.getPropertyValue('--text-primary').trim()
      const sakura = root.getPropertyValue('--sakura').trim()
      const starlight = root.getPropertyValue('--starlight').trim()
      const cyan = root.getPropertyValue('--cyan').trim()

      const grad = ctx.createRadialGradient(400, 300, 0, 400, 300, 500)
      grad.addColorStop(0, bgTwilight)
      grad.addColorStop(1, bgDeep)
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

      ctx.save()
      ctx.setLineDash([4, 6])
      ctx.strokeStyle = 'rgba(212, 163, 71, 0.35)'
      ctx.lineWidth = 1
      roundRect(ctx, 30, 30, 740, 540, 19)
      ctx.restore()

      const goldGrad = ctx.createLinearGradient(32, 0, 768, 0)
      goldGrad.addColorStop(0, '#b8860b')
      goldGrad.addColorStop(0.3, '#d4a373')
      goldGrad.addColorStop(0.5, '#f0d68a')
      goldGrad.addColorStop(0.7, '#d4a373')
      goldGrad.addColorStop(1, '#b8860b')
      ctx.strokeStyle = goldGrad
      ctx.lineWidth = 3
      roundRect(ctx, 32, 32, 736, 536, 18)

      drawFiligreeCorner(ctx, 65, 65, 1, 1, 0.8)
      drawFiligreeCorner(ctx, 735, 65, -1, 1, 0.8)
      drawFiligreeCorner(ctx, 65, 535, 1, -1, 0.8)
      drawFiligreeCorner(ctx, 735, 535, -1, -1, 0.8)
      drawStar(ctx, 400, 52, 6, 3, 0.35)
      drawStar(ctx, 400, 548, 6, 3, 0.35)

      ctx.save()
      ctx.shadowColor = hexToRgba(sakura, 0.6)
      ctx.shadowBlur = 50
      ctx.font = '90px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('\uD83D\uDC95', 400, 130)
      ctx.shadowColor = 'transparent'
      ctx.fillText('\uD83D\uDC95', 400, 130)
      ctx.restore()

      floralPetals.forEach((p) => {
        drawPetal(ctx, p.x, p.y, p.s, p.r, p.c, 0.25)
      })

      ctx.save()
      ctx.shadowColor = 'rgba(212, 163, 71, 0.4)'
      ctx.shadowBlur = 20
      ctx.fillStyle = '#d4a373'
      ctx.font = '40px "Great Vibes", "Playfair Display", serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Certificate of Best Girlfriend Ever', 400, 190)
      ctx.restore()

      drawStar(ctx, 235, 190, 5, 2.5, 0.25)
      drawStar(ctx, 565, 190, 5, 2.5, 0.25)

      ctx.strokeStyle = 'rgba(212, 163, 71, 0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(270, 230)
      ctx.lineTo(370, 230)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(430, 230)
      ctx.lineTo(530, 230)
      ctx.stroke()
      drawDiamond(ctx, 400, 230, 5)

      ctx.fillStyle = hexToRgba(textColor, 0.5)
      ctx.font = '16px "Inter", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Officially awarded to', 400, 285)

      ctx.save()
      const nameGrad = ctx.createLinearGradient(200, 0, 600, 0)
      nameGrad.addColorStop(0, sakura)
      nameGrad.addColorStop(0.5, starlight)
      nameGrad.addColorStop(1, cyan)
      ctx.shadowColor = hexToRgba(starlight, 0.3)
      ctx.shadowBlur = 14
      ctx.fillStyle = nameGrad
      ctx.font = '62px "Great Vibes", "Playfair Display", serif'
      ctx.fillText(name.charAt(0).toUpperCase() + name.slice(1).toLowerCase(), 400, 370)
      ctx.restore()

      ctx.strokeStyle = 'rgba(212, 163, 71, 0.15)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(160, 370)
      ctx.lineTo(250, 370)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(550, 370)
      ctx.lineTo(640, 370)
      ctx.stroke()
      drawStar(ctx, 260, 370, 4, 2, 0.2)
      drawStar(ctx, 540, 370, 4, 2, 0.2)

      ctx.fillStyle = hexToRgba(textColor, 0.4)
      ctx.font = '20px "Inter", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('For being the sweetest, most caring, and most', 400, 425)
      ctx.fillText('wonderful', 400, 450)

      ctx.save()
      ctx.shadowColor = 'rgba(212, 163, 71, 0.25)'
      ctx.shadowBlur = 10
      ctx.fillStyle = '#d4a373'
      ctx.font = '42px "Great Vibes", "Playfair Display", serif'
      ctx.fillText('My one and only \uD83D\uDC95', 400, 515)
      ctx.restore()

      ctx.strokeStyle = 'rgba(212, 163, 71, 0.2)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(275, 545)
      ctx.lineTo(525, 545)
      ctx.stroke()
      drawDiamond(ctx, 400, 545, 5)

      pandaPositions.forEach((p, i) => {
        const img = pandaImagesRef.current[i]
        if (!isImageDrawable(img) || !img.complete) return
        ctx.save()
        ctx.globalAlpha = 0.8
        ctx.translate(p.x + p.w / 2, p.y + p.w / 2)
        ctx.rotate(p.rot)
        ctx.drawImage(img, -p.w / 2, -p.w / 2, p.w, p.w)
        ctx.restore()
      })

      const flowerPositions = [
        { x: 240, y: 360, w: 65, rot: -0.2 },
        { x: 520, y: 360, w: 65, rot: 0.15 },
      ]
      flowerPositions.forEach((fp, i) => {
        const img = flowerImagesRef.current[i]
        if (!isImageDrawable(img) || !img.complete) return
        ctx.save()
        ctx.globalAlpha = 0.55
        ctx.translate(fp.x + fp.w / 2, fp.y + fp.w / 2)
        ctx.rotate(fp.rot)
        ctx.drawImage(img, -fp.w / 2, -fp.w / 2, fp.w, fp.w)
        ctx.restore()
      })

      const certPetPositions = [
        { x: 310, y: 360, w: 55, rot: -0.1 },
        { x: 475, y: 360, w: 55, rot: 0.1 },
      ]
      certPetPositions.forEach((pp, i) => {
        const img = petImagesRef.current[i]
        if (!isImageDrawable(img) || !img.complete) return
        ctx.save()
        ctx.globalAlpha = 0.7
        ctx.translate(pp.x + pp.w / 2, pp.y + pp.w / 2)
        ctx.rotate(pp.rot)
        ctx.drawImage(img, -pp.w / 2, -pp.w / 2, pp.w, pp.w)
        ctx.restore()
      })

      const pixels = new Uint8ClampedArray(12)
      ;[[8, 8], [CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2], [CANVAS_WIDTH - 9, CANVAS_HEIGHT - 9]].forEach(([x, y], index) => {
        pixels.set(ctx.getImageData(x, y, 1, 1).data, index * 4)
      })
      if (!hasVisibleCertificatePixels(pixels)) throw new Error('Certificate canvas rendered blank')
      const imageData = cvs.toDataURL('image/png')
      if (!imageData.startsWith('data:image/png;base64,') || imageData.length < 1000) {
        throw new Error('Certificate PNG could not be generated')
      }
      await downloadCertificate(imageData, `certificate-${sanitizeDownloadName(name)}.png`)
    } catch {
      setDownloadError(true)
    } finally {
      downloadInProgressRef.current = false
    }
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
          <div className="text-6xl mb-4" style={{ filter: 'drop-shadow(0 0 10px rgba(255,107,157,0.4))' }}>💕</div>
          <h2 className="text-2xl sm:text-3xl text-starlight mb-2">
            Certificate of Best Girlfriend Ever
          </h2>
          <div className="w-16 h-px bg-starlight/30 mx-auto my-4" />
          <p className="text-text-primary/50 text-sm uppercase tracking-widest mb-2">
            Officially awarded to
          </p>
          <p className="font-heading text-3xl sm:text-4xl bg-gradient-to-r from-sakura via-starlight to-cyan bg-clip-text text-transparent leading-[1.4] py-1 mb-4">
            {name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()}
          </p>
          <p className="text-text-primary/40 text-sm">
            For being the sweetest, most caring, and most<br />
            wonderful
          </p>
          <p className="text-starlight font-heading text-xl mt-2">
            My one and only 💕
          </p>
          {!candleBlown && (
            <p className="text-text-primary/30 text-xs mt-8 animate-pulse">
              Blow out the candle above to seal this certificate
            </p>
          )}
        </div>
        <img src={CERTIFICATE_PANDA_SOURCES[0]} alt="" className="absolute top-6 left-6 w-20 opacity-95 -rotate-12 pointer-events-none z-0" />
        <img src={CERTIFICATE_PANDA_SOURCES[1]} alt="" className="absolute top-6 right-6 w-20 opacity-95 rotate-12 pointer-events-none z-0" />
        <img src={CERTIFICATE_PANDA_SOURCES[2]} alt="" className="absolute bottom-10 left-6 w-18 opacity-95 rotate-15 pointer-events-none z-0" />
        <img src={CERTIFICATE_PANDA_SOURCES[3]} alt="" className="absolute bottom-10 right-6 w-18 opacity-95 -rotate-6 pointer-events-none z-0" />
        <img src="/Flowers/Flor_de_Margarita_Gerbera_png_aislado_sobre_fondo_transparente___PSD_generado_con_IA-removebg-preview.png" alt="" className="absolute top-[56%] left-2 sm:left-8 w-14 opacity-50 -rotate-12 pointer-events-none z-0" />
        <img src="/Flowers/Sunflower_PNG__Free_AI-Generated_PSD-removebg-preview.png" alt="" className="absolute top-[56%] right-2 sm:right-8 w-12 opacity-50 rotate-12 pointer-events-none z-0" />
        <img src="/Pets/CertificatePet2.png" alt="" className="absolute top-[50%] left-[22%] w-12 opacity-70 pointer-events-none z-0" />
        <img src="/Pets/CertificatePet1.png" alt="" className="absolute top-[50%] right-[22%] w-12 opacity-70 pointer-events-none z-0" />
        <div className="absolute top-16 left-12 w-4 h-4 rounded-full bg-rose-300/20 pointer-events-none -rotate-12 z-0" />
        <div className="absolute top-14 right-14 w-3 h-3 rounded-full bg-pink-400/20 pointer-events-none rotate-45 z-0" />
        <div className="absolute top-28 left-8 w-3 h-3 rounded-full bg-rose-200/25 pointer-events-none rotate-30 z-0" />
        <div className="absolute top-32 right-10 w-4 h-3 rounded-full bg-pink-300/20 pointer-events-none -rotate-20 z-0" />
        <div className="absolute bottom-28 left-10 w-3 h-4 rounded-full bg-rose-300/20 pointer-events-none rotate-60 z-0" />
        <div className="absolute bottom-32 right-8 w-4 h-3 rounded-full bg-pink-400/20 pointer-events-none -rotate-40 z-0" />
        <div className="absolute bottom-16 left-14 w-3 h-3 rounded-full bg-rose-200/25 pointer-events-none rotate-10 z-0" />
        <div className="absolute bottom-14 right-12 w-4 h-4 rounded-full bg-pink-300/20 pointer-events-none -rotate-15 z-0" />
      </motion.div>
      {candleBlown && (
        <>
          <button
            onClick={handleDownload}
            className="px-6 py-2 rounded-full border border-starlight/40 text-starlight text-sm tracking-wider hover:bg-starlight/10 hover:border-starlight transition-colors"
          >
            Download Certificate ↓
          </button>
          {downloadError && (
            <p className="text-rose-300 text-xs" role="status">
              Could not save the certificate. Please try again.
            </p>
          )}
        </>
      )}
    </>
  )
}
