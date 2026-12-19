import { Pool } from 'pg'
import type { DatabaseConfig } from '../config'
import { sslOptions } from './ssl'

export function createPool(db: DatabaseConfig) {
  return new Pool({ connectionString: db.url, ssl: sslOptions(db), max: 5 })
}
