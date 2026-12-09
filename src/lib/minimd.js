// The small markdown written in a page's front matter (the words after a list of entries, a card's text): paragraphs,
// ## and ### headings and dashed lists. Everything is escaped first, so the words can never become markup.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function md(src) {
  if (!src) return '';
  return src.trim().split(/\n\s*\n/).map(block => {
    const b = block.trim();
    const h = b.match(/^(#{2,3})\s+(.*)$/);
    if (h) return `<h${h[1].length}>${esc(h[2])}</h${h[1].length}>`;
    const lines = b.split('\n').map(l => l.trim());
    if (lines.every(l => l.startsWith('- '))) return `<ul>${lines.map(l => `<li>${esc(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${esc(lines.join(' '))}</p>`;
  }).join('');
}
