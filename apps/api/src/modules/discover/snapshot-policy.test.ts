import { expect, test } from 'vitest'
import { isStale, snapshotMaxAgeMs } from './snapshot-policy'

const now = new Date('2026-12-20T12:00:00Z')

test('no snapshot means one is needed', () => {
  expect(isStale(null, now)).toEqual(true)
})

test('a snapshot younger than a day is kept, an older one is renewed', () => {
  expect(isStale(new Date(now.getTime() - 60_000), now)).toEqual(false)
  expect(isStale(new Date(now.getTime() - snapshotMaxAgeMs + 1), now)).toEqual(false)
  expect(isStale(new Date(now.getTime() - snapshotMaxAgeMs), now)).toEqual(true)
})
