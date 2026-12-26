import { test, expect } from '@playwright/test';

// The panels that open from the brain. Points are found by asking the page, so a change of size or angle does not matter.
// The scene is held still and drawn bare: the test browser renders in software, and these tests are about the panels.
test.describe.configure({ timeout: 240000 });
const live = async page => { await page.goto('/?age=4.38&yaw=0.16&smoke=0&tracts=0&mesh=0'); await expect(page.locator('html')).toHaveAttribute('data-stage', 'live', { timeout: 120000 }); await expect(page.locator('.explore.is-ready')).toBeAttached(); };
const opened = page => page.evaluate(() => document.querySelector('.home').dataset.open || null);
// a spot in the middle of the region that opens `id`
const spot = (page, id) => page.evaluate(id => {
  const h = document.querySelector('.home'), hit = [];
  for (let y = 70; y < innerHeight - 4; y += 16) for (let x = 6; x < innerWidth; x += 16) {
    h.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true }));
    if (h.dataset.open === id) hit.push([x, y]);
  }
  h.dispatchEvent(new MouseEvent('click', { clientX: 2, clientY: innerHeight - 2, bubbles: true }));
  const mx = hit.reduce((s, p) => s + p[0], 0) / hit.length, my = hit.reduce((s, p) => s + p[1], 0) / hit.length;
  return hit.sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my))[0];
}, id);

test.describe('with a mouse', () => {
  test.skip(({ isMobile }) => isMobile, 'a phone has no pointer to hover');
  test('every region opens its own page, and its link goes there', async ({ page }) => {
    await live(page);
    for (const id of ['clinical-experience', 'research', 'writing', 'now', 'teaching', 'life', 'collaborate']) {
      expect(await spot(page, id), id).toBeTruthy();
      await expect(page.locator(`.panel[data-page="${id}"] .panel-go`)).toHaveAttribute('href', `/${id}/`);
    }
  });
  // These two are about time, so they run on a clock the test moves by hand: a slow machine cannot change the answer.
  const held = async page => { await page.clock.install(); await live(page); };
  const hold = async page => page.clock.pauseAt(await page.evaluate(() => Date.now()) + 1000);
  test('waits while it is pointed at, lets itself be clicked, and dissolves once left', async ({ page }) => {
    await held(page); const [x, y] = await spot(page, 'clinical-experience'); await hold(page);
    await page.mouse.move(x, y); await page.clock.fastForward(100); expect(await opened(page)).toBe('clinical-experience');
    const go = page.locator('.panel[data-page="clinical-experience"] .panel-go'), b = await go.boundingBox();
    await page.mouse.move(4, 715); await page.clock.fastForward(1200); expect(await opened(page), 'still there to go back to').toBe('clinical-experience');
    await page.mouse.move(b.x + 10, b.y + 8); await page.clock.fastForward(60000); expect(await opened(page), 'stays while it is pointed at').toBe('clinical-experience');
    await page.mouse.move(4, 715); await page.clock.fastForward(1300); expect(await opened(page)).toBe('clinical-experience');
    await page.clock.fastForward(200); expect(await opened(page), 'gone').toBe(null);
    await page.mouse.move(x, y); await page.clock.fastForward(100); await page.clock.resume();
    await go.click(); await expect(page).toHaveURL(/\/clinical-experience\/$/);
  });
  test('crossing another region on the way to a panel does not swap it, but resting there does', async ({ page }) => {
    await held(page); const [x, y] = await spot(page, 'life'), [ox, oy] = await spot(page, 'writing'); await hold(page);
    await page.mouse.move(x, y); await page.clock.fastForward(100); expect(await opened(page)).toBe('life');
    const b = await page.locator('.panel[data-page="life"]').boundingBox(), n = 14;
    for (let i = 1; i <= n; i++) { await page.mouse.move(x + (b.x + 40 - x) * i / n, y + (b.y + 60 - y) * i / n); await page.clock.fastForward(100); expect(await opened(page)).toBe('life'); }
    await page.mouse.move(ox, oy); await page.clock.fastForward(300); expect(await opened(page)).toBe('writing');
  });
  test('Escape, the cross and open space each close it at once', async ({ page }) => {
    await live(page); const [x, y] = await spot(page, 'writing');
    const p = page.locator('.panel[data-page="writing"]');
    await page.mouse.click(x, y); await expect(p).toBeVisible(); await page.keyboard.press('Escape'); expect(await opened(page)).toBe(null);
    await page.mouse.click(x, y); await expect(p).toBeVisible(); await p.locator('.panel-shut').click(); expect(await opened(page)).toBe(null);
    await page.mouse.click(x, y); await page.mouse.click(6, 700); expect(await opened(page)).toBe(null);
  });
  test('no panel hangs off the screen, or covers the region it came from', async ({ page }) => {
    await live(page);
    for (const id of ['clinical-experience', 'research', 'writing', 'now', 'teaching', 'life', 'collaborate']) {
      const [x, y] = await spot(page, id); await page.mouse.click(x, y); await page.waitForTimeout(1000);
      const b = await page.locator(`.panel[data-page="${id}"]`).boundingBox(), v = page.viewportSize();
      expect(b.x, id).toBeGreaterThanOrEqual(0); expect(b.y, id).toBeGreaterThanOrEqual(0); expect(b.x + b.width, id).toBeLessThanOrEqual(v.width); expect(b.y + b.height, id).toBeLessThanOrEqual(v.height);
      expect(x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height, id).toBe(false);
    }
  });
  test('the menu opens the same panels from the keyboard', async ({ page }) => {
    await live(page); await page.keyboard.press('Tab');
    for (let i = 0; i < 12 && await opened(page) !== 'clinical-experience'; i++) await page.keyboard.press('Tab');
    expect(await opened(page)).toBe('clinical-experience');
    await page.keyboard.press('Escape'); expect(await opened(page)).toBe(null);
  });
});

