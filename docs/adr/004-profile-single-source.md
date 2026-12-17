# ADR 004: One Profile Source, Job History Only in the Resume

## Status
Accepted (2026-12-12)

## Context
The bio, current title and employer were written out separately in five places: the page meta description, the JSON-LD Person, `public/llms.txt`, the WebMCP `shareProfile` payload and a Storybook fixture. After a job change they all went stale together, and each had to be found by hand.

They also led with a past employer's job title. Search engines and AI answer engines quote the first sentence of the description and of `llms.txt`, so that sentence should say what value Kathryn brings, matching the LinkedIn profile, not an internal title.

## Decision
- `src/lib/profile.ts` (`PROFILE`) is the one source for the bio, the short page description (`summary`, at most 160 characters), the `knowsAbout` topics, current title (`Principal & AI Engineer`) and organization (Data Design Dimension). `Base.astro` and the WebMCP tools import it; JSON-LD `worksFor` points at the DADEDA Organization node.
- Dated job history (past titles, start and end months) lives only in the resume PDF. The site keeps at most one undated "Previously" line in `llms.txt`, linking to the resume.
- `tests/profile-drift.test.ts` fails when:
  - `llms.txt` (static, so it cannot import) does not open with `PROFILE.bio` word for word or misstates the role;
  - `Base.astro` stops reading from `PROFILE`;
  - the bio text is copied anywhere besides `llms.txt`;
  - any file in `src/` or `public/` names a title in `RETIRED_TITLES` or an employment date range such as "May 2022 – Jan 2026".

## Consequences
- A title or bio change is one edit in `profile.ts` plus the `llms.txt` quote, and the test says if the second was missed.
- When a role ends, add its title to `RETIRED_TITLES`.
- Positioning leads with current focus (AI engineering, agents, evals). Data visualization and design stay out of the bio and summary and sit last in `knowsAbout` and the `llms.txt` expertise list; their cards show that work.
- Project cards may still name the employer where the work was made (for example "demoed by Fantasy"); that is provenance, not job history.

## Follow-up (queued)
1. **Generate `llms.txt` from `PROFILE`** with an Astro endpoint (`src/pages/llms.txt.ts`), removing the last hand-copied bio. Keep the drift test as a check on the built output.
2. **Resume check.** Extract the resume PDF's text in CI (for example with `pdf-parse`) and test that its DADEDA entry and headline match `PROFILE`. Today the resume calls the DADEDA role "Principal, creative technology studio" and the headline "Creative technologist + AI engineer"; decide whether those should read "Principal & AI Engineer".
3. **LinkedIn check.** LinkedIn has no public API for reading a profile, so record `PROFILE.verified = { linkedIn, resume }` dates and add a test that warns (not fails) when either is over 90 days old, as a reminder to compare by hand.
4. **Built-output e2e check.** Parse the JSON-LD on the built homepage in Playwright and compare it with `PROFILE`, so a template change cannot bypass the source check.
