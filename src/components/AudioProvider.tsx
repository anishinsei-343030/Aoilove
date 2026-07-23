'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useStore } from '@/store/useStore'

let _resumeAndPlay: (() => void) | null = null
export function resumeAudio() { _resumeAndPlay?.() }

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const wasStoppedRef = useRef(false)
  const loadGenRef = useRef(0)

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
      wasStoppedRef.current = false
    } catch (e) { console.error('Audio: failed to load track', e) }
  }, [nextTrack])

  const loadAndPlayRef = useRef(loadAndPlay)
  loadAndPlayRef.current = loadAndPlay

  // Expose resume function — creates AudioContext on user gesture
  useEffect(() => {
    _resumeAndPlay = () => {
      let ctx = ctxRef.current
      if (!ctx) {
        ctx = new AudioContext({ latencyHint: 'playback' })
        const gain = ctx.createGain()
        gain.gain.value = 0.5
        gain.connect(ctx.destination)
        ctxRef.current = ctx
        gainRef.current = gain
      }
      if (ctx.state === 'suspended') ctx.resume()
      const s = useStore.getState()
      if (s.audioEnabled) loadAndPlayRef.current(s.currentTrack)
    }
    return () => { _resumeAndPlay = null }
  }, [])

  // Start audio on first user interaction anywhere
  useEffect(() => {
    const handler = () => resumeAudio()
    document.addEventListener('pointerdown', handler, { once: true })
    return () => document.removeEventListener('pointerdown', handler)
  }, [])

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      wasStoppedRef.current = true
      if (sourceRef.current) { try { sourceRef.current.stop() } catch {} }
      ctxRef.current?.close()
    }
  }, [])

  // Play when track or audioEnabled changes
  useEffect(() => {
    const ctx = ctxRef.current
    if (!ctx || ctx.state === 'suspended' || !audioEnabled) return
    loadAndPlay(currentTrack)
  }, [currentTrack, audioEnabled, loadAndPlay])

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
