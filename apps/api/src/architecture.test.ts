import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

// Every .ts file of src, keyed like './modules/health/index.ts'
const root = fileURLToPath(new URL('.', import.meta.url))
const files: Record<string, string> = Object.fromEntries(
  readdirSync(root, { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file.endsWith('.ts'))
    .map((file) => ['./' + file, readFileSync(root + file, 'utf8')]),
)

// Same rules as the website: a module is reached only through its index.ts
test('respects module boundaries', () => {
  const errors: string[] = []
  for (const [file, code] of Object.entries(files)) {
    const base = new URL(file, 'file:///src/')
    const own = base.pathname.match(/^\/src\/modules\/([^/]+)\//)?.[1]
    for (const [, path] of code.matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)) {
      const target = new URL(path, base).pathname
      if (own && /^\/src\/(app\.module|main)$/.test(target)) errors.push(`${file} imports ${path}`)
      const [, name, rest = ''] = target.match(/^\/src\/modules\/([^/]+)(\/.*)?$/) ?? []
      if (!name || name === own) continue
      if (rest !== '' && rest !== '/index') errors.push(`${file} imports ${path}`)
    }
  }
  expect(errors).toEqual([])
})

// Windows and macOS ignore letter case
test('file names differ by more than letter case', () => {
  const names = Object.keys(files).map((file) => file.replace(/\.ts$/, '').toLowerCase())
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([])
})

// Only src/database talks to PostgreSQL: modules go through DatabaseService
test('only src/database imports the pg driver', () => {
  const offenders = Object.entries(files)
    .filter(([file, code]) => /from\s+['"]pg['"]/.test(code) && !file.startsWith('./database/'))
    .map(([file]) => file)
  expect(offenders).toEqual([])
})

// Only src/github talks to GitHub: the rest of the API uses GithubClient
test('only src/github calls the network', () => {
  const offenders = Object.entries(files)
    .filter(([file, code]) => /\bfetch\s*\(/.test(code.replace(/\/\/.*$/gm, '')) && !file.startsWith('./github/') && !file.endsWith('.test.ts'))
    .map(([file]) => file)
  expect(offenders).toEqual([])
})
