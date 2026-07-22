'use client'

import { useEffect, useRef } from 'react'

interface Firefly {
  x: number
  y: number
  size: number
  speedY: number
  speedX: number
  opacity: number
  color: string
}

interface LeafData {
  a: number
  l: number
  w: number
  c1: string
  c2: string
  sway: number
}

interface StemData {
  endX: number
  endY: number
  cpX: number
  cpY: number
  length: number
  delay: number
  sway: number
  fColor: string
  fGlow: string
  pColor: string
}

const baseLeavesData: LeafData[] = [
  { a: -1.0, l: 180, w: 45, c1: '#001a1a', c2: '#007777', sway: 0.1 },
  { a: 1.0, l: 180, w: 45, c1: '#001a1a', c2: '#007777', sway: 0.2 },
  { a: -0.6, l: 240, w: 55, c1: '#012a28', c2: '#0099aa', sway: 0.3 },
  { a: 0.6, l: 240, w: 55, c1: '#012a28', c2: '#0099aa', sway: 0.4 },
  { a: -0.3, l: 280, w: 50, c1: '#012a28', c2: '#00cccc', sway: 0.5 },
  { a: 0.3, l: 280, w: 50, c1: '#012a28', c2: '#00cccc', sway: 0.6 },
  { a: -0.8, l: 140, w: 35, c1: '#023a38', c2: '#00ffff', sway: 0.7 },
  { a: 0.8, l: 140, w: 35, c1: '#023a38', c2: '#00ffff', sway: 0.8 },
  { a: -0.15, l: 180, w: 40, c1: '#023a38', c2: '#00ffff', sway: 0.9 },
  { a: 0.15, l: 180, w: 40, c1: '#023a38', c2: '#00ffff', sway: 1.0 },
]

interface GerberaData {
  x: number
  y: number
  delay: number
  sway: number
  color: string
}

const stemsData: StemData[] = [
  { endX: -160, endY: -220, cpX: -180, cpY: -100, length: 240, delay: 1.5, sway: 0.5, fColor: '#ffe6eb', fGlow: '#ff0055', pColor: '#ffff00' },
  { endX: 160, endY: -240, cpX: 180, cpY: -120, length: 260, delay: 2.2, sway: 1.5, fColor: '#ffffe6', fGlow: '#ffaa00', pColor: '#ff0055' },
  { endX: -80, endY: -320, cpX: -100, cpY: -150, length: 340, delay: 3.0, sway: 0.8, fColor: '#ffffe6', fGlow: '#ffcc00', pColor: '#ff5500' },
  { endX: 80, endY: -300, cpX: 100, cpY: -120, length: 320, delay: 3.8, sway: 1.8, fColor: '#ffe6eb', fGlow: '#ff0055', pColor: '#ffff00' },
  { endX: 0, endY: -430, cpX: 20, cpY: -200, length: 440, delay: 5.0, sway: 2.5, fColor: '#eaffff', fGlow: '#00ffff', pColor: '#ccff00' },
]

const gerberaData: GerberaData[] = [
  { x: -200, y: -260, delay: 2.0, sway: 0.6, color: '#ff8fa3' },
  { x: 200, y: -280, delay: 3.0, sway: 1.2, color: '#ff4d6d' },
  { x: 0, y: -360, delay: 4.5, sway: 2.0, color: '#ffd166' },
]

function easeOutQuart(x: number) {
  return 1 - Math.pow(1 - x, 4)
}

