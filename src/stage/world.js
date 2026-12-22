// The nerve endings at the edges. When the white dot (or, off the home page, the middle of the screen) reaches an arm, a
// pulse runs from its cell body to a tip and the headline opens there; every nine seconds another tip takes its turn.
// It waits while someone points at it, reads it with the keyboard, presses Pause or looks away. Any tip can be pressed.
export const HOLD = 9000, RUN = 1100;
const safe = u => typeof u === 'string' && u.startsWith('https://');
const usable = l => l && typeof l.name === 'string' && Array.isArray(l.items) && l.items.length > 0 && l.items.every(i => i.t && safe(i.u));

export function world(doc = document) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const roots = [...doc.querySelectorAll('.world')]; if (!roots.length) return;
  let paused = false;
  const arms = roots.flatMap(root => [...root.querySelectorAll('.arm')].map((el, i) => {
    const $ = s => el.querySelector(s), tips = [...el.querySelectorAll('.tip')], ways = [...el.querySelectorAll('.way')], say = $('.say');
    const arm = { root, el, list: JSON.parse($('.arm-data').textContent), seen: false, busy: false };
    const turns = tips.map(() => 0);                       // how often each tip has opened: a tip never shows the same item twice running
    const item = n => arm.list.items[(n + turns[n] * tips.length) % arm.list.items.length];
    let next = 0, timer = 0, run = 0;
    const name = () => tips.forEach((t, n) => t.setAttribute('aria-label', 'Show: ' + item(n).t));
    const waits = () => paused || doc.hidden || !arm.seen || el.matches(':hover') || el.contains(doc.activeElement);
    const again = ms => { clearTimeout(timer); if (!still) timer = setTimeout(() => waits() ? again(1200) : open(next), ms); };
    function write(n) {
      const it = item(n);
      say.style.setProperty('--y', tips[n].style.getPropertyValue('--y'));
      $('.say-kind').textContent = arm.list.name; $('.say-meta').textContent = it.meta ?? '';
      const a = $('.say-title'); a.textContent = it.t; a.href = it.u;
      const more = $('.say-more'); more.textContent = it.more ?? ''; more.hidden = !it.more;
      turns[n]++; name(); say.classList.add('on'); arm.busy = false;
    }
    function open(n) {
      clearTimeout(timer); clearTimeout(run); next = (n + 1) % tips.length; arm.busy = true;
      say.classList.remove('on');
      tips.forEach((t, k) => t.classList.toggle('on', k === n)); ways.forEach((w, k) => w.classList.toggle('on', k === n));
      if (still) write(n); else { run = setTimeout(() => write(n), RUN); again(RUN + HOLD); }
    }
    tips.forEach((t, n) => t.addEventListener('click', () => open(n)));
    el.classList.add('armed'); name();
    arm.start = () => { if (arm.seen) return; arm.seen = true; el.classList.add('grown'); if (still) return open(next); clearTimeout(timer); timer = setTimeout(() => open(next), i ? 1500 : 500); };
    arm.stop = () => { arm.seen = false; };
    return arm;
  }));

  // half of an arm above the dot's height, 60% down the screen
  const io = new IntersectionObserver(es => es.forEach(e => { const a = arms.find(a => a.el.querySelector('.reach') === e.target); e.isIntersecting ? a.start() : a.stop(); }), { rootMargin: '0px 0px -38% 0px', threshold: .4 });
  arms.forEach(a => io.observe(a.el.querySelector('.reach')));

  const buttons = roots.map(r => r.querySelector('.world-pause'));
  buttons.forEach(b => { if (still) b.hidden = true; b.addEventListener('click', () => { paused = !paused; buttons.forEach(x => { x.textContent = paused ? 'Play' : 'Pause'; x.setAttribute('aria-pressed', paused); }); roots.forEach(r => r.classList.toggle('paused', paused)); }); });

  // fresher headlines, if the helper answers; each arm takes them the next time one of its tips opens
  fetch('/api/world/?page=' + encodeURIComponent(roots[0].dataset.page)).then(r => r.ok ? r.json() : null).then(d => {
    if (d) for (const a of arms) { const l = d[a.el.dataset.side]?.[+a.root.dataset.gap]; if (usable(l)) a.list = l; }
  }).catch(() => {});
}
