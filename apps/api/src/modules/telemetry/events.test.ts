import { expect, test } from 'vitest'
import { ingestBody } from './events'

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
