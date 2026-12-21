import type { AnonymousEvent, Event } from './tracker'

const base = String(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Without the address of the API, nothing is measured
export const telemetryEnabled = base !== ''

// Resolves with the HTTP status. It never rejects for a refusal: the caller decides what to do with it.
export async function sendEvents(visitorId: string, events: Event[], token: string | null, keepalive: boolean): Promise<number> {
  const response = await fetch(`${base}/telemetry`, {
    method: 'POST',
    keepalive,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ visitorId, events }),
  })
  return response.status
}

// For a visit that did not accept anything: no token is sent, so nothing can be tied to an account
export async function sendAnonymous(visitId: string, events: AnonymousEvent[], keepalive: boolean): Promise<number> {
  const response = await fetch(`${base}/telemetry/anonymous`, {
    method: 'POST',
    keepalive,
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitId, events }),
  })
  return response.status
}
