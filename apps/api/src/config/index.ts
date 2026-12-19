export type SslMode = 'verify' | 'no-verify' | 'off'
export type DatabaseConfig = { url: string; ssl: SslMode; caFile?: string }
export type Config = { port: number; supabaseUrl: string; database: DatabaseConfig }

const sslModes: SslMode[] = ['verify', 'no-verify', 'off']

// Reads and checks the environment once, at start-up; a bad value stops the server.
// Error messages never contain the values: they may be secrets.
export function loadConfig(env: Record<string, string | undefined>): Config {
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT')

  const url = env.DATABASE_URL ?? ''
  if (!/^postgres(ql)?:\/\//.test(url)) throw new Error('Missing or invalid DATABASE_URL (expected postgresql://...)')

  const supabaseUrl = (env.SUPABASE_URL ?? '').replace(/\/+$/, '')
  if (!/^https?:\/\/[^/\s]+$/.test(supabaseUrl)) throw new Error('Missing or invalid SUPABASE_URL (expected https://<project>.supabase.co)')

  const ssl = (env.DATABASE_SSL || 'verify') as SslMode
  if (!sslModes.includes(ssl)) throw new Error(`Invalid DATABASE_SSL (use ${sslModes.join(', ')})`)

  return { port, supabaseUrl, database: { url, ssl, caFile: env.DATABASE_CA_FILE || undefined } }
}
