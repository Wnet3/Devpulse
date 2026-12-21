import { expect, test } from 'vitest'
import type { Queryable } from '../../database'
import { TelemetryRepository, sessionOf, visitOf } from './telemetry.repository'

type Call = { sql: string; params: unknown[] }
const db = () => {
  const calls: Call[] = []
  const query = async (sql: string, params: unknown[]) => void calls.push({ sql, params })
  return { calls, db: { query } as unknown as Queryable }
}
const visitId = '9a1c7e52-3b64-4d0f-8e21-5f6a7b8c9d0e'

test('a visit is written once, and its device is kept from the first batch that has it', async () => {
  const fake = db()
  await new TelemetryRepository().touchVisit(fake.db, visitId, { language: 'en', country: 'CD', device: 'mobile', os: 'Android 14', browser: 'Chrome 131', screen: '412x915', referrer: null })
  expect(fake.calls[0].params).toEqual([visitId, 'en', 'CD', 'mobile', 'Android 14', 'Chrome 131', '412x915', null])
  expect(fake.calls[0].sql.includes('on conflict (visit_id) do update')).toEqual(true)
})

test('anonymous events go to their own table, which has no column for an account', async () => {
  const fake = db()
  await new TelemetryRepository().insertAnonymousEvents(fake.db, visitId, [{ name: 'page_view', props: { path: '/' } }, { name: 'scroll', props: { path: '/', depth: 50 } }])
  expect(fake.calls[0].sql.includes('private.anonymous_events')).toEqual(true)
  expect(/user_id|visitor_id/.test(fake.calls[0].sql)).toEqual(false)
  expect(fake.calls[0].params).toEqual([visitId, ['page_view', 'scroll'], ['{"path":"/"}', '{"path":"/","depth":50}']])
})

test('nothing is written for an empty list', async () => {
  const fake = db()
  await new TelemetryRepository().insertAnonymousEvents(fake.db, visitId, [])
  expect(fake.calls).toEqual([])
})

test('the device profile comes only from the start of a visit or of a session', () => {
  expect(visitOf([{ name: 'page_view', props: { path: '/' } }], 'CD')).toEqual(null)
  expect(sessionOf([{ name: 'page_view', props: { path: '/' } }], 'CD')).toEqual(null)
})
