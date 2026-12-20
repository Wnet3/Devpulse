export type SslMode = 'verify' | 'no-verify' | 'off'
export type DatabaseConfig = { url: string; ssl: SslMode; caFile?: string }
export type Config = { port: number; supabaseUrl: string; githubToken: string; database: DatabaseConfig }

const sslModes: SslMode[] = ['verify', 'no-verify', 'off']

type Env = Record<string, string | undefined>

// The database settings alone: enough for the migration runner, which needs nothing else
export function loadDatabaseConfig(env: Env): DatabaseConfig {
  const url = env.DATABASE_URL ?? ''
  if (!/^postgres(ql)?:\/\//.test(url)) throw new Error('Missing or invalid DATABASE_URL (expected postgresql://...)')

  const ssl = (env.DATABASE_SSL || 'verify') as SslMode
  if (!sslModes.includes(ssl)) throw new Error(`Invalid DATABASE_SSL (use ${sslModes.join(', ')})`)

  return { url, ssl, caFile: env.DATABASE_CA_FILE || undefined }
}

// Reads and checks the environment once, at start-up; a bad value stops the server.
// Error messages never contain the values: they may be secrets.
export function loadConfig(env: Env): Config {
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT')

  const database = loadDatabaseConfig(env)

  const supabaseUrl = (env.SUPABASE_URL ?? '').replace(/\/+$/, '')
  if (!/^https?:\/\/[^/\s]+$/.test(supabaseUrl)) throw new Error('Missing or invalid SUPABASE_URL (expected https://<project>.supabase.co)')

  const githubToken = (env.GITHUB_TOKEN ?? '').trim()
  if (!githubToken || /\s/.test(githubToken)) throw new Error('Missing or invalid GITHUB_TOKEN')

  return { port, supabaseUrl, githubToken, database }
}
