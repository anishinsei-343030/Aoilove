'use client'

import { useEffect, useState, useCallback, memo } from 'react'
import { createPortal } from 'react-dom'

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

const FloatingPanda = memo(function FloatingPanda({ panda, index, onPop, popped }: FloatingPandaProps) {
  const [pos] = useState(getRandomPosition)
  const [size] = useState(() => Math.random() * 20 + 50)
  const [animDuration] = useState(() => 15 + Math.random() * 5)
  const [animDelay] = useState(() => -Math.random() * 20)

  if (popped) return null

  return (
    <div
      className="fixed z-[120] cursor-pointer"
      style={{
        left: pos.x + 'vw',
        top: pos.y + 'vh',
        animation: `pandaEntry ${animDuration}s ease-in-out ${animDelay}s infinite`,
      }}
      onClick={() => onPop(index)}
    >
      <div
        className="rounded-full overflow-hidden shadow-lg border-2 border-text-primary/10 hover:scale-110 transition-transform"
        style={{ width: size, height: size }}
      >
        <img
          src={`/pandas/${panda.file}`}
          alt={panda.label}
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  )
})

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
  const [resetCounts, setResetCounts] = useState<number[]>(() =>
    Array.from({ length: count }, () => 0)
  )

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
      setResetCounts((prev) => {
        const next = [...prev]
        next[index]++
        return next
      })
    }, 2000)
  }, [])

  if (!mounted) return null
  return createPortal(
    <>
      {Array.from({ length: count }, (_, i) => (
        <FloatingPanda
          key={`${i}-${resetCounts[i]}`}
          panda={pandaList[activeIndices[i] % pandaList.length]}
          index={i}
          onPop={handlePop}
          popped={popped.has(i)}
        />
      ))}
    </>,
    document.body
  )
}
