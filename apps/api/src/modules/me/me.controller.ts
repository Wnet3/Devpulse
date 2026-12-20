import { Controller, Get, Inject, UseGuards } from '@nestjs/common'
import { AuthGuard, CurrentUser, GithubIdentityService } from '../../auth'
import type { AuthUser } from '../../auth'

// Who the API thinks you are: used by the website after sign-in
@Controller('me')
export class MeController {
  constructor(@Inject(GithubIdentityService) private readonly identities: GithubIdentityService) {}

  @Get()
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: AuthUser) {
    const identity = await this.identities.find(user.id)
    return { id: user.id, login: identity?.login ?? null, avatar: identity?.avatar ?? null }
  }
}
