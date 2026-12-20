import { Module } from '@nestjs/common'
import { AuthModule } from '../../auth'
import { DatabaseModule } from '../../database'
import { GithubModule } from '../../github'
import { DirectoryController } from './directory.controller'
import { DirectoryRepository } from './directory.repository'
import { DirectoryService } from './directory.service'
import { DiscoverController } from './discover.controller'
import { DiscoverService } from './discover.service'
import { OptionsController } from './options.controller'
import { ProfilesRepository } from './profiles.repository'
import { SnapshotsRepository } from './snapshots.repository'

@Module({
  imports: [AuthModule, DatabaseModule, GithubModule],
  providers: [DiscoverService, ProfilesRepository, SnapshotsRepository, DirectoryService, DirectoryRepository],
  controllers: [DiscoverController, OptionsController, DirectoryController],
})
export class DiscoverModule {}
