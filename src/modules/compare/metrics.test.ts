import { expect, test } from 'vitest'
import { commonPeriod, sharedLanguages } from './metrics'

test('splits languages between two accounts', () => {
  const list = (...names: string[]) => names.map((language) => ({ language }))
  expect(sharedLanguages(list('C', 'Rust'), list('Rust', 'Go'))).toEqual({
    both: ['Rust'], onlyA: ['C'], onlyB: ['Go'],
  })
})

test('shortens the period when a list is cut', () => {
  const now = Date.parse('2026-12-03T12:00:00Z')
  const full = Array.from({ length: 100 }, () => ({ created_at: '2026-12-01T10:00:00Z' }))
  expect(commonPeriod([], [], now)).toHaveLength(30)
  expect(commonPeriod(full, [], now)).toHaveLength(2)
})
