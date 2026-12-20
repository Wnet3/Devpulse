import { Module } from '@nestjs/common'
import type { Config } from '../config'
import { CONFIG, ConfigModule } from '../config/config.module'
import { DatabaseModule } from '../database'
import { AuthGuard } from './auth.guard'
import { GithubIdentityService } from './identity.service'
import { TOKEN_VERIFIER } from './tokens'
import { createVerifier } from './verifier'

@Module({
  imports: [ConfigModule, DatabaseModule],
  providers: [
    { provide: TOKEN_VERIFIER, inject: [CONFIG], useFactory: (config: Config) => createVerifier(config.supabaseUrl) },
    AuthGuard,
    GithubIdentityService,
  ],
  exports: [TOKEN_VERIFIER, AuthGuard, GithubIdentityService],
})
export class AuthModule {}
