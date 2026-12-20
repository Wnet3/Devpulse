import { expect, test } from 'vitest'
import type { Queryable } from '../../database'
import { DirectoryRepository } from './directory.repository'

function fakeDb() {
  const calls: { sql: string; params: unknown[] }[] = []
  const db = {
    query: async (sql: string, params: unknown[]) => {
      calls.push({ sql, params })
      return { rows: [] }
    },
  } as unknown as Queryable
  return { db, calls }
}

test('filters that were not asked for are null, so SQL ignores them', async () => {
  const { db, calls } = fakeDb()
  await new DirectoryRepository().search(db, { page: 1, limit: 20 }, null, 500)
  expect(calls[0].params).toEqual([null, null, null, null, null, null, 500])
})

test('each filter goes to its own parameter, in the order of the SQL', async () => {
  const { db, calls } = fakeDb()
  await new DirectoryRepository().search(
    db,
    { page: 1, limit: 20, seeking: ['mentor'], level: ['expert'], availability: ['full_time'], topics: ['ai'], languages: ['go'] },
    'user-1',
    100,
  )
  expect(calls[0].params).toEqual(['user-1', ['mentor'], ['expert'], ['full_time'], ['ai'], ['go'], 100])
})

test('only visible profiles are read, and values travel as parameters, never inside the SQL', async () => {
  const { db, calls } = fakeDb()
  await new DirectoryRepository().search(db, { page: 1, limit: 20, topics: ["'; drop table x; --"] }, null, 10)
  expect(calls[0].sql.includes('where p.visible')).toEqual(true)
  expect(calls[0].sql.includes('drop table')).toEqual(false)
})
