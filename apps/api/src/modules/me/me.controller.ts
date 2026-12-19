import { Controller, Get, UseGuards } from '@nestjs/common'
import { AuthGuard, CurrentUser } from '../../auth'
import type { AuthUser } from '../../auth'

// Who the API thinks you are: used by the website after sign-in
@Controller('me')
export class MeController {
  @Get()
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return user
  }
}
