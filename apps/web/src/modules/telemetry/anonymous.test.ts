import { expect, test } from 'vitest'
import { isOptedOut, onOptOutChange, setOptedOut, toAnonymous } from './anonymous'

test('how pages are read passes as it is', () => {
  const view = { name: 'page_view' as const, props: { path: '/' } }
  expect(toAnonymous(view)).toEqual(view)
  expect(toAnonymous({ name: 'scroll', props: { path: '/', depth: 50 } })?.name).toEqual('scroll')
  expect(toAnonymous({ name: 'interaction', props: { target: 'nav-discover' } })?.name).toEqual('interaction')
})

test('the steps that need an account or an agreement are never reported by an anonymous visit', () => {
  expect(toAnonymous({ name: 'join_step', props: { step: 'level' } })).toEqual(null)
  expect(toAnonymous({ name: 'signin_panel', props: { action: 'accepted' } })).toEqual(null)
  expect(toAnonymous({ name: 'signin_panel', props: { action: 'clicked' } })).toEqual(null)
  expect(toAnonymous({ name: 'suggestion_feedback', props: { target: 'card', useful: true } })).toEqual(null)
  expect(toAnonymous({ name: 'signin_panel', props: { action: 'opened' } })).toEqual({ name: 'signin_panel', props: { action: 'opened' } })
})

test('the choice not to be measured holds and can be undone, and listeners hear it', () => {
  setOptedOut(false)
  const heard: boolean[] = []
  const stop = onOptOutChange(() => void heard.push(isOptedOut()))
  setOptedOut(true)
  expect(isOptedOut()).toEqual(true)
  setOptedOut(false)
  expect(isOptedOut()).toEqual(false)
  stop()
  expect(heard).toEqual([true, false])
})
