# Architecture: modular monolith

```
apps/
  web/            the website (React, Vite), deployed on Vercel
    api/          serverless functions (until the backend app replaces them)
    src/
      routes.tsx  the single list of pages and menu entries
      layout/     top bar, sidebar (computer) and drawer (phone)
      pages/      Home and Profile: assemble modules into a screen
      modules/    profile, repos, activity, stats, compare, similar
      shared/     router, i18n, GitHub client
```

Planned: `apps/api` (NestJS backend) and `services/engine` (Python search and
matching). Each app has its own `package.json` or `pyproject.toml`; the root
`package.json` runs them all (`npm run dev`, `npm test`, `npm run build`).

## Rules

- Paths below are relative to `apps/web/src`
- Outside a module, import only its `index.ts`
- Modules never import from `pages/`, `layout/` or `routes.tsx`
- `shared/` never depends on modules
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
