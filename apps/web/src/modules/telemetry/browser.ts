import { readStored, writeStored } from '../../shared/storage'
import { describeAgent } from './agent'
import { isOptedOut, onOptOutChange, toAnonymous } from './anonymous'
import { sendAnonymous, sendEvents, telemetryEnabled } from './api'
import { cleanMessage, cleanSource, referrerHost } from './clean'
import { hasConsent, onConsentChange, visitorId } from './consent'
import { randomId } from './id'
import { pagePath } from './path'
import { createClock, createDepth, targetName } from './reading'
import type { Stretch } from './reading'
import { createTracker } from './tracker'
import type { AnonymousEvent, Event, Session } from './tracker'

const lastKey = 'dp.last'
let memoryLast: number | null = null
let lastPage = ''
let token: { value: string | null; at: number } = { value: null, at: 0 }

// What we learn when a visit starts: the device and where it comes from. Parsed here, so the raw description never leaves the browser.
function session(): Session {
  const { device, os, browser } = describeAgent(navigator.userAgent, navigator.maxTouchPoints)
  return {
    device,
    os,
    browser,
    language: document.documentElement.lang === 'fr' ? 'fr' : 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown',
    screen: `${clampScreen(screen.width)}x${clampScreen(screen.height)}`,
    referrer: referrerHost(document.referrer, location.hostname),
  }
}

// A visit that accepted nothing: the same, without the time zone
function visit(): AnonymousEvent {
  const { device, os, browser, language, screen, referrer } = session()
  return { name: 'visit_start', props: { device, os, browser, language, screen, referrer } }
}

const clampScreen = (value: number) => Math.min(Math.max(Math.round(value), 100), 99999)

let getToken: () => Promise<string | null> = async () => null

// A token is only worth sending when it is fresh: an expired one would make the API refuse the whole group
async function freshToken(keepalive: boolean) {
  const age = Date.now() - token.at
  if (keepalive) return age < 50 * 60_000 ? token.value : null
  try {
    token = { value: await getToken(), at: Date.now() }
  } catch {
    token = { value: null, at: Date.now() }
  }
  return token.value
}

async function deliver(events: Event[], keepalive: boolean) {
  const id = visitorId()
  const bearer = await freshToken(keepalive)
  const status = await sendEvents(id, events, bearer, keepalive)
  // A refused token must not lose the events: they are sent again as an anonymous visitor
  if (status === 401 && bearer) await sendEvents(id, events, null, keepalive)
}

const consented = createTracker<Event>({
  allowed: hasConsent,
  now: Date.now,
  session: () => ({ name: 'session_start', props: session() }),
  lastActive: {
    get: () => memoryLast ?? (Number(readStored(lastKey)) || null),
    set: (at) => {
      memoryLast = at
      writeStored(lastKey, String(at))
    },
  },
  send: async (events, keepalive) => {
    if (telemetryEnabled) await deliver(events, keepalive)
  },
  later: (run, ms) => {
    const timer = setTimeout(run, ms)
    return () => clearTimeout(timer)
  },
})

// For visitors who did not accept anything: the visit lives in this page only, nothing is stored in the browser
const visitId = randomId()
let visitLast: number | null = null
const anonymous = createTracker<AnonymousEvent>({
  allowed: () => !hasConsent() && !isOptedOut(),
  now: Date.now,
  session: visit,
  lastActive: { get: () => visitLast, set: (at) => void (visitLast = at) },
  send: async (events, keepalive) => {
    if (telemetryEnabled) await sendAnonymous(visitId, events, keepalive)
  },
  later: (run, ms) => {
    const timer = setTimeout(run, ms)
    return () => clearTimeout(timer)
  },
})

// Who gets the event: the detailed measure for those who accepted, the anonymous one for the others
export function track(event: Event) {
  if (!telemetryEnabled) return
  if (hasConsent()) return void consented.track(event)
  const light = toAnonymous(event)
  if (light) anonymous.track(light)
}

const clock = createClock(Date.now)
const depth = createDepth()

