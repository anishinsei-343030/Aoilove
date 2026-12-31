import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { hasVisibleCertificatePixels } from '../src/lib/certificateLayout'

test('rejects a black certificate canvas', () => {
  assert.equal(hasVisibleCertificatePixels(new Uint8ClampedArray([0, 0, 0, 255])), false)
})

test('accepts a certificate canvas with visible artwork', () => {
  assert.equal(hasVisibleCertificatePixels(new Uint8ClampedArray([250, 245, 247, 255])), true)
})
