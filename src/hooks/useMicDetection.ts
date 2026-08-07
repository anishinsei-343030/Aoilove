'use client'

import { useRef, useCallback, useState } from 'react'

export function useMicDetection() {
  const streamRef = useRef<MediaStream | null>(null)
  const [micDenied, setMicDenied] = useState(false)

  const startListening = useCallback(
    (onBlow: () => void) => {
      if (!navigator.mediaDevices) {
        setMicDenied(true)
        return
      }
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          streamRef.current = stream
          const w = window as unknown as { AudioContext: typeof AudioContext; webkitAudioContext?: typeof AudioContext }
          const AC = w.AudioContext || w.webkitAudioContext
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
        .catch(() => setMicDenied(true))
    },
    []
  )

  const stopListening = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  return { startListening, stopListening, micDenied }
}
