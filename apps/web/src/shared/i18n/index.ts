import { useSyncExternalStore } from 'react'
import { readStored, writeStored } from '../storage'
import { common } from './common'
import type { Lang, Text } from './text'

export { defineText } from './text'
export type { Label, Lang, Text } from './text'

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

type Common = (typeof common)['en']

// useI18n(text) gives the texts of a module (t) and the shared ones (common)
export function useI18n<T = Common>(text?: Text<T>) {
  const current = useSyncExternalStore(subscribe, () => lang)
  return {
    lang: current,
    locale: current === 'fr' ? 'fr-FR' : 'en-US',
    common: common[current],
    t: (text ?? (common as unknown as Text<T>))[current],
  }
}
