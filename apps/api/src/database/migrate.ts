import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadDatabaseConfig } from '../config'
import { pendingMigrations } from './migrations'
import { createPool } from './pool'

// Run from apps/api: npm run migrate. Applies the files of ./migrations that were not applied yet.
const lockId = 727274

async function main() {
  const dir = join(process.cwd(), 'migrations')
  const pool = createPool(loadDatabaseConfig(process.env))
  const client = await pool.connect()
  try {
    // One run at a time, even if two people start it together
    await client.query('select pg_advisory_lock($1)', [lockId])
    await client.query('create schema if not exists private')
    await client.query(
      'create table if not exists private.schema_migrations (name text primary key, applied_at timestamptz not null default now())',
    )
    const done = await client.query<{ name: string }>('select name from private.schema_migrations')
    const todo = pendingMigrations(
      readdirSync(dir),
      done.rows.map((row) => row.name),
    )
    for (const name of todo) {
      await client.query('begin')
      try {
        await client.query(readFileSync(join(dir, name), 'utf8'))
        await client.query('insert into private.schema_migrations (name) values ($1)', [name])
        await client.query('commit')
      } catch (error) {
        await client.query('rollback')
        throw error
      }
      console.log(`applied ${name}`)
    }
    if (todo.length === 0) console.log('Nothing to apply: the database is up to date')
  } finally {
    await client.query('select pg_advisory_unlock($1)', [lockId]).catch(() => {})
    client.release()
    await pool.end()
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
