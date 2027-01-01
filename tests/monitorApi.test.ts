import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import {
  DEFAULT_MONITOR_INTERVAL,
  mapsLinkFor,
  normalizeDeviceLabel,
  normalizeIntervalMinutes,
  validateLocationFix,
} from '../src/lib/monitorApi'

test('default monitor interval is 5 minutes', () => {
  assert.equal(DEFAULT_MONITOR_INTERVAL, 5)
})

test('normalizeIntervalMinutes accepts only 5, 15, 30 and 60', () => {
  assert.equal(normalizeIntervalMinutes(5), 5)
  assert.equal(normalizeIntervalMinutes(15), 15)
  assert.equal(normalizeIntervalMinutes(30), 30)
  assert.equal(normalizeIntervalMinutes(60), 60)
  assert.equal(normalizeIntervalMinutes(0), null)
  assert.equal(normalizeIntervalMinutes(10), null)
  assert.equal(normalizeIntervalMinutes(45), null)
  assert.equal(normalizeIntervalMinutes(Number.NaN), null)
  assert.equal(normalizeIntervalMinutes('15' as unknown as number), null)
})

test('validateLocationFix accepts a real coordinate pair and rejects invalid ones', () => {
  assert.equal(validateLocationFix(14.5995, 120.9842, 25), true)
  assert.equal(validateLocationFix(0, 0), true)
  assert.equal(validateLocationFix(-90, 180, null), true)
  assert.equal(validateLocationFix(90.001, 0), false)
  assert.equal(validateLocationFix(0, -180.001), false)
  assert.equal(validateLocationFix(Number.NaN, 0), false)
  assert.equal(validateLocationFix(Number.POSITIVE_INFINITY, 0), false)
  assert.equal(validateLocationFix(1, 2, -1), false)
  assert.equal(validateLocationFix(1, 2, Number.NaN), false)
  assert.equal(validateLocationFix('1' as unknown as number, 2), false)
})

test('normalizeDeviceLabel trims, caps length and rejects blanks', () => {
  assert.equal(normalizeDeviceLabel('  samsung SM-A546B  '), 'samsung SM-A546B')
  assert.equal(normalizeDeviceLabel('x'.repeat(120)).length, 80)
  assert.equal(normalizeDeviceLabel('   '), '')
  assert.equal(normalizeDeviceLabel(null), '')
})

test('mapsLinkFor builds a Google Maps link for coordinates', () => {
  assert.equal(mapsLinkFor(14.5995, 120.9842), 'https://www.google.com/maps?q=14.5995,120.9842')
})
