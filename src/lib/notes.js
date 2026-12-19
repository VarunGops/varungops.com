// What the notes pages work out from a note: its reading time, contents, citation, and the symptoms that lead to it.
import { monthYear } from './dates.js';

// Search reads British and American spellings as one: haemorrhage/hemorrhage, tumour/tumor, oedema/edema, ischaemia/ischemia.
export const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/haem/g, 'hem').replace(/aemia/g, 'emia').replace(/paed/g, 'ped').replace(/oedem/g, 'edem')
  .replace(/oe(?=soph)/g, 'e').replace(/tumour/g, 'tumor').replace(/[^a-z0-9]+/g, ' ').trim();

export function minutes(body) {
  const text = body.replace(/^\[\^\d+\]:.*$/gm, '').replace(/<figure[\s\S]*?<\/figure>/g, '').replace(/\[\^\d+\]|<[^>]+>|[|*#>_]/g, ' ').replace(/(^|\s)[-:]+(?=\s)/g, ' ');
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}

export function contents(headings) {
  const out = [];
  for (const { depth, slug, text } of headings) {
    if (slug.startsWith('footnote-label')) continue;
    if (depth === 2) out.push({ slug, text, under: [] });
    else if (depth === 3 && out.length) out.at(-1).under.push({ slug, text });
  }
  return out;
}

const same = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").trim();
export function finderFor(finder, notes) {
  return finder.map(({ symptom, to }) => ({ symptom, to: to.flatMap(({ note, label, section }) => {
    const n = notes.find(n => n.id === note);
    if (!n) return [];                                                                  // not published yet
    const h = n.headings.find(h => same(h.text) === same(section));
    if (!h) throw new Error(`src/content/finder.json: "${symptom}" points at "${section}", which is not a heading in ${note}`);
    return [{ label, href: `/notes/${note}/#${h.slug}` }];
  }) })).filter(s => s.to.length);
}

// A note's sources and its numbered references, in one section that stays closed until someone opens it.
export function foldSources(html) {
  const notes = html.match(/<section data-footnotes[\s\S]*?<\/section>/)?.[0] ?? '';
  let rest = notes ? html.replace(notes, '') : html;
  const part = rest.match(/<h2 id="sources-and-credits"[^>]*>[\s\S]*?(?=<h2[ >]|$)/)?.[0] ?? '';
  if (!notes && !part) return html;
  const n = (notes.match(/<li id="user-content-fn-/g) ?? []).length, count = n ? `<span>${n} reference${n === 1 ? '' : 's'}</span>` : '';
  const heading = part.match(/^<h2[\s\S]*?<\/h2>/)?.[0] ?? '<h2 id="references">References</h2>';
  const fold = `<details class="fold" data-sources><summary>${heading}${count}</summary>${part.replace(/^<h2[\s\S]*?<\/h2>/, '')}${notes}</details>`;
  return part ? rest.replace(part, () => fold) : rest + fold;
}

export const cite = ({ title, checked, id }) => `Gopal Rajan V. ${title}. Study notes, not peer-reviewed. Checked ${monthYear(checked)}. varungops.com/notes/${id}/`;
