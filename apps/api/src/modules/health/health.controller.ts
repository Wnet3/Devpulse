import { Controller, Get } from '@nestjs/common'

// Used by the host and by monitoring to know the API is alive
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' }
  }
}
