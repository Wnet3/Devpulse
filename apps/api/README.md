# DevPulse API

NestJS backend. It follows the same module structure as the website.

```
src/
  main.ts          starts the server
  app.module.ts    the only list of modules
  config/          reads and checks the environment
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

## Commands

From the repository root:

```
npm run dev:api        # starts on http://localhost:3000
npm test               # all tests
npm run build          # type check + bundle to apps/api/dist/main.cjs
```

Check it works: `curl http://localhost:3000/health` answers `{"status":"ok"}`.
