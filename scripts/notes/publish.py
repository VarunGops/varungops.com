"""His checked notes, from Obsidian's markdown to the site's.

The review agents leave a public version of each note in notes-review/public/<slug>.md, still in Obsidian syntax. This
turns each into src/content/notes/<slug>.md:
  - inline footnotes ^[source] become numbered references [^n], listed at the foot (one number per distinct source);
  - [[wikilinks]] to another published note become links to its page; to anything else, plain text; embeds go;
  - > [!type] callouts become boxes, and active-recall [!question] callouts fold their answer away;
  - the front matter keeps what the site needs, and every note starts as a draft until Dr Rajan signs it off.

usage: python3 scripts/notes/publish.py   (from the repo root)
"""
import glob
import html
import json
import os
import re

SRC, OUT = 'notes-review/public', 'src/content/notes'
APPROVED = 'notes-review/approved.txt'   # one slug per line: the notes he has read and signed off


def footnotes(text):
    out, notes, i = [], [], 0
    while i < len(text):
        if text.startswith('^[', i):
            depth, j = 0, i + 1
            while j < len(text):
                if text[j] == '[': depth += 1
                elif text[j] == ']':
                    depth -= 1
                    if depth == 0: break
                j += 1
            note = text[i + 2:j].strip()
            if note not in notes: notes.append(note)
            out.append(f'[^{notes.index(note) + 1}]'); i = j + 1
        else:
            out.append(text[i]); i += 1
    return ''.join(out), notes


def wikilinks(text, titles):
    text = re.sub(r'!\[\[[^\]]*\]\]', '', text)
    def link(m):
        target, _, alias = m.group(1).partition('|')
        name = target.split('#')[0].strip()
        shown = alias.strip() or name
        slug = titles.get(name.lower())
        return f'[{shown}](/notes/{slug}/)' if slug else shown
    return re.sub(r'\[\[([^\]]+)\]\]', link, text)


def callouts(text):
    lines, out, i = text.split('\n'), [], 0
    while i < len(lines):
        m = re.match(r'^>\s*\[!(\w+)\][+-]?\s*(.*)$', lines[i])
        if not m:
            out.append(lines[i]); i += 1; continue
        kind, title = m.group(1).lower(), m.group(2).strip()
        body = []; i += 1
        while i < len(lines) and lines[i].startswith('>'):
            body.append(re.sub(r'^>\s?', '', lines[i])); i += 1
        plain = html.escape(re.sub(r'[*_`]', '', title) or kind.capitalize())
        inner = '\n'.join(body).strip()
        if kind == 'question':
            out += [f'<details class="callout callout-question"><summary>{plain}</summary>', '', inner, '', '</details>']
        else:
            out += [f'<aside class="callout callout-{kind}">', f'<p class="callout-title">{plain}</p>', '', inner, '', '</aside>']
    return '\n'.join(out)


def front(text):
    m = re.match(r'^---\n([\s\S]*?)\n---\n', text)
    meta = {}
    for line in m.group(1).split('\n'):
        k, _, v = line.partition(':')
        if not v: continue
        v = v.strip()
        if v.startswith('['):
            try: meta[k.strip()] = json.loads(v)
            except ValueError: meta[k.strip()] = [x.strip().strip('"') for x in v.strip('[]').split(',') if x.strip()]
        else:
            meta[k.strip()] = v.strip('"').strip("'")
    return meta, text[m.end():]


def q(s):
    return json.dumps(s, ensure_ascii=False) if re.search(r'[:#\[\]{}&*!|>\'"%@`,]', s) or s != s.strip() else s


def convert(text, titles, approved=()):
    meta, body = front(text)
    body = re.sub(r'^\s*# .*\n', '', body, count=1)               # the page prints its own heading
    body, notes = footnotes(body)
    body = callouts(wikilinks(body, titles)).rstrip() + '\n'
    if notes:
        body += '\n' + '\n'.join(f'[^{n}]: {t}' for n, t in enumerate(notes, 1)) + '\n'
    slug = meta.get('slug', '')
    src = meta.get('sources', [])
    src = src if isinstance(src, list) else [src]
    fm = [f'title: {q(meta["title"])}', f'specialty: {q(meta.get("specialty", ""))}', f'summary: {q(meta.get("summary", ""))}',
          f'checked: {q(meta.get("checked", ""))}', 'sources:'] + [f'  - {q(s)}' for s in src] + [f'draft: {"false" if slug in approved else "true"}']
    return '---\n' + '\n'.join(fm) + '\n---\n' + body


def main():
    files = sorted(glob.glob(f'{SRC}/*.md'))
    titles = {}
    for f in files:
        meta, _ = front(open(f).read()); slug = os.path.basename(f)[:-3]
        for name in [meta.get('title', '')] + (meta.get('aliases') or []):
            if name: titles[name.lower()] = slug
    approved = set(open(APPROVED).read().split()) if os.path.exists(APPROVED) else set()
    os.makedirs(OUT, exist_ok=True)
    for f in files:
        slug = os.path.basename(f)[:-3]
        text = open(f).read().replace('\n---\n', f'\nslug: {slug}\n---\n', 1)
        open(f'{OUT}/{slug}.md', 'w').write(convert(text, titles, approved))
    print(f'{len(files)} notes, {len(approved & {os.path.basename(f)[:-3] for f in files})} signed off')


if __name__ == '__main__':
    main()
