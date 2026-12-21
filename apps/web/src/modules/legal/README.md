# legal

The terms of use and the privacy policy, in English and French (`/terms`, `/privacy`).

- The text lives in `text.ts`. Each document is a list of sections (heading, paragraphs, optional list)
- `termsVersion` is the version people accept when they join. It must match `TERMS_VERSION` in `apps/api/src/modules/discover/discover.service.ts`; change both together, whenever the meaning of the text changes
- The text is a **draft**, not reviewed by a lawyer. It must describe what the code really does: when a feature collects something new, update the policy in the same change
