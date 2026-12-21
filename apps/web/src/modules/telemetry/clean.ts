// The site a visitor came from: its host only, nothing of the address. Nothing when it came from us.
export function referrerHost(referrer: string, ownHost: string): string | undefined {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '')
    return host && host !== ownHost.replace(/^www\./, '') ? host.slice(0, 100) : undefined
  } catch {
    return undefined
  }
}

// An error text, without addresses (they can hold names or codes) and short enough to read in a report
export function cleanMessage(raw: unknown): string | undefined {
  const text = String(raw ?? '')
    .replace(/https?:\/\/\S+/g, '[address]')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200)
  return text || undefined
}

// The file an error comes from, without its folder or query: "app-3f2a.js"
export function cleanSource(raw: unknown): string | undefined {
  const name = String(raw ?? '').split('?')[0].split('/').pop()?.slice(0, 200)
  return name || undefined
}
