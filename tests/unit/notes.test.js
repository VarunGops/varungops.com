import { describe, it, expect } from 'vitest';
import { plain, minutes, contents, finderFor, cite, foldSources } from '../../src/lib/notes.js';

describe('search spelling', () => {
  it('reads British and American spellings, accents and case as one', () => {
    expect(plain('Haemorrhage')).toBe(plain('hemorrhage'));
    expect(plain('Spinal Tumours')).toBe(plain('spinal tumors'));
    expect(plain('Oedema, ischaemia')).toBe(plain('edema  ischemia'));
    expect(plain('Guillain-Barré')).toBe('guillain barre');
  });
});
describe('reading time', () => {
  it('counts words at 200 a minute and leaves out references, tables marks and figure code', () => {
    expect(minutes('word '.repeat(1000) + '\n\n[^1]: ' + 'ref '.repeat(900))).toBe(5);
    expect(minutes('word '.repeat(1000) + '<figure class="flow">' + 'x '.repeat(900) + '</figure>')).toBe(5);
    expect(minutes('short')).toBe(1);
  });
});
describe('contents', () => {
  it('nests subheadings and leaves out the hidden footnotes heading', () => {
    expect(contents([{ depth: 2, slug: 'a', text: 'A' }, { depth: 3, slug: 'b', text: 'B' }, { depth: 2, slug: 'footnote-label', text: 'Footnotes' }]))
      .toEqual([{ slug: 'a', text: 'A', under: [{ slug: 'b', text: 'B' }] }]);
  });
});
describe('the finder', () => {
  const finder = [{ symptom: 'Headache', to: [{ note: 'sah', label: 'SAH', section: 'The "big" one' }, { note: 'draft', label: 'D', section: 'X' }] }, { symptom: 'Cough', to: [{ note: 'draft', label: 'D', section: 'X' }] }];
  const notes = [{ id: 'sah', headings: [{ depth: 2, slug: 'the-big-one', text: 'The “big” one' }] }];
  it('links to the section, and leaves out notes that are not published', () => {
    expect(finderFor(finder, notes)).toEqual([{ symptom: 'Headache', to: [{ label: 'SAH', href: '/notes/sah/#the-big-one' }] }]);
  });
  it('stops the build when a section no longer exists', () => {
    expect(() => finderFor([{ symptom: 'Headache', to: [{ note: 'sah', label: 'SAH', section: 'Gone' }] }], notes)).toThrow(/Gone/);
  });
});
it('the citation says what the note is', () => {
  expect(cite({ title: 'T', checked: '2026-12', id: 'x' })).toBe('Gopal Rajan V. T. Study notes, not peer-reviewed. Checked December 2026. varungops.com/notes/x/');
});
describe('the sources are folded away', () => {
  const html = '<h2 id="one">One</h2><p>x</p>\n<h2 id="sources-and-credits">Sources and credits</h2>\n<ul><li>Book</li></ul>\n<h2 id="see-also">See also</h2><p>y</p>\n<section data-footnotes class="footnotes"><h2 class="sr-only" id="footnote-label">Footnotes</h2><ol><li id="user-content-fn-1">A</li><li id="user-content-fn-2">B</li></ol></section>';
  it('puts the sources and the numbered references in one closed section, with the count on it', () => {
    const out = foldSources(html), fold = out.match(/<details class="fold"[\s\S]*<\/details>/)[0];
    expect(fold).not.toMatch(/<details[^>]*\bopen\b/);
    expect(fold).toContain('<summary><h2 id="sources-and-credits">Sources and credits</h2><span>2 references</span></summary>');
    expect(fold).toContain('Book'); expect(fold).toContain('user-content-fn-2'); expect(fold).not.toContain('See also');
    expect(out.match(/user-content-fn-1/g)).toHaveLength(1); expect(out).toContain('<h2 id="see-also">See also</h2><p>y</p>');
  });
  it('folds the references on their own when a note has no sources heading, and leaves a plain note alone', () => {
    expect(foldSources('<p>x</p><section data-footnotes class="footnotes"><h2 class="sr-only" id="footnote-label">Footnotes</h2><ol><li id="user-content-fn-1">A</li></ol></section>')).toContain('<summary><h2 id="references">References</h2><span>1 reference</span></summary>');
    expect(foldSources('<p>x</p>')).toBe('<p>x</p>');
  });
});
