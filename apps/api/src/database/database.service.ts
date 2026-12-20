import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common'
import type { Pool, QueryResult, QueryResultRow } from 'pg'
import { CONFIG } from '../config/config.module'
import type { Config } from '../config'
import { createPool } from './pool'

// What a repository needs to run SQL: the service itself, or a transaction
export type Queryable = {
  query<T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]): Promise<QueryResult<T>>
}

// The only door to the database: modules never create their own connection
@Injectable()
export class DatabaseService implements Queryable, OnModuleDestroy {
  private readonly pool: Pool

  constructor(@Inject(CONFIG) config: Config) {
    this.pool = createPool(config.database)
  }

  query<T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) {
    return this.pool.query<T>(text, params)
  }

  // Runs several statements as one: all succeed, or none is kept
  async transaction<T>(run: (db: Queryable) => Promise<T>): Promise<T> {
    const client = await this.pool.connect()
    try {
      await client.query('begin')
      const result = await run({
        query: <R extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => client.query<R>(text, params),
      })
      await client.query('commit')
      return result
    } catch (error) {
      await client.query('rollback').catch(() => {})
      throw error
    } finally {
      client.release()
    }
  }

  async ping() {
    await this.pool.query('select 1')
  }

  onModuleDestroy() {
    return this.pool.end()
  }
}
