import { expect, test } from 'vitest'
import { dailyContactLimit, githubLogin, nextReset, profileUrl } from './contact-policy'

test('the limit is a reasonable whole number', () => {
  expect(Number.isInteger(dailyContactLimit) && dailyContactLimit > 0).toEqual(true)
})

test('the day changes at midnight UTC', () => {
  expect(nextReset(new Date('2026-12-20T10:00:00Z')).toISOString()).toEqual('2026-12-21T00:00:00.000Z')
  expect(nextReset(new Date('2026-12-31T23:59:59Z')).toISOString()).toEqual('2027-01-01T00:00:00.000Z')
})

test('only real GitHub logins are accepted', () => {
  for (const ok of ['a', 'Wnet3', 'some-dev', 'x'.repeat(39)]) expect(githubLogin.test(ok)).toEqual(true)
  for (const bad of ['', '-start', 'has space', 'a/b', '../x', 'x'.repeat(40), 'é', 'a_b']) expect(githubLogin.test(bad)).toEqual(false)
})

test('the address is the GitHub profile', () => {
  expect(profileUrl('Wnet3')).toEqual('https://github.com/Wnet3')
})
