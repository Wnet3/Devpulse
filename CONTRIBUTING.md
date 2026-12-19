# Contributing to DevPulse

Thank you for helping improve DevPulse. This guide explains how to propose changes.

## Ways to contribute

- Report a bug or suggest a feature through an issue
- Improve documentation or translations
- Submit a pull request

For large changes, open an issue first so we can agree on the approach.

## Development setup

Requirements: Node.js 24 or later, and Git.

~~~bash
npm ci
npm run dev
npm test
npm run build
~~~

Statistics need the Vercel function and a token, so they are unavailable locally.
Sign-in is optional locally: copy `apps/web/.env.example` to `apps/web/.env` and fill in the two public Supabase values.
On Termux (Android), use `npx vite build apps/web`; CI checks the types.
The backend (`apps/api`) has its own setup: see `apps/api/README.md`.

## Workflow

1. Fork the repository.
2. Create a branch from `main`: `feat/...`, `fix/...` or `docs/...`.
3. Keep each pull request focused on one change.
4. Write clear commit messages, such as `Add account comparison`.
5. Open a pull request. All checks must pass before merging.

## Standards

- Architecture: see [ARCHITECTURE.md](ARCHITECTURE.md). Import modules only through `index.ts`.
- Design: see [DESIGN.md](DESIGN.md).
- Text: provide English and French in the module's own `text.ts` (shared words are in `apps/web/src/shared/i18n/common.ts`).
- Tests: add them for new logic.
- Secrets: never commit tokens or keys.

## Security

Do not open public issues for vulnerabilities. See [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your work is licensed under the MIT License.
