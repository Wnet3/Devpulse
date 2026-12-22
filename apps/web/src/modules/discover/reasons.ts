import type { Reason } from './api'

export type ReasonText = {
  goals: Record<string, string>
  languages: string
  topics: string
  availability: string
  level: string
}

// The API says why two people match as data; this writes it in the reader's language.
// A kind or a pair this version does not know is left out.
export function reasonLines(reasons: Reason[], words: ReasonText, topicNames: Record<string, string>): string[] {
  return reasons.flatMap<string>((reason): string | string[] => {
    switch (reason.kind) {
      case 'goals':
        return reason.pairs.flatMap((pair) => words.goals[`${pair.you}:${pair.them}`] ?? [])
      case 'languages':
        return `${words.languages} ${reason.names.join(', ')}`
      case 'topics':
        return `${words.topics} ${reason.names.map((name) => topicNames[name] ?? name).join(', ')}`
      case 'availability':
        return words.availability
      case 'level':
        return words.level
      default:
        return []
    }
  })
}
