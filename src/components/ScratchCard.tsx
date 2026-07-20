'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface ScratchCardProps {
  children: React.ReactNode
  className?: string
  onRevealed?: () => void
}

export function ScratchCard({ children, className = '', onRevealed }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [scratched, setScratched] = useState(false)
  const isDrawing = useRef(false)

  const initCanvas = (canvas: HTMLCanvasElement | null) => {
    if (!canvas || scratched) return
    canvasRef.current = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#8b5cf6'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#a78bfa'
    const text = 'Scratch to reveal ✨'
    ctx.font = 'bold 20px Playfair Display, serif'
    ctx.textAlign = 'center'
    ctx.fillText(text, canvas.width / 2, canvas.height / 2)
  }

  const handlePointerDown = () => {
    isDrawing.current = true
  }

  const handlePointerUp = () => {
    isDrawing.current = false
    checkScratched()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 24, 0, Math.PI * 2)
    ctx.fill()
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
    if (clear / (canvas.width * canvas.height) > 0.5) {
      setScratched(true)
      onRevealed?.()
    }
  }

  return (
    <div className={`relative ${className}`}>
      <div className="p-6 sm:p-10 rounded-2xl bg-white/5 border border-glass-border">
        {children}
      </div>
      {!scratched && (
        <canvas
          ref={initCanvas}
          width={400}
          height={300}
          className="absolute inset-0 w-full h-full rounded-2xl cursor-crosshair touch-none"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerUp}
        />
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
