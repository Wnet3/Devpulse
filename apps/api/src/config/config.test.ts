import { expect, test } from 'vitest'
import { loadConfig } from './index'

test('uses port 3000 by default', () => {
  expect(loadConfig({})).toEqual({ port: 3000 })
})

test('reads PORT from the environment', () => {
  expect(loadConfig({ PORT: '8080' })).toEqual({ port: 8080 })
})

test('refuses an invalid PORT', () => {
  expect(() => loadConfig({ PORT: 'abc' })).toThrow('Invalid PORT')
  expect(() => loadConfig({ PORT: '70000' })).toThrow('Invalid PORT')
})
