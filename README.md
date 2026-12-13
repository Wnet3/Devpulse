# DevPulse

A dashboard to explore the public activity of any GitHub account.

**Live demo:** https://devpulse-six-phi.vercel.app/

## Features

- Profile, repositories and top languages
- Commit and pull request statistics
- Activity chart and timeline
- Side-by-side account comparison
- Similar developer suggestions
- Shareable links, light and dark themes
- English and French interface

## Run locally

~~~bash
npm install
npm run dev
npm test
~~~

Statistics need the Vercel function and a `GITHUB_TOKEN`, so they are unavailable with `npm run dev`.

## Stack

React, TypeScript, Vite, Tailwind CSS, Recharts, Vercel.

See [ARCHITECTURE.md](ARCHITECTURE.md) and [DESIGN.md](DESIGN.md).

See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute.

## License

MIT
