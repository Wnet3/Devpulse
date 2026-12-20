# DevPulse API

NestJS backend. It follows the same module structure as the website.

```
src/
  main.ts          starts the server
  app.module.ts    the only list of modules
  config/          reads and checks the environment
  auth/            checks the sign-in token (guard, current user)
  database/        the only door to PostgreSQL (service, pool, migration runner)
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
- Input is checked with `zod` in `profile.ts`: unknown fields are refused. The allowed values live in `options.ts` and are repeated as database constraints; a test keeps both in sync

## Commands

From the repository root:

```
npm run migrate        # applies the database migrations
npm run dev:api        # starts on http://localhost:3000
npm test               # all tests
npm run build          # type check + bundle to apps/api/dist/main.cjs
```

Check it works: `curl http://localhost:3000/health` answers `{"status":"ok"}`.
