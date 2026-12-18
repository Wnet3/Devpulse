import { expect, test } from 'vitest'

const files = import.meta.glob<string>('./**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
})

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