test('a closed panel cannot be reached by the keyboard or a screen reader', async ({ page }) => {
  await live(page); for (const p of await page.locator('.panel').all()) await expect(p).toBeHidden();
});
test('with reduced motion it opens whole, with nothing left moving', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await live(page); const [x, y] = await spot(page, 'research');
  await page.evaluate(([x, y]) => document.querySelector('.home').dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true })), [x, y]);
  await expect(page.locator('.panel[data-page="research"]')).toBeVisible();
  // a 0.2 s fade is allowed to finish, however slowly frames are drawn; anything that floats or loops would never reach none
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.target.closest('.explore')).length)).toBe(0);
});
test('the figures match the pages they stand for', async ({ page }) => {
  await live(page); const n = await page.locator('.panel[data-page="writing"] [data-count]').first().getAttribute('data-count');
  const dots = await page.locator('.panel[data-page="research"] .r-dots i').count();
  await page.goto('/writing/'); expect(await page.locator('.notes-list [data-group] a.entry').count()).toBe(+n);
  await page.goto('/research/'); expect(await page.locator('.items > li').count()).toBe(dots);
});

test.describe('on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'touch only');
  test('a tap opens a sheet that stays, and a tap elsewhere closes it', async ({ page }) => {
    await live(page); const [x, y] = await spot(page, 'clinical-experience'); await page.waitForTimeout(900);
    await page.touchscreen.tap(x, y); const p = page.locator('.panel[data-page="clinical-experience"]'); await expect(p).toBeVisible();
    await page.waitForTimeout(2500); expect(await opened(page)).toBe('clinical-experience');
    await p.evaluate(e => Promise.all(e.getAnimations().map(a => a.finished.catch(() => {}))));      // let it finish sliding up
    const b = await p.boundingBox(), v = page.viewportSize(); expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(v.width); expect(b.y + b.height).toBeLessThanOrEqual(v.height);
    const s = await p.locator('.panel-shut').boundingBox(); expect(Math.min(s.width, s.height)).toBeGreaterThanOrEqual(36);
    await page.touchscreen.tap(4, 400); await expect.poll(() => opened(page)).toBe(null);
  });
});
