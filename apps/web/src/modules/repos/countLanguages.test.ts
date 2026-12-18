import { expect, test } from 'vitest'
import { countLanguages } from './countLanguages'

test('compte, trie et ignore les langages vides', () => {
  const repos = ['C', 'Rust', null, 'Rust'].map((language) => ({ language }))
  expect(countLanguages(repos)).toEqual([
    { language: 'Rust', total: 2 },
    { language: 'C', total: 1 },
  ])
})
