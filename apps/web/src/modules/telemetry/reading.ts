// How a page is read. Pure, so it can be tested: the browser only feeds it the time and the scroll position.

export type Stretch = { path: string; seconds: number }

// Time spent on a page, counted only while the page is visible. A stretch ends when the person goes to another page or leaves the tab.
export function createClock(now: () => number) {
  let path: string | null = null
  let since: number | null = null // null while the tab is hidden
  let earned = 0

  function stop(): Stretch | null {
    if (path === null) return null
    const total = earned + (since === null ? 0 : now() - since)
    earned = 0
    since = since === null ? null : now()
    const seconds = Math.round(total / 1000)
    return seconds >= 1 ? { path, seconds: Math.min(seconds, 3600) } : null
  }

  return {
    // A new page: gives back the time of the previous one
    show(next: string, visible: boolean): Stretch | null {
      const finished = stop()
      path = next
      earned = 0
      since = visible ? now() : null
      return finished
    },
    // The tab is hidden: the stretch so far is given back, then the clock stops
    hide(): Stretch | null {
      const finished = stop()
      since = null
      return finished
    },
    resume() {
      if (path !== null && since === null) since = now()
    },
  }
}

export const depths = [25, 50, 75, 100] as const
export type Depth = (typeof depths)[number]

// How far down a page has been seen: each step is reported once per page, the first time it is reached
export function createDepth() {
  let path = ''
  let reported = 0

  return {
    reset(next: string) {
      path = next
      reported = 0
    },
    // `seen` is the share of the page above the bottom edge of the screen, from 0 to 1
    reach(seen: number): Depth[] {
      const percent = Math.min(100, Math.floor(seen * 100))
      const reached = depths.filter((depth) => depth > reported && percent >= depth)
      if (reached.length > 0) reported = reached[reached.length - 1]
      return reached
    },
    path: () => path,
  }
}

// The name of a button or a link: a short code chosen in the code (data-track), nothing that was typed or read
export const targetName = (value: string | null | undefined): string | null =>
  value && /^[a-z0-9][a-z0-9_-]{0,39}$/.test(value) ? value : null
