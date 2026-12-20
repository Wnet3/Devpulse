import { Body, Controller, Delete, Get, HttpCode, Inject, Put, UseGuards } from '@nestjs/common'
import { AuthGuard, CurrentUser } from '../../auth'
import type { AuthUser } from '../../auth'
import { DiscoverService } from './discover.service'
import { parseProfileInput } from './profile'

// Your own Discover profile. Every route needs a signed-in user.
@Controller('discover/me')
@UseGuards(AuthGuard)
export class DiscoverController {
  constructor(@Inject(DiscoverService) private readonly service: DiscoverService) {}

  @Get()
  async mine(@CurrentUser() user: AuthUser) {
    return { profile: await this.service.getMine(user) }
  }

  @Put()
  async save(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return { profile: await this.service.save(user, parseProfileInput(body)) }
  }

  @Delete()
  @HttpCode(204)
  async leave(@CurrentUser() user: AuthUser) {
    await this.service.leave(user)
  }
}
