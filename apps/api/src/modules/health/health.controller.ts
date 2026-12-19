import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common'
import { DatabaseService } from '../../database'

@Controller('health')
export class HealthController {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  // The server is alive (used by the host to restart it)
  @Get()
  check() {
    return { status: 'ok' }
  }

  // The server can reach its database (used before sending traffic)
  @Get('ready')
  async ready() {
    try {
      await this.database.ping()
    } catch {
      throw new ServiceUnavailableException({ status: 'unavailable', database: 'down' })
    }
    return { status: 'ok', database: 'up' }
  }
}
