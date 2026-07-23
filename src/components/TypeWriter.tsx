'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface TypeWriterProps {
  lines: string[]
  onComplete: () => void
  className?: string
}

export function TypeWriter({ lines, onComplete, className = '' }: TypeWriterProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [done, setDone] = useState(false)
  const [reduced, setReduced] = useState(false)

  const currentLine = lines[lineIndex] ?? ''

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useEffect(() => {
    if (reduced) {
      setDone(true)
      onComplete()
      return
    }
    if (done) return

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (charIndex < currentLine.length) {
            setCharIndex((i) => i + 1)
          } else {
            if (lineIndex < lines.length - 1) {
              setTimeout(() => setIsDeleting(true), 800)
            } else {
              setDone(true)
              onComplete()
            }
          }
        } else {
          if (charIndex > 0) {
            setCharIndex((i) => i - 1)
          } else {
            setIsDeleting(false)
            setLineIndex((i) => i + 1)
          }
        }
      },
      isDeleting ? 100 : 200 + Math.random() * 150
    )

    return () => clearTimeout(timeout)
  }, [charIndex, lineIndex, isDeleting, done, currentLine, lines, onComplete, reduced])

  return (
    <div className={`font-body-serif text-2xl sm:text-3xl md:text-4xl tracking-wide ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={lineIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {currentLine.slice(0, charIndex)}
        </motion.span>
      </AnimatePresence>
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
        className="inline-block w-[2px] h-[1em] bg-starlight ml-1 align-middle"
      />
    </div>
  )
}
