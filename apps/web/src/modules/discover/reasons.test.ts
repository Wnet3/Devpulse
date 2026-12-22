import { expect, test } from 'vitest'
import type { Reason } from './api'
import { reasonLines } from './reasons'
import { text } from './text'

const lines = (reasons: Reason[]) => reasonLines(reasons, text.en.reasons, text.en.topicNames)

test('each reason becomes a sentence', () => {
  expect(
    lines([
      { kind: 'goals', pairs: [{ you: 'mentor', them: 'mentee' }] },
      { kind: 'languages', names: ['TypeScript', 'Go'] },
      { kind: 'topics', names: ['ai', 'robotics'] },
      { kind: 'availability', value: 'part_time' },
      { kind: 'level', value: 'expert' },
    ]),
  ).toEqual([
    'You are looking for a mentor, they want to mentor someone',
    'You both use TypeScript, Go',
    'Shared interests: AI, robotics',
    'Same availability',
    'Same level',
  ])
})

test('every pair the score can produce has a sentence in both languages', () => {
  const pairs = ['collaborator:collaborator', 'collaborator:project', 'project:collaborator', 'mentor:mentee', 'mentee:mentor']
  for (const words of [text.en.reasons, text.fr.reasons]) {
    expect(pairs.filter((pair) => !(words.goals as Record<string, string>)[pair])).toEqual([])
  }
})

test('what this version does not know is left out', () => {
  expect(lines([{ kind: 'goals', pairs: [{ you: 'x', them: 'y' }] }, { kind: 'other' } as unknown as Reason])).toEqual([])
})
