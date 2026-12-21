import { Module } from '@nestjs/common'
import { ConfigModule } from './config/config.module'
import { DiscoverModule } from './modules/discover'
import { HealthModule } from './modules/health'
import { MeModule } from './modules/me'
import { TelemetryModule } from './modules/telemetry'

// The only place that lists the modules of the API
@Module({ imports: [ConfigModule, DiscoverModule, HealthModule, MeModule, TelemetryModule] })
export class AppModule {}
