import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import {
  DEFAULT_MONITOR_INTERVAL,
  displayMonitorName,
  formatMonitorTime,
  isLowAccuracyFix,
  isStaleFix,
  mapsLinkFor,
  monitorLabelsFrom,
  normalizeDeviceLabel,
  normalizeIntervalMinutes,
  relativeMonitorTime,
  shareTextFor,
  validateLocationFix,
} from '../src/lib/monitorApi'

test('default monitor interval is 5 minutes', () => {
  assert.equal(DEFAULT_MONITOR_INTERVAL, 5)
})

test('normalizeIntervalMinutes accepts only 1, 5, 15, 30 and 60', () => {
  assert.equal(normalizeIntervalMinutes(1), 1)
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

test('formatMonitorTime omits seconds and relativeMonitorTime describes age', () => {
  const iso = '2027-01-01T23:00:25.814361+00:00'
  const formatted = formatMonitorTime(iso)
  assert.ok(!/:\d{2}:\d{2}/.test(formatted), formatted)
  assert.equal(relativeMonitorTime(iso, new Date(iso).getTime() + 4 * 60000), '4 min ago')
  assert.equal(relativeMonitorTime(iso, new Date(iso).getTime() + 2 * 3600000), '2 hr ago')
  assert.equal(relativeMonitorTime(iso, new Date(iso).getTime() + 3 * 86400000), '3 d ago')
  assert.equal(relativeMonitorTime(iso, new Date(iso).getTime()), 'just now')
})

test('isStaleFix uses at least 15 min and scales with the interval', () => {
  const iso = '2027-01-01T23:00:25.814361+00:00'
  const t = new Date(iso).getTime()
  assert.equal(isStaleFix(iso, 5, t + 10 * 60000), false)
  assert.equal(isStaleFix(iso, 5, t + 16 * 60000), true)
  assert.equal(isStaleFix(iso, 60, t + 16 * 60000), false)
  assert.equal(isStaleFix(iso, 60, t + 121 * 60000), true)
})

test('monitorLabelsFrom keeps phones with commands or nicknames after history is cleared', () => {
  assert.deepEqual(
    monitorLabelsFrom(
      [],
      [{ device_label: 'nubia Z2465N' }, { device_label: 'Pixel 9' }],
      { 'old phone': 'Aoi' }
    ),
    ['Pixel 9', 'nubia Z2465N', 'old phone']
  )
  assert.deepEqual(monitorLabelsFrom(null, [], {}), [])
})

test('isLowAccuracyFix flags only very coarse fixes', () => {
  assert.equal(isLowAccuracyFix(2000), false)
  assert.equal(isLowAccuracyFix(5000), true)
  assert.equal(isLowAccuracyFix(null), false)
})

test('displayMonitorName and shareTextFor include nicknames and place names', () => {
  assert.equal(displayMonitorName('nubia Z2465N', { 'nubia Z2465N': 'Senpai' }), 'Senpai (nubia Z2465N)')
  assert.equal(displayMonitorName('nubia Z2465N', {}), 'nubia Z2465N')
  assert.equal(
    shareTextFor({
      id: 1,
      created_at: '2027-01-01T23:00:25Z',
      lat: 7.00900900900901,
      lng: 125.025189780884,
      accuracy_m: 2000,
      device_label: 'nubia Z2465N',
      place_name: 'Davao City',
      battery_pct: 80,
      charging: false,
    }),
    'Davao City — 7.00901, 125.02519 (https://www.google.com/maps?q=7.00900900900901,125.025189780884)'
  )
})
