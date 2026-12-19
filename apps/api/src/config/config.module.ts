import { Module } from '@nestjs/common'
import { loadConfig } from './index'

// Injection token for the checked configuration
export const CONFIG = Symbol('CONFIG')

@Module({
  providers: [{ provide: CONFIG, useFactory: () => loadConfig(process.env) }],
  exports: [CONFIG],
})
export class ConfigModule {}
