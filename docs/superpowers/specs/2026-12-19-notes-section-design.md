# Notes section: Reference layout with a symptom finder

Template "A plus D's finder", chosen by Dr Rajan on 19 Dec 2026. Status: approved 19 Dec 2026.

## Why
His study notes are long (4,000–7,400 words, up to 97 references) and a page has no contents list, so a reader can only scroll. Medical students come to look one thing up as often as to read from the top, and they often start from a symptom, not a diagnosis.

## Goals
- Find a note by name, by specialty or by symptom in a few seconds.
- Move around a long note, and check any claim's source, without losing your place.
- Keep the site's look: black, the red line, the real brain scan, the same three typefaces.

## Not goals, and what would make it fail
- No change to clinical wording, figures, doses or references.
- No accounts, saved progress, scores or tracking, and no new packages.
- It must not read as a diagnostic tool or as peer-reviewed work.

## Approaches
- A Reference, B Atlas, C Revision, D Bedside, E Journal, F One-page card. Picked: A, with D's finder.
- D in full would mean reordering and re-checking all 25 notes. The finder alone needs only a few symptom entries per note.

## The list page (stays at /writing/, under the brain scan)
1. **Find a note**: one box that filters as you type, over titles, other names for the condition (aliases) and symptoms.
2. **What are you seeing?** A list of symptoms. Each opens the right *section* of the note, not just its top. One symptom may lead to more than one note. Under it: "These lead to my notes on possible causes. They are not a full differential."
3. **By specialty**, as now, with a reading time on each note.
Only signed-off notes appear, so each symptom arrives with its note. Without JavaScript the box is hidden and both lists still work.

### Finder entries for the first seven (each is already described in the note)
| Symptom | Note |
|---|---|
| Sudden, severe headache | Subarachnoid hemorrhage |
| Droopy eyelid with a dilated pupil | Subarachnoid hemorrhage; Brain-stem and cranial nerves |
| Headache with drowsiness, with or without fever | Brain abscess |
| Back pain with fever or leg weakness | Brain abscess (spinal epidural abscess); Spinal tumors |
| Back pain that is worse lying down | Spinal tumors |
| A new seizure | AVM; Brain abscess |
| Bulging, pulsating eye | AVM (carotid-cavernous fistula) |
| Weakness of one side of the face | Brain-stem and cranial nerves |
| Electric-shock pain in the face | Brain-stem and cranial nerves |
| Face affected on one side, limbs on the other | Brain-stem and cranial nerves |
| Trouble walking, with memory or bladder problems | Hydrocephalus |
| Headache and vomiting in someone with a shunt | Hydrocephalus |
| A blow to the head | Brain injury |
| Drowsy or confused in the weeks after a minor fall | Brain injury (chronic subdural) |

## A note page
1. Title, summary, date checked, reading time, and the "for learning, not clinical decisions" line.
2. **Contents** beside the text on a wide screen, marking where you are; a Contents button on a phone. Main headings only; the subheadings of the current part open under it.
3. One text column, about 70 characters wide. Wide tables scroll sideways on a phone. Red boxes only for danger and warning.
4. **Sources on demand.** Pressing a reference number shows that source beside the text, or at the foot of a phone screen. (Changed from the sketch: some paragraphs carry several references, so showing them all in the margin would be a wall of text.) The full list stays at the end.
5. **Test yourself**: all of a note's questions together near the end, answers hidden. Today they are scattered through some notes.
6. Sources and credits, related notes, and a small "Cite this note" line (author, title, month checked, address), with the words "study notes, not peer-reviewed".

## How it is made (my calls)
- `scripts/notes/publish.py` gathers the questions and writes the aliases into each note's front matter. The finder entries live in one file in the repo, `src/content/finder.json`.
- Contents, reading time and sections come from the page's own headings at build time. One small script handles search, the contents marker and the source panel.
- Reading time: words without references, at 200 a minute.
- Everything works by keyboard and with a screen reader, and moves nothing for visitors who ask for reduced motion.
- A build check stops a finder entry that points at a section which no longer exists.

## Order of work
Private preview with the seven real notes, he judges it, then the notes go live. The other 18 drop into the same template as each one finishes.
