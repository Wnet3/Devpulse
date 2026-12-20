import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common'
import { CurrentUser, OptionalAuthGuard } from '../../auth'
import type { AuthUser } from '../../auth'
import { parseDirectoryQuery } from './directory.query'
import { DirectoryService } from './directory.service'

// The directory: public and read-only. A signed-in person also gets compatibility scores.
@Controller('discover/profiles')
@UseGuards(OptionalAuthGuard)
export class DirectoryController {
  constructor(@Inject(DirectoryService) private readonly service: DirectoryService) {}

  @Get()
  list(@CurrentUser() viewer: AuthUser | undefined, @Query() query: unknown) {
    return this.service.list(viewer, parseDirectoryQuery(query))
  }
}
