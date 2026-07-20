'use client'

import { useRef, useCallback } from 'react'

export function useMicDetection() {
  const streamRef = useRef<MediaStream | null>(null)

  const startListening = useCallback(
    (onBlow: () => void) => {
      if (!navigator.mediaDevices) return
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          streamRef.current = stream
          const AC = window.AudioContext || (window as any).webkitAudioContext
          const ctx = new AC()
          const analyser = ctx.createAnalyser()
          const source = ctx.createMediaStreamSource(stream)
          source.connect(analyser)
          analyser.fftSize = 256
          const data = new Uint8Array(analyser.frequencyBinCount)
          let blownCount = 0

          function check() {
            analyser.getByteFrequencyData(data)
            const vol = data.reduce((a, b) => a + b, 0) / data.length
            if (vol > 30) {
              blownCount++
              if (blownCount > 3) {
                onBlow()
                stream.getTracks().forEach((t) => t.stop())
                return
              }
            }
            requestAnimationFrame(check)
          }
          check()
        })
        .catch(() => {})
    },
    []
  )

  const stopListening = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  return { startListening, stopListening }
}
