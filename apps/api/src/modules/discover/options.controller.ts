import { Controller, Get } from '@nestjs/common'
import { options } from './options'

// The choices of the profile form. Public: nothing personal in it.
@Controller('discover/options')
export class OptionsController {
  @Get()
  list() {
    return options
  }
}
