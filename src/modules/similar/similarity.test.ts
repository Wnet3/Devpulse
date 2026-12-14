import { expect, test } from 'vitest'
import { interests, jaccard, projectMatch, rank, repoSim, tfidf } from './similarity'

const project = (name: string, description = '', topics: string[] = [], language = 'Python') => ({
  name, description, topics, language,
})

test('Jaccard of two topic lists', () => {
  expect(jaccard(['ai', 'python'], ['ai', 'go'])).toBeCloseTo(1 / 3)
  expect(jaccard([], [])).toBe(0)
})

test('RepoSim weighs topics 0.55 and text 0.45', () => {
  const a = project('alpha', 'zzz', ['ai', 'python'])
  const b = project('beta', 'qqq', ['ai', 'go'])
  expect(repoSim(a, b, tfidf([a, b]))).toBeCloseTo(0.55 / 3)
})

test('RepoSim uses text alone without topics', () => {
  const a = project('image-generator', 'images with pytorch')
  const b = project('image-generator', 'images with pytorch')
  expect(repoSim(a, b, tfidf([a, b]))).toBeCloseTo(1)
})

test('Project Match averages both directions', () => {
  const same = (x: string, y: string) => (x === y ? 1 : 0)
  expect(projectMatch(['a', 'b'], ['a'], same)).toBeCloseTo(0.75)
})

test('ranks similar projects and explains the match', () => {
  const mine = [project('image-generator', 'image generation with pytorch')]
  const found = rank(
    mine,
    [
      { login: 'eve', avatar: '', repos: [project('chess', 'board engine', [], 'C')] },
      { login: 'bob', avatar: '', repos: [project('imagelab', 'pytorch image tools')] },
    ],
    Date.now(),
  )
  expect(found.map((m) => m.login)).toEqual(['bob'])
  expect(found[0].pairs).toEqual([{ mine: 'image-generator', theirs: 'imagelab' }])
})

test('search terms come from popular projects, not vague words', () => {
  expect(interests([
    { ...project('linux', 'Linux kernel source tree', [], 'C'), stargazers_count: 250000 },
    project('pedal', 'Random effects', [], 'C'),
    project('noise', 'Random audio', [], 'C'),
  ]).words).toEqual(['linux', 'kernel'])
})

test('completes with profiles sharing a language', () => {
  const found = rank(
    [project('alpha', 'zzz')],
    [{ login: 'kim', avatar: '', repos: [project('beta', 'qqq')] }],
    Date.now(),
  )
  expect(found.map((m) => m.login)).toEqual(['kim'])
  expect(found[0].pairs).toEqual([])
})
