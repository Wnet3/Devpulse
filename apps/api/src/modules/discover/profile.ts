import { BadRequestException } from '@nestjs/common'
import { z } from 'zod'
import type { GithubSnapshot } from '../../github'
import { availabilityValues, levelValues, limits, seekingValues, vibeValues } from './options'
import type { Availability, Level, Seeking, Vibe } from './options'

const unique = <T>(values: T[]) => [...new Set(values)]

// Letters and digits, with a few characters used in technology names (c++, c#, node.js, open-source)
const topic = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(limits.topicLength)
  .regex(/^[a-z0-9][a-z0-9+#. -]*$/)

// What a person sends to join or update. Unknown fields are refused, everything is checked here.
export const profileInput = z
  .object({
    seeking: z.array(z.enum(seekingValues)).min(1).max(seekingValues.length).transform(unique),
    vibe: z.enum(vibeValues).default('either'),
    level: z.enum(levelValues),
    availability: z.enum(availabilityValues),
    topics: z.array(topic).max(limits.topics).transform(unique),
    bio: z.string().trim().max(limits.bio),
    offer: z.string().trim().max(limits.offer).default(''),
    visible: z.boolean().default(true),
    acceptTerms: z.boolean().optional(),
  })
  .strict()

export type ProfileInput = z.infer<typeof profileInput>

// What the API returns about a profile
export type ProfileView = {
  githubLogin: string
  avatar: string | null
  seeking: Seeking[]
  vibe: Vibe
  level: Level
  availability: Availability
  topics: string[]
  bio: string
  offer: string
  visible: boolean
  // Taken from GitHub when joining, then at most once a day. Null until the first one succeeds.
  github: (GithubSnapshot & { syncedAt: string }) | null
}

// No list of the form comes close to this size. A longer one is refused before zod looks at each element,
// because validating a huge list costs memory even when it is going to be refused.
export const maxListLength = 50

function hasOversizedList(body: unknown): boolean {
  return typeof body === 'object' && body !== null && Object.values(body).some((value) => Array.isArray(value) && value.length > maxListLength)
}

export function parseProfileInput(body: unknown): ProfileInput {
  if (hasOversizedList(body)) throw new BadRequestException({ message: 'Invalid profile', issues: [{ field: '', message: 'A list is too long' }] })
  const result = profileInput.safeParse(body)
  if (!result.success) {
    throw new BadRequestException({
      message: 'Invalid profile',
      issues: result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    })
  }
  return result.data
}
