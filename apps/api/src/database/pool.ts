import { Pool } from 'pg'
import type { DatabaseConfig } from '../config'
import { sslOptions } from './ssl'

export function createPool(db: DatabaseConfig) {
  // Idle connections are closed quickly: a serverless function is paused between requests and must not keep them
  return new Pool({ connectionString: db.url, ssl: sslOptions(db), max: 5, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 10_000 })
}
