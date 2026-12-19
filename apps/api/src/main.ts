import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import type { Config } from './config'
import { CONFIG } from './config/config.module'

async function main() {
  const app = await NestFactory.create(AppModule)
  app.enableShutdownHooks() // closes the database connections on Ctrl+C
  const config = app.get<Config>(CONFIG, { strict: false })
  await app.listen(config.port)
  console.log(`DevPulse API listening on port ${config.port}`)
}

main()
