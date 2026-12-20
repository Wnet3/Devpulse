import { Module } from '@nestjs/common'
import { AuthModule } from '../../auth'
import { DatabaseModule } from '../../database'
import { DiscoverController } from './discover.controller'
import { DiscoverService } from './discover.service'
import { OptionsController } from './options.controller'
import { ProfilesRepository } from './profiles.repository'

@Module({
  imports: [AuthModule, DatabaseModule],
  providers: [DiscoverService, ProfilesRepository],
  controllers: [DiscoverController, OptionsController],
})
export class DiscoverModule {}
