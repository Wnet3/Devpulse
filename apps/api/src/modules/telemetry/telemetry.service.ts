import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common'
import { DatabaseService } from '../../database'
import type { AnonymousBody, IngestBody, ServerEvent } from './events'
import { RateLimiter } from './rate-limit'
import { TelemetryRepository, sessionOf, visitOf } from './telemetry.repository'

// Per visitor, and for the whole server: enough for real use, too little to flood the database
export const limits = { perVisitor: { events: 120, windowMs: 60_000 }, global: { events: 3000, windowMs: 60_000 } }

// A two-letter country code, from the header the hosting network adds (the address itself is never read)
export function countryOf(headers: Record<string, string | string[] | undefined>): string | null {
  const raw = headers['x-vercel-ip-country'] ?? headers['cf-ipcountry']
  const value = Array.isArray(raw) ? raw[0] : raw
  return typeof value === 'string' && /^[A-Za-z]{2}$/.test(value) ? value.toUpperCase() : null
}

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name)
  private readonly perVisitor = new RateLimiter(limits.perVisitor.events, limits.perVisitor.windowMs)
  private readonly global = new RateLimiter(limits.global.events, limits.global.windowMs)
  // Apart from the others: a flood of anonymous visits must not stop the people who signed up
  private readonly perVisit = new RateLimiter(limits.perVisitor.events, limits.perVisitor.windowMs)
  private readonly anonymousGlobal = new RateLimiter(limits.global.events, limits.global.windowMs)

  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(TelemetryRepository) private readonly repository: TelemetryRepository,
  ) {}

  // What a browser reports. Refused with 429 when it sends too much.
  async ingest(body: IngestBody, userId: string | null, country: string | null): Promise<void> {
    const cost = body.events.length
    if (!this.perVisitor.allow(body.visitorId, cost) || !this.global.allow('all', cost)) {
      throw new HttpException('Too many events', HttpStatus.TOO_MANY_REQUESTS)
    }
    await this.database.transaction(async (db) => {
      await this.repository.touchVisitor(db, body.visitorId, userId, sessionOf(body.events, country))
      await this.repository.insertEvents(
        db,
        body.events.map((event) => ({ name: event.name, visitorId: body.visitorId, userId, props: event.props })),
      )
    })
  }

  // What a browser reports for someone who did not sign in: no account, no identifier kept on the device.
  async ingestAnonymous(body: AnonymousBody, country: string | null): Promise<void> {
    const cost = body.events.length
    if (!this.perVisit.allow(body.visitId, cost) || !this.anonymousGlobal.allow('all', cost)) {
      throw new HttpException('Too many events', HttpStatus.TOO_MANY_REQUESTS)
    }
    await this.database.transaction(async (db) => {
      await this.repository.touchVisit(db, body.visitId, visitOf(body.events, country))
      await this.repository.insertAnonymousEvents(db, body.visitId, body.events.map((event) => ({ name: event.name, props: event.props })))
    })
  }

  // What the API sees by itself. It never fails: losing a measure is better than an error.
  // Callers wait for it: a serverless host may pause the function as soon as the answer is sent.
  async record(event: ServerEvent, userId: string | null = null): Promise<void> {
    try {
      await this.repository.insertEvents(this.database, [{ name: event.name, visitorId: null, userId, props: event.props }])
    } catch {
      this.logger.warn(`Event ${event.name} not recorded`)
    }
  }
}
