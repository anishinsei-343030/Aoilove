// Pure testable microphone-blow session controller (no React or DOM access at import time).

export interface MicStreamLike {
  getTracks(): Array<{ stop(): void }>
}

export interface MicAnalyserLike {
  fftSize: number
  frequencyBinCount: number
  getByteFrequencyData(array: Uint8Array): void
}

export interface MicSourceLike {
  connect(analyser: MicAnalyserLike): void
  disconnect(): void
}

export interface MicAudioContextLike {
  createAnalyser(): MicAnalyserLike
  createMediaStreamSource(stream: MicStreamLike): MicSourceLike
  resume?(): Promise<void> | void
  close?(): Promise<void> | void
}

export interface MicEnv {
  mediaDevices?: { getUserMedia(constraints: { audio: boolean }): Promise<MicStreamLike> }
  AudioContextCtor?: new () => MicAudioContextLike
  requestAnimationFrame?: (cb: () => void) => number
  cancelAnimationFrame?: (id: number) => void
  onDenied?: () => void
}

export interface MicSession {
  start(onBlow: () => void): void
  stop(): void
  dispose(): void
  isActive(): boolean
}

function stopTracks(stream: MicStreamLike | null): void {
  if (!stream) return
  try {
    for (const track of stream.getTracks()) {
      try {
        track.stop()
      } catch {}
    }
  } catch {}
}

/**
 * Manages at most one active mic session. A monotonically increasing sessionId
 * guarantees that a pending getUserMedia promise resolving after stop/dispose
 * releases its tracks immediately and never creates an AudioContext.
 */
export function createMicSession(env: MicEnv = {}): MicSession {
  let sessionId = 0
  let disposed = false
  let stream: MicStreamLike | null = null
  let ctx: MicAudioContextLike | null = null
  let source: MicSourceLike | null = null
  let rafId: number | null = null

  const defaultRaf = (cb: () => void) =>
    typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : 0
  const defaultCancelRaf = (id: number) => {
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id)
  }

  function cleanup(): void {
    // Invalidate any pending getUserMedia callback / rAF loop.
    sessionId++
    if (rafId !== null) {
      try {
        (env.cancelAnimationFrame ?? defaultCancelRaf)(rafId)
      } catch {}
      rafId = null
    }
    if (source) {
      try {
        source.disconnect()
      } catch {}
      source = null
    }
    stopTracks(stream)
    stream = null
    if (ctx) {
      const oldCtx = ctx
      ctx = null
      try {
        void Promise.resolve(oldCtx.close?.()).catch(() => {})
      } catch {}
    }
  }

  function deny(): void {
    if (!disposed) env.onDenied?.()
  }

  return {
    isActive: () => !disposed && stream !== null,
    stop: cleanup,
    dispose: () => {
      disposed = true
      cleanup()
    },
    start(onBlow: () => void) {
      cleanup()
      const id = sessionId
      const mediaDevices =
        env.mediaDevices ??
        (typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined)
      if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
        deny()
        return
      }

      void Promise.resolve()
        .then(() => mediaDevices.getUserMedia({ audio: true }))
        .then(async (granted) => {
          // Stopped, replaced, or disposed while permission prompt was open:
          // release the late stream and never start audio processing.
          if (disposed || id !== sessionId) {
            stopTracks(granted)
            return
          }
          stream = granted

          const w =
            typeof window !== 'undefined'
              ? (window as unknown as {
                  AudioContext?: new () => MicAudioContextLike
                  webkitAudioContext?: new () => MicAudioContextLike
                })
              : undefined
          const AC = env.AudioContextCtor ?? w?.AudioContext ?? w?.webkitAudioContext
          if (!AC) {
            cleanup()
            deny()
            return
          }

          let analyser: MicAnalyserLike
          let newCtx: MicAudioContextLike
          let newSource: MicSourceLike
          try {
            newCtx = new AC()
            ctx = newCtx
            await newCtx.resume?.()
            if (disposed || id !== sessionId) {
              void Promise.resolve(newCtx.close?.()).catch(() => {})
              return
            }
            analyser = newCtx.createAnalyser()
            newSource = newCtx.createMediaStreamSource(granted)
            newSource.connect(analyser)
            analyser.fftSize = 256
          } catch {
            cleanup()
            deny()
            return
          }
          ctx = newCtx
          source = newSource

          const data = new Uint8Array(analyser.frequencyBinCount)
          let blownCount = 0
          const schedule = env.requestAnimationFrame ?? defaultRaf

          const check = () => {
            rafId = null
            if (disposed || id !== sessionId) return
            try {
              analyser.getByteFrequencyData(data)
            } catch {
              cleanup()
              return
            }
            const vol = data.reduce((a, b) => a + b, 0) / data.length
            if (vol > 30) {
              blownCount++
              if (blownCount > 3) {
                onBlow()
                cleanup()
                return
              }
            } else {
              blownCount = 0
            }
            try {
              rafId = schedule(check)
            } catch {
              cleanup()
            }
          }
          check()
        })
        .catch(() => {
          if (!disposed && id === sessionId) {
            cleanup()
            deny()
          }
        })
    },
  }
}
