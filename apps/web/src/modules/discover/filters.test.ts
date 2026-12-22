import { expect, test } from 'vitest'
import { anyFilter, cleanLanguage, hiddenCount, noFilters, toQuery } from './filters'

const read = (query: string) => Object.fromEntries(new URLSearchParams(query))

test('without filters only the page is asked', () => {
  expect(read(toQuery(noFilters, 1))).toEqual({ page: '1' })
})

test('wanting a mentor asks for the people who want to mentor someone, and the reverse', () => {
  expect(read(toQuery({ ...noFilters, want: ['mentor'] }, 1)).seeking).toEqual('mentee')
  expect(read(toQuery({ ...noFilters, want: ['mentee'] }, 1)).seeking).toEqual('mentor')
})

test('a collaborator can be someone looking for a project; values are not repeated', () => {
  expect(read(toQuery({ ...noFilters, want: ['collaborator', 'project'] }, 2))).toEqual({
    seeking: 'collaborator,project',
    page: '2',
  })
})

test('the other filters are sent as lists', () => {
  const filters = { ...noFilters, level: ['expert'], topics: ['ai', 'web'], languages: ['c#'] }
  expect(read(toQuery(filters, 1))).toEqual({ level: 'expert', topics: 'ai,web', languages: 'c#', page: '1' })
  expect(hiddenCount(filters)).toBe(4)
  expect(anyFilter(filters)).toBe(true)
  expect(anyFilter(noFilters)).toBe(false)
})

test('a language is cleaned, or refused', () => {
  expect(cleanLanguage('  Jupyter   Notebook ')).toBe('jupyter notebook')
  expect(cleanLanguage('  ')).toBe(null)
  expect(cleanLanguage('a,b')).toBe(null)
  expect(cleanLanguage('x'.repeat(61))).toBe(null)
})
