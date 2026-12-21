import { expect, test } from 'vitest'
import { anonymousBody, ingestBody } from './events'

const visitorId = '3f2b8c1e-9d4a-4e6b-8a57-1c2d3e4f5a6b'
const session = { language: 'fr', timezone: 'Africa/Lubumbashi', device: 'mobile', os: 'Android 14', browser: 'Chrome 131', screen: '412x915', referrer: 'news.ycombinator.com' }
const accepts = (events: unknown[]) => ingestBody.safeParse({ visitorId, events }).success

test('every kind of event the website reports is accepted', () => {
  expect(
    accepts([
      { name: 'session_start', props: session },
      { name: 'page_view', props: { path: '/discover' } },
      { name: 'perf', props: { path: '/', navigationMs: 1200, domReadyMs: 800, lcpMs: 1500 } },
      { name: 'error', props: { path: '/', message: 'x is not a function', source: 'app.js', line: 12 } },
      { name: 'signin_panel', props: { action: 'opened' } },
      { name: 'join_step', props: { step: 'level' } },
      { name: 'suggestion_feedback', props: { target: 'card', useful: true } },
      { name: 'page_time', props: { path: '/discover', seconds: 42 } },
      { name: 'scroll', props: { path: '/', depth: 75 } },
      { name: 'interaction', props: { target: 'nav-discover' } },
    ]),
  ).toEqual(true)
})

test('what the API records by itself cannot be sent by a browser', () => {
  for (const name of ['search', 'contact_click', 'contact_limit', 'github_error', 'profile_saved', 'anything']) {
    expect(accepts([{ name, props: {} }])).toEqual(false)
  }
})

test('a property that is not listed is refused: nothing extra can slip in', () => {
  expect(accepts([{ name: 'page_view', props: { path: '/', email: 'a@b.c' } }])).toEqual(false)
  expect(accepts([{ name: 'session_start', props: { ...session, userAgent: 'Mozilla/5.0 ...' } }])).toEqual(false)
})

test('paths carry no query string, no address with spaces, no external link', () => {
  for (const path of ['/a?x=1', 'https://evil.example', '/a b', '', '/' + 'a'.repeat(120)]) {
    expect(accepts([{ name: 'page_view', props: { path } }])).toEqual(false)
  }
  expect(accepts([{ name: 'page_view', props: { path: '/u/:login' } }])).toEqual(true)
})

test('values keep to their limits', () => {
  expect(accepts([{ name: 'session_start', props: { ...session, language: 'de' } }])).toEqual(false)
  expect(accepts([{ name: 'session_start', props: { ...session, screen: 'big' } }])).toEqual(false)
  expect(accepts([{ name: 'perf', props: { path: '/', navigationMs: -1, domReadyMs: 1 } }])).toEqual(false)
  expect(accepts([{ name: 'error', props: { path: '/', message: 'x'.repeat(201) } }])).toEqual(false)
  expect(accepts([{ name: 'join_step', props: { step: 'password' } }])).toEqual(false)
})

test('a request carries one to 25 events and a real identifier', () => {
  const one = { name: 'page_view', props: { path: '/' } }
  expect(accepts([])).toEqual(false)
  expect(accepts(Array.from({ length: 25 }, () => one))).toEqual(true)
  expect(accepts(Array.from({ length: 26 }, () => one))).toEqual(false)
  expect(ingestBody.safeParse({ visitorId: 'not-an-id', events: [one] }).success).toEqual(false)
  expect(ingestBody.safeParse({ visitorId, events: [one], extra: 1 }).success).toEqual(false)
})

const visitId = '9a1c7e52-3b64-4d0f-8e21-5f6a7b8c9d0e'
const visit = { language: 'fr', device: 'mobile', os: 'Android 14', browser: 'Chrome 131', screen: '412x915' }
const anonymous = (events: unknown[]) => anonymousBody.safeParse({ visitId, events }).success

test('an anonymous visit may report how a page is read, and nothing about a person', () => {
  expect(
    anonymous([
      { name: 'visit_start', props: { ...visit, referrer: 'reddit.com' } },
      { name: 'page_view', props: { path: '/discover' } },
      { name: 'page_time', props: { path: '/discover', seconds: 31 } },
      { name: 'scroll', props: { path: '/discover', depth: 50 } },
      { name: 'interaction', props: { target: 'signin-open' } },
      { name: 'perf', props: { path: '/', navigationMs: 900, domReadyMs: 500 } },
      { name: 'error', props: { path: '/', message: 'x is not a function' } },
      { name: 'signin_panel', props: { action: 'opened' } },
    ]),
  ).toEqual(true)
})

test('an anonymous visit cannot send a time zone, an account step or a join step', () => {
  expect(anonymous([{ name: 'visit_start', props: { ...visit, timezone: 'Africa/Lubumbashi' } }])).toEqual(false)
  expect(anonymous([{ name: 'signin_panel', props: { action: 'accepted' } }])).toEqual(false)
  expect(anonymous([{ name: 'signin_panel', props: { action: 'clicked' } }])).toEqual(false)
  expect(anonymous([{ name: 'join_step', props: { step: 'level' } }])).toEqual(false)
  expect(anonymous([{ name: 'session_start', props: { ...visit, timezone: 'x' } }])).toEqual(false)
})

test('the name of a button is a short code, never free text', () => {
  expect(anonymous([{ name: 'interaction', props: { target: 'Contact Bob please' } }])).toEqual(false)
  expect(anonymous([{ name: 'interaction', props: { target: 'a'.repeat(41) } }])).toEqual(false)
  expect(anonymous([{ name: 'scroll', props: { path: '/', depth: 33 } }])).toEqual(false)
  expect(anonymous([{ name: 'page_time', props: { path: '/', seconds: 0 } }])).toEqual(false)
})

test('an anonymous request carries a visit, not a visitor, and no account', () => {
  const one = { name: 'page_view', props: { path: '/' } }
  expect(anonymousBody.safeParse({ visitorId: visitId, events: [one] }).success).toEqual(false)
  expect(anonymousBody.safeParse({ visitId, userId: 'u1', events: [one] }).success).toEqual(false)
  expect(anonymousBody.safeParse({ visitId, events: Array.from({ length: 26 }, () => one) }).success).toEqual(false)
})
