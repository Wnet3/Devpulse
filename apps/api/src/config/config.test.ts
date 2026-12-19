import { expect, test } from 'vitest'
import { loadConfig } from './index'

const url = 'postgresql://user:secret-password@host:5432/postgres'
const supabaseUrl = 'https://project.supabase.co'

test('uses port 3000 and verified SSL by default', () => {
  expect(loadConfig({ DATABASE_URL: url, SUPABASE_URL: supabaseUrl })).toEqual({
    port: 3000,
    supabaseUrl,
    database: { url, ssl: 'verify', caFile: undefined },
  })
})

test('reads the environment', () => {
  const config = loadConfig({ PORT: '8080', SUPABASE_URL: supabaseUrl, DATABASE_URL: url, DATABASE_SSL: 'no-verify', DATABASE_CA_FILE: '/tmp/ca.crt' })
  expect(config).toEqual({ port: 8080, supabaseUrl, database: { url, ssl: 'no-verify', caFile: '/tmp/ca.crt' } })
})

test('refuses an invalid PORT', () => {
  expect(() => loadConfig({ DATABASE_URL: url, SUPABASE_URL: supabaseUrl, PORT: 'abc' })).toThrow('Invalid PORT')
  expect(() => loadConfig({ DATABASE_URL: url, SUPABASE_URL: supabaseUrl, PORT: '70000' })).toThrow('Invalid PORT')
})

test('refuses a missing or invalid DATABASE_URL', () => {
  expect(() => loadConfig({})).toThrow('DATABASE_URL')
  expect(() => loadConfig({ DATABASE_URL: 'mysql://x' })).toThrow('DATABASE_URL')
})

test('refuses a missing or invalid SUPABASE_URL, and ignores a trailing slash', () => {
  expect(() => loadConfig({ DATABASE_URL: url })).toThrow('SUPABASE_URL')
  expect(() => loadConfig({ DATABASE_URL: url, SUPABASE_URL: 'not a url' })).toThrow('SUPABASE_URL')
  expect(loadConfig({ DATABASE_URL: url, SUPABASE_URL: supabaseUrl + '/' }).supabaseUrl).toEqual(supabaseUrl)
})

test('refuses an unknown DATABASE_SSL', () => {
  expect(() => loadConfig({ DATABASE_URL: url, SUPABASE_URL: supabaseUrl, DATABASE_SSL: 'maybe' })).toThrow('DATABASE_SSL')
})

test('errors never print secrets', () => {
  try {
    loadConfig({ DATABASE_URL: 'secret-password' })
  } catch (error) {
    expect(String(error).includes('secret-password')).toEqual(false)
  }
})
