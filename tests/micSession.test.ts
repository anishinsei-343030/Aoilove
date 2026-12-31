import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { createMicSession } from '../src/lib/micSession'

test('resumes the audio context before starting microphone analysis', async () => {
  let resumed = false
  let analyserStarted = false
  const session = createMicSession({
    mediaDevices: {
      getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }),
    },
    AudioContextCtor: class {
      async resume() {
        resumed = true
      }
      createAnalyser() {
        return {
          fftSize: 0,
          frequencyBinCount: 1,
          getByteFrequencyData() {
            assert.equal(resumed, true)
            analyserStarted = true
          },
        }
      }
      createMediaStreamSource() {
        return { connect() {}, disconnect() {} }
      }
      close() {}
    },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
  })

  session.start(() => {})
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(resumed, true)
  assert.equal(analyserStarted, true)
  session.dispose()
})
