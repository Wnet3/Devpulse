import { Module } from '@nestjs/common'
import { ConfigModule } from '../config/config.module'
import { GithubClient } from './github.client'

@Module({
  imports: [ConfigModule],
  providers: [GithubClient],
  exports: [GithubClient],
})
export class GithubModule {}
