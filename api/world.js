// The one piece of the site that runs on Vercel rather than being a file: /api/world/?page=<key> answers with the
// page's headlines. Vercel keeps each answer for six hours and serves the old one while it fetches the next, so the
// sources see a handful of requests a day and never see a visitor. If this fails, pages keep the copy they were
// built with (src/data/world.json).
import { loadPage } from '../src/lib/world.js';

const answer = (body, status, cache) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });
export async function GET(request) {
  const page = new URL(request.url, 'https://varungops.com').searchParams.get('page') ?? '';
  const data = await loadPage(page);
  if (!data) return answer({ error: 'unknown page' }, 404, 'public, max-age=0, s-maxage=3600');
  const lists = [...data.left, ...data.right];
  if (lists.every(l => !l)) return answer({ error: 'sources unavailable' }, 502, 'no-store');
  return answer(data, 200, lists.every(Boolean) ? 'public, max-age=0, s-maxage=21600, stale-while-revalidate=604800, stale-if-error=604800' : 'public, max-age=0, s-maxage=600');
}
