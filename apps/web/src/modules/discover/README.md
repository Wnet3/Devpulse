# discover

Your Discover profile: join the directory, edit your profile, leave. The directory itself (cards, filters) comes next to it.

- `Discover.tsx`: the page (`/discover`). Signed out: the sign-in panel of the `auth` module (what we receive, the terms to accept, then the button). Signed in: loads the options and your profile from the API
- `JoinForm.tsx`: joining and editing are the same form; joining also asks to agree to show the profile publicly, under the terms (`/terms`, `/privacy`, module `legal`). Signing in has its own acceptance, before anything is collected
- `GithubPanel.tsx`: the GitHub snapshot the server took (repositories, languages, pinned), read-only
- `form.ts`: the form logic without any screen: required choices, topic cleaning (same rules as the API), body to send
- `api.ts`: the only file that calls our API. The address comes from `VITE_API_URL`; without it the site works and Discover is left out of the menu
- The choices (what to look for, levels, availabilities, suggested topics) come from `GET /discover/options`: the API decides, the form follows. Their labels are in `text.ts`

## Running it locally

In `apps/web/.env` (not committed): `VITE_API_URL=http://localhost:3000`, next to the two `VITE_SUPABASE_*` values. In `apps/api/.env`: `CORS_ORIGINS=http://localhost:5173`. Then `npm run dev:api` and `npm run dev`.
