import { expect, test } from 'vitest'
import { createClock, createDepth, targetName } from './reading'

test('a page gives back the time it was read when the next one opens', () => {
  let now = 0
  const clock = createClock(() => now)
  expect(clock.show('/', true)).toEqual(null)
  now = 12_400
  expect(clock.show('/discover', true)).toEqual({ path: '/', seconds: 12 })
  now = 12_400 + 61_000
  expect(clock.show('/terms', true)).toEqual({ path: '/discover', seconds: 61 })
})

test('time with the tab hidden is not counted', () => {
  let now = 0
  const clock = createClock(() => now)
  clock.show('/', true)
  now = 10_000
  expect(clock.hide()).toEqual({ path: '/', seconds: 10 })
  now = 500_000
  clock.resume()
  now = 505_000
  expect(clock.show('/compare', true)).toEqual({ path: '/', seconds: 5 })
})

test('less than a second, or a page opened in a hidden tab, gives nothing', () => {
  let now = 0
  const clock = createClock(() => now)
  clock.show('/', true)
  now = 300
  expect(clock.show('/a', true)).toEqual(null)
  clock.hide()
  now = 100_000
  expect(clock.show('/b', false)).toEqual(null)
  now = 200_000
  expect(clock.hide()).toEqual(null)
})

test('a very long stay is capped at one hour', () => {
  let now = 0
  const clock = createClock(() => now)
  clock.show('/', true)
  now = 10 * 3600_000
  expect(clock.hide()).toEqual({ path: '/', seconds: 3600 })
})

test('each depth is reported once per page, in order, even when the person jumps', () => {
  const depth = createDepth()
  depth.reset('/')
  expect(depth.reach(0.1)).toEqual([])
  expect(depth.reach(0.3)).toEqual([25])
  expect(depth.reach(0.3)).toEqual([])
  expect(depth.reach(0.8)).toEqual([50, 75])
  expect(depth.reach(1)).toEqual([100])
  expect(depth.reach(1)).toEqual([])
  depth.reset('/discover')
  expect(depth.reach(0.26)).toEqual([25])
})

test('only a short code can name what was pressed', () => {
  expect(targetName('nav-discover')).toEqual('nav-discover')
  expect(targetName('Contact Bob')).toEqual(null)
  expect(targetName('')).toEqual(null)
  expect(targetName(null)).toEqual(null)
  expect(targetName('a'.repeat(41))).toEqual(null)
})
