# Edge neurons: worldwide headlines carried by real nerve branches

**Goal:** real human neurons reach in from both edges of every page; as the visitor scrolls, a pulse runs to a tip and a headline from the world of medicine opens there. The headlines refresh by themselves.
**Spec:** docs/superpowers/specs/2026-12-22-live-side-sections-design.md (his pick, 22 Dec: "Reaching in from the edges"). Inline execution.

## Constraints
- Real shapes only: H01 proofread cells (CC BY 4.0), turned and pruned, nothing added. Credited on the credits page.
- International and excellent, never UK-only. Titles, journal, date, citations and link only; never abstracts.
- Sand #e3cfa0, never his red. Never beside an introduction on the home page: only in gaps between sections.
- Works from 320 px to very wide. Keyboard, touch, reduced motion. No sideways scrolling.
- If the refresh fails, the last saved headlines show. Nothing may break the page or the build.

## Tasks
1. `prep/prep_edges.py <swc_dir> <out.json>` -> `public/data/edges.json`: `[{id, paths:[[width,d]], tips:[{x,y,d}]}]`, soma at 0,0, reach 1000, +x into the page. Test: `prep/test_prep_edges.py`.
2. `src/lib/world.js`: `PAGES`, `LISTS`, `cleanTitle(s)`, `pickPapers(results, list, today)`, `loadPage(key, {fetch, now, saved})` -> `{left:[lists], right:[lists]}`; item `{t, meta, more?, u}`. Test: `tests/unit/world.test.js` (stub fetch: filtering, max 3 per journal, https links only, a failing source falls back to saved).
3. `api/world.js`: `GET` -> JSON, cached six hours, 404 for unknown page. `scripts/save-world.mjs` -> `public/data/world.json` (the saved copy). Test: `tests/unit/world-api.test.js`.
4. `src/components/World.astro` + `src/stage/world.js` + CSS: a `.world` block with a left and a right arm; fires when it passes the marker; tips are buttons; one caption per arm.
5. Home (three gaps), section pages (top, middle, end), notes (right side when wide, end when narrow). Credits, check-dist.
6. `tests/e2e/world.spec.js` desktop and phone; full suites; frame times; pictures.

## Review focus
API missing or slow; empty list; very long title; tip near another tip on a phone; page shorter than its arms; reduced motion.
