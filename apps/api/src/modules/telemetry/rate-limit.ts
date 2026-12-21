// At most `max` events in each window of `windowMs`, per key. In memory: it only protects the database from floods,
// and starting again from zero when the server restarts is fine.
export class RateLimiter {
  private readonly windows = new Map<string, { start: number; used: number }>()

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  // True when `cost` more events fit in the current window (and counts them)
  allow(key: string, cost = 1): boolean {
    const now = this.now()
    this.forget(now)
    const current = this.windows.get(key)
    if (!current || now - current.start >= this.windowMs) {
      if (cost > this.max) return false
      this.windows.set(key, { start: now, used: cost })
      return true
    }
    if (current.used + cost > this.max) return false
    current.used += cost
    return true
  }

  // Drops the windows that are over, so the map never grows without end
  private forget(now: number) {
    if (this.windows.size < 1000) return
    for (const [key, window] of this.windows) if (now - window.start >= this.windowMs) this.windows.delete(key)
  }
}
