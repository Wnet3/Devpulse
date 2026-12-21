import { HttpException } from '@nestjs/common'
import { expect, test } from 'vitest'
import type { DatabaseService } from '../../database'
import type { AnonymousBody, IngestBody } from './events'
import type { EventRow, TelemetryRepository, VisitProfile, VisitorProfile } from './telemetry.repository'
import { sessionOf } from './telemetry.repository'
import { TelemetryService, countryOf, limits } from './telemetry.service'

const visitorId = '3f2b8c1e-9d4a-4e6b-8a57-1c2d3e4f5a6b'
const session = { language: 'en' as const, timezone: 'Africa/Lubumbashi', device: 'mobile' as const, os: 'Android 14', browser: 'Chrome 131', screen: '412x915' }

function setup(failing = false) {
  const touched: { visitorId: string; userId: string | null; session: VisitorProfile | null }[] = []
  const rows: EventRow[] = []
  const visits: { visitId: string; profile: VisitProfile | null }[] = []
  const anonymousRows: { visitId: string; events: { name: string; props: unknown }[] }[] = []
  const repository = {
    touchVisitor: async (_db: unknown, id: string, userId: string | null, profile: VisitorProfile | null) => void touched.push({ visitorId: id, userId, session: profile }),
    touchVisit: async (_db: unknown, visitId: string, profile: VisitProfile | null) => void visits.push({ visitId, profile }),
    insertAnonymousEvents: async (_db: unknown, visitId: string, events: { name: string; props: unknown }[]) => void anonymousRows.push({ visitId, events }),
    insertEvents: async (_db: unknown, list: EventRow[]) => {
      if (failing) throw new Error('database down')
      rows.push(...list)
    },
  } as unknown as TelemetryRepository
  const database = { transaction: async (run: (db: unknown) => unknown) => run({}) } as unknown as DatabaseService
  return { service: new TelemetryService(database, repository), touched, rows, visits, anonymousRows }
}

const body = (events: IngestBody['events']): IngestBody => ({ visitorId, events })
const view = { name: 'page_view' as const, props: { path: '/' } }

test('events are stored with the visitor, the account when there is one', async () => {
  const { service, touched, rows } = setup()
  await service.ingest(body([view]), 'user-1', 'CD')
  expect(touched).toEqual([{ visitorId, userId: 'user-1', session: null }])
  expect(rows).toEqual([{ name: 'page_view', visitorId, userId: 'user-1', props: { path: '/' } }])
})

test('a new session gives what we learn about the device, with the country', async () => {
  const { service, touched } = setup()
  await service.ingest(body([{ name: 'session_start', props: session }, view]), null, 'CD')
  expect(touched[0].session).toEqual({ ...session, country: 'CD', referrer: null })
})

test('a visitor who sends too much is refused with 429', async () => {
  const { service, rows } = setup()
  const many = Array.from({ length: 25 }, () => view)
  for (let sent = 0; sent + 25 <= limits.perVisitor.events; sent += 25) await service.ingest(body(many), null, null)
  const before = rows.length
  await expect(service.ingest(body(many), null, null)).rejects.toBeInstanceOf(HttpException)
  expect(rows.length).toEqual(before)
})

test('measuring never breaks the request: a failure is swallowed', async () => {
  const { service } = setup(true)
  expect(() => service.record({ name: 'contact_limit', props: {} }, 'user-1')).not.toThrow()
})

test('the API records its own events, without visitor', async () => {
  const { service, rows } = setup()
  service.record({ name: 'github_error', props: { kind: 'rate_limited' } }, 'user-1')
  await new Promise((resolve) => setTimeout(resolve, 0))
  expect(rows).toEqual([{ name: 'github_error', visitorId: null, userId: 'user-1', props: { kind: 'rate_limited' } }])
})

test('the country comes from the network header, and only if it is a real code', () => {
  expect(countryOf({ 'x-vercel-ip-country': 'cd' })).toEqual('CD')
  expect(countryOf({ 'cf-ipcountry': 'FR' })).toEqual('FR')
  expect(countryOf({ 'x-vercel-ip-country': 'XXX' })).toEqual(null)
  expect(countryOf({ 'x-forwarded-for': '1.2.3.4' })).toEqual(null)
  expect(countryOf({})).toEqual(null)
})

test('only a session start carries a device profile', () => {
  expect(sessionOf([view], 'CD')).toEqual(null)
})

const visitId = '9a1c7e52-3b64-4d0f-8e21-5f6a7b8c9d0e'
const visit = { language: 'fr' as const, device: 'mobile' as const, os: 'Android 14', browser: 'Chrome 131', screen: '412x915' }
const anonymousBody = (events: AnonymousBody['events']): AnonymousBody => ({ visitId, events })

test('an anonymous visit is stored with its country, and with no account and no visitor', async () => {
  const { service, visits, anonymousRows, rows, touched } = setup()
  await service.ingestAnonymous(anonymousBody([{ name: 'visit_start', props: visit }, view]), 'CD')
  expect(visits).toEqual([{ visitId, profile: { ...visit, country: 'CD', referrer: null } }])
  expect(anonymousRows).toEqual([{ visitId, events: [{ name: 'visit_start', props: visit }, { name: 'page_view', props: { path: '/' } }] }])
  expect(rows).toEqual([])
  expect(touched).toEqual([])
})

test('a batch without the start of the visit still has its visit', async () => {
  const { service, visits } = setup()
  await service.ingestAnonymous(anonymousBody([view]), null)
  expect(visits).toEqual([{ visitId, profile: null }])
})

test('anonymous visits are limited apart: flooding them does not block the people who signed up', async () => {
  const { service } = setup()
  const many = Array.from({ length: 25 }, () => view)
  for (let sent = 0; sent + 25 <= limits.perVisitor.events; sent += 25) await service.ingestAnonymous(anonymousBody(many), null)
  await expect(service.ingestAnonymous(anonymousBody(many), null)).rejects.toBeInstanceOf(HttpException)
  await service.ingest(body([view]), null, null)
})
