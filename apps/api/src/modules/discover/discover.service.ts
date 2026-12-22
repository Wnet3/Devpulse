import { BadRequestException, ForbiddenException, Inject, Injectable, Logger } from '@nestjs/common'
import { GithubIdentityService } from '../../auth'
import type { AuthUser } from '../../auth'
import { DatabaseService } from '../../database'
import { GithubClient, GithubError } from '../../github'
import { TelemetryService } from '../telemetry'
import type { ProfileInput, ProfileView } from './profile'
import { ProfilesRepository } from './profiles.repository'
import { isStale } from './snapshot-policy'
import { SnapshotsRepository } from './snapshots.repository'

// Version of the terms people accept when joining. Raise it when the terms change.
export const TERMS_VERSION = '2026-12-21'

@Injectable()
export class DiscoverService {
  private readonly logger = new Logger(DiscoverService.name)

  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(ProfilesRepository) private readonly profiles: ProfilesRepository,
    @Inject(GithubIdentityService) private readonly identities: GithubIdentityService,
    @Inject(SnapshotsRepository) private readonly snapshots: SnapshotsRepository,
    @Inject(GithubClient) private readonly github: GithubClient,
    @Inject(TelemetryService) private readonly telemetry: TelemetryService,
  ) {}

  getMine(user: AuthUser): Promise<ProfileView | null> {
    return this.profiles.findByUser(this.database, user.id)
  }

  // Joins the directory, or updates the profile. Joining needs the terms to be accepted, and that is recorded.
  async save(user: AuthUser, input: ProfileInput): Promise<ProfileView> {
    // The GitHub name comes from GitHub (through Supabase), never from what the browser sends
    const identity = await this.identities.find(user.id)
    if (!identity) throw new ForbiddenException('A GitHub sign-in is required')

    const existing = await this.profiles.findByUser(this.database, user.id)
    if (!existing && input.acceptTerms !== true) throw new BadRequestException('The terms must be accepted to join')

    const saved = await this.database.transaction(async (db) => {
      const profile = await this.profiles.upsert(db, user.id, identity, input)
      if (input.acceptTerms === true) await this.profiles.recordAcceptance(db, user.id, TERMS_VERSION)
      return profile
    })

    await this.telemetry.record({ name: 'profile_saved', props: { joined: !existing } }, user.id)

    // Saving never waits for GitHub to succeed: no snapshot is better than no profile
    if (await this.refreshSnapshot(user.id, identity.login)) return (await this.profiles.findByUser(this.database, user.id)) ?? saved
    return saved
  }

  // Takes a new snapshot when there is none or it is older than a day. True when one was saved.
  private async refreshSnapshot(userId: string, login: string): Promise<boolean> {
    try {
      if (!isStale(await this.snapshots.syncedAt(this.database, userId))) return false
      await this.snapshots.save(this.database, userId, await this.github.snapshot(login))
      return true
    } catch (error) {
      const kind = error instanceof GithubError ? error.kind : 'unexpected'
      this.logger.warn(`GitHub snapshot not saved: ${kind}`)
      await this.telemetry.record({ name: 'github_error', props: { kind } }, userId)
      return false
    }
  }

  leave(user: AuthUser) {
    return this.profiles.remove(this.database, user.id)
  }
}
