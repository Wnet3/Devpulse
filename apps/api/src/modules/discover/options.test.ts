import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { availabilityValues, levelValues, limits, seekingValues, vibeValues } from './options'

// The database repeats the choices as constraints: they must not drift apart from the code
const sql = readFileSync(fileURLToPath(new URL('../../../migrations/0002_discover_profiles.sql', import.meta.url)), 'utf8')

test('every choice of the code is allowed by the database', () => {
  for (const value of [...seekingValues, ...vibeValues, ...levelValues, ...availabilityValues]) {
    expect(sql.includes(`'${value}'`)).toEqual(true)
  }
})

test('the database limits match the code', () => {
  expect(sql.includes(`cardinality(topics) <= ${limits.topics}`)).toEqual(true)
  expect(sql.includes(`char_length(bio) <= ${limits.bio}`)).toEqual(true)
  expect(sql.includes(`char_length(offer) <= ${limits.offer}`)).toEqual(true)
})
