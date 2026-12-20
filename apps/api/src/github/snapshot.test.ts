import { expect, test } from 'vitest'
import { snapshotFrom, snapshotLimits } from './snapshot'

const repos = (...names: (string | null)[]) => names.map((name) => ({ primaryLanguage: name ? { name } : null }))
const pinnedRepo = (name: string, extra: object = {}) => ({
  name,
  description: 'A tool',
  url: `https://github.com/alice/${name}`,
  stargazerCount: 3,
  primaryLanguage: { name: 'Go' },
  ...extra,
})
const answer = (nodes: unknown[], pinned: unknown[], totalCount = nodes.length) => ({
  data: { user: { repositories: { totalCount, nodes }, pinnedItems: { nodes: pinned } } },
})

test('counts the main language of each repository, most used first', () => {
  const result = snapshotFrom(answer(repos('Go', 'Rust', 'Go', null, 'Rust', 'Go', 'C'), [], 40))
  expect(result).toEqual({
    kind: 'ok',
    snapshot: {
      publicRepos: 40,
      languages: [
        { name: 'Go', repos: 3 },
        { name: 'Rust', repos: 2 },
        { name: 'C', repos: 1 },
      ],
      pinned: [],
    },
  })
})

test('equal counts are sorted by name, and the list is capped', () => {
  const names = ['H', 'G', 'F', 'E', 'D', 'C', 'B', 'A']
  const result = snapshotFrom(answer(repos(...names), []))
  if (result.kind !== 'ok') throw new Error('expected a snapshot')
  expect(result.snapshot.languages.length).toEqual(snapshotLimits.languages)
  expect(result.snapshot.languages.map((language) => language.name)).toEqual(['A', 'B', 'C', 'D', 'E', 'F'])
})

test('keeps the pinned repositories, with a shortened description', () => {
  const long = 'x'.repeat(500)
  const result = snapshotFrom(answer([], [pinnedRepo('one', { description: long }), pinnedRepo('two', { description: null, primaryLanguage: null })]))
  if (result.kind !== 'ok') throw new Error('expected a snapshot')
  expect(result.snapshot.pinned[0].description.length).toEqual(snapshotLimits.description)
  expect(result.snapshot.pinned[1]).toEqual({
    name: 'two',
    description: '',
    url: 'https://github.com/alice/two',
    stars: 3,
    language: null,
  })
})

test('skips a pinned repository that is not what we expect, without failing', () => {
  const result = snapshotFrom(
    answer([], [{}, pinnedRepo('bad-link', { url: 'https://evil.example/x' }), pinnedRepo('negative', { stargazerCount: -1 }), pinnedRepo('good')]),
  )
  if (result.kind !== 'ok') throw new Error('expected a snapshot')
  expect(result.snapshot.pinned.map((repo) => repo.name)).toEqual(['good'])
})

test('a person who does not exist is not_found', () => {
  expect(snapshotFrom({ data: { user: null }, errors: [{ type: 'NOT_FOUND', message: 'Could not resolve' }] })).toEqual({ kind: 'not_found' })
})

test('anything else unexpected is invalid', () => {
  expect(snapshotFrom({ data: { user: null } })).toEqual({ kind: 'invalid' })
  expect(snapshotFrom({ data: { user: null }, errors: [{ type: 'RATE_LIMITED' }] })).toEqual({ kind: 'invalid' })
  expect(snapshotFrom('nope')).toEqual({ kind: 'invalid' })
  expect(snapshotFrom(null)).toEqual({ kind: 'invalid' })
})
