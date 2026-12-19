// Migration files are named 0001_something.sql and applied once, in order
const pattern = /^\d{4}_[a-z0-9_]+\.sql$/

export function pendingMigrations(files: string[], applied: string[]): string[] {
  return files.filter((file) => pattern.test(file) && !applied.includes(file)).sort()
}
