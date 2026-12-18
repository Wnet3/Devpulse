export type Lang = 'en' | 'fr'
// A short text in both languages (menu entries, tab names)
export type Label = Record<Lang, string>
export type Text<T> = Record<Lang, T>

// The French text must have exactly the same shape as the English one
type Shape<T> = T extends string ? string : { [K in keyof T]: Shape<T[K]> }

export const defineText = <T>(en: T, fr: Shape<T>): Text<T> => ({ en, fr: fr as T })
