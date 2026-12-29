'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface TypeWriterProps {
  lines: string[]
  onComplete: () => void
  className?: string
  skipSignal?: number
}

export function TypeWriter({ lines, onComplete, className = '', skipSignal = 0 }: TypeWriterProps) {
  const reduced = useReducedMotion()
  const [lineIndex, setLineIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [done, setDone] = useState(false)

  const currentLine = lines[lineIndex] ?? ''

  const completedRef = useRef(false)

  useEffect(() => {
    if (!reduced || completedRef.current) return
    completedRef.current = true
    setDone(true)
    onComplete()
  }, [reduced, onComplete])

  useEffect(() => {
    if (skipSignal === 0 || completedRef.current) return
    completedRef.current = true
    setDone(true)
    setLineIndex(Math.max(0, lines.length - 1))
    setCharIndex((lines.at(-1) ?? '').length)
    setIsDeleting(false)
    onComplete()
  }, [skipSignal, lines, onComplete])

  useEffect(() => {
    if (reduced || done) return

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentLine.length) {
          setCharIndex((i) => i + 1)
        } else if (lineIndex < lines.length - 1) {
          setIsDeleting(true)
        } else if (!completedRef.current) {
          completedRef.current = true
          setDone(true)
          onComplete()
        }
      } else if (charIndex > 0) {
        setCharIndex((i) => i - 1)
      } else {
        setIsDeleting(false)
        setLineIndex((i) => i + 1)
      }
    }, isDeleting ? 20 : 70)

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