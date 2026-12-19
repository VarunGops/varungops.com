# Notes section build plan
**Goal:** the approved design in `../specs/2026-12-19-notes-section-design.md`, as a private preview with seven real notes. **Method:** inline, tests first, uncommitted until Dr Rajan has judged the preview.

1. **Converter** (`scripts/notes/publish.py`): `gather_questions(text)` moves every question to one "Test yourself" before the sources; `link_dois(text)` links each DOI in a source; aliases go into the front matter. Tests: `test_publish.py`.
2. **Helpers** (`src/lib/notes.js`): `plain(s)` (search spelling: haem/hem, tumour/tumor), `minutes(body)`, `contents(headings)`, `finderFor(finder, notes)` (throws on a missing section), `cite(note)`. Tests: `tests/unit/notes.test.js`.
3. **Finder** (`src/content/finder.json`, in the repo so it has a history; the design said notes-review) and the list page (`src/components/side/Writing.astro`).
4. **Note page** (`src/layouts/Note.astro`, `src/pages/notes/[slug].astro`) and its script (`src/client/notes.js`): contents marker, source panel, search.
5. **Checks** (`tests/e2e/notes.spec.js`): search, finder links land on their section, contents marker, source panel by mouse and keyboard, phone layout, no script.

**Most likely to bite:** British spelling typed in search; a symptom whose note is still a draft; a heading renamed later; a long source on a small phone; a reader with no JavaScript.
