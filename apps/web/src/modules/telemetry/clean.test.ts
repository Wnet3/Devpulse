import { expect, test } from 'vitest'
import { cleanMessage, cleanSource, referrerHost } from './clean'

test('the referrer keeps the host only, and nothing when it is our own site', () => {
  expect(referrerHost('https://www.reddit.com/r/opensource/comments/abc?utm=x', 'devpulse.app')).toEqual('reddit.com')
  expect(referrerHost('https://devpulse.app/discover', 'devpulse.app')).toEqual(undefined)
  expect(referrerHost('https://www.devpulse.app/', 'devpulse.app')).toEqual(undefined)
  expect(referrerHost('', 'devpulse.app')).toEqual(undefined)
  expect(referrerHost('not an address', 'devpulse.app')).toEqual(undefined)
})

test('an error text loses addresses and e-mails, and is short', () => {
  expect(cleanMessage('Failed to load https://x.example/a?token=1 for bob@mail.com')).toEqual('Failed to load [address] for [email]')
  expect(cleanMessage('a'.repeat(500))?.length).toEqual(200)
  expect(cleanMessage('   ')).toEqual(undefined)
  expect(cleanMessage(undefined)).toEqual(undefined)
})

test('the source of an error is a file name, not a path', () => {
  expect(cleanSource('https://devpulse.app/assets/app-3f2a.js?v=2')).toEqual('app-3f2a.js')
  expect(cleanSource('')).toEqual(undefined)
})
