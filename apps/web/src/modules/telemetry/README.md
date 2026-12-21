# telemetry

How the site is used, reported to our own API (`POST /telemetry`) to improve it. Nothing goes to a third party.

- **Consent first.** `grantConsent()` is called when the box of the sign-in panel is ticked (and again when someone joins). Until then every call to `track` does nothing: nothing is kept, nothing is sent. `revokeConsent()` (box unticked) stops it, empties what was waiting and forgets the identifier
- **What is sent** is decided by the whitelist in `apps/api/src/modules/telemetry/events.ts`; `tracker.ts` mirrors it as types. A new event is added in both, with a test, and the privacy policy (`modules/legal/text.ts`) is updated in the same change
- **Visitor** = a random identifier made in this browser (`consent.ts`). A **visit** ends after 30 minutes without activity (`tracker.ts`)
- **Device** is read from the browser description (`agent.ts`): only families are sent (mobile, Android 14, Chrome 131). The description itself never leaves the browser. The referrer is reduced to its host (`clean.ts`)
- **Pages** are reduced to the page, never a person: `/u/someone` is sent as `/u/:login` (`path.ts`)
- **Errors** lose their addresses and e-mails (`clean.ts`) and are capped at 10 per page
- Events travel together, every few seconds and when the page is left (`keepalive`). If the network fails the group is dropped: measuring never gets in the way
- Only `api.ts` calls the network. Without `VITE_API_URL` nothing runs

```ts
import { track } from '../telemetry'
track({ name: 'join_step', props: { step: 'level' } })
```
