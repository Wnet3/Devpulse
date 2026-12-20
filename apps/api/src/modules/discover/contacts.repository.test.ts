import { expect, test } from 'vitest'
import type { Queryable } from '../../database'
import { ContactsRepository } from './contacts.repository'

function fakeDb(rows: unknown[] = []) {
  const calls: { sql: string; params: unknown[] | undefined }[] = []
  const db = {
    query: async (sql: string, params?: unknown[]) => {
      calls.push({ sql, params })
      return { rows }
    },
  } as unknown as Queryable
  return { db, calls }
}

test('a target is looked up among visible profiles only, by login without letter case', async () => {
  const { db, calls } = fakeDb([{ user_id: 'u2', github_login: 'Bob' }])
  expect(await new ContactsRepository().findTarget(db, 'bob')).toEqual({ userId: 'u2', githubLogin: 'Bob' })
  expect(calls[0].sql.includes('where visible')).toEqual(true)
  expect(calls[0].params).toEqual(['bob'])
})

test('no row means no target', async () => {
  expect(await new ContactsRepository().findTarget(fakeDb().db, 'x')).toEqual(null)
})

test('the counts use the UTC day and only this person', async () => {
  const { db, calls } = fakeDb([{ count: 3 }])
  expect(await new ContactsRepository().countToday(db, 'u1')).toEqual(3)
  expect(calls[0].sql.includes("at time zone 'utc'")).toEqual(true)
  expect(calls[0].params).toEqual(['u1'])
})

test('a click is recorded once, and values travel as parameters', async () => {
  const { db, calls } = fakeDb()
  await new ContactsRepository().record(db, 'u1', 'u2')
  expect(calls[0].sql.includes('on conflict do nothing')).toEqual(true)
  expect(calls[0].params).toEqual(['u1', 'u2'])
})
