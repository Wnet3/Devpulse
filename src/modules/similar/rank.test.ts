import { expect, test } from 'vitest'
import { interests, rank } from './rank'

test('finds the main interests and ignores forks', () => {
  expect(interests([
    { language: 'Rust', topics: ['cli'] },
    { language: 'Go', topics: ['web'], fork: true },
  ])).toEqual({ languages: ['Rust'], topics: ['cli'], words: [] })
})

test('uses repeated words when there are no topics', () => {
  expect(interests([
    { language: 'Rust', name: 'chess-engine' },
    { language: 'Rust', description: 'A chess bot' },
  ]).words).toEqual(['chess'])
})

test('ranks shared topics first and skips self and organizations', () => {
  const repo = (owner: string, topics: string[], type = 'User') => ({
    repo: `${owner}/x`, owner, avatar: '', type, language: 'Rust', topics, text: '',
  })
  const found = rank(
    [repo('ana', []), repo('bob', ['cli']), repo('me', ['cli']), repo('org', ['cli'], 'Organization')],
    'Me',
    { languages: ['Rust'], topics: ['cli'], words: [] },
  )
  expect(found.map((m) => m.login)).toEqual(['bob', 'ana'])
})
