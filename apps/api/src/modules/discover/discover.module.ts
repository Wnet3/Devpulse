import { Module } from '@nestjs/common'
import { AuthModule } from '../../auth'
import { DatabaseModule } from '../../database'
import { GithubModule } from '../../github'
import { DiscoverController } from './discover.controller'
import { DiscoverService } from './discover.service'
import { OptionsController } from './options.controller'
import { ProfilesRepository } from './profiles.repository'
import { SnapshotsRepository } from './snapshots.repository'

@Module({
  imports: [AuthModule, DatabaseModule, GithubModule],
  providers: [DiscoverService, ProfilesRepository, SnapshotsRepository],
  controllers: [DiscoverController, OptionsController],
})
export class DiscoverModule {}
