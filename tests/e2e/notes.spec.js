import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';

// These need published notes. Until the first is signed off there is nothing to test, so they skip.
const finder = JSON.parse(readFileSync('src/content/finder.json', 'utf8'));
const live = id => { const f = `src/content/notes/${id}.md`; return existsSync(f) && /^draft: false$/m.test(readFileSync(f, 'utf8')); };
const first = finder.flatMap(s => s.to).find(t => live(t.note));
test.skip(!first, 'no note is published yet');
const note = `/notes/${first?.note}/`;
const isPhone = page => page.viewportSize().width < 1180;

test('search finds a note by British or American spelling, and says when nothing matches', async ({ page }) => {
  await page.goto('/writing/');
  const box = page.getByLabel('Find a note'), shown = page.locator('[data-find]:visible'), all = await shown.count();
  await box.fill('zzzz'); await expect(shown).toHaveCount(0); await expect(page.getByRole('status')).toContainText('Nothing matches');
  await box.fill('headache'); expect(await shown.count()).toBeGreaterThan(0); expect(await shown.count()).toBeLessThan(all);
  await box.fill('haemorrhage'); const uk = await shown.count(); await box.fill('hemorrhage'); await expect(shown).toHaveCount(uk); expect(uk).toBeGreaterThan(0);
  await box.fill(''); await expect(shown).toHaveCount(all);
});
test('every symptom opens the section it names', async ({ page }) => {
  await page.goto('/writing/');
  const hrefs = [...new Set(await page.locator('.seeing a').evaluateAll(a => a.map(x => x.getAttribute('href'))))];
  expect(hrefs.length).toBeGreaterThan(0);
  for (const h of hrefs) {
    await page.goto(h);
    const top = await page.evaluate(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.getBoundingClientRect().top);
    expect(top, h).toBeGreaterThanOrEqual(0); expect(top, h).toBeLessThan(page.viewportSize().height * .5);
  }
});
test('the contents move to a section and mark it', async ({ page }) => {
  await page.goto(note);
  const toc = page.getByRole('navigation', { name: 'Contents' }), list = toc.locator('#toc-list');
  if (isPhone(page)) { await expect(list).toBeHidden(); await toc.getByRole('button').click(); }
  const link = list.locator(':scope > li > a').nth(2), name = await link.textContent();
  await link.click();
  await expect(toc.locator('[aria-current]')).toHaveText(name);
  if (isPhone(page)) { await expect(list).toBeHidden(); await expect(toc.locator('.toc-now')).toHaveText(name); }
});
test('a reference number opens its source in view, and Escape returns to the number', async ({ page }) => {
  await page.goto(note);
  const ref = page.locator('a[data-footnote-ref]').nth(6), panel = page.getByRole('dialog');
  await ref.scrollIntoViewIfNeeded(); const y = await page.evaluate(() => scrollY);
  await ref.focus(); await page.keyboard.press('Enter');
  await expect(panel).toBeVisible(); await expect(panel).toContainText(`Source ${(await ref.textContent()).trim()}`); await expect(panel).toBeInViewport();
  const a = await ref.boundingBox(), b = await panel.boundingBox(), text = await page.locator('.note').boundingBox();
  if (isPhone(page)) expect(a.y + a.height).toBeLessThanOrEqual(b.y);                                    // the panel never covers the number
  else { expect(await page.evaluate(() => scrollY)).toBe(y); expect(b.x).toBeGreaterThanOrEqual(text.x + text.width + 8); }   // or touches the text
  const want = await ref.evaluate(a => document.getElementById(decodeURIComponent(a.hash.slice(1))).textContent.replace('↩', '').trim().slice(0, 40));
  await expect(panel).toContainText(want);
  await page.keyboard.press('Escape'); await expect(panel).toBeHidden(); await expect(ref).toBeFocused();
});
test('the questions sit in one place, with the answers hidden', async ({ page }) => {
  await page.goto(note);
  const q = page.locator('details.callout-question'); test.skip(await q.count() === 0, 'this note has no questions');
  await expect(page.getByRole('heading', { name: /^test yourself$/i })).toHaveCount(1);
  expect(await q.evaluateAll(d => d.some(x => x.open))).toBe(false);
});
test('the sources stay closed until they are asked for', async ({ page }) => {
  await page.goto(note);
  const fold = page.locator('details[data-sources]'), shut = await page.evaluate(() => document.documentElement.scrollHeight);
  await expect(fold).toHaveCount(1); await expect(fold).not.toHaveAttribute('open', ''); await expect(fold.locator('.footnotes')).toBeHidden();
  await page.locator('a[data-footnote-ref]').first().click(); await expect(page.getByRole('dialog')).toBeVisible();       // one source can still be read
  await expect(fold).not.toHaveAttribute('open', ''); await page.keyboard.press('Escape');
  await fold.locator('summary').click(); await expect(fold.locator('.footnotes')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(shut * 1.1);
  await page.goto('about:blank'); await page.goto(`${note}#sources-and-credits`); await expect(fold).toHaveAttribute('open', '');
});
test('nothing is cut off sideways', async ({ page }) => {
  for (const p of ['/writing/', note]) { await page.goto(p); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(0); }
});
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the lists, the contents and the references still work', async ({ page }) => {
    await page.goto('/writing/'); await expect(page.locator('.note-search')).toBeHidden(); await expect(page.locator('.seeing a').first()).toBeVisible();
    await page.goto(note); await expect(page.locator('#toc-list a').first()).toBeVisible();
    await page.locator('a[data-footnote-ref]').first().click(); expect(page.url()).toContain('#user-content-fn-'); await expect(page.locator('#user-content-fn-1')).toBeVisible();
  });
});
test('a table of up to three columns fits a phone, so no column is hidden off screen', async ({ page }) => {
  test.skip(!isPhone(page), 'wide screens have the room');
  const slugs = readFileSync('src/content/finder.json', 'utf8').match(/(?<="note": ")[^"]+/g).filter((s, i, a) => a.indexOf(s) === i && live(s));
  for (const s of slugs) {
    await page.goto(`/notes/${s}/`);
    const hidden = await page.evaluate(() => { document.querySelectorAll('main details').forEach(d => { d.open = true; });
      return [...document.querySelectorAll('.note table')].filter(t => t.rows[0].cells.length < 4 && t.scrollWidth > t.clientWidth + 1).map(t => `${t.rows[0].innerText} ${t.scrollWidth}>${t.clientWidth}`); });
    expect(hidden, s).toEqual([]);
  }
});
