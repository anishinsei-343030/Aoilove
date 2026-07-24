'use client'

import { useEffect, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

const pandaList = [
  { file: 'pandaputih.gif', label: 'Hello!' },
  { file: 'weee.gif', label: 'Weee!' },
  { file: 'cilukba.gif', label: 'Peek-a-boo!' },
  { file: 'g5.gif', label: 'Dance!' },
  { file: 'mikir.gif', label: 'Thinking...' },
  { file: 'pusn.gif', label: 'Pusn~' },
  { file: 'ngumpet.gif', label: 'Hiding...' },
  { file: 'mndkat.gif', label: 'Coming closer' },
  { file: 'pandapanah.gif', label: 'Arrow!' },
]

function getRandomPosition() {
  return {
    x: Math.random() * 80 + 5,
    y: Math.random() * 70 + 10,
  }
}

interface FloatingPandaProps {
  panda: (typeof pandaList)[number]
  index: number
  onPop: (index: number) => void
  popped: boolean
}

function FloatingPanda({ panda, index, onPop, popped }: FloatingPandaProps) {
  const [pos] = useState(getRandomPosition)
  const [size] = useState(() => Math.random() * 20 + 50)

  if (popped) return null

  return (
    <motion.div
      className="fixed z-[120] cursor-pointer"
      initial={{ opacity: 0, scale: 0, x: pos.x + 'vw', y: pos.y + 'vh' }}
      animate={{
        opacity: [0, 1, 1, 0],
        scale: [0, 1, 1, 0.8],
        y: [pos.y + 'vh', pos.y - 5 + 'vh', pos.y - 10 + 'vh', pos.y - 15 + 'vh'],
      }}
      transition={{
        duration: 8 + Math.random() * 4,
        repeat: Infinity,
        ease: 'easeInOut',
        times: [0, 0.1, 0.7, 1],
      }}
      onClick={() => onPop(index)}
      whileHover={{ scale: 1.2 }}
    >
      <div
        className="rounded-full overflow-hidden shadow-lg border-2 border-text-primary/10"
        style={{ width: size, height: size }}
      >
        <img
          src={`/pandas/${panda.file}`}
          alt={panda.label}
          className="w-full h-full object-cover"
        />
      </div>
    </motion.div>
  )
}

interface FloatingPandasProps {
  count?: number
}

export function FloatingPandas({ count = 4 }: FloatingPandasProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const [activeIndices, setActiveIndices] = useState<number[]>(() =>
    Array.from({ length: count }, (_, i) => i % pandaList.length)
  )
  const [popped, setPopped] = useState<Set<number>>(new Set())
  const [key, setKey] = useState(0)

  const handlePop = useCallback((index: number) => {
    setPopped((prev) => {
      const next = new Set(prev)
      next.add(index)
      return next
    })
    setTimeout(() => {
      setPopped((prev) => {
        const next = new Set(prev)
        next.delete(index)
        return next
      })
      setKey((k) => k + 1)
    }, 2000)
  }, [])

  if (!mounted) return null
  return createPortal(
    <AnimatePresence key={key}>
      {Array.from({ length: count }, (_, i) => (
        <FloatingPanda
          key={`${i}-${key}`}
          panda={pandaList[activeIndices[i] % pandaList.length]}
          index={i}
          onPop={handlePop}
          popped={popped.has(i)}
        />
      ))}
    </AnimatePresence>,
    document.body
  )
}
