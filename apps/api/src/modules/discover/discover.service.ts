import { BadRequestException, ForbiddenException, Inject, Injectable } from '@nestjs/common'
import { GithubIdentityService } from '../../auth'
import type { AuthUser } from '../../auth'
import { DatabaseService } from '../../database'
import type { ProfileInput, ProfileView } from './profile'
import { ProfilesRepository } from './profiles.repository'

// Version of the terms people accept when joining. Raise it when the terms change.
export const TERMS_VERSION = '2026-12-draft'

@Injectable()
export class DiscoverService {
  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(ProfilesRepository) private readonly profiles: ProfilesRepository,
    @Inject(GithubIdentityService) private readonly identities: GithubIdentityService,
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

    return this.database.transaction(async (db) => {
      const saved = await this.profiles.upsert(db, user.id, identity, input)
      if (input.acceptTerms === true) await this.profiles.recordAcceptance(db, user.id, TERMS_VERSION)
      return saved
    })
  }

  leave(user: AuthUser) {
    return this.profiles.remove(this.database, user.id)
  }
}
