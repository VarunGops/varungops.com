// The figures in the home page's panels, worked out from the content of the pages they open. Nothing here is typed in.
const at = m => { const [y, mo] = m.split('-').map(Number); return y + (mo - 1) / 12; };
const cap = s => s[0].toUpperCase() + s.slice(1);

// Posts as bars along the years, as fractions of the whole; observerships, being weeks long, are kept apart as marks.
export function timeline(posts, today = new Date()) {
  const now = today.getFullYear() + today.getMonth() / 12;
  const all = posts.map(p => ({ title: p.title, s: at(p.start), e: p.end === 'present' ? now : at(p.end || p.start) + 1 / 12 })).sort((a, b) => a.s - b.s);
  const from = Math.floor(Math.min(...all.map(p => p.s))), to = Math.ceil(Math.max(...all.map(p => p.e)) - 0.09), f = v => Math.min(1, (v - from) / (to - from));
  const row = p => ({ label: /internship/i.test(p.title) ? 'Internship' : p.title.split(', ').slice(1).join(', ') || p.title, a: f(p.s), b: f(p.e) });
  return { from, to, bars: all.filter(p => !/observer/i.test(p.title)).map(row), marks: all.filter(p => /observer/i.test(p.title)).map(row) };
}

export const tally = items => ['published', 'presented', 'in progress'].map(s => [cap(s), items.filter(i => i.status === s).length]).filter(([, n]) => n);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// The dates of the MRes as the Now page gives them: "(September 2026 – September 2027)".
export function course(md) {
  const m = md.match(/\((\w+) (\d{4}) – (\w+) (\d{4})\)/); if (!m || !MONTHS.includes(m[1]) || !MONTHS.includes(m[3])) return null;
  const iso = (mo, y) => `${y}-${String(MONTHS.indexOf(mo) + 1).padStart(2, '0')}`;
  return { start: iso(m[1], m[2]), end: iso(m[3], m[4]) };
}
export function progress({ start, end }, day = new Date()) { const a = +new Date(start + '-01'), b = +new Date(end + '-28'); return Math.min(1, Math.max(0, (+day - a) / (b - a))); }

export const referenceCount = htmls => htmls.reduce((n, h) => n + (h.match(/id="user-content-fn-/g) || []).length, 0);
