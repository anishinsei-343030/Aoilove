import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { getNextSwipeStage } from '../src/lib/navigation'

test('allows the Letter and Wishes stages to advance without completion', () => {
  assert.equal(getNextSwipeStage(3, 6), 4)
  assert.equal(getNextSwipeStage(4, 6), 5)
})

test('does not swipe beyond the final stage', () => {
  assert.equal(getNextSwipeStage(5, 6), null)
})
