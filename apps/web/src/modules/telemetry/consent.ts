import { readStored, removeStored, writeStored } from '../../shared/storage'

const consentKey = 'dp.consent'
const visitorKey = 'dp.visitor'

// When storage is blocked the choice still holds until the page is closed
let memory: { consent: boolean; visitor: string | null } = { consent: false, visitor: null }

const listeners = new Set<(granted: boolean) => void>()

export const hasConsent = () => memory.consent || readStored(consentKey) === '1'

// Someone ticked the box: usage is measured from now on
export function grantConsent() {
  const already = hasConsent()
  memory.consent = true
  writeStored(consentKey, '1')
  if (!already) listeners.forEach((notify) => notify(true))
}

// Someone unticked it: measuring stops and the identifier is forgotten, so what was kept is no longer linked to this browser
export function revokeConsent() {
  const was = hasConsent()
  memory = { consent: false, visitor: null }
  removeStored(consentKey)
  removeStored(visitorKey)
  if (was) listeners.forEach((notify) => notify(false))
}

export function onConsentChange(listener: (granted: boolean) => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

// randomUUID only exists on secure pages (https, localhost): other pages build the same format from random bytes
function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

// A random number made in this browser. It holds nothing about the person.
export function visitorId(): string {
  const stored = memory.visitor ?? readStored(visitorKey)
  if (stored && /^[0-9a-f-]{36}$/.test(stored)) return stored
  const id = newId()
  memory.visitor = id
  writeStored(visitorKey, id)
  return id
}
