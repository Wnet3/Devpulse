# Architecture: modular monolith

```
src/
  routes.tsx   the single list of pages and menu entries
  layout/      top bar, sidebar (computer) and drawer (phone)
  pages/       Home and Profile: assemble modules into a screen
  modules/     profile, repos, activity, stats, compare, similar
  shared/      router, i18n, GitHub client
api/           backend: Vercel serverless functions
```

## Rules

- Outside a module, import only its `index.ts`
- Modules never import from `pages/`, `layout/` or `routes.tsx`
- `shared/` never depends on modules
- These rules are checked by `src/architecture.test.ts`

## Adding a feature

- Small: a module, shown inside a page such as Profile
- Big: a module with its own page, added as one entry in `src/routes.tsx`

## Security

- The GitHub token lives only in Vercel environment variables
- `/api/` routes are limited to 5 requests per minute per IP (Vercel Firewall rule)
- `main` requires a pull request and a passing build
