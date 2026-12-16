// Renders the same frozen moments of the home stage from two builds and saves the #stage canvas from each, so a
// change to the renderer can be checked pixel by pixel. usage: [DPR=2] [FRAMES=rest,glow] node scripts/compare-stage.mjs <oldBase> <newBase> <outDir>
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const [oldBase, newBase, out] = process.argv.slice(2);
const ALL = { rest: '?age=4.38&yaw=0.2&smoke=0', impulse: '?age=-0.17&yaw=0.2', launch: '?age=0.03&yaw=0.2', glow: '?age=0.15&yaw=0.2', burst: '?age=0.35&yaw=0.2', late: '?age=0.5&yaw=-0.1' };
const frames = process.env.FRAMES ? Object.fromEntries(process.env.FRAMES.split(',').map(f => [f, ALL[f]])) : ALL;   // FRAMES=rest,glow for a subset
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
for (const [tag, base] of [['old', oldBase], ['new', newBase]]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: +(process.env.DPR || 1) });
  for (const [name, q] of Object.entries(frames)) {
    await page.goto(base + '/' + q);
    await page.waitForFunction(() => document.documentElement.dataset.stage === 'live', null, { timeout: 120000 });
    await page.waitForTimeout(1500);
    const url = await page.evaluate(() => document.getElementById('stage').toDataURL('image/png'));
    writeFileSync(`${out}/${name}-${tag}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
}
await browser.close();
