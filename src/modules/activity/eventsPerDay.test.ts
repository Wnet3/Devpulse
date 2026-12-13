import { expect, test } from 'vitest'
import { eventsPerDay } from './eventsPerDay'

test('counts per day and fills empty days', () => {
  const events = ['03', '01', '01'].map((d) => ({
    created_at: `2026-12-${d}T10:00:00Z`,
  }))
  expect(eventsPerDay(events, 'en-US')).toEqual([
    { day: 'Dec 1', total: 2 },
    { day: 'Dec 2', total: 0 },
    { day: 'Dec 3', total: 1 },
  ])
})
