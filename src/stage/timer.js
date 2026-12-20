// When a panel opens, waits and dissolves. It knows nothing about the page: it is told where the pointer is, and calls
// back. `first` is the rest before a panel opens, `dwell` the longer one before it replaces another, `grace` how long it
// outstays the pointer.
export function createTimer({ first, dwell, grace, open, close }) {
  let current = null, wanted = null, opening = 0, closing = 0;
  const stopOpening = () => { clearTimeout(opening); opening = 0; wanted = null; }, stopClosing = () => { clearTimeout(closing); closing = 0; };
  const T = {
    get current() { return current; },
    // `moving`: the pointer is on its way somewhere, so a region it is only crossing must not replace an open panel
    over(id, moving = false) {
      stopClosing(); if (id === current) return stopOpening(); if (id === wanted && !(moving && current)) return;
      stopOpening(); wanted = id; opening = setTimeout(() => T.now(id), current ? dwell : first);
    },
    now(id) { stopOpening(); stopClosing(); if (id === current) return; current = id; open(id); },
    hold() { stopOpening(); stopClosing(); },
    out() { stopOpening(); if (current && !closing) closing = setTimeout(T.shut, grace); },
    shut() { stopOpening(); stopClosing(); if (!current) return; const was = current; current = null; close(was); },
  };
  return T;
}
