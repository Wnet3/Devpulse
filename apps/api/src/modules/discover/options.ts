// The choices of a Discover profile. One source of truth: the website builds its form from
// GET /discover/options, and the database constraints in migrations/0002 repeat the same values
// (options.test.ts checks that they stay in sync).

export const seekingValues = ['collaborator', 'project', 'mentor', 'mentee'] as const
export const vibeValues = ['fun', 'serious', 'either'] as const
export const levelValues = ['beginner', 'intermediate', 'advanced', 'expert'] as const
export const availabilityValues = ['few_hours', 'part_time', 'full_time'] as const

export type Seeking = (typeof seekingValues)[number]
export type Vibe = (typeof vibeValues)[number]
export type Level = (typeof levelValues)[number]
export type Availability = (typeof availabilityValues)[number]

// Topics offered in the form. People can also write their own (same rules).
export const suggestedTopics = [
  'ai',
  'saas',
  'fintech',
  'gaming',
  'open-source',
  'edtech',
  'blockchain',
  'devtools',
  'web',
  'mobile',
  'data',
  'security',
  'health',
  'climate',
] as const

export const limits = { bio: 200, offer: 140, topics: 5, topicLength: 30 } as const

export const options = {
  seeking: seekingValues,
  vibes: vibeValues,
  levels: levelValues,
  availabilities: availabilityValues,
  suggestedTopics,
  limits,
}
