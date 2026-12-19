import { Module } from '@nestjs/common'
import { ConfigModule } from './config/config.module'
import { HealthModule } from './modules/health'

// The only place that lists the modules of the API
@Module({ imports: [ConfigModule, HealthModule] })
export class AppModule {}
