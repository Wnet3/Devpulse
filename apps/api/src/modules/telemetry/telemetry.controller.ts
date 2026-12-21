import { BadRequestException, Body, Controller, HttpCode, Inject, Post, Req, UseGuards } from '@nestjs/common'
import { CurrentUser, OptionalAuthGuard } from '../../auth'
import type { AuthUser } from '../../auth'
import { anonymousBody, ingestBody } from './events'
import { TelemetryService, countryOf } from './telemetry.service'

// Where the website reports how it is used
@Controller('telemetry')
export class TelemetryController {
  constructor(@Inject(TelemetryService) private readonly service: TelemetryService) {}

  // For people who accepted the terms, signed in or not
  @Post()
  @HttpCode(204)
  @UseGuards(OptionalAuthGuard)
  async ingest(@CurrentUser() user: AuthUser | undefined, @Body() body: unknown, @Req() request: { headers: Record<string, string | string[] | undefined> }) {
    const parsed = ingestBody.safeParse(body)
    if (!parsed.success) throw new BadRequestException('Invalid events')
    await this.service.ingest(parsed.data, user?.id ?? null, countryOf(request.headers))
  }

  // For everyone else. No sign-in is read here, so nothing can be linked to an account.
  @Post('anonymous')
  @HttpCode(204)
  async anonymous(@Body() body: unknown, @Req() request: { headers: Record<string, string | string[] | undefined> }) {
    const parsed = anonymousBody.safeParse(body)
    if (!parsed.success) throw new BadRequestException('Invalid events')
    await this.service.ingestAnonymous(parsed.data, countryOf(request.headers))
  }
}
