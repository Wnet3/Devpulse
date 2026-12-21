import { Injectable } from '@nestjs/common'
import type { Queryable } from '../../database'
import type { ClientEvent } from './events'

export type VisitorProfile = {
  language: string
  timezone: string
  country: string | null
  device: string
  os: string
  browser: string
  screen: string
  referrer: string | null
}

export type EventRow = { name: string; visitorId: string | null; userId: string | null; props: Record<string, unknown> }

// SQL of the usage data
@Injectable()
export class TelemetryRepository {
  // The visitor exists after this call. A new session adds one and refreshes what we know about the device.
  async touchVisitor(db: Queryable, visitorId: string, userId: string | null, session: VisitorProfile | null) {
    await db.query(
      `insert into private.visitors (visitor_id, user_id, sessions, language, timezone, country, device, os, browser, screen, referrer)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       on conflict (visitor_id) do update set
         last_seen = now(),
         user_id = coalesce(excluded.user_id, private.visitors.user_id),
         sessions = private.visitors.sessions + excluded.sessions,
         language = coalesce(excluded.language, private.visitors.language),
         timezone = coalesce(excluded.timezone, private.visitors.timezone),
         country = coalesce(excluded.country, private.visitors.country),
         device = coalesce(excluded.device, private.visitors.device),
         os = coalesce(excluded.os, private.visitors.os),
         browser = coalesce(excluded.browser, private.visitors.browser),
         screen = coalesce(excluded.screen, private.visitors.screen),
         referrer = coalesce(excluded.referrer, private.visitors.referrer)`,
      [
        visitorId, userId, session ? 1 : 0,
        session?.language ?? null, session?.timezone ?? null, session?.country ?? null, session?.device ?? null,
        session?.os ?? null, session?.browser ?? null, session?.screen ?? null, session?.referrer ?? null,
      ],
    )
  }

  async insertEvents(db: Queryable, rows: EventRow[]) {
    if (rows.length === 0) return
    await db.query(
      `insert into private.events (name, visitor_id, user_id, props)
       select * from unnest($1::text[], $2::uuid[], $3::uuid[], $4::jsonb[])`,
      [
        rows.map((row) => row.name),
        rows.map((row) => row.visitorId),
        rows.map((row) => row.userId),
        rows.map((row) => JSON.stringify(row.props)),
      ],
    )
  }
}

export const sessionOf = (events: ClientEvent[], country: string | null): VisitorProfile | null => {
  const start = events.find((event) => event.name === 'session_start')
  if (!start || start.name !== 'session_start') return null
  const { language, timezone, device, os, browser, screen, referrer } = start.props
  return { language, timezone, country, device, os, browser, screen, referrer: referrer ?? null }
}
