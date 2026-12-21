# telemetry

How the site is used, reported to our own API to improve it. Nothing goes to a third party. There are two kinds of measuring, and a visitor is always in exactly one of them.

**Detailed** (`POST /telemetry`): for people who ticked the box of the sign-in panel (`grantConsent()`).
- A random visitor identifier is kept in the browser. A visit ends after 30 minutes without activity
- Linked to the account when signed in: pages, loading, errors, the steps of the sign-in and the join form, device, language, time zone, referrer
- `revokeConsent()` (box unticked) stops it, empties what was waiting and forgets the identifier

**Anonymous** (`POST /telemetry/anonymous`): for everyone else, unless they turned it off (`MeasurementChoice`, at the bottom of the privacy policy).
- The visit is a random number held in memory: it disappears when the page is closed or reloaded. Nothing is stored on the device except the choice to refuse (`dp.optout`)
- No account, no time zone, no sign-in step. `anonymous.ts` is the list of what may be reported
- The API stores it in its own tables (`private.anonymous_*`), which have no column for an account

**Both** report how pages are read: page views, time on page (only while the tab is visible), how far down (25, 50, 75, 100), what is pressed, loading speed, errors.

- **Name what is pressed** with `data-track="short-code"` on a button or a link (lowercase letters, digits, `-` and `_`, 40 at most). It is the only way something becomes an `interaction`; what was typed or read is never sent. Take the same care as for any event: a name is public code
- **What is sent** is decided by the whitelist in `apps/api/src/modules/telemetry/events.ts`; `tracker.ts` mirrors it as types. A new event is added in both, with a test, and the privacy policy (`modules/legal/text.ts`) is updated in the same change
- **Device** is read from the browser description (`agent.ts`): only families are sent (mobile, Android 14, Chrome 131). The description itself never leaves the browser. The referrer is reduced to its host (`clean.ts`)
- **Pages** are reduced to the page, never a person: `/u/someone` is sent as `/u/:login` (`path.ts`)
- **Errors** lose their addresses and e-mails (`clean.ts`) and are capped at 10 per page
- Events travel together, every few seconds and when the page is left (`keepalive`). If the network fails the group is dropped: measuring never gets in the way
- Only `api.ts` calls the network. Without `VITE_API_URL` nothing runs

```tsx
<button data-track="compare-run">Compare</button>
```
```ts
import { track } from '../telemetry'
track({ name: 'join_step', props: { step: 'level' } })
```
