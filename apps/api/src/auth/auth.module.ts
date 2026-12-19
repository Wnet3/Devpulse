import { Module } from '@nestjs/common'
import type { Config } from '../config'
import { CONFIG, ConfigModule } from '../config/config.module'
import { AuthGuard } from './auth.guard'
import { TOKEN_VERIFIER } from './tokens'
import { createVerifier } from './verifier'

@Module({
  imports: [ConfigModule],
  providers: [
    { provide: TOKEN_VERIFIER, inject: [CONFIG], useFactory: (config: Config) => createVerifier(config.supabaseUrl) },
    AuthGuard,
  ],
  exports: [TOKEN_VERIFIER, AuthGuard],
})
export class AuthModule {}
