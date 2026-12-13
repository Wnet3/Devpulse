import { useSyncExternalStore } from 'react'
import { messages } from './messages'

export type Lang = keyof typeof messages

const listeners = new Set<() => void>()

function read(): Lang {
  try {
    return localStorage.getItem('lang') === 'fr' ? 'fr' : 'en'
  } catch {
    return 'en'
  }
}

let lang = read()
document.documentElement.lang = lang

export function setLang(next: Lang) {
  lang = next
  document.documentElement.lang = next
  try {
    localStorage.setItem('lang', next)
  } catch {
    // storage unavailable: the choice lasts for this visit
  }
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
