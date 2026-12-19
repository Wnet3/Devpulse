import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common'
import type { Pool, QueryResultRow } from 'pg'
import { CONFIG } from '../config/config.module'
import type { Config } from '../config'
import { createPool } from './pool'

// The only door to the database: modules never create their own connection
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool

  constructor(@Inject(CONFIG) config: Config) {
    this.pool = createPool(config.database)
  }

  query<T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) {
    return this.pool.query<T>(text, params)
  }

  async ping() {
    await this.pool.query('select 1')
  }

  onModuleDestroy() {
    return this.pool.end()
  }
}
