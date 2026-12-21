import { expect, test } from 'vitest'
import { RateLimiter } from './rate-limit'

test('lets events through up to the limit, then refuses until the window is over', () => {
  let now = 0
  const limiter = new RateLimiter(3, 1000, () => now)
  expect(limiter.allow('a')).toEqual(true)
  expect(limiter.allow('a', 2)).toEqual(true)
  expect(limiter.allow('a')).toEqual(false)
  now = 999
  expect(limiter.allow('a')).toEqual(false)
  now = 1000
  expect(limiter.allow('a')).toEqual(true)
})

test('each key has its own count', () => {
  const limiter = new RateLimiter(1, 1000, () => 0)
  expect(limiter.allow('a')).toEqual(true)
  expect(limiter.allow('b')).toEqual(true)
  expect(limiter.allow('a')).toEqual(false)
})

test('a request bigger than the limit is refused whole', () => {
  const limiter = new RateLimiter(5, 1000, () => 0)
  expect(limiter.allow('a', 6)).toEqual(false)
  expect(limiter.allow('a', 5)).toEqual(true)
})

test('old windows are forgotten, so memory stays bounded', () => {
  let now = 0
  const limiter = new RateLimiter(1, 10, () => now)
  for (let i = 0; i < 1500; i++) limiter.allow(`key-${i}`)
  now = 100
  limiter.allow('late')
  expect((limiter as unknown as { windows: Map<string, unknown> }).windows.size).toEqual(1)
})
