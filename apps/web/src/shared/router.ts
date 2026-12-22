import { useSyncExternalStore } from 'react'

export const paths = {
  home: '/',
  compare: '/compare',
  discover: '/discover',
  discoverProfile: '/discover/profile',
  terms: '/terms',
  privacy: '/privacy',
  profile: (login: string, tab = '') => `/u/${encodeURIComponent(login)}${tab && `/${tab}`}`,
  comparison: (a: string, b: string) =>
    `/compare?user=${encodeURIComponent(a)}&vs=${encodeURIComponent(b)}`,
}

// Links shared before the routes existed: /?user=a and /?user=a&vs=b
export function fromLegacy(pathname: string, search: string): string | null {
  if (pathname !== '/') return null
  const params = new URLSearchParams(search)
  const user = params.get('user')
  if (params.has('vs')) return paths.comparison(user ?? '', params.get('vs') ?? '')
  return user ? paths.profile(user) : null
}

type Location = { path: string; id: number }

const listeners = new Set<() => void>()
// Changes only on navigation, so a page can update its own query string without remounting
let current: Location = { path: '/', id: 0 }

function sync() {
  current = { path: location.pathname, id: current.id + 1 }
  listeners.forEach((notify) => notify())
}

export function navigate(to: string) {
  history.pushState(null, '', to)
  window.scrollTo(0, 0)
  sync()
}

function onClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = (event.target as Element).closest('a')
  if (!link || link.target || link.origin !== location.origin) return
  event.preventDefault()
  navigate(link.pathname + link.search)
}

export function startRouter() {
  const legacy = fromLegacy(location.pathname, location.search)
  if (legacy) history.replaceState(null, '', legacy)
  addEventListener('popstate', sync)
  document.addEventListener('click', onClick)
  sync()
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export const useLocation = () => useSyncExternalStore(subscribe, () => current)
