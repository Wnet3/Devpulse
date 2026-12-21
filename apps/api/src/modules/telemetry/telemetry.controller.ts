import { BadRequestException, Body, Controller, HttpCode, Inject, Post, Req, UseGuards } from '@nestjs/common'
import { CurrentUser, OptionalAuthGuard } from '../../auth'
import type { AuthUser } from '../../auth'
import { ingestBody } from './events'
import { TelemetryService, countryOf } from './telemetry.service'

// Where the website reports how it is used. Open to anyone who accepted the terms, signed in or not.
@Controller('telemetry')
@UseGuards(OptionalAuthGuard)
export class TelemetryController {
  constructor(@Inject(TelemetryService) private readonly service: TelemetryService) {}

  @Post()
  @HttpCode(204)
  async ingest(@CurrentUser() user: AuthUser | undefined, @Body() body: unknown, @Req() request: { headers: Record<string, string | string[] | undefined> }) {
    const parsed = ingestBody.safeParse(body)
    if (!parsed.success) throw new BadRequestException('Invalid events')
    await this.service.ingest(parsed.data, user?.id ?? null, countryOf(request.headers))
  }
}
