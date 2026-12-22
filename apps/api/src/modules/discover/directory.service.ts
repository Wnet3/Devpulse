import { Inject, Injectable } from '@nestjs/common'
import type { AuthUser } from '../../auth'
import { DatabaseService } from '../../database'
import { compatibility } from './compatibility'
import type { Compatibility, Person } from './compatibility'
import type { DirectoryQuery } from './directory.query'
import { DirectoryRepository } from './directory.repository'
import type { DirectoryEntry } from './directory.repository'
import type { ProfileView } from './profile'
import { ProfilesRepository } from './profiles.repository'
import { TelemetryService } from '../telemetry'

// The directory ranks at most this many matching profiles: enough for now, and the cost stays bounded.
// Beyond it (and at a real size) the ranking moves into the database or the Python engine.
export const candidateCap = 500

// What a card needs. The profile's visibility is not shown: everyone here is visible.
export type DirectoryCard = Omit<ProfileView, 'visible'> & { compatibility: Compatibility | null }
export type DirectoryPage = {
  profiles: DirectoryCard[]
  page: number
  limit: number
  hasMore: boolean
  // True when the results are ordered for the signed-in person; false for a visitor or someone who has not joined yet
  ranked: boolean
}

export function toPerson(profile: ProfileView): Person {
  return {
    seeking: profile.seeking,
    level: profile.level,
    availability: profile.availability,
    topics: profile.topics,
    languages: profile.github?.languages.map((language) => language.name) ?? [],
  }
}

type Ranked = { entry: DirectoryEntry; compatibility: Compatibility | null }

// Best score first; then the most recently updated profile; then the login, so the order never changes between two calls
function byRank(a: Ranked, b: Ranked) {
  return (
    (b.compatibility?.score ?? 0) - (a.compatibility?.score ?? 0) ||
    b.entry.updatedAt.getTime() - a.entry.updatedAt.getTime() ||
    a.entry.profile.githubLogin.localeCompare(b.entry.profile.githubLogin)
  )
}

@Injectable()
export class DirectoryService {
  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(ProfilesRepository) private readonly profiles: ProfilesRepository,
    @Inject(DirectoryRepository) private readonly directory: DirectoryRepository,
    @Inject(TelemetryService) private readonly telemetry: TelemetryService,
  ) {}

  // Anyone can browse. A signed-in person who has joined also gets scores, and the list is ordered by them.
  async list(viewer: AuthUser | undefined, query: DirectoryQuery): Promise<DirectoryPage> {
    const mine = viewer ? await this.profiles.findByUser(this.database, viewer.id) : null
    const me = mine ? toPerson(mine) : null

    const entries = await this.directory.search(this.database, query, viewer?.id ?? null, candidateCap)
    const ranked: Ranked[] = entries
      .map((entry) => ({ entry, compatibility: me ? compatibility(me, toPerson(entry.profile)) : null }))
      .sort(byRank)

    // Every search is measured, with the filters used and how many profiles matched: this shows what people look for and do not find
    const { page, limit: _limit, ...filters } = query
    await this.telemetry.record(
      { name: 'search', props: { filters: Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== undefined)), page, results: ranked.length, empty: ranked.length === 0, ranked: me !== null } },
      viewer?.id ?? null,
    )

    const start = (query.page - 1) * query.limit
    const profiles = ranked.slice(start, start + query.limit).map(({ entry, compatibility: match }) => {
      const { visible: _visible, ...card } = entry.profile
      return { ...card, compatibility: match }
    })

    return { profiles, page: query.page, limit: query.limit, hasMore: ranked.length > start + query.limit, ranked: me !== null }
  }
}
