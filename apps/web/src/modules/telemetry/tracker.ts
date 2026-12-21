import type { Agent } from './agent'

export type Session = Agent & { language: 'en' | 'fr'; timezone: string; screen: string; referrer?: string }

export type Event =
  | { name: 'session_start'; props: Session }
  | { name: 'page_view'; props: { path: string } }
  | { name: 'perf'; props: { path: string; navigationMs: number; domReadyMs: number; lcpMs?: number } }
  | { name: 'error'; props: { path: string; message: string; source?: string; line?: number } }
  | { name: 'signin_panel'; props: { action: 'opened' | 'accepted' | 'clicked' } }
  | { name: 'join_step'; props: { step: JoinStep } }
  | { name: 'suggestion_feedback'; props: { target: string; useful: boolean } }

export type JoinStep =
  | 'started' | 'seeking' | 'vibe' | 'level' | 'availability' | 'topics' | 'bio' | 'offer' | 'visibility'
  | 'consent' | 'blocked' | 'submitted' | 'joined' | 'failed'

export const sessionGapMs = 30 * 60_000
export const batchSize = 25
export const flushDelayMs = 4000

// A new visit starts after 30 minutes without any activity
export const isNewSession = (lastActive: number | null, now: number) => lastActive === null || now - lastActive > sessionGapMs

export type Deps = {
  consented: () => boolean
  now: () => number
  session: () => Session
  // Where the last activity is remembered, so a visit continues when the page is reloaded
  lastActive: { get: () => number | null; set: (at: number) => void }
  send: (events: Event[], keepalive: boolean) => Promise<void>
  // Runs the function later and returns a way to cancel it
  later: (run: () => void, ms: number) => () => void
}

// Collects events, adds the start of a visit when needed, and sends them in groups.
// Without consent every call does nothing: nothing is kept, nothing is sent.
export function createTracker(deps: Deps) {
  let queue: Event[] = []
  let cancel: (() => void) | null = null

  async function flush(keepalive = false) {
    cancel?.()
    cancel = null
    while (queue.length > 0) {
      const batch = queue.slice(0, batchSize)
      queue = queue.slice(batchSize)
      try {
        await deps.send(batch, keepalive)
      } catch {
        // Measuring never gets in the way: a batch that cannot be sent is dropped
      }
    }
  }

  function track(event: Event) {
    if (!deps.consented()) return
    const now = deps.now()
    if (isNewSession(deps.lastActive.get(), now)) queue.push({ name: 'session_start', props: deps.session() })
    deps.lastActive.set(now)
    queue.push(event)
    if (queue.length >= batchSize) void flush()
    else cancel ??= deps.later(() => void flush(), flushDelayMs)
  }

  // Forget what is waiting, for someone who withdraws consent
  function clear() {
    cancel?.()
    cancel = null
    queue = []
  }

  return { track, flush, clear, pending: () => queue.length }
}
