import { expect, test } from 'vitest'
import { loadConfig, loadDatabaseConfig, parseOrigins } from './index'

const url = 'postgresql://user:secret-password@host:5432/postgres'
const supabaseUrl = 'https://project.supabase.co'
const githubToken = 'github-token-value'
const base = { DATABASE_URL: url, SUPABASE_URL: supabaseUrl, GITHUB_TOKEN: githubToken }

test('uses port 3000 and verified SSL by default', () => {
  expect(loadConfig(base)).toEqual({
    port: 3000,
    supabaseUrl,
    githubToken,
    corsOrigins: [],
    database: { url, ssl: 'verify', caFile: undefined },
  })
})

test('reads the environment', () => {
  const config = loadConfig({ ...base, PORT: '8080', DATABASE_SSL: 'no-verify', DATABASE_CA_FILE: '/tmp/ca.crt' })
  expect(config).toEqual({ port: 8080, supabaseUrl, githubToken, corsOrigins: [], database: { url, ssl: 'no-verify', caFile: '/tmp/ca.crt' } })
})

test('refuses an invalid PORT', () => {
  expect(() => loadConfig({ ...base, PORT: 'abc' })).toThrow('Invalid PORT')
  expect(() => loadConfig({ ...base, PORT: '70000' })).toThrow('Invalid PORT')
})

test('refuses a missing or invalid DATABASE_URL', () => {
  expect(() => loadConfig({})).toThrow('DATABASE_URL')
  expect(() => loadConfig({ DATABASE_URL: 'mysql://x' })).toThrow('DATABASE_URL')
})

test('refuses a missing or invalid SUPABASE_URL, and ignores a trailing slash', () => {
  expect(() => loadConfig({ ...base, SUPABASE_URL: undefined })).toThrow('SUPABASE_URL')
  expect(() => loadConfig({ ...base, SUPABASE_URL: 'not a url' })).toThrow('SUPABASE_URL')
  expect(loadConfig({ ...base, SUPABASE_URL: supabaseUrl + '/' }).supabaseUrl).toEqual(supabaseUrl)
})

test('refuses an unknown DATABASE_SSL', () => {
  expect(() => loadConfig({ ...base, DATABASE_SSL: 'maybe' })).toThrow('DATABASE_SSL')
})

test('refuses a missing or invalid GITHUB_TOKEN', () => {
  expect(() => loadConfig({ ...base, GITHUB_TOKEN: undefined })).toThrow('GITHUB_TOKEN')
  expect(() => loadConfig({ ...base, GITHUB_TOKEN: '  ' })).toThrow('GITHUB_TOKEN')
  expect(() => loadConfig({ ...base, GITHUB_TOKEN: 'two words' })).toThrow('GITHUB_TOKEN')
})

test('the migration runner needs the database settings only', () => {
  expect(loadDatabaseConfig({ DATABASE_URL: url })).toEqual({ url, ssl: 'verify', caFile: undefined })
  expect(() => loadDatabaseConfig({})).toThrow('DATABASE_URL')
})

test('errors never print secrets', () => {
  try {
    loadConfig({ DATABASE_URL: 'secret-password', GITHUB_TOKEN: 'secret token' })
  } catch (error) {
    expect(String(error).includes('secret-password')).toEqual(false)
  }
  try {
    loadConfig({ ...base, GITHUB_TOKEN: 'secret token' })
  } catch (error) {
    expect(String(error).includes('secret token')).toEqual(false)
  }
})

test('no website is allowed by default', () => {
  expect(parseOrigins(undefined)).toEqual([])
  expect(parseOrigins('')).toEqual([])
})

test('origins are separated by commas, cleaned and not repeated', () => {
  expect(parseOrigins(' https://a.example/ , http://localhost:5173,https://a.example')).toEqual(['https://a.example', 'http://localhost:5173'])
  expect(loadConfig({ ...base, CORS_ORIGINS: 'https://a.example' }).corsOrigins).toEqual(['https://a.example'])
})

test('refuses a wildcard, a path or something that is not an origin', () => {
  for (const bad of ['*', 'https://*.example', 'https://a.example/app', 'a.example', 'ftp://a.example']) {
    expect(() => parseOrigins(bad)).toThrow('CORS_ORIGINS')
  }
})

test('the database certificate can be given as a setting, with escaped line breaks', () => {
  const config = loadDatabaseConfig({ DATABASE_URL: 'postgresql://u:p@h/db', DATABASE_CA: 'BEGIN\\nabc\\nEND\\n' })
  expect(config.ca).toEqual('BEGIN\nabc\nEND')
})
