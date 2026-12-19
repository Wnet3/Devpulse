# Architecture: modular monolith

```
apps/
  api/            the backend (NestJS), modules in src/modules/
  web/            the website (React, Vite), deployed on Vercel
    api/          serverless functions (until the backend app replaces them)
    src/
      routes.tsx  the single list of pages and menu entries
      layout/     top bar, sidebar (computer) and drawer (phone)
      pages/      Home and Profile: assemble modules into a screen
      modules/    profile, repos, activity, stats, compare, similar, auth
      shared/     design (tokens, base styles), i18n, router, GitHub client
```

## Anatomy of a module

A module owns everything about one feature. Nothing about it lives elsewhere.

```
modules/similar/
  index.ts        the public entry: the only file others import
  Similar.tsx     UI
  api.ts          the only place that talks to the backend or GitHub
  text.ts         its English and French text
  similarity.ts   its logic (with its tests)
  README.md       what it does and its rules
```

The future backend follows the same layout: `apps/api/src/modules/<same name>/`
with a controller (routes), a service (logic) and its schemas. Types shared by
both sides will go in `packages/types` when the backend exists. `apps/web/api/`
is transitional and moves to `apps/api`.

## Design in one place

`shared/design/` holds the tokens (colors, fonts), the base styles (`card`,
`rows`, `btn`, `primary`, ...) and the chart helpers. A module may add a small
stylesheet for its own layout (for example `activity.css`), but never a color.

`apps/api` is the NestJS backend (see its README); it mirrors the website's module structure.

Planned: `services/engine` (Python search and
matching). Each app has its own `package.json` or `pyproject.toml`; the root
`package.json` runs them all (`npm run dev`, `npm test`, `npm run build`).

## Rules

- Paths below are relative to `apps/web/src`
- Outside a module, import only its `index.ts`
- Modules never import from `pages/`, `layout/` or `routes.tsx`
- `shared/` never depends on modules
- Only `api.ts` files (and `shared/github.ts`) call the network
- Colors (`#...`) are written only in `shared/design/`
- File names differ by more than letter case (Windows, macOS)
- These rules are checked by `architecture.test.ts`

## Adding a feature

- Small: a module, added as one profile tab in `pages/profileTabs.tsx`
- Big: a module with its own page, added as one entry in `routes.tsx`

## Deployment

- Vercel project setting "Root Directory": `apps/web`
- The CI job is named `build` (required by the `main` ruleset); keep that name

## Security

- The GitHub token lives only in Vercel environment variables
- `/api/` routes are limited to 5 requests per minute per IP (Vercel Firewall rule)
- `main` requires a pull request and a passing build
