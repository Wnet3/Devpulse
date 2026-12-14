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
- File names differ by more than letter case (Windows, macOS)
- These rules are checked by `src/architecture.test.ts`

## Adding a feature

- Small: a module, added as one profile tab in `src/pages/profileTabs.tsx`
- Big: a module with its own page, added as one entry in `src/routes.tsx`

## Security

- The GitHub token lives only in Vercel environment variables
- `/api/` routes are limited to 5 requests per minute per IP (Vercel Firewall rule)
- `main` requires a pull request and a passing build
