import { Injectable } from '@nestjs/common'
import type { GithubIdentity } from '../../auth'
import type { Queryable } from '../../database'
import type { Language, PinnedRepo } from '../../github'
import type { Availability, Level, Seeking, Vibe } from './options'
import type { ProfileInput, ProfileView } from './profile'

export type ProfileRow = {
  github_login: string
  avatar_url: string | null
  seeking: Seeking[]
  vibe: Vibe
  level: Level
  availability: Availability
  topics: string[]
  bio: string
  offer: string
  visible: boolean
  // From the join on github_snapshots: all null when there is no snapshot yet
  public_repos: number | null
  languages: Language[] | null
  pinned: PinnedRepo[] | null
  synced_at: Date | null
}

// Profile columns, and the snapshot of the same person when there is one
export const columns = `p.github_login, p.avatar_url, p.seeking, p.vibe, p.level, p.availability, p.topics, p.bio, p.offer, p.visible,
  s.public_repos, s.languages, s.pinned, s.synced_at`
export const source = 'discover.profiles p left join discover.github_snapshots s on s.user_id = p.user_id'

export function toView(row: ProfileRow): ProfileView {
  return {
    githubLogin: row.github_login,
    avatar: row.avatar_url,
    seeking: row.seeking,
    vibe: row.vibe,
    level: row.level,
    availability: row.availability,
    topics: row.topics,
    bio: row.bio,
    offer: row.offer,
    visible: row.visible,
    github:
      row.synced_at && row.public_repos !== null
        ? { publicRepos: row.public_repos, languages: row.languages ?? [], pinned: row.pinned ?? [], syncedAt: row.synced_at.toISOString() }
        : null,
  }
}

// All the SQL of the directory lives here
@Injectable()
export class ProfilesRepository {
  async findByUser(db: Queryable, userId: string): Promise<ProfileView | null> {
    const result = await db.query<ProfileRow>(`select ${columns} from ${source} where p.user_id = $1`, [userId])
    return result.rows[0] ? toView(result.rows[0]) : null
  }

  async upsert(db: Queryable, userId: string, identity: GithubIdentity, input: ProfileInput): Promise<ProfileView> {
    await db.query(
      `insert into discover.profiles
         (user_id, github_id, github_login, avatar_url, seeking, vibe, level, availability, topics, bio, offer, visible)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       on conflict (user_id) do update set
         github_login = excluded.github_login, avatar_url = excluded.avatar_url, seeking = excluded.seeking,
         vibe = excluded.vibe, level = excluded.level, availability = excluded.availability,
         topics = excluded.topics, bio = excluded.bio, offer = excluded.offer, visible = excluded.visible,
         updated_at = now()`,
      [
        userId, identity.githubId, identity.login, identity.avatar,
        input.seeking, input.vibe, input.level, input.availability,
        input.topics, input.bio, input.offer, input.visible,
      ],
    )
    return (await this.findByUser(db, userId))!
  }

  async remove(db: Queryable, userId: string) {
    await db.query('delete from discover.profiles where user_id = $1', [userId])
  }

  async recordAcceptance(db: Queryable, userId: string, termsVersion: string) {
    await db.query('insert into private.terms_acceptances (user_id, terms_version) values ($1, $2)', [userId, termsVersion])
  }
}
