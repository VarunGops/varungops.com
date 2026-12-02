// Screens of every page, top to bottom, for the review document: 1440×900, one picture per screen height.
// usage: node scripts/review-doc/shoot.mjs <out_dir>   (needs a drafts build served on localhost:4330)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const PAGES = [['home', '/'], ['about', '/about/'], ['now', '/now/'], ['clinical-experience', '/clinical-experience/'], ['research', '/research/'],
  ['research-detail', '/research/brain-abscess-bibliometric/'], ['teaching', '/teaching/'], ['writing', '/writing/'], ['life', '/life/'], ['collaborate', '/collaborate/'], ['not-found', '/nope/']];
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [name, path] of PAGES) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:4330' + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3500);
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y < total - 40 && i < 16; y += 900, i++) {
    await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(name === 'home' ? 2200 : 1200);
    await p.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 78 });
  }
  console.log(name, i, 'screens');
  await p.close();
}
await b.close();
