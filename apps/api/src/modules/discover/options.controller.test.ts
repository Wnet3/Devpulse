import { expect, test } from 'vitest'
import { OptionsController } from './options.controller'

test('options lists every choice of the form', () => {
  const result = new OptionsController().list()
  expect(result.seeking).toEqual(['collaborator', 'project', 'mentor', 'mentee'])
  expect(result.levels).toEqual(['beginner', 'intermediate', 'advanced', 'expert'])
  expect(result.limits.bio).toEqual(200)
  expect(result.suggestedTopics.includes('ai')).toEqual(true)
})
