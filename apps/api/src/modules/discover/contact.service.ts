import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, NotFoundException } from '@nestjs/common'
import type { AuthUser } from '../../auth'
import { DatabaseService } from '../../database'
import { dailyContactLimit, githubLogin, nextReset, profileUrl } from './contact-policy'
import { TelemetryService } from '../telemetry'
import { ContactsRepository } from './contacts.repository'

export type ContactResult = { url: string; remaining: number }

@Injectable()
export class ContactService {
  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(ContactsRepository) private readonly contacts: ContactsRepository,
    @Inject(TelemetryService) private readonly telemetry: TelemetryService,
  ) {}

  // Counts one "Contact" and gives the GitHub address to open, unless the daily limit is reached.
  // The same person contacted again on the same day is free and does not count twice.
  async contact(user: AuthUser, login: string, now: Date = new Date()): Promise<ContactResult> {
    if (!githubLogin.test(login)) throw new NotFoundException()

    let repeat = false
    let limited = false
    const attempt = this.database.transaction(async (db) => {
      const target = await this.contacts.findTarget(db, login)
      if (!target) throw new NotFoundException()
      if (target.userId === user.id) throw new BadRequestException('You cannot contact yourself')

      await this.contacts.lock(db, user.id)
      await this.contacts.purgeOld(db, user.id)

      repeat = await this.contacts.alreadyToday(db, user.id, target.userId)
      if (!repeat) {
        if ((await this.contacts.countToday(db, user.id)) >= dailyContactLimit) {
          limited = true
          throw new HttpException(
            { message: 'Daily contact limit reached', limit: dailyContactLimit, resetsAt: nextReset(now).toISOString() },
            HttpStatus.TOO_MANY_REQUESTS,
          )
        }
        await this.contacts.record(db, user.id, target.userId)
      }

      const used = await this.contacts.countToday(db, user.id)
      return { url: profileUrl(target.githubLogin), remaining: dailyContactLimit - used }
    })
    // Measured once the transaction is over, so that it never holds a connection while asking for another
    const result = await attempt.catch(async (error) => {
      if (limited) await this.telemetry.record({ name: 'contact_limit', props: {} }, user.id)
      throw error
    })
    await this.telemetry.record({ name: 'contact_click', props: { remaining: result.remaining, repeat } }, user.id)
    return result
  }
}