export function FlowerAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedRef = useRef(false)

  useEffect(() => {
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reducedRef.current) return
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D

    let width: number
    let height: number
    let centerX: number
    let bottomY: number
    let animId: number

    function resize() {
      if (!canvas || !ctx) return
      width = window.innerWidth
      height = window.innerHeight
      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)
      centerX = width / 2
      bottomY = height - height * 0.15
    }
    window.addEventListener('resize', resize)
    resize()

    const fireflies: Firefly[] = Array.from({ length: 25 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.5,
      speedY: Math.random() * 1 + 0.3,
      speedX: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.3,
      color: Math.random() > 0.5 ? '#00ffff' : '#ccff00',
    }))

    let startTime = Date.now()

    function drawLeaf(
      x: number, y: number, length: number, w: number,
      angle: number, progress: number, c1: string, c2: string
    ) {
      if (progress <= 0) return
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(progress, progress)

      const grad = ctx.createLinearGradient(0, 0, 0, -length)
      grad.addColorStop(0, c1)
      grad.addColorStop(1, c2)

      ctx.fillStyle = grad
      ctx.shadowColor = c2
      ctx.shadowBlur = 15

      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(-w, -length * 0.4, -w * 0.2, -length, 0, -length)
      ctx.bezierCurveTo(w * 0.2, -length, w, -length * 0.4, 0, 0)
      ctx.fill()

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
      ctx.lineWidth = 1.5
      ctx.shadowBlur = 0
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(0, -length / 2, 0, -length * 0.9)
      ctx.stroke()

      ctx.restore()
    }

    function drawStem(
      startX: number, startY: number,
      endX: number, endY: number,
      cpX: number, cpY: number, progress: number
    ) {
      if (progress <= 0) return
      ctx.save()
      ctx.strokeStyle = '#00e5ff'
      ctx.lineWidth = 3.5
      ctx.lineCap = 'round'
      ctx.shadowBlur = 12
      ctx.shadowColor = '#00e5ff'

      ctx.beginPath()
      ctx.moveTo(startX, startY)

      for (let t = 0; t <= progress; t += 0.01) {
        const cx = Math.pow(1 - t, 2) * startX + 2 * (1 - t) * t * cpX + Math.pow(t, 2) * endX
        const cy = Math.pow(1 - t, 2) * startY + 2 * (1 - t) * t * cpY + Math.pow(t, 2) * endY
        ctx.lineTo(cx, cy)
      }

      const fx = Math.pow(1 - progress, 2) * startX + 2 * (1 - progress) * progress * cpX + Math.pow(progress, 2) * endX
      const fy = Math.pow(1 - progress, 2) * startY + 2 * (1 - progress) * progress * cpY + Math.pow(progress, 2) * endY
      ctx.lineTo(fx, fy)

      ctx.stroke()
      ctx.restore()
    }

    function drawFlower(
      x: number, y: number, angle: number,
      bloomProgress: number,
      petalColor: string, glowColor: string, centerPollenColor: string
    ) {
      if (bloomProgress <= 0) return
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(bloomProgress, bloomProgress)

      ctx.fillStyle = petalColor
      ctx.shadowColor = glowColor
      ctx.shadowBlur = 25

      for (let i = -1; i <= 1; i++) {
        ctx.save()
        ctx.rotate(i * 0.4)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(-15, -30, 0, -55)
        ctx.quadraticCurveTo(15, -30, 0, 0)
        ctx.fill()
        ctx.restore()
      }

      ctx.fillStyle = centerPollenColor
      ctx.shadowColor = centerPollenColor
      ctx.shadowBlur = 15

      ctx.beginPath()
      ctx.arc(0, -15, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(-10, -25, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(10, -25, 3, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }

    function drawGerberaBloom(
      x: number, y: number,
      bloomProgress: number,
      petalColor: string
    ) {
      if (bloomProgress <= 0) return
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(bloomProgress, bloomProgress)

      ctx.fillStyle = petalColor
      ctx.shadowColor = petalColor
      ctx.shadowBlur = 20

      const petalCount = 16
      const petalLen = 30
      const petalWid = 9

      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2
        ctx.save()
        ctx.rotate(angle)
        ctx.beginPath()
        ctx.ellipse(0, -petalLen, petalWid, petalLen, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      ctx.globalAlpha = 0.85
      ctx.fillStyle = petalColor
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + Math.PI / petalCount
        ctx.save()
        ctx.rotate(angle)
        ctx.beginPath()
        ctx.ellipse(0, -petalLen, petalWid * 0.85, petalLen * 0.85, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      ctx.fillStyle = '#4a2c1a'
      ctx.beginPath()
      ctx.arc(0, 0, 10, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        ctx.beginPath()
        ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()
    }

    function animate() {
      ctx.clearRect(0, 0, width, height)

      const timeElapsed = (Date.now() - startTime) / 1000
      const windWave = timeElapsed * 1.5

      fireflies.forEach((f) => {
        f.y -= f.speedY
        f.x += Math.sin(f.y * 0.02) * f.speedX
        if (f.y < -10) {
          f.x = Math.random() * width
          f.y = height + Math.random() * 100
        }
        ctx.save()
        ctx.globalAlpha = f.opacity
        ctx.fillStyle = f.color
        ctx.shadowBlur = 10
        ctx.shadowColor = f.color
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      const scaleFactor = width < 768 ? 0.65 : 1
      ctx.save()
      ctx.translate(centerX, bottomY)
      ctx.scale(scaleFactor, scaleFactor)

      const leafGrowProgress = easeOutQuart(Math.min(timeElapsed / 3.5, 1))

      baseLeavesData.forEach((leaf) => {
        const leafSway = Math.sin(windWave + leaf.sway) * 0.04
        drawLeaf(0, 0, leaf.l, leaf.w, leaf.a + leafSway, leafGrowProgress, leaf.c1, leaf.c2)
      })

      stemsData.forEach((stem) => {
        let stemGrowProgress = Math.max(0, Math.min((timeElapsed - stem.delay) / 3, 1))
        stemGrowProgress = easeOutQuart(stemGrowProgress)

        const stemSwayX = Math.sin(windWave + stem.sway) * 20 * stemGrowProgress
        const currentEndX = stem.endX + stemSwayX
        const currentCpX = stem.cpX + stemSwayX * 0.5
        const currentCpY = stem.cpY

        drawStem(0, 0, currentEndX, stem.endY, currentCpX, currentCpY, stemGrowProgress)

        if (stemGrowProgress > 0) {
          const tipX = Math.pow(1 - stemGrowProgress, 2) * 0 +
            2 * (1 - stemGrowProgress) * stemGrowProgress * currentCpX +
            Math.pow(stemGrowProgress, 2) * currentEndX
          const tipY = Math.pow(1 - stemGrowProgress, 2) * 0 +
            2 * (1 - stemGrowProgress) * stemGrowProgress * currentCpY +
            Math.pow(stemGrowProgress, 2) * stem.endY

          const bloomProgress = Math.max(0, Math.min((stemGrowProgress - 0.8) / 0.2, 1))
          const baseAngle = currentEndX < 0 ? -0.2 : (currentEndX > 0 ? 0.2 : 0)
          const flowerAngle = baseAngle + Math.sin(windWave + stem.sway) * 0.08

          drawFlower(tipX, tipY, flowerAngle, bloomProgress, stem.fColor, stem.fGlow, stem.pColor)
        }
      })

      gerberaData.forEach((g) => {
        let bloomProgress = Math.max(0, Math.min((timeElapsed - g.delay) / 3, 1))
        bloomProgress = easeOutQuart(bloomProgress)
        if (bloomProgress > 0) {
          const sway = Math.sin(windWave + g.sway) * 10
          drawGerberaBloom(g.x + sway, g.y, bloomProgress, g.color)
        }
      })

      ctx.restore()
      if (!hidden) animId = requestAnimationFrame(animate)
    }

    let hidden = false
    const onVisibility = () => {
      hidden = document.hidden
      if (!hidden) animId = requestAnimationFrame(animate)
    }
    document.addEventListener('visibilitychange', onVisibility)

    animId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animId)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0, opacity: 0.4 }}
    />
  )
}
