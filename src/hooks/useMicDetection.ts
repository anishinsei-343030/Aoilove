'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createMicSession } from '@/lib/micSession'

/**
 * Opt-in microphone blow detection. Does not request permission until
 * `startListening` is called explicitly by the user, and releases the stream,
 * AudioContext and rAF loop on stop / unmount / blow.
 */
export function useMicDetection() {
  const [micDenied, setMicDenied] = useState(false)
  const sessionRef = useRef<ReturnType<typeof createMicSession> | null>(null)

  if (sessionRef.current === null) {
    sessionRef.current = createMicSession({
      onDenied: () => setMicDenied(true),
    })
  }

  useEffect(() => {
    const session = sessionRef.current
    return () => session?.dispose()
  }, [])

  const startListening = useCallback((onBlow: () => void) => {
    setMicDenied(false)
    sessionRef.current?.start(onBlow)
  }, [])

  const stopListening = useCallback(() => {
    sessionRef.current?.stop()
  }, [])

  return { startListening, stopListening, micDenied }
}
