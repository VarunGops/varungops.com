# Live side sections: design (awaiting Dr Rajan's yes)

**Why:** the left and right of every page are empty and still. He wants something that updates itself, with no input from anyone, for students, doctors and surgeons. **International, never UK-only, and "globally deemed amazing" (his words, 22 Dec):** ranked by worldwide standing, across all of medicine and surgery, with extra weight on the brain. Great people and technology as well as papers.

**What a visitor sees:** two slim lists beside the text, matched to the page. Each has a name, a count, a trend line of real papers per week, and two or three headlines with journal, age and link. One headline at a time dissolves into the next every 6.5 s. It waits while pointed at or focused, and never moves when reduced motion is on.

| Page | Left | Right |
|---|---|---|
| Home | kept apart from his introductions (see Home page below) | |
| About | Medicine this year | Great minds in medicine (Nobel laureates, seven a day) |
| Now | Technology that could change care | First of their kind (new device types, US FDA De Novo) |
| Clinical Experience | The best of surgery | Great surgeons (winners of the Lasker, Lister, Gairdner and Cushing prizes) |
| Research | Brain and nerve | Landmark trials |
| Teaching | Guidelines the world uses | How doctors learn |
| Writing | Free to read reviews | How the brain works |
| Life | Music, sport, language | Great minds in medicine |
| Collaborate | Trials recruiting worldwide | New in the top journals |
| Each study note | his contents list stays | Most cited on its topic (five years), and newest worldwide |

Paper lists are the most cited of the past year from named leading journals, with a bar showing citations against the top paper.
**People are the one list checked by hand:** he approves the names once (add pioneers outside Europe and North America, whom these prizes under-represent; leave out laureates with serious misconduct); after that it rotates by itself.

Narrow laptops show one list; phones show them after the text.

**Sources:** Europe PMC REST (worldwide PubMed records; title, journal, date, citations, link only, never abstracts); Nobel Prize API; Wikidata (prizes); openFDA; ClinicalTrials.gov v2. Dropped: MHRA alerts and UK-only trials (too local), NINDS news (nothing since February 2026).

**Rules for what appears:** a fixed list of named peer-reviewed journals; no preprints, letters, editorials, corrections or retracted papers; at most three per journal; a trend line only when every paper is counted. The words "Chosen automatically… Not reviewed or endorsed by me" stay on every page.

**Approaches considered**
1. *A small helper on Vercel that fetches, filters and keeps a copy for six hours* (**recommended**): updates itself, no commits; visitors never contact third parties; if a source is down the last good copy shows. To prove first on a Vercel preview: a root /api function beside this static Astro build.
2. *The visitor's browser asks the sources directly*: simplest, but sends every visitor's address to them, and the prize lookup takes about 11 seconds.
3. *A daily GitHub job that commits a data file*: robust, but lands commits on main, so he would have to pull before each push.

**If a list has nothing or fails:** it disappears; the page is unchanged.
**Not in scope:** summaries written by AI, comments, sign-ups.

## Home page (22 Dec, his feedback: beside his introductions the lists read as his own work)
Nothing sits beside an introduction any more. Every list, on every page, is in a grey framed panel titled "World of medicine". Home lists use one sand colour, never his red, and end "Other people's work, chosen automatically". Three layouts mocked, his choice pending:
- **A, both sides:** papers left, people and inventions right, from 1,660 px wide; a side tab from 821 to 1,659 px; one band on phones.
- **B, one band (recommended):** a single section after his last introduction, the same on every screen.
- **C, side tab:** closed until clicked, on every screen.

## Second round (22 Dec): he rejected A, B and C; wants it better incorporated, working on wide and narrow screens
Mock-ups at `/?live=1|2|3`, same behaviour from 375 to 1800 px, sand colour, no boxes:
1. **The current (recommended):** headlines travel along a curved nerve fibre that runs edge to edge and crosses the spine, in the gaps between his sections (three on the home page), under the art and at the foot of each section page, and at the end of each note. Waits on hover and focus, Pause button, swipe on phones, still under reduced motion.
2. **Signals:** nerve endings branch off the spine beside each introduction (below it on phones); a dot opens one item when pointed at or tapped. Home page only.
3. **Pulse line:** one heartbeat line fixed at the foot of every page; opens into the full lists.
Option 1 or 3 replaces the side panels on every page.

## Chosen, 22 Dec 2026: "Reaching in from the edges" (built)

Four real H01 neurons (cells 1930502394, 4582188328, 4188575291, 3955003482) reach in from the left and right edges. A pulse runs to one tip and a headline opens there; another tip takes its turn every nine seconds. It waits on hover, keyboard focus and Pause; any tip can be pressed; still under reduced motion.

- **Home:** three pairs, in the gaps after every second section. Never beside an introduction.
- **Section pages and articles:** a pair stays in both margins at 1360 px and wider; below that it closes the page.
- **Study notes:** a pair under the note, since the contents list and sources use both margins.
- **Color:** sand, never the site's red. Every pair says "World of medicine. Other people's work, chosen automatically."
- **Refresh:** `/api/world/?page=...` on Vercel, kept six hours. The copy built into each page (`src/data/world.json`, refreshed with `npm run world`) shows until it answers, or if it never does.
- **People:** 18 surgeons from 16 countries, checked by hand; Nobel laureates in medicine from 1950, without Gajdusek, Watson and Forssmann.
- **Unproven until deployed:** the Vercel function itself. It runs under Node in the preview (`LIVE=1`).
