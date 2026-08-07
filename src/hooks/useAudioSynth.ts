'use client'

import { useRef, useCallback } from 'react'
import { useStore } from '@/store/useStore'

export function useAudioSynth() {
  const ctxRef = useRef<AudioContext | null>(null)
  const osc1Ref = useRef<OscillatorNode | null>(null)
  const osc2Ref = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const audioEnabled = useStore((s) => s.audioEnabled)

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const w = window as unknown as { AudioContext: typeof AudioContext; webkitAudioContext?: typeof AudioContext }
      const AC = w.AudioContext || w.webkitAudioContext
      ctxRef.current = new AC()
    }
    return ctxRef.current
  }, [])

  const playHover = useCallback(() => {
    if (!audioEnabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') return
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'sine'
      const notes = [523.25, 587.33, 659.25, 783.99]
      osc.frequency.setValueAtTime(
        notes[Math.floor(Math.random() * notes.length)],
        ctx.currentTime
      )
      gain.gain.setValueAtTime(0.02, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3)
      osc.start()
      osc.stop(ctx.currentTime + 0.3)
    } catch {}
  }, [audioEnabled, getCtx])

  const playClick = useCallback(() => {
    if (!audioEnabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') return
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(783.99, ctx.currentTime)
      gain.gain.setValueAtTime(0.03, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15)
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } catch {}
  }, [audioEnabled, getCtx])

  const playUnlock = useCallback(() => {
    if (!audioEnabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') return
      const now = ctx.currentTime
      const arpeggio = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5]
      arpeggio.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + i * 0.08)
        gain.gain.setValueAtTime(0.02, now + i * 0.08)
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + i * 0.08 + 0.4
        )
        osc.start(now + i * 0.08)
        osc.stop(now + i * 0.08 + 0.4)
      })
    } catch {}
  }, [audioEnabled, getCtx])

  const startAmbient = useCallback(() => {
    if (!audioEnabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') ctx.resume()
      if (osc1Ref.current) return

      osc1Ref.current = ctx.createOscillator()
      osc2Ref.current = ctx.createOscillator()
      gainRef.current = ctx.createGain()

      osc1Ref.current.connect(gainRef.current)
      osc2Ref.current.connect(gainRef.current)
      gainRef.current.connect(ctx.destination)

      osc1Ref.current.type = 'sine'
      osc1Ref.current.frequency.setValueAtTime(110, ctx.currentTime)

      osc2Ref.current.type = 'sine'
      osc2Ref.current.frequency.setValueAtTime(165, ctx.currentTime)

      gainRef.current.gain.setValueAtTime(0.02, ctx.currentTime)
      osc1Ref.current.start()
      osc2Ref.current.start()
    } catch {}
  }, [audioEnabled, getCtx])

  const stopAmbient = useCallback(() => {
    try {
      osc1Ref.current?.stop()
      osc2Ref.current?.stop()
    } catch {}
    osc1Ref.current = null
    osc2Ref.current = null
  }, [])

  return { playHover, playClick, playUnlock, startAmbient, stopAmbient }
}
