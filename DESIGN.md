# Design (inspired by GitHub)

- Everything lives in `apps/web/src/shared/design/`: `tokens.css` (colors, fonts), `base.css` (shared classes), `chart.ts`
- Content goes in a `card` (1px border, 12px radius)
- Lists use `rows`, history uses `timeline` (in the activity module)
- Secondary text: `muted`. Links: `link`
- Bars: `--bar`, `--bar-active` on touch, no outline
- Primary button: class `primary` (`--primary`)
- No hard-coded color outside `shared/design/`: use a token (checked by `architecture.test.ts`)
