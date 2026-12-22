# DevPulse API

NestJS backend. It follows the same module structure as the website.

```
src/
  main.ts          starts the server
  app.module.ts    the only list of modules
  config/          reads and checks the environment
  auth/            checks the sign-in token (guard, current user)
  database/        the only door to PostgreSQL (service, pool, migration runner)
  github/          the only door to GitHub (client, request, snapshot parsing)
  modules/
    health/
      index.ts               public entry (the only file others import)
      health.module.ts       wiring
      health.controller.ts   routes (HTTP only, no logic)
      health.service.ts      logic (added when a module needs it)
```

## Rules

- Same rules as the website, checked by `src/architecture.test.ts`
- A module is imported only through its `index.ts`
- Controllers handle HTTP; logic lives in services; database access in the module's own repository
- Always write `@Inject(Service)` in constructors: the dev server and the tests do not generate the type metadata that Nest would otherwise use
- Secrets live in environment variables, never in code. Copy `.env.example` to `.env` (ignored by git)

## Database

- PostgreSQL on Supabase, reached only through `DatabaseService` (`src/database`): modules never open their own connection, and only `src/database` imports the `pg` driver
- Copy `.env.example` to `.env` and set `DATABASE_URL` (Supabase: Connect, Session pooler). Never put it in the chat, in code or in git
- `DATABASE_SSL`: `verify` (default) checks the server. If the connection fails with a certificate error, use `no-verify` for development, or give the Supabase CA file in `DATABASE_CA_FILE`. Do not add `?sslmode=` to the URL
- Tables are created by numbered SQL files in `migrations/` (`0002_something.sql`), applied once and in order by `npm run migrate`. Never edit a migration that was applied: add a new one
- `GET /health` says the server is alive; `GET /health/ready` also checks the database (503 when it is down)

## Browsers (CORS)

- A browser lets a website call the API only if the API agrees. `CORS_ORIGINS` lists the allowed websites (origins only, separated by commas, for example `http://localhost:5173`). It is empty by default: no website is allowed
- Only `Authorization` and `Content-Type` headers and the methods GET, POST, PUT and DELETE are allowed

## Sign-in

- The website signs users in with Supabase (GitHub). It sends the access token to the API as `Authorization: Bearer <token>`
- `AuthGuard` (`src/auth`) checks the token with the project's public keys (`SUPABASE_URL`): nothing secret is stored. Only asymmetric signatures are accepted
- Protect a route with `@UseGuards(AuthGuard)` and read the user with `@CurrentUser()`. A route without the guard is public
- The token proves only who the user is (`id`). The GitHub name and avatar are read from Supabase's `auth.identities` table, because `user_metadata` in the token can be edited by the user
- `GET /me` returns `{ id, login, avatar }` for the signed-in user, and 401 otherwise

## Discover (your own profile)

- `GET /discover/options` (public) lists the choices and limits of the form: the website builds the form from it
- `GET /discover/me` returns `{ profile }` (`null` when you have not joined)
- `PUT /discover/me` joins or updates: `{ seeking, vibe, level, availability, topics, bio, offer, visible, acceptTerms }`. Joining needs `acceptTerms: true`, recorded with the terms version in `private.terms_acceptances`
- `DELETE /discover/me` leaves the directory (204)
- Each profile comes with a GitHub snapshot in `github` (see below), `null` until the first one succeeds
- Input is checked with `zod` in `profile.ts`: unknown fields are refused, and a list longer than 50 elements is refused before zod reads it. The allowed values live in `options.ts` and are repeated as database constraints; a test keeps both in sync

## Discover (the directory)

- `GET /discover/profiles` is public and read-only. It lists the visible profiles, newest first, and never calls GitHub (it reads the snapshots)
- Filters (query string): `seeking`, `level`, `availability`, `topics`, `languages`, each a comma list (`?seeking=mentor,collaborator`). Choices of one filter are alternatives, filters add up. Plus `page` (1 to 25) and `limit` (1 to 20, default 20)
- With a valid token and a profile, the result is ranked for you: each card carries `compatibility: { score, reasons }` and `ranked` is `true`. Without, `compatibility` is `null`. Your own profile never appears. A token that is present but invalid is refused (401)
- The score is described in `src/modules/discover/SCORING.md`; `scoring-cases.json` holds the cases every engine must pass, and a test keeps the weights and the document in sync
- Reasons are data (`{ kind: 'languages', names: [...] }`), never sentences: the website writes them in the reader's language
- The API ranks at most 500 matching profiles per request (`candidateCap`); `hasMore` says whether another page exists
- Responses never contain an e-mail, an internal id or the hidden profiles

## Discover (contact)

