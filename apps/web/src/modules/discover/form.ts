import type { Profile, ProfileBody } from './api'

// What the person is filling in. Single choices are '' until chosen.
export type Form = {
  seeking: string[]
  vibe: string
  level: string
  availability: string
  topics: string[]
  bio: string
  offer: string
  visible: boolean
  acceptTerms: boolean
}

export const emptyForm = (): Form => ({
  seeking: [],
  vibe: 'either',
  level: '',
  availability: '',
  topics: [],
  bio: '',
  offer: '',
  visible: true,
  acceptTerms: false,
})

export const toForm = (profile: Profile): Form => ({
  seeking: profile.seeking,
  vibe: profile.vibe,
  level: profile.level,
  availability: profile.availability,
  topics: profile.topics,
  bio: profile.bio,
  offer: profile.offer,
  visible: profile.visible,
  acceptTerms: false,
})

// Adds the value, or removes it when already there. A new value is refused once `max` is reached.
export function toggle(list: string[], value: string, max = Infinity): string[] {
  if (list.includes(value)) return list.filter((item) => item !== value)
  return list.length >= max ? list : [...list, value]
}

// Same rules as the API: letters, digits and a few signs used in technology names
const topicPattern = /^[a-z0-9][a-z0-9+#. -]*$/

// A topic as typed by someone: cleaned, or null when it is not acceptable
export function cleanTopic(raw: string, maxLength: number): string | null {
  const topic = raw.trim().toLowerCase().replace(/\s+/g, ' ')
  return topic !== '' && topic.length <= maxLength && topicPattern.test(topic) ? topic : null
}

export type Problem = 'seeking' | 'level' | 'availability' | 'terms'

// What is missing before the form can be sent. The terms matter only for someone who is joining.
export function problems(form: Form, joining: boolean): Problem[] {
  const found: Problem[] = []
  if (form.seeking.length === 0) found.push('seeking')
  if (form.level === '') found.push('level')
  if (form.availability === '') found.push('availability')
  if (joining && !form.acceptTerms) found.push('terms')
  return found
}

export function toBody(form: Form, joining: boolean): ProfileBody {
  return {
    seeking: form.seeking,
    vibe: form.vibe,
    level: form.level,
    availability: form.availability,
    topics: form.topics,
    bio: form.bio.trim(),
    offer: form.offer.trim(),
    visible: form.visible,
    ...(joining ? { acceptTerms: true as const } : {}),
  }
}

// The choices the form offers come from the API; a value the form does not know is left out
export function known(values: string[], options: string[]): string[] {
  return values.filter((value) => options.includes(value))
}
