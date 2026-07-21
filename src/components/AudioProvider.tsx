'use client'

import { useEffect, useRef, useCallback, useReducer } from 'react'
import { useStore } from '@/store/useStore'

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const wasStoppedRef = useRef(false)
  const loadGenRef = useRef(0)
  const [unlocked, touch] = useReducer((x: number) => x + 1, 0)

  const audioEnabled = useStore((s) => s.audioEnabled)
  const currentTrack = useStore((s) => s.currentTrack)
  const nextTrack = useStore((s) => s.nextTrack)

  const loadAndPlay = useCallback(async (trackIndex: number) => {
    const ctx = ctxRef.current
    const gain = gainRef.current
    if (!ctx || !gain) return

    const gen = ++loadGenRef.current

    wasStoppedRef.current = true
    const old = sourceRef.current
    sourceRef.current = null
    if (old) { try { old.stop() } catch {} }
    wasStoppedRef.current = false

    try {
      const resp = await fetch(`/music/track-${trackIndex + 1}.mp3`)
      if (gen !== loadGenRef.current) return
      const buf = await resp.arrayBuffer()
      if (gen !== loadGenRef.current) return
      const audioBuf = await ctx.decodeAudioData(buf)
      if (gen !== loadGenRef.current) return

      const src = ctx.createBufferSource()
      src.buffer = audioBuf
      src.connect(gain)
      src.onended = () => { if (!wasStoppedRef.current) nextTrack() }
      src.start()
      sourceRef.current = src
    } catch {}
  }, [nextTrack])

  // Init AudioContext + gesture listener (runs once)
  useEffect(() => {
    const ctx = new AudioContext()
    const gain = ctx.createGain()
    gain.gain.value = 0.5
    gain.connect(ctx.destination)
    ctxRef.current = ctx
    gainRef.current = gain

    const handler = () => {
      if (ctx.state === 'suspended') ctx.resume()
      touch()
    }
    document.addEventListener('pointerdown', handler)
    document.addEventListener('touchend', handler)
    document.addEventListener('keydown', handler)

    return () => {
      document.removeEventListener('pointerdown', handler)
      document.removeEventListener('touchend', handler)
      document.removeEventListener('keydown', handler)
      wasStoppedRef.current = true
      if (sourceRef.current) { try { sourceRef.current.stop() } catch {} }
      ctx.close()
    }
  }, [])

  // Play when ready + track/enabled changes
  useEffect(() => {
    const ctx = ctxRef.current
    if (!ctx || ctx.state === 'suspended' || !audioEnabled) return
    loadAndPlay(currentTrack)
  }, [unlocked, currentTrack, audioEnabled, loadAndPlay])

  // Stop when audio is disabled
  useEffect(() => {
    if (audioEnabled) return
    wasStoppedRef.current = true
    const old = sourceRef.current
    sourceRef.current = null
    if (old) { try { old.stop() } catch {} }
  }, [audioEnabled])

  return <>{children}</>
}
