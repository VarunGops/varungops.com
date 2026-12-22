import { describe, it, expect, vi, afterEach } from 'vitest';
import { GET } from '../../api/world.js';
const req = p => new Request('https://varungops.com/api/world/?page=' + p);
afterEach(() => vi.unstubAllGlobals());
let n = 0;
const ok = () => ({ resultList: { result: [{ doi: '10.1/a' + n++, title: 'T', journalTitle: 'Lancet', firstPublicationDate: '2026-01-01', citedByCount: 2 }] } });
describe('the headline helper', () => {
  it('answers with JSON kept for six hours', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ok() }));
    const r = await GET(req('research')); expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toMatch(/s-maxage=21600/); expect(r.headers.get('cache-control')).toMatch(/stale-while-revalidate/);
    expect((await r.json()).left[0].items[0].t).toBe('T');
  });
  it('keeps a part-empty answer only briefly', async () => {
    vi.stubGlobal('fetch', async () => { throw new Error('down'); });
    const r = await GET(req('about')); expect(r.headers.get('cache-control')).not.toMatch(/s-maxage=21600/);
  });
  it('says so when nothing could be fetched, and is not kept', async () => {
    vi.stubGlobal('fetch', async () => { throw new Error('down'); });
    const r = await GET(req('research')); expect(r.status).toBe(502); expect(r.headers.get('cache-control')).toBe('no-store');
  });
  it('404s an unknown page', async () => { expect((await GET(req('../etc'))).status).toBe(404); });
});
