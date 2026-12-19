import { expect, test } from 'vitest'
import { pendingMigrations } from './migrations'

test('applies new migrations in order, once', () => {
  const files = ['0002_profiles.sql', '0001_init.sql', '0003_reports.sql']
  expect(pendingMigrations(files, ['0001_init.sql'])).toEqual(['0002_profiles.sql', '0003_reports.sql'])
})

test('ignores files that are not migrations', () => {
  expect(pendingMigrations(['README.md', 'notes.sql', '0001_init.sql'], [])).toEqual(['0001_init.sql'])
})

test('nothing to do when everything is applied', () => {
  expect(pendingMigrations(['0001_init.sql'], ['0001_init.sql'])).toEqual([])
})
