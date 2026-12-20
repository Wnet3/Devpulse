// A snapshot is taken when someone joins, then at most once a day
export const snapshotMaxAgeMs = 24 * 60 * 60 * 1000

export function isStale(syncedAt: Date | null, now: Date = new Date()): boolean {
  return syncedAt === null || now.getTime() - syncedAt.getTime() >= snapshotMaxAgeMs
}
