'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store/useStore'
import { useMicDetection } from '@/hooks/useMicDetection'
import confetti from 'canvas-confetti'

export function CandleBlow() {
  const { candleBlown, blowCandle } = useStore()
  const { startListening } = useMicDetection()
  const [flameVisible, setFlameVisible] = useState(true)
  const [micPermission, setMicPermission] = useState<boolean | null>(null)

  useEffect(() => {
    if (candleBlown) return
    const timeout = setTimeout(() => {
      startListening(() => {
        setFlameVisible(false)
        setTimeout(() => blowCandle(), 300)
      })
    }, 500)
    return () => clearTimeout(timeout)
  }, [candleBlown, startListening, blowCandle])

  useEffect(() => {
    if (candleBlown) {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#a78bfa', '#22d3ee', '#ff8fa3', '#d4a373'],
      })
    }
  }, [candleBlown])

  return (
    <div className="flex flex-col items-center gap-8 py-12" role="region" aria-label="Birthday candle">
      <AnimatePresence mode="wait">
        {!candleBlown ? (
          <motion.div
            key="candle"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="relative"
          >
            <div className="w-24 h-48 relative">
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-32 bg-gradient-to-t from-violet/60 to-violet/30 rounded-full">
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 bg-starlight/20 rounded-full blur-sm" />
              </div>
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
          </motion.div>
        ) : null}
      </AnimatePresence>

      {!candleBlown ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-white/50 text-sm tracking-wider"
        >
          {micPermission === null
            ? 'Blow out the candle to reveal your wish ✨'
            : 'Say "Happy Birthday Aoi!" or blow gently...'}
        </motion.p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-starlight text-2xl font-serif mb-2">
            Your wish has been made ✨
          </p>
          <p className="text-white/40 text-sm">
            The universe is listening
          </p>
        </motion.div>
      )}
    </div>
  )
}
