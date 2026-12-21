import { readStored, removeStored, writeStored } from '../../shared/storage'
import type { AnonymousEvent, Event } from './tracker'

// What a visit that did not accept anything may report: how pages are read, never a person or an account step
export function toAnonymous(event: Event): AnonymousEvent | null {
  switch (event.name) {
    case 'page_view':
    case 'page_time':
    case 'scroll':
    case 'interaction':
    case 'perf':
    case 'error':
      return event
    case 'signin_panel':
      return event.props.action === 'opened' ? { name: 'signin_panel', props: { action: 'opened' } } : null
    default:
      return null
  }
}

const optOutKey = 'dp.optout'
let optedOut = false
const listeners = new Set<() => void>()

// "I do not want this": the choice itself is the only thing kept in the browser
export const isOptedOut = () => optedOut || readStored(optOutKey) === '1'

export function setOptedOut(value: boolean) {
  optedOut = value
  if (value) writeStored(optOutKey, '1')
  else removeStored(optOutKey)
  listeners.forEach((notify) => notify())
}

export function onOptOutChange(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
