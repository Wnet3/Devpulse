const known = new Set(['/', '/compare', '/discover', '/discover/profile', '/terms', '/privacy'])

// The page of the site a location belongs to, never a person: /u/someone/repos becomes /u/:login/repos.
// Anything unknown is /other, so nothing typed in an address can end up in the data.
export function pagePath(pathname: string): string {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (known.has(clean)) return clean
  const profile = clean.match(/^\/u\/[^/]+(?:\/([a-z-]{1,20}))?$/)
  if (profile) return profile[1] ? `/u/:login/${profile[1]}` : '/u/:login'
  return '/other'
}
