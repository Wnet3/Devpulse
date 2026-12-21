import { expect, test } from 'vitest'
import type { Deps, Event } from './tracker'
import { batchSize, createTracker, isNewSession, sessionGapMs } from './tracker'

const session = { language: 'en' as const, timezone: 'Africa/Lubumbashi', device: 'mobile' as const, os: 'Android 14', browser: 'Chrome 131', screen: '412x915' }
const view = (path: string): Event => ({ name: 'page_view', props: { path } })

function setup(consented = true) {
  const state = { consented, now: 1_000_000, last: null as number | null, sent: [] as { events: Event[]; keepalive: boolean }[], timers: [] as (() => void)[], failing: false }
  const deps: Deps<Event> = {
    allowed: () => state.consented,
    now: () => state.now,
    session: () => ({ name: 'session_start', props: session }),
    lastActive: { get: () => state.last, set: (at) => void (state.last = at) },
    send: async (events, keepalive) => {
      if (state.failing) throw new Error('offline')
      state.sent.push({ events, keepalive })
    },
    later: (run) => {
      state.timers.push(run)
      return () => void state.timers.splice(state.timers.indexOf(run), 1)
    },
  }
  return { tracker: createTracker(deps), state }
}

test('without consent nothing is kept and nothing is sent', async () => {
  const { tracker, state } = setup(false)
  tracker.track(view('/'))
  await tracker.flush()
  expect(tracker.pending()).toEqual(0)
  expect(state.sent).toEqual([])
  expect(state.timers.length).toEqual(0)
  expect(state.last).toEqual(null)
})

test('the first event of a visit is preceded by the start of the visit', async () => {
  const { tracker, state } = setup()
  tracker.track(view('/'))
  tracker.track(view('/discover'))
  await tracker.flush()
  expect(state.sent.length).toEqual(1)
  expect(state.sent[0].events.map((event) => event.name)).toEqual(['session_start', 'page_view', 'page_view'])
})

test('a visit goes on until 30 minutes without activity', async () => {
  const { tracker, state } = setup()
  tracker.track(view('/'))
  state.now += sessionGapMs
  tracker.track(view('/a'))
  state.now += sessionGapMs + 1
  tracker.track(view('/b'))
  await tracker.flush()
  expect(state.sent[0].events.map((event) => event.name)).toEqual(['session_start', 'page_view', 'page_view', 'session_start', 'page_view'])
  expect(isNewSession(null, 5)).toEqual(true)
  expect(isNewSession(100, 100 + sessionGapMs)).toEqual(false)
  expect(isNewSession(100, 101 + sessionGapMs)).toEqual(true)
})

test('events wait a few seconds so they travel together', () => {
  const { tracker, state } = setup()
  tracker.track(view('/'))
  tracker.track(view('/a'))
  expect(state.timers.length).toEqual(1)
  expect(state.sent).toEqual([])
})

test('the timer sends what is waiting', async () => {
  const { tracker, state } = setup()
  tracker.track(view('/'))
  state.timers[0]()
  await tracker.flush()
  expect(state.sent.length).toEqual(1)
  expect(tracker.pending()).toEqual(0)
})

test('a full group is sent at once, and no group is bigger than the API accepts', async () => {
  const { tracker, state } = setup()
  for (let i = 0; i < batchSize * 2; i++) tracker.track(view(`/p${i}`))
  await tracker.flush()
  expect(state.sent.every((batch) => batch.events.length <= batchSize)).toEqual(true)
  expect(state.sent.reduce((total, batch) => total + batch.events.length, 0)).toEqual(batchSize * 2 + 1)
})

test('leaving the page sends with keepalive', async () => {
  const { tracker, state } = setup()
  tracker.track(view('/'))
  await tracker.flush(true)
  expect(state.sent[0].keepalive).toEqual(true)
})

test('a failing network is not an error for the site, and the batch is dropped', async () => {
  const { tracker, state } = setup()
  state.failing = true
  tracker.track(view('/'))
  await tracker.flush()
  expect(tracker.pending()).toEqual(0)
})

test('withdrawing consent forgets what was waiting', async () => {
  const { tracker, state } = setup()
  tracker.track(view('/'))
  tracker.clear()
  await tracker.flush()
  expect(state.sent).toEqual([])
  expect(state.timers.length).toEqual(0)
})
