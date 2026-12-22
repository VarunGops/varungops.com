import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { PAGES, LISTS, SURGEONS, cleanTitle, pickPapers, loadPage, termsFor } from '../../src/lib/world.js';
import { STOPS } from '../../src/lib/stops.js';

const now = Date.parse('2026-12-22T12:00:00Z');
const paper = (o = {}) => ({ doi: '10.1/x' + Math.random(), title: 'A trial of something', journalTitle: 'Lancet', firstPublicationDate: '2026-03-01', citedByCount: 5, isOpenAccess: 'N', ...o });

describe('worldwide headlines', () => {
  it('covers the home page and every section', () => {
    for (const k of ['home', ...STOPS.map(s => s.id)]) { expect(PAGES[k], k).toBeTruthy(); for (const id of [...PAGES[k].left, ...PAGES[k].right]) expect(LISTS[id], id).toBeTruthy(); }
  });
  it('knows the topic of every published note', () => {
    for (const f of readdirSync('src/content/notes').filter(f => f.endsWith('.md'))) {
      const s = readFileSync('src/content/notes/' + f, 'utf8');
      if (!/^draft: true/m.test(s)) expect(termsFor(f.replace('.md', '')), f).toBeTruthy();
    }
  });
  it('never limits a list to one country', () => {
    expect(JSON.stringify(LISTS)).not.toMatch(/United Kingdom|\bUK\b|NICE|MHRA/);
  });
  it('turns marked-up titles into plain text', () => {
    expect(cleanTitle('Effect of &lt;i&gt;TREM2&lt;/i&gt; &amp;amp; CD4<sup>+</sup> cells.')).toBe('Effect of TREM2 & CD4+ cells');
    expect(cleanTitle('<script>alert(1)</script>Safe')).not.toMatch(/[<>]/);
  });
  it('keeps the most cited, leaves out letters, corrections and future dates, and at most three from one journal', () => {
    const r = [paper({ title: 'Low', citedByCount: 1 }), paper({ title: 'High', citedByCount: 90 }), paper({ title: 'Correction to: High', citedByCount: 99 }), paper({ title: 'Reply', citedByCount: 99 }),
      paper({ title: 'Later', firstPublicationDate: '2027-02-01', citedByCount: 99 }), paper({ title: 'No link', doi: null, citedByCount: 99 }), paper({ title: 'C' }), paper({ title: 'D' })];
    const out = pickPapers(r, { sort: 'cited' }, now);
    expect(out[0]).toMatchObject({ t: 'High', meta: 'Lancet · cited 90 times' });
    expect(out.map(i => i.t)).toEqual(['High', 'C', 'D']);
    expect(out.every(i => i.u.startsWith('https://doi.org/'))).toBe(true);
  });
  it('sorts the newest lists by date and shows the date', () => {
    const out = pickPapers([paper({ title: 'Old', firstPublicationDate: '2026-11-02' }), paper({ title: 'New', firstPublicationDate: '2026-12-18' })], { sort: 'new' }, now);
    expect(out[0]).toMatchObject({ t: 'New', meta: 'Lancet · 18 Dec 2026' });
  });
  it('one failing source leaves its list empty and keeps the other', async () => {
    const fetch = async u => { if (/JAMA%20Surg|JAMA\+Surg/.test(u)) throw new Error('down'); return { ok: true, json: async () => ({ resultList: { result: [paper({ title: 'One' }), paper({ title: 'Two', journalTitle: 'JAMA' })] } }) }; };
    const d = await loadPage('clinical-experience', { fetch, now });
    expect(d.left[0]).toBeNull(); expect(d.right[0].items.length).toBeGreaterThan(5);
  });
  it('does not repeat a paper on the other side', async () => {
    const same = [paper({ doi: '10.1/a', title: 'Same' }), paper({ doi: '10.1/b', title: 'Other' })];
    const d = await loadPage('research', { fetch: async () => ({ ok: true, json: async () => ({ resultList: { result: same } }) }), now });
    const all = [...d.left[0].items, ...(d.right[0]?.items ?? [])].map(i => i.u);
    expect(new Set(all).size).toBe(all.length);
  });
  it('asks for every word of a topic, not any one of them', async () => {
    const asked = []; await loadPage('notes/arteriovenous-malformations-and-other-vascular-malformations', { fetch: async u => { asked.push(decodeURIComponent(u)); throw new Error('stop'); }, now });
    expect(asked[0]).toContain('(TITLE:arteriovenous AND TITLE:malformation*)'); expect(asked[0]).not.toMatch(/TITLE:\w+ \w+\*/);
  });
  it('refuses a page it does not know', async () => { expect(await loadPage('nope', { fetch, now })).toBeNull(); expect(await loadPage('__proto__', { fetch, now })).toBeNull(); });
  it('names surgeons from every continent they work on, each with a link', () => {
    expect(SURGEONS.length).toBeGreaterThan(12);
    for (const s of SURGEONS) { expect(s.u).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//); expect(s.t && s.more && s.meta).toBeTruthy(); }
  });
});
