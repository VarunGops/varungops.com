/* The brain as the way into the site: the region under the pointer lights up, and a panel opens for the page it stands
   for. The panels are ordinary HTML (Panels.astro); this places them, times them and tells the brain what to light. */
import { PAGE_OF_REGION, REGIONS, SDF_W, SDF_H, regionAt } from './brain.js';
import { createTimer } from './timer.js';
import { createFx } from './panel-fx.js';
import { progress } from '../lib/panels.js';

const EASE = 0.28;                       // seconds for the light to travel about two thirds of the way
export function createExplorer({ home, reduce, redraw }) {
  const root = home.querySelector('[data-explore]'); if (!root) return null;
  const panels = Object.fromEntries([...root.querySelectorAll('.panel')].map(p => [p.dataset.page, p])), lead = root.querySelector('.explore-lead'), fx = createFx(root.querySelector('.explore-fx'));
  const pageOf = r => (panels[PAGE_OF_REGION[r]] ? PAGE_OF_REGION[r] : null), regionOf = id => PAGE_OF_REGION.indexOf(id);
  let G = null, brain = null, map = null, mapYaw = 9, yaw = 0, askYaw = null, ptr = null, dim = 0, last = 0;
  const lit = new Float32Array(REGIONS), small = () => innerWidth < 700;

  const timer = createTimer({ first: 70, dwell: 240, grace: 1400, open, close });
  // The map of the regions is drawn ahead and kept fresh in the background while a pointer is near (see frame()); only a
  // pointer that arrives before the first one is ready has to wait for it.
  function look() { if (brain && !map) { map = brain.regionMap(yaw); mapYaw = yaw; } return map; }
  const near = () => ptr && G && ptr.x > G.box[0] && ptr.x < G.box[0] + G.box[2] && ptr.y > G.box[1];
  const under = p => (G ? pageOf(regionAt(look(), G.box, p.x, p.y)) : null);
  // the middle of what shows of a region, where its line starts and its ripple spreads from
  function middle(r) {
    let n = 0, sx = 0, sy = 0; const m = look(); if (!m) return [G.cx, G.yAnchor];
    for (let i = 0; i < m.length; i++) if (m[i] === r) { n++; sx += i % SDF_W; sy += Math.floor(i / SDF_W); }
    return n ? [G.box[0] + (sx / n + 0.5) / SDF_W * G.box[2], G.box[1] + (sy / n + 0.5) / SDF_H * G.box[3]] : [G.cx, G.yAnchor];
  }

  function place(p, at) {
    if (small()) { p.style.left = p.style.top = ''; return; }
    const w = p.offsetWidth, h = p.offsetHeight, right = p.dataset.side === 'right', half = 92 * G.k, m = 18;
    const x = right ? Math.min(G.W - w - m, G.cx + half + 26) : Math.max(m, G.cx - half - 26 - w), y = Math.max(64, Math.min(G.H - h - m, at[1] - h * 0.42));
    Object.assign(p.style, { left: x + 'px', top: y + 'px' });
    const ex = right ? x : x + w, ey = y + 58, bend = Math.min(60, Math.abs(ex - at[0]) / 2) * (right ? -1 : 1);
    lead.querySelector('path').setAttribute('d', `M${at.map(Math.round)}L${Math.round(ex + bend)} ${Math.round(ey)}H${Math.round(ex)}`);
    const dot = lead.querySelector('circle'); dot.setAttribute('cx', at[0]); dot.setAttribute('cy', at[1]);
  }
  function open(id) {
    if (!G) return;
    for (const [k, q] of Object.entries(panels)) q.classList.toggle('is-open', k === id);
    const p = panels[id], at = middle(regionOf(id)), art = p.querySelector('.panel-art');
    if (art && !art.src) art.src = art.dataset.src;
    root.style.setProperty('--c', getComputedStyle(p).getPropertyValue('--c')); root.style.setProperty('--x', at[0] + 'px'); root.style.setProperty('--y', at[1] + 'px');
    place(p, at); home.dataset.open = id; root.classList.add('was-used');
    const c = p.querySelector('.r-course'); if (c) c.style.setProperty('--to', progress({ start: c.dataset.start, end: c.dataset.end }));
    if (reduce) return settle();
    fx.ripple(at[0], at[1], getComputedStyle(p).getPropertyValue('--c').trim());
    for (const e of p.querySelectorAll('[data-count]')) { const n = +e.dataset.count, t0 = performance.now(); requestAnimationFrame(function up(t) { const q = Math.min(1, Math.max(0, (t - t0 - 250) / 800)); e.textContent = Math.round(n * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(up); }); }
  }
  function close(id) {
    const p = panels[id]; p.classList.remove('is-open'); delete home.dataset.open;
    if (reduce) return settle();
    if (!small()) fx.dissolve({ left: p.offsetLeft, top: p.offsetTop, width: p.offsetWidth, height: p.offsetHeight }, getComputedStyle(p).getPropertyValue('--c').trim());
  }
  function settle() { const r = timer.current ? regionOf(timer.current) : -1; lit.forEach((_, i) => (lit[i] = i === r ? 1 : 0)); dim = timer.current ? 1 : 0; if (brain) brain.light(lit, dim); redraw(); }

  // --- the pointer. Touch does not hover: a tap opens, and a tap elsewhere closes.
  const local = e => { const r = home.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const own = e => e.target.closest('.panel, .menu');
  const follow = moving => { const id = ptr && under(ptr); home.classList.toggle('on-region', !!id); if (id) timer.over(id, moving); else timer.out(); };
  home.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const o = own(e); if (o) { ptr = null; home.classList.remove('on-region'); if (o.classList.contains('panel')) { timer.hold(); tilt(o, e); } return; }
    const was = ptr; ptr = local(e); follow(!was || Math.hypot(ptr.x - was.x, ptr.y - was.y) > 1.5);
  });
  home.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; ptr = null; home.classList.remove('on-region'); timer.out(); });
  home.addEventListener('click', e => {
    if (e.target.closest('.panel-shut')) return timer.shut(); if (e.target.closest('.panel, a')) return;
    const id = under(local(e)); if (id) timer.now(id); else timer.shut();
  });
  function tilt(p, e) { if (reduce) return; const r = p.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; p.style.setProperty('--ay', (u - 0.5) * 8 + 'deg'); p.style.setProperty('--ax', (0.5 - v) * 6 + 'deg'); p.style.setProperty('--mx', u * 100 + '%'); p.style.setProperty('--my', v * 100 + '%'); }
  for (const p of Object.values(panels)) {
    p.addEventListener('pointerleave', () => { p.style.setProperty('--ax', '0deg'); p.style.setProperty('--ay', '0deg'); });
    p.addEventListener('focusin', () => timer.hold()); p.addEventListener('focusout', e => { if (!p.contains(e.relatedTarget)) timer.out(); });
  }
  // the menu lights the same regions, from the mouse or the keyboard
  for (const a of home.querySelectorAll('.menu a')) {
    const id = a.getAttribute('href').replace(/\//g, ''); if (!panels[id]) continue;
    a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !small()) timer.over(id); }); a.addEventListener('pointerleave', () => timer.out());
    a.addEventListener('focus', () => { if (a.matches(':focus-visible') && !small()) timer.now(id); }); a.addEventListener('blur', () => timer.out());
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') timer.shut(); });
  addEventListener('scroll', () => { if (timer.current && scrollY > home.offsetHeight * 0.45) timer.shut(); }, { passive: true });
  addEventListener('pageshow', e => { if (e.persisted) timer.shut(); });

  return {
    // after each layout, or with a rebuilt brain
    layout(geom, b) { G = geom; brain = b; map = null; mapYaw = 9; askYaw = null; fx.size(G.W, G.H); root.classList.add('is-ready'); if (timer.current) { place(panels[timer.current], middle(regionOf(timer.current))); if (reduce) settle(); } },
    get busy() { return dim > 0 || !!timer.current; },
    // once a frame, before the brain is drawn
    frame(now, turned) {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; yaw = turned;
      if (askYaw != null) { const m = brain.takeRegions(); if (m) { map = m; mapYaw = askYaw; askYaw = null; if (ptr) follow(); } }   // the brain may have turned under a still pointer
      else if ((!map || (near() && Math.abs(yaw - mapYaw) > 0.06))) { brain.askRegions(yaw); askYaw = yaw; }
      if (!timer.current && dim === 0) return;
      const r = timer.current ? regionOf(timer.current) : -1, q = 1 - Math.exp(-dt / EASE);
      for (let i = 0; i < REGIONS; i++) if (timer.current) lit[i] += ((i === r ? 1 : 0) - lit[i]) * q;
      dim += ((timer.current ? 1 : 0) - dim) * q; if (!timer.current && dim < 0.004) { dim = 0; lit.fill(0); }
      brain.light(lit, dim);
    },
  };
}
