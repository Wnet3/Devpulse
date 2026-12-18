import type { Candidate, interests } from './similarity'

// Asks the backend for developers whose languages, topics or words look like ours
export async function fetchCandidates(login: string, mine: ReturnType<typeof interests>): Promise<Candidate[]> {
  const params = new URLSearchParams({ user: login })
  mine.languages.forEach((v) => params.append('lang', v))
  mine.topics.forEach((v) => params.append('topic', v))
  mine.words.forEach((v) => params.append('word', v))
  const res = await fetch(`/api/similar?${params}`)
  if (!res.ok) throw new Error('similar')
  return res.json()
}
