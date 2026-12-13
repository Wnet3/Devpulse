import { expect, test } from 'vitest'
import { eventsPerDay } from './eventsPerDay'

test('compte par jour et remplit les jours vides', () => {
  const events = ['03', '01', '01'].map((d) => ({
    created_at: `2026-12-${d}T10:00:00Z`,
  }))
  expect(eventsPerDay(events)).toEqual([
    { day: '01/12', total: 2 },
    { day: '02/12', total: 0 },
    { day: '03/12', total: 1 },
  ])
})
