import { useCallback, useEffect, useRef, useState } from 'react'
import { getAccessToken } from '../auth'
import { fetchDirectory } from './api'
import type { Card } from './api'
import { maxPage, toQuery } from './filters'
import type { Filters } from './filters'

type State = {
  people: Card[]
  page: number
  hasMore: boolean
  ranked: boolean
  status: 'loading' | 'ready' | 'failed' | 'more' | 'moreFailed'
}

const start: State = { people: [], page: 0, hasMore: false, ranked: false, status: 'loading' }

// The list of the directory. It starts again when the filters or the account change.
// accountId: undefined while the session is read, so nothing is asked twice.
export function useDirectory(filters: Filters, accountId: string | null | undefined) {
  const [state, setState] = useState<State>(start)
  const [attempt, setAttempt] = useState(0)
  // Answers of an earlier search are ignored
  const search = useRef(0)
  const query = toQuery(filters, 1)

  const load = useCallback(async (page: number, filtered: Filters, signedIn: boolean) => {
    const current = search.current
    try {
      const token = signedIn ? await getAccessToken() : null
      const result = await fetchDirectory(toQuery(filtered, page), token)
      if (current !== search.current) return
      setState((previous) => {
        const before = page === 1 ? [] : previous.people
        // Someone may have moved to the next page between two calls: never twice on screen
        const seen = new Set(before.map((person) => person.githubLogin))
        return {
          people: [...before, ...result.profiles.filter((person) => !seen.has(person.githubLogin))],
          page,
          hasMore: result.hasMore && page < maxPage,
          ranked: result.ranked,
          status: 'ready',
        }
      })
    } catch {
      if (current !== search.current) return
      setState((previous) => ({ ...previous, status: page === 1 ? 'failed' : 'moreFailed' }))
    }
  }, [])

  const latest = useRef(filters)
  latest.current = filters

  useEffect(() => {
    if (accountId === undefined) return
    search.current += 1
    setState(start)
    void load(1, latest.current, accountId !== null)
  }, [query, accountId, attempt, load])

  function loadMore() {
    setState((previous) => ({ ...previous, status: 'more' }))
    void load(state.page + 1, filters, Boolean(accountId))
  }

  return { ...state, loadMore, retry: () => setAttempt((value) => value + 1) }
}
