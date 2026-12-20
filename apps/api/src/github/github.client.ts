import { Inject, Injectable } from '@nestjs/common'
import { CONFIG } from '../config/config.module'
import type { Config } from '../config'
import { requestSnapshot } from './request'
import type { GithubSnapshot } from './snapshot'

@Injectable()
export class GithubClient {
  constructor(@Inject(CONFIG) private readonly config: Config) {}

  snapshot(login: string): Promise<GithubSnapshot> {
    return requestSnapshot(login, this.config.githubToken)
  }
}
