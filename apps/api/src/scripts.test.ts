import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')
const rootScripts: Record<string, string> = JSON.parse(read('../../../package.json')).scripts
const apiScripts: Record<string, string> = JSON.parse(read('../package.json')).scripts

// The commands the README gives must exist: a missing script is a broken promise to the next person
test('every command of the README exists', () => {
  const block = read('../README.md').match(/## Commands[\s\S]*?```\n([\s\S]*?)```/)?.[1] ?? ''
  const commands = block
    .split('\n')
    .map((line) => line.replace(/#.*$/, '').trim())
    .filter((line) => line.startsWith('npm '))
  expect(commands.length > 0).toEqual(true)

  const missing: string[] = []
  for (const command of commands) {
    const name = command.match(/^npm (?:run )?([\w:-]+)/)?.[1] ?? ''
    const scripts = command.includes('-w @devpulse/api') ? apiScripts : rootScripts
    if (!(name in scripts)) missing.push(command)
  }
  expect(missing).toEqual([])
})

// The commands we tell people to run from the root of the repository
test('the root has the scripts the project relies on', () => {
  for (const name of ['dev', 'dev:api', 'build', 'test', 'migrate', 'github:check']) {
    expect(name in rootScripts).toEqual(true)
  }
})
