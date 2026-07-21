'use client'

import { useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/store/useStore'
import html2canvas from 'html2canvas'

interface FinaleCertificateProps {
  name: string
}

export function FinaleCertificate({ name }: FinaleCertificateProps) {
  const candleBlown = useStore((s) => s.candleBlown)
  const certRef = useRef<HTMLDivElement>(null)

  const handleDownload = useCallback(async () => {
    if (!certRef.current) return
    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        backgroundColor: '#0a0520',
      })
      canvas.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `certificate-${name.toLowerCase().replace(/\s+/g, '-')}.png`
        a.click()
        URL.revokeObjectURL(url)
      })
    } catch (err) {
      console.error('Certificate download failed:', err)
    }
  }, [name])

  return (
    <>
      <motion.div
        ref={certRef}
        className="relative px-8 py-12 sm:px-16 sm:py-16 rounded-2xl border-2 border-starlight/30 bg-deep-space/80 backdrop-blur-sm text-center max-w-lg w-full mx-auto overflow-hidden"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={
          candleBlown
            ? { opacity: 1, scale: 1 }
            : { opacity: 0.5, scale: 0.95 }
        }
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        {candleBlown && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            style={{
              boxShadow: '0 0 30px rgba(212, 163, 71, 0.3), 0 0 60px rgba(212, 163, 71, 0.15), 0 0 120px rgba(212, 163, 71, 0.06)',
            }}
          />
        )}
        {candleBlown && (
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background:
                'conic-gradient(from 0deg, transparent, rgba(212,163,71,0.08), transparent, rgba(212,163,71,0.08), transparent)',
            }}
          />
        )}
        <motion.div
          className="absolute inset-[2px] rounded-2xl border border-starlight/10 pointer-events-none"
          animate={
            candleBlown
              ? { borderColor: ['rgba(212,163,71,0.2)', 'rgba(212,163,71,0.5)', 'rgba(212,163,71,0.2)'] }
              : {}
          }
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative z-10">
          <div className="text-5xl mb-4">🎂</div>
          <h2 className="text-2xl sm:text-3xl text-starlight mb-2">
            Certificate of Awesomeness
          </h2>
          <div className="w-16 h-px bg-starlight/30 mx-auto my-4" />
          <p className="text-white/50 text-sm uppercase tracking-widest mb-2">
            Officially awarded to
          </p>
          <p className="font-heading text-3xl sm:text-4xl text-white/90 mb-4">
            {name}
          </p>
          <p className="text-white/40 text-sm">
            For being absolutely, unequivocally, wonderfully
          </p>
          <p className="text-starlight font-heading text-xl mt-2">
            One of a kind ✨
          </p>
          {!candleBlown && (
            <p className="text-white/30 text-xs mt-8 animate-pulse">
              Blow out the candle above to seal this certificate
            </p>
          )}
        </div>
      </motion.div>
      {candleBlown && (
        <button
          onClick={handleDownload}
          className="px-6 py-2 rounded-full border border-starlight/40 text-starlight text-sm tracking-wider hover:bg-starlight/10 hover:border-starlight transition-colors"
        >
          Download Certificate ↓
        </button>
      )}
    </>
  )
}
