import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { loadConfig } from './config'

async function main() {
  const config = loadConfig(process.env)
  const app = await NestFactory.create(AppModule)
  await app.listen(config.port)
  console.log(`DevPulse API listening on port ${config.port}`)
}

main()
