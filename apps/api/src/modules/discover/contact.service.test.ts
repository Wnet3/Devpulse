import { BadRequestException, HttpException, NotFoundException } from '@nestjs/common'
import { expect, test } from 'vitest'
import type { DatabaseService } from '../../database'
import { dailyContactLimit } from './contact-policy'
import { ContactService } from './contact.service'
import type { ContactsRepository } from './contacts.repository'
import type { TelemetryService } from '../telemetry'

// A small memory version of the repository: the same rules as the SQL, without a database
function setup(profiles: Record<string, string>, clicks: [string, string][] = []) {
  const done = new Set(clicks.map(([from, to]) => `${from}>${to}`))
  const log: string[] = []
  const events: { name: string; props: unknown; userId: string | null }[] = []
  const telemetry = { record: (event: { name: string; props: unknown }, userId: string | null = null) => void events.push({ ...event, userId }) } as unknown as TelemetryService
  const contacts = {
    findTarget: async (_db: unknown, login: string) => {
      const found = Object.entries(profiles).find(([, name]) => name.toLowerCase() === login.toLowerCase())
      return found ? { userId: found[0], githubLogin: found[1] } : null
    },
    lock: async () => void log.push('lock'),
    purgeOld: async () => void log.push('purge'),
    alreadyToday: async (_db: unknown, from: string, to: string) => done.has(`${from}>${to}`),
    countToday: async (_db: unknown, from: string) => [...done].filter((click) => click.startsWith(`${from}>`)).length,
    record: async (_db: unknown, from: string, to: string) => void done.add(`${from}>${to}`),
  } as unknown as ContactsRepository
  const database = { transaction: async (run: (db: unknown) => unknown) => run({}) } as unknown as DatabaseService
  return { service: new ContactService(database, contacts, telemetry), log, done, events }
}

const me = { id: 'me' }

test('contacting someone gives their GitHub address and counts one', async () => {
  const { service, done } = setup({ bob: 'Bob' })
  expect(await service.contact(me, 'bob')).toEqual({ url: 'https://github.com/Bob', remaining: dailyContactLimit - 1 })
  expect(done.has('me>bob')).toEqual(true)
})

test('the address comes from the stored login, not from what was typed', async () => {
  const { service } = setup({ bob: 'Bob' })
  expect((await service.contact(me, 'BOB')).url).toEqual('https://github.com/Bob')
})

test('the same person again on the same day is free', async () => {
  const { service } = setup({ bob: 'Bob' })
  await service.contact(me, 'Bob')
  expect((await service.contact(me, 'Bob')).remaining).toEqual(dailyContactLimit - 1)
})

test('after the limit, a new person is refused with 429 and the reset time', async () => {
  const people: Record<string, string> = { target: 'Target' }
  const clicks: [string, string][] = []
  for (let i = 0; i < dailyContactLimit; i++) {
    people[`p${i}`] = `P${i}`
    clicks.push(['me', `p${i}`])
  }
  const { service, done } = setup(people, clicks)
  try {
    await service.contact(me, 'Target', new Date('2026-12-20T10:00:00Z'))
    throw new Error('should have been refused')
  } catch (error) {
    expect(error instanceof HttpException).toEqual(true)
    const http = error as HttpException
    expect(http.getStatus()).toEqual(429)
    expect(http.getResponse()).toEqual({ message: 'Daily contact limit reached', limit: dailyContactLimit, resetsAt: '2026-12-21T00:00:00.000Z' })
  }
  expect(done.has('me>target')).toEqual(false)
})

test('at the limit, someone already contacted today can still be reached', async () => {
  const people: Record<string, string> = {}
  const clicks: [string, string][] = []
  for (let i = 0; i < dailyContactLimit; i++) {
    people[`p${i}`] = `P${i}`
    clicks.push(['me', `p${i}`])
  }
  const result = await setup(people, clicks).service.contact(me, 'P0')
  expect(result.remaining).toEqual(0)
})

test('the limit is per person: others are not affected', async () => {
  const { service } = setup({ bob: 'Bob' }, Array.from({ length: dailyContactLimit }, (_, i) => ['other', `x${i}`] as [string, string]))
  expect((await service.contact(me, 'Bob')).remaining).toEqual(dailyContactLimit - 1)
})

test('unknown, hidden or malformed logins are 404, and you cannot contact yourself', async () => {
  const { service } = setup({ me: 'Me', bob: 'Bob' })
  await expect(service.contact(me, 'nobody')).rejects.toBeInstanceOf(NotFoundException)
  await expect(service.contact(me, '../etc')).rejects.toBeInstanceOf(NotFoundException)
  await expect(service.contact(me, 'Me')).rejects.toBeInstanceOf(BadRequestException)
})

test('the person is locked before anything is counted', async () => {
  const { service, log } = setup({ bob: 'Bob' })
  await service.contact(me, 'Bob')
  expect(log).toEqual(['lock', 'purge'])
})

test('each contact is measured, and so is a refusal because of the limit', async () => {
  const { service, events } = setup({ bob: 'Bob' })
  await service.contact(me, 'Bob')
  await service.contact(me, 'Bob')
  expect(events).toEqual([
    { name: 'contact_click', props: { remaining: dailyContactLimit - 1, repeat: false }, userId: 'me' },
    { name: 'contact_click', props: { remaining: dailyContactLimit - 1, repeat: true }, userId: 'me' },
  ])

  const people: Record<string, string> = { target: 'Target' }
  const clicks: [string, string][] = []
  for (let i = 0; i < dailyContactLimit; i++) {
    people[`p${i}`] = `P${i}`
    clicks.push(['me', `p${i}`])
  }
  const full = setup(people, clicks)
  await full.service.contact(me, 'Target').catch(() => undefined)
  expect(full.events).toEqual([{ name: 'contact_limit', props: {}, userId: 'me' }])
})
