// What the reader of the directory is looking for, and how that is asked to the API
export const wants = ['collaborator', 'project', 'mentor', 'mentee'] as const
export type Want = (typeof wants)[number]

// Someone who wants to meet a mentor needs the people who are looking for someone to mentor.
// The same pairs as the compatibility score (apps/api: compatibility.ts).
const answers: Record<Want, readonly string[]> = {
  collaborator: ['collaborator', 'project'],
  project: ['collaborator'],
  mentor: ['mentee'],
  mentee: ['mentor'],
}

export type Filters = {
  want: Want[]
  level: string[]
  availability: string[]
  topics: string[]
  languages: string[]
}

export const noFilters: Filters = { want: [], level: [], availability: [], topics: [], languages: [] }

// The API accepts this many values in one filter, and this many pages
export const maxPerFilter = 10
export const maxPage = 25

// How many choices are set behind the "Filters" button
export const hiddenCount = (filters: Filters) =>
  filters.level.length + filters.availability.length + filters.topics.length + filters.languages.length

export const anyFilter = (filters: Filters) => filters.want.length > 0 || hiddenCount(filters) > 0

export function toQuery(filters: Filters, page: number): string {
  const params = new URLSearchParams()
  const seeking = [...new Set(filters.want.flatMap((want) => answers[want]))]
  for (const [name, values] of Object.entries({
    seeking,
    level: filters.level,
    availability: filters.availability,
    topics: filters.topics,
    languages: filters.languages,
  })) {
    if (values.length > 0) params.set(name, values.join(','))
  }
  params.set('page', String(page))
  return params.toString()
}

// A language as typed: cleaned, or null when the API would refuse it. A comma separates values in the address.
export function cleanLanguage(raw: string): string | null {
  const language = raw.trim().toLowerCase().replace(/\s+/g, ' ')
  return language !== '' && language.length <= 60 && !language.includes(',') ? language : null
}
