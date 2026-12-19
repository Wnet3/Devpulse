import { expect, test } from 'vitest'
import { loadConfig } from './index'

const url = 'postgresql://user:secret-password@host:5432/postgres'

test('uses port 3000 and verified SSL by default', () => {
  expect(loadConfig({ DATABASE_URL: url })).toEqual({
    port: 3000,
    database: { url, ssl: 'verify', caFile: undefined },
  })
})

test('reads the environment', () => {
  const config = loadConfig({ PORT: '8080', DATABASE_URL: url, DATABASE_SSL: 'no-verify', DATABASE_CA_FILE: '/tmp/ca.crt' })
  expect(config).toEqual({ port: 8080, database: { url, ssl: 'no-verify', caFile: '/tmp/ca.crt' } })
})

test('refuses an invalid PORT', () => {
  expect(() => loadConfig({ DATABASE_URL: url, PORT: 'abc' })).toThrow('Invalid PORT')
  expect(() => loadConfig({ DATABASE_URL: url, PORT: '70000' })).toThrow('Invalid PORT')
})

test('refuses a missing or invalid DATABASE_URL', () => {
  expect(() => loadConfig({})).toThrow('DATABASE_URL')
  expect(() => loadConfig({ DATABASE_URL: 'mysql://x' })).toThrow('DATABASE_URL')
})

test('refuses an unknown DATABASE_SSL', () => {
  expect(() => loadConfig({ DATABASE_URL: url, DATABASE_SSL: 'maybe' })).toThrow('DATABASE_SSL')
})

test('errors never print secrets', () => {
  try {
    loadConfig({ DATABASE_URL: 'secret-password' })
  } catch (error) {
    expect(String(error).includes('secret-password')).toEqual(false)
  }
})
