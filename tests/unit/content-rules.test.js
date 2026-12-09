import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const walk = d => !existsSync(d) ? [] : readdirSync(d).flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith('.md') ? [join(d, f)] : []);
const files = walk('src/content').filter(f => !f.includes('/notes/')),   // his study notes are checked by their own review, not these page rules
      text = files.map(f => readFileSync(f, 'utf8')).join('\n');
const bodies = files.map(f => readFileSync(f, 'utf8').replace(/^---[\s\S]*?---/, '')).join('\n');   // dates and the DOI live in front matter
const comps = !existsSync('src/components') ? [] : readdirSync('src/components').filter(f => f.endsWith('.astro')).map(f => readFileSync(join('src/components', f), 'utf8')).join('\n');
describe('content rules', () => {
  it('holds the copy written into components to the same rules', () => {
    expect(comps.length).toBeGreaterThan(0);
    expect(comps).not.toMatch(/\bvisa\b|sponsorship|right to work|fellow|craniosynostosis|deprivation|Alder Hey/i);
    expect(comps).not.toMatch(/\b(passionate|dedicated|genuinely|truly|delighted|leverage|robust|pivotal)\b/i);
    expect(comps).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  });
  it('has all the content files', () => { expect(files.length).toBe(22); });
  it('never carries a phone number', () => { expect(bodies).not.toMatch(/\+?\d[\d ()-]{8,}\d/); });
  it('carries one email address only, the Outlook one', () => { expect([...new Set(text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g))]).toEqual(['drvarungopal@outlook.com']); });
  it('describes all five clinical posts, in his words', () => { const ex = walk('src/content/experience').map(f => readFileSync(f, 'utf8')); expect(ex.length).toBe(5); expect(ex.every(t => /described: true/.test(t) && t.replace(/^---[\s\S]*?---/, '').trim().length > 0)).toBe(true); });
  it('never mentions visa status or sponsorship', () => { expect(text).not.toMatch(/\bvisa\b|sponsorship|right to work/i); });
  it('never calls the Walton Centre post a fellowship', () => { expect(text).not.toMatch(/fellow/i); });
  it('keeps the MRes project’s host centre off the site', () => { expect(text).not.toMatch(/Alder Hey/i); });   // the project's topic is public from 9 Dec 2026, at his request
  // the banned phrases bind the copy written into components (above); the page words are his own, from 9 Dec 2026
});
