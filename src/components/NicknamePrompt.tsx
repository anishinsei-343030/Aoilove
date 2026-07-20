'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, pageRoutes } from '@/store/useStore'
import { useAudioSynth } from '@/hooks/useAudioSynth'
import { useRouter } from 'next/navigation'

export function NicknamePrompt() {
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState(false)
  const setNickname = useStore((s) => s.setNickname)
  const completeStage = useStore((s) => s.completeStage)
  const router = useRouter()
  const { playClick, playUnlock } = useAudioSynth()

  const handleSubmit = () => {
    const trimmed = value.trim()
    if (trimmed.length < 1) {
      setError(true)
      return
    }
    playClick()
    setNickname(trimmed)
    completeStage(0)
    setSubmitted(true)
    playUnlock()
    setTimeout(() => {
      router.push(pageRoutes[1])
    }, 1200)
  }

  return (
    <AnimatePresence mode="wait">
      {!submitted ? (
        <motion.div
          key="prompt"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="flex flex-col items-center gap-6"
        >
          <p className="text-white/60 text-sm tracking-widest uppercase">
            What should I call you?
          </p>
          <div className="flex items-center gap-3">
            <input
              autoFocus
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                setError(false)
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Your name..."
              className={`bg-glass border ${
                error ? 'border-sakura-dark' : 'border-glass-border'
              } rounded-xl px-5 py-3 text-white placeholder-white/25 outline-none transition-all w-56 sm:w-72 text-center font-serif text-lg focus:border-starlight focus:shadow-[0_0_15px_rgba(167,139,250,0.2)]`}
              maxLength={30}
            />
            <motion.button
              onClick={handleSubmit}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="rounded-xl px-5 py-3 bg-starlight/20 border border-starlight/40 text-starlight hover:bg-starlight/30 transition-all font-medium"
            >
              ✨
            </motion.button>
          </div>
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sakura-dark text-sm"
            >
              Tell me your name, even if it's just a nickname ✨
            </motion.p>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="welcome"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <p className="text-starlight text-lg sm:text-xl font-serif">
            Welcome, {value} ✨
          </p>
          <p className="text-white/40 text-sm mt-2">Taking you to the story...</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
