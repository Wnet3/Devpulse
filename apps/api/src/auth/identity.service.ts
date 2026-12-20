import { Inject, Injectable } from '@nestjs/common'
import { DatabaseService } from '../database'
import { identityFrom } from './identity'
import type { GithubIdentity } from './identity'

@Injectable()
export class GithubIdentityService {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  async find(userId: string): Promise<GithubIdentity | null> {
    const result = await this.database.query<{ provider_id: string; identity_data: Record<string, unknown> | null }>(
      "select provider_id, identity_data from auth.identities where user_id = $1 and provider = 'github'",
      [userId],
    )
    return identityFrom(result.rows[0])
  }
}
