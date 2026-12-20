import { Injectable } from '@nestjs/common'
import type { Queryable } from '../../database'
import type { GithubSnapshot } from '../../github'

// SQL of the GitHub snapshots
@Injectable()
export class SnapshotsRepository {
  // When the snapshot of this person was taken, or null if there is none
  async syncedAt(db: Queryable, userId: string): Promise<Date | null> {
    const result = await db.query<{ synced_at: Date }>('select synced_at from discover.github_snapshots where user_id = $1', [userId])
    return result.rows[0]?.synced_at ?? null
  }

  async save(db: Queryable, userId: string, snapshot: GithubSnapshot) {
    await db.query(
      `insert into discover.github_snapshots (user_id, public_repos, languages, pinned)
       values ($1, $2, $3::jsonb, $4::jsonb)
       on conflict (user_id) do update set
         public_repos = excluded.public_repos, languages = excluded.languages,
         pinned = excluded.pinned, synced_at = now()`,
      [userId, snapshot.publicRepos, JSON.stringify(snapshot.languages), JSON.stringify(snapshot.pinned)],
    )
  }
}
