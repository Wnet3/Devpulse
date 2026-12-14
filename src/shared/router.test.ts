import { expect, test } from 'vitest'
import { fromLegacy, paths } from './router'

test('old profile links open the profile page', () => {
  expect(fromLegacy('/', '?user=Wnet3')).toBe('/u/Wnet3')
})

test('old comparison links open the compare page', () => {
  expect(fromLegacy('/', '?user=a&vs=b')).toBe('/compare?user=a&vs=b')
  expect(fromLegacy('/', '?vs=&user=a')).toBe('/compare?user=a&vs=')
})

test('current addresses are left untouched', () => {
  expect(fromLegacy('/', '')).toBeNull()
  expect(fromLegacy('/compare', '?user=a&vs=b')).toBeNull()
})

test('logins are encoded in paths', () => {
  expect(paths.profile('a b')).toBe('/u/a%20b')
})

test('profile tabs have their own address', () => {
  expect(paths.profile('Wnet3', 'activity')).toBe('/u/Wnet3/activity')
  expect(paths.profile('Wnet3', '')).toBe('/u/Wnet3')
})