- `POST /discover/contacts/:login` (signed-in members) counts a click on "Contact" and answers `{ url, remaining }`: the GitHub address to open, built from the login stored in our database, and how many different people can still be contacted today
- A member can contact up to 20 different people per day (UTC, `contact-policy.ts`). Contacting the same person again the same day is free. Past the limit: 429 with `{ message, limit, resetsAt }`
- Only visible profiles can be contacted (404 otherwise); contacting yourself is refused (400)
- The clicks are kept in `private.contact_clicks` (who, whom, which day), never shown, and a member's old days are deleted at each click. One request at a time per member (advisory lock), so two quick requests cannot both slip under the limit
- The limit stops mass-contacting. It does not stop someone from reading the directory: that needs a rate limit on `GET /discover/profiles`, planned before going public

## GitHub snapshot

- What other members see about someone's GitHub (public repositories count, main languages, pinned repositories) is a snapshot stored in `discover.github_snapshots`. Reading the directory never calls GitHub
- It is taken when someone joins, then at most once a day, when they save their profile (`snapshot-policy.ts`). If GitHub fails (limit, outage), saving still works and the previous snapshot stays
- `src/github` is the only code that calls GitHub: one GraphQL request, 8 seconds at most, everything it returns is checked before it is stored. A test keeps `fetch` out of the rest of the API
- It needs `GITHUB_TOKEN` in `.env`: a token that reads public data only (no permission, no scope), created for DevPulse alone. Never put it in the chat, in code or in git
- Check the real call with your token: `npm run github:check -- <login>` prints the snapshot (never the token)

## Usage data (telemetry)

Two kinds of measuring, in two sets of tables. A visitor is in exactly one of them.

- **Detailed**, `POST /telemetry`: only for people who ticked the box of the sign-in panel. Stored in `private.visitors` and `private.events`, linked to the account when signed in. The API adds events itself: searches, contacts, profile saves, GitHub failures
- **Anonymous**, `POST /telemetry/anonymous`: for everyone else, unless they turned it off on the privacy page. A visit is a random number the browser holds in memory; it reads no sign-in, so nothing can be linked to an account. Stored in `private.anonymous_visits` and `private.anonymous_events`, which have no column for an account
- Both report how pages are read: page views, time on page, how far down, what is pressed (a code named in the website, never text), loading, errors, and the device families (no raw user agent). No IP address is stored: the country comes from the header the hosting network adds (`x-vercel-ip-country` or `cf-ipcountry`)
- `src/modules/telemetry/events.ts` is the whitelist: an event or a property that is not listed there is refused, so nothing else can slip in. Add an event there, with a test, before sending it from the website, and update the privacy policy in the same change
- Limits: 120 events per minute per visitor (or visit), 3000 per minute for the whole server, counted apart for each kind (429 beyond). Measuring never breaks a request: if the database refuses an event, a warning is logged and the request goes on
- Nothing is deleted by a timer. When an account is deleted, its rows are unlinked from it (`on delete set null`)
- Read it with `npm run telemetry:report` (or `-- 30` for the last 30 days): visitors, devices, countries, the join funnel, searches without result, loading times, errors, contacts, and for anonymous visits the pages, time spent, how far they are read, what is pressed and where people leave

## Commands

From the repository root:

```
npm run migrate        # applies the database migrations
npm run github:check -- <login>   # tries the GitHub call with your token
npm run telemetry:report [-- <days>]   # what the usage data says (read only)
npm run dev:api        # starts on http://localhost:3000
npm test               # all tests (the commands of this list are checked by src/scripts.test.ts)
npm run build          # type check + bundle to apps/api/dist/main.cjs
```

Check it works: `curl http://localhost:3000/health` answers `{"status":"ok"}`.

## Hosting on Vercel

A second Vercel project, with `apps/api` as its root directory. Vercel finds `src/main.ts` and runs the server as one function, in Dublin (`vercel.json`), next to the database.

Settings of that project:

- `SUPABASE_URL`, `GITHUB_TOKEN` (read-only, no scope)
- `DATABASE_URL`: the **Transaction pooler** of Supabase (port 6543), made for functions. Migrations still run from your machine, with the Session pooler (port 5432): they hold a lock for the whole session
- `DATABASE_CA`: the content of the Supabase certificate (Database settings, SSL), so that the server is checked
- `CORS_ORIGINS`: the address of the website

Then give the website project `VITE_API_URL` (the address of the API) and deploy it again.

Vercel compiles each file with `tsconfig.json`, so it must say `commonjs`, the format of this package. The tests use what only ES modules have (`import.meta`): they are checked with `tsconfig.test.json`.

What changes with functions: the request limits of the measurement and any cache live in one instance, not in the whole service. The daily contact limit is counted in the database, so it is not affected.

