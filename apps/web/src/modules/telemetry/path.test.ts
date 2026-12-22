import { expect, test } from 'vitest'
import { pagePath } from './path'

test('the pages of the site keep their address', () => {
  for (const path of ['/', '/compare', '/discover', '/terms', '/privacy']) expect(pagePath(path)).toEqual(path)
  expect(pagePath('/discover/')).toEqual('/discover')
})

test('a profile never carries the login', () => {
  expect(pagePath('/u/Wnet3')).toEqual('/u/:login')
  expect(pagePath('/u/Wnet3/')).toEqual('/u/:login')
  expect(pagePath('/u/Wnet3/repos')).toEqual('/u/:login/repos')
})

test('anything else is just "other"', () => {
  expect(pagePath('/secret-page')).toEqual('/other')
  expect(pagePath('/u/a/b/c')).toEqual('/other')
  expect(pagePath('/u/a/Not A Tab')).toEqual('/other')
})

test('the request page of Discover is known', () => {
  expect(pagePath('/discover/profile/')).toBe('/discover/profile')
})
