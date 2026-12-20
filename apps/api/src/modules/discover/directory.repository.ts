import { Injectable } from '@nestjs/common'
import type { Queryable } from '../../database'
import type { DirectoryQuery } from './directory.query'
import { columns, source, toView } from './profiles.repository'
import type { ProfileRow } from './profiles.repository'
import type { ProfileView } from './profile'

export type DirectoryEntry = { profile: ProfileView; updatedAt: Date }

// A filter that was not asked for is null, and SQL then ignores it
const orNull = <T>(values: T[] | undefined) => values ?? null

// The SQL of the public directory: only visible profiles, read from our own tables (never from GitHub)
@Injectable()
export class DirectoryRepository {
  async search(db: Queryable, filters: DirectoryQuery, excludeUserId: string | null, cap: number): Promise<DirectoryEntry[]> {
    const result = await db.query<ProfileRow & { updated_at: Date }>(
      `select ${columns}, p.updated_at
       from ${source}
       where p.visible
         and ($1::uuid is null or p.user_id <> $1)
         and ($2::text[] is null or p.seeking && $2)
         and ($3::text[] is null or p.level = any($3))
         and ($4::text[] is null or p.availability = any($4))
         and ($5::text[] is null or p.topics && $5)
         and ($6::text[] is null or exists (
           select 1 from jsonb_array_elements(coalesce(s.languages, '[]'::jsonb)) as lang
           where lower(lang ->> 'name') = any($6)
         ))
       order by p.updated_at desc, p.user_id
       limit $7`,
      [excludeUserId, orNull(filters.seeking), orNull(filters.level), orNull(filters.availability), orNull(filters.topics), orNull(filters.languages), cap],
    )
    return result.rows.map((row) => ({ profile: toView(row), updatedAt: row.updated_at }))
  }
}
