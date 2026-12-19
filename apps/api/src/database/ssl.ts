import { readFileSync } from 'node:fs'
import type { PoolConfig } from 'pg'
import type { DatabaseConfig } from '../config'

// verify: encrypted and the server is checked (with the CA file when given)
// no-verify: encrypted, server not checked (acceptable for development only)
// off: no encryption (a local database only)
export function sslOptions(db: DatabaseConfig): PoolConfig['ssl'] {
  if (db.ssl === 'off') return false
  if (db.ssl === 'no-verify') return { rejectUnauthorized: false }
  return db.caFile ? { ca: readFileSync(db.caFile, 'utf8'), rejectUnauthorized: true } : true
}
