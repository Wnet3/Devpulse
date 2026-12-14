import { expect, test } from 'vitest'

const files = import.meta.glob<string>('./**/*.{ts,tsx}', {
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
