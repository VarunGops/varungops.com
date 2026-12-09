// A post's dates: "Jan 2025 – Jan 2026", "Jun – Aug 2025", "Nov 2025", "Sep 2026 – present"; in full with `long`.
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function span(start, end, long = false) {
  const names = long ? LONG : SHORT, parts = m => { const [y, mo] = m.split('-'); return [names[+mo - 1], y]; };
  const [m1, y1] = parts(start);
  if (!end || end === start) return `${m1} ${y1}`;
  if (end === 'present') return `${m1} ${y1} – present`;
  const [m2, y2] = parts(end);
  return y1 === y2 ? `${m1} – ${m2} ${y2}` : `${m1} ${y1} – ${m2} ${y2}`;
}

export const monthYear = m => { const [y, mo] = m.split('-'); return `${LONG[+mo - 1]} ${y}`; };