function reportTime(stretch: Stretch | null) {
  if (stretch) track({ name: 'page_time', props: stretch })
}

// A page of the site was shown (called again with the same page, it counts once)
export function trackPage(pathname: string) {
  const path = pagePath(pathname)
  if (path === lastPage) return
  lastPage = path
  reportTime(clock.show(path, document.visibilityState === 'visible'))
  depth.reset(path)
  track({ name: 'page_view', props: { path } })
  // The page has drawn itself by then: a short page is seen entirely
  setTimeout(checkDepth, 600)
}

// How far down the page the screen has been
function checkDepth() {
  const page = document.documentElement
  const seen = (window.scrollY + window.innerHeight) / Math.max(page.scrollHeight, 1)
  for (const reached of depth.reach(seen)) track({ name: 'scroll', props: { path: depth.path(), depth: reached } })
}

// What is pressed: only buttons and links that carry a name given in the code (data-track="nav-discover")
function watchReading() {
  let waiting = false
  addEventListener('scroll', () => {
    if (waiting) return
    waiting = true
    requestAnimationFrame(() => {
      waiting = false
      checkDepth()
    })
  }, { passive: true })
  document.addEventListener('click', (event) => {
    const element = event.target instanceof Element ? event.target.closest('[data-track]') : null
    const target = targetName(element?.getAttribute('data-track'))
    if (target) track({ name: 'interaction', props: { target } })
  }, true)
}

const ms = (value: number) => Math.min(Math.max(Math.round(value), 0), 600_000)

// How fast the first page came, sent once: when the page is left, or after a few seconds
function watchLoading() {
  const path = pagePath(location.pathname)
  let lcp: number | undefined
  let reported = false
  try {
    new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1)
      if (last) lcp = last.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  } catch {
    // not supported by this browser
  }
  const report = () => {
    if (reported) return
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (!navigation || navigation.loadEventEnd === 0) return
    reported = true
    track({
      name: 'perf',
      props: {
        path,
        navigationMs: ms(navigation.loadEventEnd),
        domReadyMs: ms(navigation.domContentLoadedEventEnd),
        ...(lcp === undefined ? {} : { lcpMs: ms(lcp) }),
      },
    })
  }
  addEventListener('load', () => setTimeout(report, 8000))
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && report())
}

// What breaks in someone's browser, so we hear about it before they write. At most a few per page: a loop must not flood.
function watchErrors() {
  let count = 0
  const report = (message: unknown, source?: unknown, line?: unknown) => {
    const clean = cleanMessage(message)
    if (!clean || count >= 10) return
    count++
    track({
      name: 'error',
      props: {
        path: pagePath(location.pathname),
        message: clean,
        source: cleanSource(source),
        line: typeof line === 'number' && Number.isInteger(line) && line >= 0 ? line : undefined,
      },
    })
  }
  addEventListener('error', (event) => report(event.message, event.filename, event.lineno))
  addEventListener('unhandledrejection', (event) => report(event.reason instanceof Error ? event.reason.message : event.reason))
}

let started = false

// Called once, when the site starts. It listens to the browser; nothing is measured until consent exists.
export function startTelemetry(options: { getToken: () => Promise<string | null> }) {
  if (started || !telemetryEnabled) return
  started = true
  getToken = options.getToken
  watchLoading()
  watchErrors()
  watchReading()
  const leave = () => {
    reportTime(clock.hide())
    void consented.flush(true)
    void anonymous.flush(true)
  }
  addEventListener('pagehide', leave)
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? leave() : clock.resume()))
  // The kind of measuring changes with a choice: what was waiting for the other kind is forgotten, and the page is counted again
  const restart = () => {
    lastPage = ''
    trackPage(location.pathname)
  }
  onConsentChange((granted) => {
    if (granted) anonymous.clear()
    else {
      consented.clear()
      memoryLast = null
    }
    restart()
  })
  onOptOutChange(() => {
    if (isOptedOut()) anonymous.clear()
    else restart()
  })
}
