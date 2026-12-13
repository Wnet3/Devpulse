# Architecture: modular monolith

- `src/modules/`: profile, repos, activity, stats, compare, similar
- `src/shared/`: common code, never depends on modules
- `api/`: Vercel serverless function
- Outside a module, import only its `index.ts` (checked by tests)
- `App.tsx` assembles the modules

## Security

- The GitHub token lives only in Vercel environment variables
- `/api/` routes are limited to 5 requests per minute per IP (Vercel Firewall rule)
- `main` requires a pull request and a passing build
