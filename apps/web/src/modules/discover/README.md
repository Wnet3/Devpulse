# discover

The directory of requests (`/discover`, open to everyone) and your own request (`/discover/profile`): publish, edit, leave.

- `Discover.tsx`: chooses between the two pages. Signed out, `/discover/profile` shows the sign-in panel of the `auth` module
- `Directory.tsx`: the list, the filters, and your request beside it on a wide screen
- `FilterBar.tsx`, `filters.ts`: "Who do you want to meet?" asks for the people who answer it (a mentor: people who want to mentor), with the same pairs as the score
- `useDirectory.ts`: loads the pages; starts again when the filters or the account change
- `PersonCard.tsx`, `reasons.ts`: one request, with the score and its reasons written in the reader's language
- `ContactButton.tsx`: the server counts the contact and gives the GitHub page to open
- `MyRequest.tsx`: your request beside the list
- `JoinForm.tsx`: joining and editing are the same form; joining also asks to agree to show the profile publicly, under the terms (`/terms`, `/privacy`, module `legal`). Signing in has its own acceptance, before anything is collected
- `GithubPanel.tsx`: the GitHub snapshot the server took (repositories, languages, pinned), read-only
- `form.ts`: the form logic without any screen: required choices, topic cleaning (same rules as the API), body to send
- `api.ts`: the only file that calls our API. The address comes from `VITE_API_URL`; without it the site works and Discover is left out of the menu
- The choices (what to look for, levels, availabilities, suggested topics) come from `GET /discover/options`: the API decides, the form follows. Their labels are in `text.ts`

## Running it locally

In `apps/web/.env` (not committed): `VITE_API_URL=http://localhost:3000`, next to the two `VITE_SUPABASE_*` values. In `apps/api/.env`: `CORS_ORIGINS=http://localhost:5173`. Then `npm run dev:api` and `npm run dev`.
