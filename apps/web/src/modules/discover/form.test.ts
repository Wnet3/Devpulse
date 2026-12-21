import { expect, test } from 'vitest'
import type { Profile } from './api'
import { cleanTopic, emptyForm, known, problems, toBody, toForm, toggle } from './form'

test('a new form asks for the three required choices and, to join, the terms', () => {
  expect(problems(emptyForm(), true)).toEqual(['seeking', 'level', 'availability', 'terms'])
  expect(problems(emptyForm(), false)).toEqual(['seeking', 'level', 'availability'])
})

test('a complete form has no problem', () => {
  const form = { ...emptyForm(), seeking: ['mentor'], level: 'expert', availability: 'part_time', acceptTerms: true }
  expect(problems(form, true)).toEqual([])
})

test('toggle adds, removes, and stops at the maximum', () => {
  expect(toggle(['a'], 'b')).toEqual(['a', 'b'])
  expect(toggle(['a', 'b'], 'a')).toEqual(['b'])
  expect(toggle(['a', 'b'], 'c', 2)).toEqual(['a', 'b'])
  expect(toggle(['a', 'b'], 'a', 2)).toEqual(['b'])
})

test('topics are cleaned like the API does', () => {
  expect(cleanTopic('  React  ', 30)).toEqual('react')
  expect(cleanTopic('C++', 30)).toEqual('c++')
  expect(cleanTopic('open   source', 30)).toEqual('open source')
  expect(cleanTopic('', 30)).toEqual(null)
  expect(cleanTopic('<script>', 30)).toEqual(null)
  expect(cleanTopic('-x', 30)).toEqual(null)
  expect(cleanTopic('x'.repeat(31), 30)).toEqual(null)
})

test('the body to send trims the text and carries the terms only when joining', () => {
  const form = { ...emptyForm(), seeking: ['mentor'], level: 'expert', availability: 'part_time', bio: '  Hi  ', offer: ' Go ', acceptTerms: true }
  expect(toBody(form, true)).toEqual({
    seeking: ['mentor'], vibe: 'either', level: 'expert', availability: 'part_time',
    topics: [], bio: 'Hi', offer: 'Go', visible: true, acceptTerms: true,
  })
  expect('acceptTerms' in toBody(form, false)).toEqual(false)
})

test('an existing profile fills the form, and the terms are not asked again', () => {
  const profile: Profile = {
    githubLogin: 'alice', avatar: null, seeking: ['project'], vibe: 'fun', level: 'beginner', availability: 'few_hours',
    topics: ['ai'], bio: 'Hi', offer: '', visible: false, github: null,
  }
  expect(toForm(profile)).toEqual({
    seeking: ['project'], vibe: 'fun', level: 'beginner', availability: 'few_hours',
    topics: ['ai'], bio: 'Hi', offer: '', visible: false, acceptTerms: false,
  })
})

test('values the form does not offer are dropped', () => {
  expect(known(['a', 'z'], ['a', 'b'])).toEqual(['a'])
})
