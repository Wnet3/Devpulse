import { availabilityValues, levelValues } from './options'
import type { Availability, Level, Seeking } from './options'

// How well two people match, from 0 to 100, with the reasons to show. The rules are written in SCORING.md
// and checked by scoring-cases.json: change them in both places, and in the Python engine when it exists.

export const weights = { goals: 30, skills: 25, interests: 20, availability: 15, experience: 10 } as const

export type Person = {
  seeking: Seeking[]
  level: Level
  availability: Availability
  topics: string[]
  languages: string[]
}

// Reasons are data, not sentences: the website writes them in the reader's language
export type Reason =
  | { kind: 'goals'; pairs: { you: Seeking; them: Seeking }[] }
  | { kind: 'languages'; names: string[] }
  | { kind: 'topics'; names: string[] }
  | { kind: 'availability'; value: Availability }
  | { kind: 'level'; value: Level }

export type Compatibility = { score: number; reasons: Reason[] }

// What each goal looks for in the other person. Mentor and mentee are complementary, not identical.
const complements: Record<Seeking, readonly Seeking[]> = {
  collaborator: ['collaborator', 'project'],
  project: ['collaborator'],
  mentor: ['mentee'],
  mentee: ['mentor'],
}

export const maxReasonNames = 3

const key = (name: string) => name.trim().toLowerCase()

// Names of `a` that `b` also has, ignoring letter case, in the order of `a`
function shared(a: string[], b: string[]): string[] {
  const inB = new Set(b.map(key))
  const seen = new Set<string>()
  const result: string[] = []
  for (const name of a) {
    const k = key(name)
    if (inB.has(k) && !seen.has(k)) {
      seen.add(k)
      result.push(name)
    }
  }
  return result
}

// Shared names divided by the size of the shorter list: someone with few languages is not punished
function overlap(a: string[], b: string[]): { value: number; names: string[] } {
  const sizeA = new Set(a.map(key)).size
  const sizeB = new Set(b.map(key)).size
  if (sizeA === 0 || sizeB === 0) return { value: 0, names: [] }
  const names = shared(a, b)
  return { value: names.length / Math.min(sizeA, sizeB), names }
}

// Goals of `from` that `to` can answer
const answered = (from: Seeking[], to: Seeking[]) => from.filter((goal) => complements[goal].some((other) => to.includes(other)))

// A closeness from 1 (same) to 0 (the two ends of the scale)
function closeness<T extends string>(order: readonly T[], a: T, b: T): number {
  return 1 - Math.abs(order.indexOf(a) - order.indexOf(b)) / (order.length - 1)
}

// Symmetric: compatibility(a, b) equals compatibility(b, a), except that the reasons are written from the point of view of `you`
export function compatibility(you: Person, them: Person): Compatibility {
  const total = you.seeking.length + them.seeking.length
  const yours = answered(you.seeking, them.seeking)
  const theirs = answered(them.seeking, you.seeking)
  const goals = total === 0 ? 0 : (yours.length + theirs.length) / total

  const skills = overlap(you.languages, them.languages)
  const interests = overlap(you.topics, them.topics)
  const availability = closeness(availabilityValues, you.availability, them.availability)
  const experience = closeness(levelValues, you.level, them.level)

  const raw =
    weights.goals * goals +
    weights.skills * skills.value +
    weights.interests * interests.value +
    weights.availability * availability +
    weights.experience * experience

  const reasons: Reason[] = []
  if (yours.length > 0) {
    reasons.push({
      kind: 'goals',
      pairs: yours.map((goal) => ({ you: goal, them: complements[goal].find((other) => them.seeking.includes(other))! })),
    })
  }
  if (skills.names.length > 0) reasons.push({ kind: 'languages', names: skills.names.slice(0, maxReasonNames) })
  if (interests.names.length > 0) reasons.push({ kind: 'topics', names: interests.names.slice(0, maxReasonNames) })
  if (you.availability === them.availability) reasons.push({ kind: 'availability', value: you.availability })
  if (you.level === them.level) reasons.push({ kind: 'level', value: you.level })

  // Rounded half up, to a whole number (1e-9 absorbs the error of floating-point sums, and must be the same in every engine)
  return { score: Math.floor(raw + 0.5 + 1e-9), reasons }
}
