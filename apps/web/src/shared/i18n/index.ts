import { useSyncExternalStore } from 'react'
import { readStored, writeStored } from '../storage'
import { messages } from './messages'

export type Lang = keyof typeof messages
export type Messages = (typeof messages)['en']

const listeners = new Set<() => void>()

const read = (): Lang => (readStored('lang') === 'fr' ? 'fr' : 'en')

let lang = read()
document.documentElement.lang = lang

export function setLang(next: Lang) {
  lang = next
  document.documentElement.lang = next
  writeStored('lang', next)
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export function useI18n() {
  const current = useSyncExternalStore(subscribe, () => lang)
  return { lang: current, t: messages[current], locale: current === 'fr' ? 'fr-FR' : 'en-US' }
}
