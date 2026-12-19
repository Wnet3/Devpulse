import { Module } from '@nestjs/common'
import { ConfigModule } from './config/config.module'
import { HealthModule } from './modules/health'
import { MeModule } from './modules/me'

// The only place that lists the modules of the API
@Module({ imports: [ConfigModule, HealthModule, MeModule] })
export class AppModule {}
