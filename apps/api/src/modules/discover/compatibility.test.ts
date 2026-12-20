import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { compatibility, weights } from './compatibility'
import type { Compatibility, Person } from './compatibility'
import { availabilityValues, levelValues, seekingValues } from './options'

const read = (name: string) => readFileSync(fileURLToPath(new URL(name, import.meta.url)), 'utf8')

// The contract: the same cases will have to pass in the Python engine
const { cases } = JSON.parse(read('./scoring-cases.json')) as { cases: { name: string; you: Person; them: Person; expected: Compatibility }[] }

test('every case of the contract gives the expected score and reasons', () => {
  const wrong = cases.filter(({ you, them, expected }) => JSON.stringify(compatibility(you, them)) !== JSON.stringify(expected)).map(({ name }) => name)
  expect(wrong).toEqual([])
})

test('the weights add up to 100 and match SCORING.md', () => {
  expect(Object.values(weights).reduce((sum, weight) => sum + weight, 0)).toEqual(100)
  const doc = read('./SCORING.md')
  for (const [name, weight] of Object.entries(weights)) expect(doc.includes(`| ${name} | ${weight} |`)).toEqual(true)
})

// A few hundred different pairs, built without randomness
const people: Person[] = []
for (const seeking of [['collaborator'], ['project', 'mentee'], ['mentor'], [...seekingValues]] as Person['seeking'][]) {
  for (const level of levelValues) {
    for (const availability of availabilityValues) {
      for (const [topics, languages] of [[[], []], [['ai'], ['Go']], [['ai', 'web', 'data'], ['Go', 'Rust', 'Python', 'C']]] as [string[], string[]][]) {
        people.push({ seeking, level, availability, topics, languages })
      }
    }
  }
}

test('a score is a whole number from 0 to 100, and the same in both directions', () => {
  for (const a of people) {
    for (const b of people) {
      const ab = compatibility(a, b)
      expect(Number.isInteger(ab.score) && ab.score >= 0 && ab.score <= 100).toEqual(true)
      expect(ab.score).toEqual(compatibility(b, a).score)
    }
  }
})

test('someone matches themselves perfectly when they seek a collaborator', () => {
  const me: Person = { seeking: ['collaborator'], level: 'advanced', availability: 'part_time', topics: ['ai'], languages: ['Go'] }
  expect(compatibility(me, me).score).toEqual(100)
})

test('without any language or topic known, the score cannot pass 55', () => {
  const empty = { topics: [], languages: [] }
  const a: Person = { seeking: ['collaborator'], level: 'advanced', availability: 'part_time', ...empty }
  expect(compatibility(a, a).score).toEqual(55)
})
