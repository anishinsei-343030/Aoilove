'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'

export function WishWell({ onWishSent }: { onWishSent?: () => void }) {
  const [wish, setWish] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(false)

  const handleSend = () => {
    const trimmed = wish.trim()
    if (trimmed.length < 3) {
      setError(true)
      return
    }
    setSent(true)
    onWishSent?.()
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.7 },
      colors: ['#a78bfa', '#22d3ee', '#ff8fa3'],
    })
  }

  return (
    <div className="my-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/[0.06]">
      {!sent ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-white/70 font-serif text-lg mb-2">
            Cast your own wish into the universe 🌌
          </p>
          <p className="text-white/30 text-sm mb-6">
            Write a birthday wish for Aoi
          </p>
          <textarea
            value={wish}
            onChange={(e) => {
              setWish(e.target.value)
              setError(false)
            }}
            placeholder="Dear universe, I wish for Aoi..."
            rows={3}
            maxLength={300}
            className={`w-full max-w-md mx-auto block bg-glass border ${
              error ? 'border-sakura-dark' : 'border-glass-border'
            } rounded-xl px-5 py-3 text-white placeholder-white/20 outline-none transition-all resize-none focus:border-starlight`}
          />
          {error && (
            <p className="text-sakura-dark text-sm mt-2">
              Write at least 3 characters for your wish ✨
            </p>
          )}
          <motion.button
            className="mt-4 px-8 py-3 rounded-xl bg-starlight/20 border border-starlight/40 text-starlight hover:bg-starlight/30 transition-all font-medium"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSend}
          >
            ✨ Send Wish
          </motion.button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-6"
        >
          <div className="text-4xl mb-3">🌟</div>
          <p className="text-starlight font-serif text-lg">
            Your wish has been cast into the stars
          </p>
          <p className="text-white/30 text-sm mt-2">
            &ldquo;{wish.trim()}&rdquo;
          </p>
        </motion.div>
      )}
    </div>
  )
}
