// The dot on the line names the last section whose top has reached it, its label on the side that section leaves empty.
// Between sections, where the edge neurons are, it carries no name.
export function label() {
  const marker = document.querySelector('.marker'), out = document.getElementById('mlabel');
  if (!marker || !out) return;
  const y = marker.getBoundingClientRect().top;
  let cur = 'Scroll', side = '';
  for (const s of document.querySelectorAll('[data-label], .world.gap')) if (s.getBoundingClientRect().top <= y + 2) { cur = s.dataset.label ?? ''; side = s.dataset.side || ''; }
  if (out.textContent !== cur) out.textContent = cur;
  if (marker.dataset.side !== side) marker.dataset.side = side;
}
export function watchMarker() {
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; label(); }); } }, { passive: true });
  addEventListener('resize', label);
  label();
}
