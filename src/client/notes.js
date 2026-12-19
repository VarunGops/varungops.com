// The notes pages' own script: search on the list page; the contents marker and the source panel on a note.
// Without it the lists, the contents and the references all still work as plain links.
import { plain } from '../lib/notes.js';

export function noteSearch() {
  const root = document.querySelector('[data-notes-list]');
  if (!root) return;
  const box = root.querySelector('.note-search'), input = box.querySelector('input'), count = box.querySelector('.note-count');
  const items = [...root.querySelectorAll('[data-find]')], groups = [...root.querySelectorAll('[data-group]')];
  box.hidden = false;
  const filter = () => {
    const words = plain(input.value).split(' ').filter(Boolean);
    let shown = 0;
    for (const li of items) { li.hidden = !words.every(w => li.dataset.find.includes(w)); if (!li.hidden) shown++; }
    for (const g of groups) g.hidden = !g.querySelector('[data-find]:not([hidden])');
    count.textContent = !words.length ? '' : shown ? `${shown} ${shown === 1 ? 'match' : 'matches'}` : 'Nothing matches that yet. Try another name or a symptom.';
  };
  input.addEventListener('input', filter);
  if (input.value) filter();                                   // the browser kept a search when he came back
}

export function notePage() {
  const page = document.querySelector('.note-page');
  if (!page) return;
  const wide = matchMedia('(min-width:1180px)');

  // ---- contents: mark where the reader is
  const toc = page.querySelector('.toc'), button = toc.querySelector('.toc-button'), now = toc.querySelector('.toc-now'), list = toc.querySelector('#toc-list');
  const links = [...toc.querySelectorAll('a')], heads = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  toc.classList.add('live');
  const open = on => { toc.classList.toggle('open', on); button.setAttribute('aria-expanded', String(on)); };
  button.addEventListener('click', () => open(!toc.classList.contains('open')));
  list.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  let at = -1, waiting = false;
  const mark = () => {
    waiting = false;
    let i = -1; const line = 96;                               // a heading a link jumps to stops 72px down
    for (let k = 0; k < heads.length; k++) if (heads[k] && heads[k].getBoundingClientRect().top <= line) i = k;
    if (i >= 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = Math.max(i, links.length - 1);
    if (i === at) return;
    at = i;
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    for (const li of list.children) li.classList.toggle('here', i >= 0 && li.contains(links[i]));
    now.textContent = i >= 0 ? links[i].textContent : '';
    if (i >= 0 && wide.matches) { const a = links[i], t = a.getBoundingClientRect(), b = list.getBoundingClientRect(); if (t.top < b.top || t.bottom > b.bottom) list.scrollTop += t.top - b.top - b.height / 3; }
  };
  const later = () => { if (!waiting) { waiting = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); mark();

  // ---- the sources stay closed until someone asks for them: from the contents, a link, or by printing the page
  const folds = [...page.querySelectorAll('details.fold')];
  const unfold = () => {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1))), d = el?.closest('details.fold');
    if (d && !d.open) { d.open = true; el.scrollIntoView(); }
  };
  addEventListener('hashchange', unfold); unfold();
  list.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) setTimeout(unfold); });
  let shut = [];
  addEventListener('beforeprint', () => { shut = folds.filter(d => !d.open); shut.forEach(d => { d.open = true; }); });
  addEventListener('afterprint', () => shut.forEach(d => { d.open = false; }));

  // ---- sources: a reference number opens its source where the reader is
  const panel = page.querySelector('.source'), title = panel.querySelector('#source-title'), text = panel.querySelector('.source-text');
  let from = null;
  const close = back => { if (panel.hidden) return; panel.hidden = true; from?.removeAttribute('aria-expanded'); if (back) from?.focus({ preventScroll: true }); from = null; };
  const place = () => {
    if (!from || !wide.matches) {
      panel.style.top = '';
      const hidden = from ? from.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + 14 : 0;   // never cover the number just pressed
      if (hidden > 0) scrollBy({ top: hidden, behavior: 'instant' });
      return;
    }
    const top = from.getBoundingClientRect().top - page.getBoundingClientRect().top - 12;
    panel.style.top = `${Math.round(Math.min(top, page.offsetHeight - panel.offsetHeight - 20))}px`;
  };
  page.addEventListener('click', e => {
    const a = e.target.closest('a[data-footnote-ref]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const src = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!src) return;
    e.preventDefault(); e.stopPropagation();
    if (a === from) { close(true); return; }
    close(false);
    title.textContent = `Source ${a.textContent.trim()}`;
    text.replaceChildren(...[...src.cloneNode(true).childNodes]);
    text.querySelectorAll('[data-footnote-backref]').forEach(x => x.remove());
    from = a; a.setAttribute('aria-expanded', 'true'); panel.hidden = false; place(); panel.focus({ preventScroll: true });
  });
  document.addEventListener('click', e => { if (!panel.contains(e.target)) close(false); if (!toc.contains(e.target)) open(false); });
  panel.querySelector('.source-close').addEventListener('click', () => close(true));
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(true); if (toc.classList.contains('open')) { open(false); button.focus(); } } });
  addEventListener('resize', place);
}
