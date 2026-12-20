import { Controller, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common'
import { AuthGuard, CurrentUser } from '../../auth'
import type { AuthUser } from '../../auth'
import { ContactService } from './contact.service'

// "Contact" on a card: counts the click and gives the GitHub address to open. Needs a signed-in member.
@Controller('discover/contacts')
@UseGuards(AuthGuard)
export class ContactController {
  constructor(@Inject(ContactService) private readonly service: ContactService) {}

  @Post(':login')
  @HttpCode(200)
  contact(@CurrentUser() user: AuthUser, @Param('login') login: string) {
    return this.service.contact(user, login)
  }
}
