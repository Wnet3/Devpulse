import { expect, test } from 'vitest'

const files = import.meta.glob<string>('./**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const styles = import.meta.glob<string>('./**/*.css', {
  query: '?raw',
  import: 'default',
  eager: true,
})

test('respecte les frontières des modules', () => {
  const errors: string[] = []
  for (const [file, code] of Object.entries(files)) {
    const base = new URL(file, 'file:///src/')
    const own = base.pathname.match(/^\/src\/modules\/([^/]+)\//)?.[1]
    const imports = code.matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)
    for (const [, path] of imports) {
      const target = new URL(path, base).pathname
      const [, name, rest = ''] = target.match(/^\/src\/modules\/([^/]+)(\/.*)?$/) ?? []
      if (own && /^\/src\/(layout|pages|routes|App)\b/.test(target))
        errors.push(`${file} importe ${path}`)
      if (!name || name === own) continue
      const isPublic = rest === '' || rest === '/index'
      if (!isPublic || file.startsWith('./shared/')) errors.push(`${file} importe ${path}`)
    }
  }
  expect(errors).toEqual([])
})

// Windows and macOS ignore letter case: './languages' and './Languages' would collide
test('file names differ by more than letter case', () => {
  const names = Object.keys(files).map((file) => file.replace(/\.tsx?$/, '').toLowerCase())
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([])
})

// Network calls live in api.ts (or shared/github.ts): components never fetch directly
test('only api.ts files call the network', () => {
  const offenders = Object.entries(files)
    .filter(([file, code]) => /\bfetch\(/.test(code) && !/\/api\.ts$/.test(file) && file !== './shared/github.ts')
    .map(([file]) => file)
  expect(offenders).toEqual([])
})

// The design lives in shared/design: no hard-coded colors elsewhere
test('colors are defined only in shared/design', () => {
  const hex = /#[0-9a-fA-F]{3,8}\b/
  const offenders = Object.entries({ ...files, ...styles })
    .filter(([file, code]) => !file.startsWith('./shared/design/') && !file.endsWith('.test.ts') && hex.test(code))
    .map(([file]) => file)
  expect(offenders).toEqual([])
})
