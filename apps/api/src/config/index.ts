export type Config = { port: number }

// Reads and checks the environment once, at start-up; a bad value stops the server
export function loadConfig(env: Record<string, string | undefined>): Config {
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`Invalid PORT: ${env.PORT}`)
  return { port }
}
