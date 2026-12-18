import { Module } from '@nestjs/common'
import { HealthModule } from './modules/health'

// The only place that lists the modules of the API
@Module({ imports: [HealthModule] })
export class AppModule {}
