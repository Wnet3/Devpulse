import { expect, test } from 'vitest'
import { reportQueries } from './report.queries'

test('the report only reads: no query can change a row', () => {
  for (const { sql } of reportQueries) {
    expect(/^\s*select\b/i.test(sql)).toEqual(true)
    expect(/\b(insert|update|delete|drop|alter|truncate|create|grant)\b/i.test(sql)).toEqual(false)
  }
})

test('every query has its own title and takes the number of days as its only parameter', () => {
  const titles = reportQueries.map((query) => query.title)
  expect(new Set(titles).size).toEqual(titles.length)
  for (const { sql } of reportQueries) {
    expect(sql.includes('$1')).toEqual(true)
    expect(sql.includes('$2')).toEqual(false)
  }
})
