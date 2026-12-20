import { BadRequestException } from '@nestjs/common'
import { z } from 'zod'
import { availabilityValues, levelValues, limits, seekingValues } from './options'

export const pageLimits = { default: 20, max: 20, maxPage: 25 } as const
const maxPerFilter = 10

// ?seeking=mentor,collaborator and ?seeking=mentor&seeking=collaborator both give a list
const list = <T extends z.ZodTypeAny>(item: T) =>
  z
    .preprocess((value) => (typeof value === 'string' ? value.split(',').map((part) => part.trim()).filter(Boolean) : value), z.array(item).max(maxPerFilter))
    .optional()

// Within one filter the choices are alternatives (mentor OR collaborator); filters add up (AND)
export const directoryQuery = z
  .object({
    seeking: list(z.enum(seekingValues)),
    level: list(z.enum(levelValues)),
    availability: list(z.enum(availabilityValues)),
    topics: list(z.string().trim().toLowerCase().min(1).max(limits.topicLength)),
    languages: list(z.string().trim().toLowerCase().min(1).max(60)),
    page: z.coerce.number().int().min(1).max(pageLimits.maxPage).default(1),
    limit: z.coerce.number().int().min(1).max(pageLimits.max).default(pageLimits.default),
  })
  .strict()

export type DirectoryQuery = z.infer<typeof directoryQuery>

export function parseDirectoryQuery(query: unknown): DirectoryQuery {
  const result = directoryQuery.safeParse(query)
  if (!result.success) {
    throw new BadRequestException({
      message: 'Invalid search',
      issues: result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    })
  }
  return result.data
}
