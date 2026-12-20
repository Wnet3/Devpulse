import { BadRequestException } from '@nestjs/common'
import { expect, test } from 'vitest'
import { pageLimits, parseDirectoryQuery } from './directory.query'

test('no filter: first page, default size', () => {
  expect(parseDirectoryQuery({})).toEqual({ page: 1, limit: pageLimits.default })
})

test('a filter can be a comma list or a repeated parameter', () => {
  expect(parseDirectoryQuery({ seeking: 'mentor, collaborator' }).seeking).toEqual(['mentor', 'collaborator'])
  expect(parseDirectoryQuery({ seeking: ['mentor', 'project'] }).seeking).toEqual(['mentor', 'project'])
})

test('languages and topics are lowercased, page and limit are numbers', () => {
  const query = parseDirectoryQuery({ languages: 'TypeScript,Go', topics: ' AI ', page: '2', limit: '5' })
  expect(query.languages).toEqual(['typescript', 'go'])
  expect(query.topics).toEqual(['ai'])
  expect(query.page).toEqual(2)
  expect(query.limit).toEqual(5)
})

test('refuses what the directory does not know', () => {
  const bad = [
    { seeking: 'boss' },
    { level: 'god' },
    { availability: 'always' },
    { unknown: '1' },
    { page: '0' },
    { page: String(pageLimits.maxPage + 1) },
    { limit: '0' },
    { limit: String(pageLimits.max + 1) },
    { limit: 'many' },
    { languages: Array.from({ length: 11 }, (_, i) => `l${i}`).join(',') },
    { topics: 'x'.repeat(31) },
    { seeking: { nested: 'mentor' } },
  ]
  for (const query of bad) expect(() => parseDirectoryQuery(query)).toThrow(BadRequestException)
})
