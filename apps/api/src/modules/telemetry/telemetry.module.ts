import { Module } from '@nestjs/common'
import { AuthModule } from '../../auth'
import { DatabaseModule } from '../../database'
import { TelemetryController } from './telemetry.controller'
import { TelemetryRepository } from './telemetry.repository'
import { TelemetryService } from './telemetry.service'

@Module({
  imports: [AuthModule, DatabaseModule],
  controllers: [TelemetryController],
  providers: [TelemetryService, TelemetryRepository],
  exports: [TelemetryService],
})
export class TelemetryModule {}
