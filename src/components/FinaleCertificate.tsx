'use client'

import { motion } from 'framer-motion'
import { useStore } from '@/store/useStore'

interface FinaleCertificateProps {
  name: string
}

export function FinaleCertificate({ name }: FinaleCertificateProps) {
  const candleBlown = useStore((s) => s.candleBlown)

  return (
    <motion.div
      className="relative px-8 py-12 sm:px-16 sm:py-16 rounded-2xl border-2 border-starlight/30 bg-gradient-to-br from-white/[0.03] to-starlight/[0.03] text-center max-w-lg w-full mx-auto"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={
        candleBlown
          ? { opacity: 1, scale: 1 }
          : { opacity: 0.5, scale: 0.95 }
      }
      transition={{ duration: 0.8, delay: 0.5 }}
    >
      <div className="absolute inset-0 rounded-2xl border border-starlight/10 pointer-events-none" />
      <div className="text-5xl mb-4">🎂</div>
      <h2 className="font-serif text-2xl sm:text-3xl text-starlight mb-2">
        Certificate of Awesomeness
      </h2>
      <div className="w-16 h-px bg-starlight/30 mx-auto my-4" />
      <p className="text-white/50 text-sm uppercase tracking-widest mb-2">
        Officially awarded to
      </p>
      <p className="font-serif text-3xl sm:text-4xl text-white/90 mb-4">
        {name}
      </p>
      <p className="text-white/40 text-sm">
        For being absolutely, unequivocally, wonderfully
      </p>
      <p className="text-starlight font-serif text-xl mt-2">
        One of a kind ✨
      </p>
      {!candleBlown && (
        <p className="text-white/30 text-xs mt-8 animate-pulse">
          Blow out the candle above to seal this certificate
        </p>
      )}
    </motion.div>
  )
}
