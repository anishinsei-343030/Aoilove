'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store/useStore'
import { useMicDetection } from '@/hooks/useMicDetection'
import { celebrate } from '@/lib/celebrate'

export function CandleBlow() {
  const { candleBlown, blowCandle } = useStore()
  const { startListening, stopListening, micDenied } = useMicDetection()
  const [flameVisible, setFlameVisible] = useState(true)
  const [micRequested, setMicRequested] = useState(false)
  const blowTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleBlow = useCallback(() => {
    if (candleBlown) return
    setFlameVisible(false)
    stopListening()
    if (blowTimeoutRef.current !== null) clearTimeout(blowTimeoutRef.current)
    blowTimeoutRef.current = setTimeout(() => {
      blowTimeoutRef.current = null
      blowCandle()
    }, 300)
  }, [candleBlown, blowCandle, stopListening])

  useEffect(() => {
    return () => {
      if (blowTimeoutRef.current !== null) clearTimeout(blowTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (candleBlown) {
      stopListening()
      celebrate({ particleCount: 150, spread: 100, origin: { y: 0.6 } })
    }
  }, [candleBlown, stopListening])

  return (
    <div className="flex flex-col items-center gap-8 py-12" role="region" aria-label="Candle">
      <AnimatePresence mode="wait">
        {!candleBlown ? (
          <motion.button
            key="candle"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="relative cursor-pointer bg-transparent border-none p-0 outline-none"
            onClick={handleBlow}
            aria-label="Blow out the candle"
          >
            <div className="w-24 h-48 relative pointer-events-none">
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-36 bg-gradient-to-t from-violet-300/80 via-violet-200/70 to-purple-100/85 rounded-sm rounded-t-sm shadow-inner">
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 bg-starlight/20 rounded-full blur-sm" />
                <div className="absolute -right-1 top-2 w-1.5 h-4 bg-gradient-to-b from-purple-100/80 to-violet-200/60 rounded-full" />
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-1.5 bg-violet-200/40 rounded-full blur-[1px]" />
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 bottom-36 w-[2px] h-3 bg-gray-700 rounded-full" />
              <AnimatePresence>
                {flameVisible && (
                  <motion.div
                    className="absolute top-0 left-1/2 -translate-x-1/2"
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <motion.div
                      className="w-6 h-10 relative"
                      animate={{ scaleY: [1, 1.15, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                    >
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-8 rounded-full bg-gradient-to-t from-amber-400 via-yellow-300 to-white blur-[2px]" />
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-5 rounded-full bg-gradient-to-t from-orange-400 to-yellow-200" />
                    </motion.div>
                    <div className="w-4 h-4 bg-amber-400/30 rounded-full blur-md mx-auto -mt-1" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.button>
        ) : null}
      </AnimatePresence>

      {!candleBlown ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-text-primary/50 text-sm tracking-wider"
        >
          {micRequested && !micDenied
            ? 'Blow into the microphone, or tap the candle ✨'
            : 'Tap the candle to blow it out ✨'}
        </motion.p>
      ) : null}

      {!candleBlown ? (
        <button
          type="button"
          data-audio-control
          className="cursor-pointer rounded-full border border-starlight/30 bg-glass px-5 py-2 text-sm text-text-primary/80 hover:border-starlight/60 transition-colors"
          onClick={() => {
            setMicRequested(true)
            startListening(handleBlow)
          }}
        >
          {micDenied ? 'Try microphone again' : 'Use microphone to blow'}
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-starlight text-2xl font-heading mb-2">
            Your wish has been made ✨
          </p>
          <p className="text-text-primary/40 text-sm">
            The universe is listening
          </p>
        </motion.div>
      )}
    </div>
  )
}
