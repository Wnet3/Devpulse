import { expect, test } from 'vitest'
import { sslOptions } from './ssl'

const base = { url: 'postgresql://u:p@h/db' }

test('SSL modes', () => {
  expect(sslOptions({ ...base, ssl: 'off' })).toEqual(false)
  expect(sslOptions({ ...base, ssl: 'no-verify' })).toEqual({ rejectUnauthorized: false })
  expect(sslOptions({ ...base, ssl: 'verify' })).toEqual(true)
  expect(sslOptions({ ...base, ssl: 'verify', ca: 'CERT' })).toEqual({ ca: 'CERT', rejectUnauthorized: true })
})
