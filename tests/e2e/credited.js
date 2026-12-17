import { expect } from '@playwright/test';

// Each page ends with one small "Credits" link to its own entry on the credits page, and that entry names the source.
// The licences allow credit by a link to a page that holds it (CC BY 4.0 s3(a)(2)), so the full lines live there.
export async function credited(page, text) {
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Credits' });
  const href = await link.getAttribute('href');
  expect(href).toMatch(/^\/credits\/#[a-z-]+$/);
  await page.goto(href);
  await expect(page.locator(href.slice(href.indexOf('#')))).toContainText(text);
}
