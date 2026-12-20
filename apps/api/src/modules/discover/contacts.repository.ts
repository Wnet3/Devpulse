import { Injectable } from '@nestjs/common'
import type { Queryable } from '../../database'

const today = "(now() at time zone 'utc')::date"

export type ContactTarget = { userId: string; githubLogin: string }

// SQL of the contact limit
@Injectable()
export class ContactsRepository {
  // Only a visible profile can be contacted; letter case of the login does not matter
  async findTarget(db: Queryable, login: string): Promise<ContactTarget | null> {
    const result = await db.query<{ user_id: string; github_login: string }>(
      'select user_id, github_login from discover.profiles where visible and lower(github_login) = lower($1)',
      [login],
    )
    const row = result.rows[0]
    return row ? { userId: row.user_id, githubLogin: row.github_login } : null
  }

  // One request at a time per person, so two quick requests cannot both pass the limit
  async lock(db: Queryable, userId: string) {
    await db.query('select pg_advisory_xact_lock(hashtext($1))', [`contact:${userId}`])
  }

  // Forgets this person's old days: the table never grows without bound
  async purgeOld(db: Queryable, userId: string) {
    await db.query(`delete from private.contact_clicks where user_id = $1 and day < ${today}`, [userId])
  }

  async alreadyToday(db: Queryable, userId: string, targetId: string): Promise<boolean> {
    const result = await db.query(
      `select 1 from private.contact_clicks where user_id = $1 and target_user_id = $2 and day = ${today}`,
      [userId, targetId],
    )
    return result.rows.length > 0
  }

  async countToday(db: Queryable, userId: string): Promise<number> {
    const result = await db.query<{ count: number }>(
      `select count(*)::int as count from private.contact_clicks where user_id = $1 and day = ${today}`,
      [userId],
    )
    return result.rows[0].count
  }

  async record(db: Queryable, userId: string, targetId: string) {
    await db.query(
      'insert into private.contact_clicks (user_id, target_user_id) values ($1, $2) on conflict do nothing',
      [userId, targetId],
    )
  }
}
