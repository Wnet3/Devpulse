import { BadRequestException } from '@nestjs/common'
import { expect, test } from 'vitest'
import { limits, seekingValues } from './options'
import { maxListLength, parseProfileInput } from './profile'

const valid = {
  seeking: ['collaborator'],
  level: 'intermediate',
  availability: 'part_time',
  topics: ['react', 'devtools'],
  bio: 'Looking for a partner.',
}

test('accepts a valid profile and fills the defaults', () => {
  expect(parseProfileInput(valid)).toEqual({ ...valid, vibe: 'either', offer: '', visible: true })
})

test('cleans the input: trims, lowercases and removes duplicates', () => {
  const parsed = parseProfileInput({
    ...valid,
    seeking: ['mentor', 'mentor'],
    topics: [' React ', 'react', 'C++'],
    bio: '  hi  ',
    offer: ' I know Rust ',
  })
  expect(parsed.seeking).toEqual(['mentor'])
  expect(parsed.topics).toEqual(['react', 'c++'])
  expect(parsed.bio).toEqual('hi')
  expect(parsed.offer).toEqual('I know Rust')
})

test('level and availability are required', () => {
  expect(() => parseProfileInput({ ...valid, level: undefined })).toThrow(BadRequestException)
  expect(() => parseProfileInput({ ...valid, availability: undefined })).toThrow(BadRequestException)
})

test('refuses bad profiles', () => {
  const bad = [
    { ...valid, seeking: [] },
    { ...valid, seeking: ['boss'] },
    { ...valid, vibe: 'angry' },
    { ...valid, level: 'god' },
    { ...valid, availability: 'always' },
    { ...valid, topics: ['a', 'b', 'c', 'd', 'e', 'f'] },
    { ...valid, topics: ['<script>'] },
    { ...valid, topics: ['x'.repeat(31)] },
    { ...valid, bio: 'x'.repeat(201) },
    { ...valid, offer: 'x'.repeat(141) },
    { ...valid, admin: true },
    { ...valid, visible: 'yes' },
    'not an object',
    null,
  ]
  for (const body of bad) expect(() => parseProfileInput(body)).toThrow(BadRequestException)
})

test('a huge list is refused at once, whatever its content', () => {
  const huge = Array.from({ length: maxListLength + 1 }, () => 'x')
  expect(() => parseProfileInput({ ...valid, topics: huge })).toThrow(BadRequestException)
  expect(() => parseProfileInput({ ...valid, seeking: huge })).toThrow(BadRequestException)
  expect(() => parseProfileInput({ ...valid, unknown: huge })).toThrow(BadRequestException)
})

test('the limit is far above what the form allows', () => {
  expect(maxListLength > limits.topics).toEqual(true)
  expect(maxListLength > seekingValues.length).toEqual(true)
})
