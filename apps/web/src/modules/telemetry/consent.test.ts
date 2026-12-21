import { expect, test } from 'vitest'
import { grantConsent, hasConsent, onConsentChange, revokeConsent, visitorId } from './consent'

test('nothing is measured until the box is ticked', () => {
  revokeConsent()
  expect(hasConsent()).toEqual(false)
  grantConsent()
  expect(hasConsent()).toEqual(true)
})

test('unticking stops it and forgets the identifier', () => {
  grantConsent()
  const before = visitorId()
  revokeConsent()
  expect(hasConsent()).toEqual(false)
  grantConsent()
  expect(visitorId() === before).toEqual(false)
})

test('the identifier stays the same while consent lasts, and is a real UUID', () => {
  revokeConsent()
  grantConsent()
  const id = visitorId()
  expect(visitorId()).toEqual(id)
  expect(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)).toEqual(true)
})

test('listeners hear about a change, once', () => {
  revokeConsent()
  const heard: boolean[] = []
  const stop = onConsentChange((granted) => void heard.push(granted))
  grantConsent()
  grantConsent()
  revokeConsent()
  revokeConsent()
  stop()
  grantConsent()
  expect(heard).toEqual([true, false])
})

test('on a page without randomUUID (not https) the identifier is still a valid version 4 UUID', () => {
  revokeConsent()
  const original = crypto.randomUUID
  Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true })
  try {
    grantConsent()
    expect(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(visitorId())).toEqual(true)
  } finally {
    Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true })
  }
})
