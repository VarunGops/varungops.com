import { test, expect } from '@playwright/test';

// The nerve endings at the edges. The clock is the test's own, so nothing here depends on how fast a frame is drawn.
const item = (n, side) => ({ t: `Fresh ${side} ${n}`, meta: 'Lancet · cited 9 times', u: `https://doi.org/10.1/${side}${n}` });
const lists = (side, n = 1) => Array.from({ length: n }, () => ({ name: 'Fresh list', items: Array.from({ length: 9 }, (_, i) => item(i, side)) }));
// nothing else is drawn: the test's clock would have a slow renderer redraw the brain and backgrounds for every frame it passes
const quiet = page => page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
const offline = async page => { await quiet(page); await page.route('**/api/world/**', r => r.fulfill({ status: 502, body: '{}' })); };
const centre = (page, n = 0) => page.locator('.world').nth(n).locator('.reach').first().evaluate(e => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * .4, behavior: 'instant' }); });
const opened = async (page, arm) => { await expect(arm).toHaveClass(/grown/); await page.clock.runFor(1700); await expect(arm.locator('.say')).toHaveClass(/on/); };

test('a headline opens on its own when the visitor reaches the gap, and says whose work it is', async ({ page }) => {
  await page.clock.install(); await offline(page); await page.goto('/');
  const arm = page.locator('.world .arm').first();
  await expect(arm.locator('.say')).not.toHaveClass(/on/);
  await centre(page); await opened(page, arm);
  await expect(arm.locator('.say-title')).toBeVisible();
  await expect(arm.locator('.say-title')).toHaveAttribute('href', /^https:\/\//);
  await expect(arm.locator('.say-title')).toHaveAttribute('rel', 'noopener');
  await expect(page.locator('.world-note').first()).toContainText('Other people’s work, chosen automatically');
});

test('another headline takes its turn, but not while Pause is on', async ({ page }) => {
  await page.clock.install(); await offline(page); await page.goto('/');
  const arm = page.locator('.world .arm').first(), title = arm.locator('.say-title');
  await centre(page); await opened(page, arm);
  const one = await title.textContent();
  await page.clock.runFor(11500); await expect(title).not.toHaveText(one);
  const two = await title.textContent();
  await page.locator('.world-pause').first().click(); await page.mouse.move(2, 2); await page.evaluate(() => document.activeElement.blur());
  await expect(page.locator('.world-pause').first()).toHaveText('Play');
  await page.clock.runFor(30000); await expect(title).toHaveText(two);
  await page.locator('.world-pause').first().click(); await page.evaluate(() => document.activeElement.blur());
  await centre(page); await page.waitForTimeout(300);   // on a phone the button is far enough down to have scrolled the arm away
  await page.clock.runFor(14000); await expect(title).not.toHaveText(two);
});

test('any tip opens from the keyboard, and the headline waits while it is being read', async ({ page }) => {
  await page.clock.install(); await offline(page); await page.goto('/');
  const arm = page.locator('.world .arm').first(), title = arm.locator('.say-title');
  await centre(page); await opened(page, arm);
  const tip = arm.locator('.tip').nth(2), want = (await tip.getAttribute('aria-label')).replace('Show: ', '');
  await tip.focus(); await page.keyboard.press('Enter'); await page.clock.runFor(1300);
  await expect(title).toHaveText(want);
  await page.clock.runFor(40000); await expect(title).toHaveText(want);
});

test('fresher headlines replace the built-in ones, and unsafe or empty lists do not', async ({ page }) => {
  await page.clock.install(); await quiet(page);
  await page.route('**/api/world/**', r => r.fulfill({ json: { left: lists('left', 3), right: [{ name: 'Bad', items: [{ t: 'Trap', meta: '', u: 'javascript:alert(1)' }] }, null, null] } }));
  const got = page.waitForResponse('**/api/world/**'); await page.goto('/'); await got;
  const [left, right] = [0, 1].map(i => page.locator('.world .arm').nth(i));
  await centre(page); await opened(page, left);
  await expect(left.locator('.say-title')).toHaveText(/^Fresh left/);
  await right.locator('.reach').evaluate(e => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * .4, behavior: 'instant' }); });
  await opened(page, right); await expect(right.locator('.say-title')).not.toHaveText('Trap');
  await expect(right.locator('.say-title')).toHaveAttribute('href', /^https:\/\//);
});

test('every section page and note has its own pair, and nothing scrolls sideways', async ({ page }) => {
  await offline(page);
  for (const path of ['/', '/about/', '/now/', '/clinical-experience/', '/research/', '/teaching/', '/writing/', '/life/', '/collaborate/', '/notes/dementia/']) {
    await page.goto(path);
    expect(await page.locator('.world .arm').count(), path).toBe(path === '/' ? 6 : 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test('tips are big enough to touch and none covers another', async ({ page }) => {
  await offline(page); await page.goto('/');
  for (const arm of await page.locator('.world .arm').all()) {
    const at = await arm.locator('.tip').evaluateAll(t => t.map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }));
    expect(at).toHaveLength(3); expect(Math.min(...at.map(a => a[2]))).toBeGreaterThanOrEqual(44);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1])).toBeGreaterThanOrEqual(44);
  }
});

test('with reduced motion the headline is simply there, and stays', async ({ page }) => {
  await page.clock.install(); await page.emulateMedia({ reducedMotion: 'reduce' }); await offline(page); await page.goto('/');
  const arm = page.locator('.world .arm').first(); await centre(page);
  await expect(arm.locator('.say')).toHaveClass(/on/);
  const t = await arm.locator('.say-title').textContent(); await page.clock.runFor(40000); await expect(arm.locator('.say-title')).toHaveText(t);
  await expect(page.locator('.world-pause').first()).toBeHidden();
});

test('without scripts the built-in headlines can still be read', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await page.goto('/research/');
  await expect(page.locator('.world .say-title').first()).toBeVisible();
});
