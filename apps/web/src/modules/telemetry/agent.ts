export type Agent = { device: 'mobile' | 'tablet' | 'desktop'; os: string; browser: string }

const major = (match: RegExpMatchArray | null) => match?.[1] ?? ''
const named = (name: string, version: string) => (version ? `${name} ${version}` : name)

// The families of the browser, from its own description. The description itself is never stored.
export function describeAgent(userAgent: string, touchPoints = 0): Agent {
  const ua = userAgent

  let os = 'Other'
  if (/Android/.test(ua)) os = named('Android', major(ua.match(/Android (\d+)/)))
  else if (/iPhone|iPad|iPod/.test(ua)) os = named('iOS', major(ua.match(/OS (\d+)[._]/)))
  else if (/Windows/.test(ua)) os = 'Windows'
  else if (/CrOS/.test(ua)) os = 'ChromeOS'
  else if (/Mac OS X/.test(ua)) os = 'macOS'
  else if (/Linux/.test(ua)) os = 'Linux'

  let browser = 'Other'
  const pick = (name: string, pattern: RegExp) => {
    const match = ua.match(pattern)
    if (match) browser = named(name, major(match))
    return Boolean(match)
  }
  // Order matters: most browsers also say "Chrome" and "Safari"
  void (
    pick('Edge', /Edg(?:e|A|iOS)?\/(\d+)/) ||
    pick('Opera', /OPR\/(\d+)/) ||
    pick('Samsung Internet', /SamsungBrowser\/(\d+)/) ||
    pick('Firefox', /(?:Firefox|FxiOS)\/(\d+)/) ||
    pick('Chrome', /(?:Chrome|CriOS)\/(\d+)/) ||
    (/Safari/.test(ua) && pick('Safari', /Version\/(\d+)/))
  )

  // iPadOS asks for the desktop site by default: only touch tells it from a Mac
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)
  let device: Agent['device'] = 'desktop'
  if (ipad || /Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) device = 'tablet'
  else if (/Mobi|iPhone|iPod|Android/.test(ua)) device = 'mobile'
  if (ipad) os = os === 'macOS' ? 'iPadOS' : os

  return { device, os, browser }
}
