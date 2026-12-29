'use client'

import { useRef, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CANVAS_HEIGHT, CANVAS_WIDTH, canvasBrushRadius, isRevealed, scalePointer } from '@/lib/scratchMath'

interface ScratchCardProps {
  children: React.ReactNode
  className?: string
  onRevealed?: () => void
  initialRevealed?: boolean
}

export function ScratchCard({ children, className = '', onRevealed, initialRevealed = false }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scratched, setScratched] = useState(initialRevealed)
  const isDrawing = useRef(false)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  const [size, setSize] = useState({ w: 400, h: 300 })
  const revealedOnceRef = useRef(initialRevealed)

  useEffect(() => {
    if (!initialRevealed) return
    revealedOnceRef.current = true
  }, [initialRevealed])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const { width, height } = e.contentRect
        if (width > 0 && height > 0) {
          setSize({ w: Math.round(width), h: Math.round(height) })
        }
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (scratched) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#8b5cf6'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#a78bfa'
    const text = 'Scratch to reveal ✨'
    ctx.font = `bold ${Math.min(20, size.w * 0.05)}px Playfair Display, serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, canvas.width / 2, canvas.height / 2)
    setReady(true)
  }, [size, scratched])

  const brushRadius = canvasBrushRadius(size.w)

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return null
    return scalePointer(e.clientX, e.clientY, rect)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawing.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    const pos = getPos(e)
    if (!pos) return
    lastPosRef.current = pos
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, brushRadius, 0, Math.PI * 2)
    ctx.fill()
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawing.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    lastPosRef.current = null
    checkScratched()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const last = lastPosRef.current
    if (!last) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const pos = scalePointer(e.clientX, e.clientY, rect)
    if (!pos) return
    const { x, y } = pos
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = brushRadius * 2
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    lastPosRef.current = { x, y }
  }

  const checkScratched = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    if (isRevealed(data, size.w) && !revealedOnceRef.current) {
      revealedOnceRef.current = true
      setScratched(true)
      onRevealed?.()
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="p-6 sm:p-10 rounded-2xl bg-gradient-to-br from-starlight/[0.12] to-rose-400/[0.08] backdrop-blur-md border border-starlight/20">
        {children}
      </div>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="absolute inset-0 w-full h-full rounded-2xl cursor-crosshair touch-none"
        style={{ display: scratched ? 'none' : 'block' }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerCancel={handlePointerUp}
      />
      {!scratched && !ready && (
        <div className="absolute inset-0 w-full h-full rounded-2xl bg-[#8b5cf6] flex items-center justify-center cursor-wait">
          <p className="text-[#a78bfa] font-bold text-lg tracking-wider">
            Scratch to reveal ✨
          </p>
        </div>
      )}
      {!scratched && (
        <button
          type="button"
          onClick={() => {
            if (revealedOnceRef.current) return
            revealedOnceRef.current = true
            setScratched(true)
            onRevealed?.()
          }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-full bg-[#8b5cf6] text-white text-sm border border-white/20"
        >
          Reveal without scratching
        </button>
      )}
      {scratched && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-4 right-4 px-3 py-1 rounded-full bg-starlight/20 border border-starlight/40 text-starlight text-xs"
        >
          ✨ Revealed
        </motion.div>
      )}
    </div>
  )
}
