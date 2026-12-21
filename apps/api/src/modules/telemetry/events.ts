import { z } from 'zod'

// Everything the website may report. A name outside this list is refused, and so is a property that is not listed:
// nothing can be sent that we did not decide to collect.

const text = (max: number) => z.string().trim().min(1).max(max)
// A page of the site, never its query string. Logins in profile addresses are replaced by the website before sending.
const path = z.string().max(120).regex(/^\/[A-Za-z0-9._~\-/:]*$/)
const ms = z.number().int().min(0).max(600_000)

const slug = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,39}$/)

// How a page is read: how long, how far, what is pressed. The same for visitors who signed up and for those who did not.
const behaviour = [
  z.object({ name: z.literal('page_view'), props: z.object({ path }).strict() }),
  z.object({ name: z.literal('page_time'), props: z.object({ path, seconds: z.number().int().min(1).max(3600) }).strict() }),
  z.object({ name: z.literal('scroll'), props: z.object({ path, depth: z.union([z.literal(25), z.literal(50), z.literal(75), z.literal(100)]) }).strict() }),
  // The name of a button or a link, chosen by us in the code (data-track), never what the person typed or read
  z.object({ name: z.literal('interaction'), props: z.object({ target: slug }).strict() }),
  z.object({
    name: z.literal('perf'),
    props: z.object({ path, navigationMs: ms, domReadyMs: ms, lcpMs: ms.optional() }).strict(),
  }),
  z.object({
    name: z.literal('error'),
    props: z.object({ path, message: text(200), source: text(200).optional(), line: z.number().int().min(0).max(1_000_000).optional() }).strict(),
  }),
] as const

export const clientEvents = [
  ...behaviour,
  z.object({
    name: z.literal('session_start'),
    props: z
      .object({
        language: z.enum(['en', 'fr']),
        timezone: text(60),
        device: z.enum(['mobile', 'tablet', 'desktop']),
        os: text(30),
        browser: text(40),
        screen: z.string().regex(/^\d{3,5}x\d{3,5}$/),
        referrer: text(100).optional(), // the site it came from (host only), when there is one
      })
      .strict(),
  }),
  z.object({
    name: z.literal('signin_panel'),
    props: z.object({ action: z.enum(['opened', 'accepted', 'clicked']) }).strict(),
  }),
  z.object({
    name: z.literal('join_step'),
    props: z
      .object({
        step: z.enum(['started', 'seeking', 'vibe', 'level', 'availability', 'topics', 'bio', 'offer', 'visibility', 'consent', 'blocked', 'submitted', 'joined', 'failed']),
      })
      .strict(),
  }),
  // Reserved for the directory: is a suggestion useful?
  z.object({ name: z.literal('suggestion_feedback'), props: z.object({ target: text(40), useful: z.boolean() }).strict() }),
] as const

export const ingestBody = z
  .object({
    visitorId: z.string().uuid(),
    events: z.array(z.discriminatedUnion('name', [...clientEvents])).min(1).max(25),
  })
  .strict()

// People who did not sign in. Fewer details than the others: no time zone, no account, and the visit starts again at every page load.
export const anonymousEvents = [
  z.object({
    name: z.literal('visit_start'),
    props: z
      .object({
        language: z.enum(['en', 'fr']),
        device: z.enum(['mobile', 'tablet', 'desktop']),
        os: text(30),
        browser: text(40),
        screen: z.string().regex(/^\d{3,5}x\d{3,5}$/),
        referrer: text(100).optional(),
      })
      .strict(),
  }),
  ...behaviour,
  // Opening the panel is the only step before signing in that an anonymous visit can show
  z.object({ name: z.literal('signin_panel'), props: z.object({ action: z.literal('opened') }).strict() }),
] as const

export const anonymousBody = z
  .object({
    visitId: z.string().uuid(),
    events: z.array(z.discriminatedUnion('name', [...anonymousEvents])).min(1).max(25),
  })
  .strict()

export type AnonymousBody = z.infer<typeof anonymousBody>
export type AnonymousEvent = AnonymousBody['events'][number]

export type IngestBody = z.infer<typeof ingestBody>
export type ClientEvent = IngestBody['events'][number]

// Events the API records by itself, from what it sees. Never accepted from a browser.
export type ServerEvent =
  | { name: 'search'; props: { filters: Record<string, unknown>; page: number; results: number; empty: boolean; ranked: boolean } }
  | { name: 'contact_click'; props: { remaining: number; repeat: boolean } }
  | { name: 'contact_limit'; props: Record<string, never> }
  | { name: 'github_error'; props: { kind: string } }
  | { name: 'profile_saved'; props: { joined: boolean } }
