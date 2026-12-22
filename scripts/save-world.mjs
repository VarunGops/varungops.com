// Saves today's headlines to src/data/world.json, the copy built into each page, shown until (or unless) the live helper answers.
// Run by hand (npm run world) now and then; it stops without writing if any list comes back empty.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { PAGES, loadPage } from '../src/lib/world.js';

const notes = [];
for (const f of (await readdir('src/content/notes')).filter(f => f.endsWith('.md'))) if (!/^draft: true/m.test(await readFile('src/content/notes/' + f, 'utf8'))) notes.push('notes/' + f.replace('.md', ''));
const out = {}, thin = [], keys = [...Object.keys(PAGES), ...notes];
for (let i = 0; i < keys.length; i += 3) await Promise.all(keys.slice(i, i + 3).map(async k => {
  const d = await loadPage(k); out[k] = d;
  for (const side of ['left', 'right']) d[side].forEach((l, n) => { console.log(`${k} ${side}${n}: ${l ? l.items.length + ' ' + l.name + ' | ' + l.items[0].t.slice(0, 60) : 'EMPTY'}`); if (!l) thin.push(k + ' ' + side); });
}));
if (thin.length) { console.error('not saved, empty: ' + thin.join(', ')); process.exit(1); }
await writeFile('src/data/world.json', JSON.stringify(Object.fromEntries(keys.map(k => [k, out[k]]))) + '\n');
console.log('saved src/data/world.json');
