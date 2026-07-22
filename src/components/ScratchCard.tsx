'use client'

import { useRef, useState, useEffect } from 'react'
import { motion } from 'framer-motion'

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

  const brushRadius = Math.max(16, Math.min(24, size.w * 0.06))

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return null
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawing.current = true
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

  const handlePointerUp = () => {
    isDrawing.current = false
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
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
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
    let clear = 0
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) clear++
    }
    const threshold = size.w < 380 ? 0.35 : 0.5
    if (clear / (canvas.width * canvas.height) > threshold) {
      setScratched(true)
      onRevealed?.()
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="p-6 sm:p-10 rounded-2xl bg-gradient-to-br from-starlight/[0.12] to-rose-400/[0.08] backdrop-blur-md border border-starlight/20">
        {children}
      </div>
      {!scratched && (
        ready ? (
          <canvas
            ref={canvasRef}
            width={size.w}
            height={size.h}
            className="absolute inset-0 w-full h-full rounded-2xl cursor-crosshair touch-none"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerUp}
          />
        ) : (
          <div className="absolute inset-0 w-full h-full rounded-2xl bg-[#8b5cf6] flex items-center justify-center pointer-events-none">
            <p className="text-[#a78bfa] font-bold text-lg tracking-wider">
              Scratch to reveal ✨
            </p>
          </div>
        )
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
