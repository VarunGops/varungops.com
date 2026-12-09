import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });

// The line's marker names the section beside it; its label sits on the empty side, never over that section's words.
test('at Contact, the marker’s label does not cover the links', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'the label is hidden on a phone');
  await page.goto('/');
  const links = page.locator('#last p').nth(1);
  await page.evaluate(() => { const l = document.querySelector('#last p:nth-of-type(2)'); scrollTo(0, scrollY + l.getBoundingClientRect().top - innerHeight * 0.6 + 4); dispatchEvent(new Event('scroll')); });
  await page.waitForTimeout(300);
  await expect(page.locator('#mlabel')).toHaveText('Contact');
  const a = await page.locator('#mlabel').boundingBox(), b = await links.boundingBox();
  const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(overlap).toBe(false);
});
