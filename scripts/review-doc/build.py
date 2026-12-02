"""The review document: every word on varungops.com, page by page, with screenshots, for Dr Rajan's comments.

Text is read from the built pages (dist/, a drafts build), so it is exactly what a visitor reads, in order; each piece
is traced back to the source file and line that holds it, so his comments can be applied exactly.

usage: python3 scripts/review-doc/build.py <shots_dir> <out.docx>    (run from the repo root, after a drafts build and
       node scripts/review-doc/shoot.mjs <shots_dir>)
"""
import glob
import os
import re
import sys

import lxml.html
from docx import Document
from docx.enum.text import WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

GREY, RED, INK = RGBColor(0x80, 0x80, 0x80), RGBColor(0xC0, 0x1E, 0x2E), RGBColor(0x1A, 0x1A, 0x1A)

PAGES = [  # (shots name, built file, title in the document, address, note)
    ('home', 'index.html', 'Home page', 'varungops.com', None),
    ('about', 'about/index.html', 'About', 'varungops.com/about/', None),
    ('now', 'now/index.html', 'Now', 'varungops.com/now/', None),
    ('clinical-experience', 'clinical-experience/index.html', 'Clinical Experience', 'varungops.com/clinical-experience/', None),
    ('research', 'research/index.html', 'Research', 'varungops.com/research/', None),
    ('research-detail', None, 'Research: the page for each entry', 'varungops.com/research/…', None),
    ('teaching', 'teaching/index.html', 'Teaching', 'varungops.com/teaching/', None),
    ('writing', 'writing/index.html', 'Writing', 'varungops.com/writing/',
     'Hidden on the live site. The page goes live with your first published piece; until then the Writing card on the home page has no link.'),
    ('life', 'life/index.html', 'Life', 'varungops.com/life/', None),
    ('collaborate', 'collaborate/index.html', 'Collaborate', 'varungops.com/collaborate/',
     'Hidden on the live site while its words are marked as a draft. Until then the home page card reads “Working together”, with no link.'),
    ('not-found', '404.html', 'The “page not found” page', 'any address that does not exist', None),
]

SRC = [f for f in glob.glob('src/**/*', recursive=True) if os.path.isfile(f) and f.endswith(('.md', '.astro', '.js'))]
SRC_TEXT = {f: open(f, encoding='utf-8').read() for f in SRC}


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


HINT = {  # where each kind of text is expected to live, tried first
    'Your name, over the brain': ['src/components/Home.astro'],
    'Small red label': ['src/lib/content.js', 'src/lib/stops.js', 'src/components'],
    'Heading': ['src/content', 'src/lib/content.js'], 'Page heading': ['src/content', 'src/lib/content.js', 'src/pages'],
    'One line under the heading': ['src/content', 'src/lib/content.js'],
    'Link text': ['src/components/Stop.astro', 'src/components/About.astro'],
    'Link back to the home page (top corner)': ['src/layouts'], 'Back link': ['src/layouts', 'src/pages'],
    'Contact line': ['src/content/contact.md', 'src/components/Contact.astro'],
    'Small print': ['src/components/side'], 'Title in the browser tab and in Google': ['src/pages/index.astro', 'src/lib/stops.js', 'src/pages/research', 'src/pages/404.astro', 'src/content'],
    'Description in Google and in link previews': ['src/lib/content.js', 'src/pages'],
    'Picture description': ['src/components'],
}


def where(text, prefer=()):
    """The source file and line holding this text, or a note when the page works it out."""
    t = norm(text)
    if t.startswith('Now · '):
        return 'src/content/now.md (the month comes from “updated”)'
    if re.fullmatch(r'(\d+ (published|in progress|presented)( · )?)+', t):
        return 'counted from the research entries'
    pools = [[f for pre in prefer for f in SRC_TEXT if f.startswith(pre)]] if prefer else []   # in the order preferred
    if len(t) >= 20 or not prefer:
        pools.append(list(SRC_TEXT))
    for pool in pools:
      for probe in (t, t[:45], t[-45:]):
        if len(probe) < 4:
            continue
        for f in pool:
            body = SRC_TEXT[f]
            i = body.find(probe)
            if i < 0:
                i = norm(body).find(probe)
                if i < 0:
                    continue
                return f
            return f'{f}:{body.count(chr(10), 0, i) + 1}'
    return 'set in the page template'


def items(doc_path):
    """What a visitor reads on a built page, in order: (label, text) pairs."""
    root = lxml.html.parse(doc_path).getroot()
    body = root.find('body')
    out, taken = [], set()

    def add(label, el_or_text, src=None):
        t = norm(el_or_text if isinstance(el_or_text, str) else el_or_text.text_content())
        if t:
            out.append((label, t, src or where(t, HINT.get(label, ()))))

    prose_n = 0
    for el in body.iter():
        if not isinstance(el.tag, str) or el in taken or any(a in taken for a in el.iterancestors()):
            continue
        cls = set((el.get('class') or '').split())
        tag = el.tag
        if el.xpath('ancestor-or-self::script|ancestor-or-self::style|ancestor-or-self::noscript'):
            continue
        if 'credits' in cls:
            for li in el.iter('li'):
                add('Credit (required by the licence)', li)
            for p in el.findall('p'):
                if 'label' not in (p.get('class') or ''):
                    add('Credit note (required by the licence)', p)
            taken.add(el)
        elif tag == 'a' and 'home-link' in cls:
            add('Link back to the home page (top corner)', el); taken.add(el)
        elif tag == 'h1' and 'name' in cls:
            add('Your name, over the brain', el); taken.add(el)
        elif tag == 'p' and 'label' in cls:
            add('Small red label', el); taken.add(el)
        elif tag == 'h1':
            add('Page heading', el); taken.add(el)
        elif tag == 'h2':
            add('Heading', el); taken.add(el)
        elif tag == 'p' and 'facts' in cls:
            add('One line under the heading', el); taken.add(el)
        elif 'go' in cls:
            add('Link text', el); taken.add(el)
        elif tag == 'ul' and 'items' in cls:
            for n, li in enumerate(el.findall('li'), 1):
                title = li.find('strong')
                home = where(norm(title.text_content()), ['src/content']).split(':')[0] if title is not None else None
                for sub in li:
                    c = set((sub.get('class') or '').split())
                    lab = ('Dates' if 'when' in c else 'Place' if 'where' in c else 'Title' if sub.tag == 'strong' else 'Description')
                    add(f'Entry {n}: {lab}', sub, None if lab == 'Description' else (home + (' (from start and end)' if lab == 'Dates' else '') if home else None))
            taken.add(el)
        elif 'prose' in cls:
            for p in el.findall('.//p'):
                prose_n += 1
                add(f'Paragraph {prose_n}', p)
            taken.add(el)
        elif tag == 'p' and 'where' in cls:
            add('Where it was published or presented', el); taken.add(el)
        elif tag == 'p' and 'small' in cls:
            add('Small print', el); taken.add(el)
        elif tag == 'p' and 'back' in cls:
            add('Back link', el); taken.add(el)
        elif tag == 'p' and el.find('.//a') is not None and el.getparent().tag == 'div' and el.getparent().getparent() is not None and 'stop' in (el.getparent().getparent().get('class') or ''):
            add('Contact line', el); taken.add(el)
    return out, root


def meta(root):
    title = norm(root.findtext('.//title') or '')
    d = root.xpath('//meta[@name="description"]/@content')
    alts = [(norm(a)) for a in root.xpath('//img/@alt') if norm(a)]
    return title, (d[0] if d else ''), alts


def para(doc, text='', size=11, color=INK, bold=False, italic=False, after=4, before=0, style=None):
    p = doc.add_paragraph(style=style)
    p.paragraph_format.space_after, p.paragraph_format.space_before = Pt(after), Pt(before)
    if text:
        r = p.add_run(text); r.font.size = Pt(size); r.font.color.rgb = color; r.bold = bold; r.italic = italic
    return p


def item(doc, label, text, src):
    lp = para(doc, after=0, before=6)
    r = lp.add_run(label.upper()); r.font.size = Pt(7.5); r.font.color.rgb = RED; r.bold = True
    r = lp.add_run('   ' + src); r.font.size = Pt(7); r.font.color.rgb = GREY
    para(doc, text, size=11, after=2)


def rule(doc):
    p = para(doc, after=6)
    pb = OxmlElement('w:pBdr'); b = OxmlElement('w:bottom')
    for k, v in (('val', 'single'), ('sz', '4'), ('space', '1'), ('color', 'BFBFBF')):
        b.set(qn(f'w:{k}'), v)
    pb.append(b); p._p.get_or_add_pPr().append(pb)


def main(shots, out):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    for side in ('left_margin', 'right_margin', 'top_margin', 'bottom_margin'):
        setattr(sec, side, Cm(2))
    st = doc.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(11)
    for name, size in (('Title', 26), ('Heading 1', 18), ('Heading 2', 13)):
        s = doc.styles[name]; s.font.name = 'Calibri'; s.font.size = Pt(size); s.font.color.rgb = INK
        s.paragraph_format.keep_with_next = True

    doc.add_paragraph('varungops.com: every word on the site', style='Title')
    para(doc, 'Page by page, for your comments. Taken from the site as it stood on 2 December 2026.', size=11, color=GREY, after=14)
    doc.add_paragraph('How to use this', style='Heading 2')
    for line in GUIDE:
        para(doc, line, after=6)
    doc.add_paragraph('Contents', style='Heading 2')
    for n, (_, _, title, addr, note) in enumerate(PAGES, 1):
        para(doc, f'{n}.  {title}' + ('   (hidden on the live site)' if note else ''), after=1)
    para(doc, f'{len(PAGES) + 1}.  Questions and suggestions from me', after=1)

    for n, (shot, built, title, addr, note) in enumerate(PAGES, 1):
        doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
        doc.add_paragraph(f'{n}.  {title}', style='Heading 1')
        para(doc, addr, size=10, color=GREY, after=6)
        if note:
            para(doc, note, size=10, italic=True, color=RED, after=8)
        if shot == 'research-detail':
            para(doc, 'Each research entry opens a page of its own. This is how the first one looks; the words for every entry follow below it.', after=8)
        doc.add_paragraph('How the page looks now', style='Heading 2')
        files = sorted(glob.glob(os.path.join(shots, f'{shot}-*.jpg')))
        para(doc, f'{len(files)} screen{"s" if len(files) != 1 else ""}, top to bottom, on a laptop.', size=9, color=GREY, after=4)
        for f in files:
            doc.add_picture(f, width=Cm(17))
            doc.paragraphs[-1].paragraph_format.space_after = Pt(6)
        doc.add_paragraph('What it says, in order', style='Heading 2')
        builts = [built] if built else sorted(glob.glob('dist/research/*/index.html'))
        for b in builts:
            path = os.path.join('dist', b) if built else b
            if not built:
                rule(doc)
                para(doc, 'varungops.com/' + os.path.relpath(os.path.dirname(path), 'dist') + '/', size=9, color=GREY, after=2)
            got, root = items(path)
            for label, text, src in got:
                if not built and label in ('Small red label', 'Where it was published or presented'):
                    src = 'src/content/research/' + os.path.basename(os.path.dirname(path)) + '.md'
                item(doc, label, text, src)
            title_t, desc, alts = meta(root)
            if built or b == builts[-1]:
                doc.add_paragraph('Shown in Google results and link previews', style='Heading 2')
            item(doc, 'Title in the browser tab and in Google', title_t, where(title_t.split(' · ')[0], HINT['Title in the browser tab and in Google']))
            item(doc, 'Description in Google and in link previews', desc, where(desc, HINT['Description in Google and in link previews']))
            if alts and built:
                doc.add_paragraph('Picture descriptions (read aloud to blind visitors)', style='Heading 2')
                for a in alts:
                    item(doc, 'Picture description', a, where(a, HINT['Picture description']))

    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
    doc.add_paragraph(f'{len(PAGES) + 1}.  Questions and suggestions from me', style='Heading 1')
    para(doc, 'Answer in a comment on each, or just tell me in chat.', size=10, color=GREY, after=8)
    for n, (head, body) in enumerate(QUESTIONS, 1):
        p = para(doc, after=2, before=8)
        r = p.add_run(f'{n}.  {head}'); r.bold = True; r.font.size = Pt(11)
        para(doc, body, after=4)
    doc.save(out)


GUIDE = [
    'Each page of the site has its own section here. It opens with screenshots of how the page looks now, top to bottom, and then every word on it in the order a visitor reads it.',
    'To change something, select it and add a Word comment, or type over it with track changes on. To add something new, type it where it should go, or leave a comment saying where.',
    'For pictures, mark the screenshots with where they should go, and send the images across with this file.',
    'The small red label above each piece of text says what it is. The grey file name next to it is for me, so I can find it in the code. You can ignore it.',
    'Two pages, Writing and Collaborate, are built but hidden on the live site, and their sections say why.',
    'The credits at the foot of each page are there because the licences for the anatomy data require them. The wording can change, but each source has to stay credited.',
]

QUESTIONS = [
    ('The Now page still says November 2026.',
     'It is the only page dated to the month, so it reads as stale the moment the month turns. Do you want to update it now, and shall I set myself a reminder to ask you on the first of each month?'),
    ('Four research entries have no description.',
     'The MRes project, the case report, the Pott’s spine and ependymoma talks and the pathology study each open a page of their own with only a title on it. A line or two each would make those pages worth opening. Otherwise I can stop them opening a page at all until there is something to say. For the MRes project, please check with your supervisors before saying more in public about the craniosynostosis work.'),
    ('Two clinical posts and one teaching entry are listed without a description.',
     'The internship at Adichunchanagiri, the West Middlesex observership and the NHS England Train the Healthcare Trainer course show only a title, place and dates. That is fine as it is, but one sentence each would match the others.'),
    ('Should Collaborate go live?',
     'Its words are written and the page is built, but it is marked as a draft. Once you are happy with the wording here, I can switch it on.'),
    ('What will your first piece of writing be?',
     'The Writing page goes live with the first published piece. If you have a short essay or a reflective piece in mind, the page is ready for it.'),
    ('A photograph of you.',
     'There is no photograph anywhere on the site. A small, plain portrait on the About page, below the heart, would put a face to the name for anyone who meets you later. Only if you would like one.'),
    ('Photographs on the Life page.',
     'Life mentions football, skating, music and cooking. One or two of your own photographs there would carry more than the words. Mark the spot on the screenshot and send the pictures.'),
    ('A small layout fault on the home page.',
     'At the Contact section, the “Contact” marker on the red line sits on top of the LinkedIn and ORCID links. I will fix that whatever else changes.'),
    ('Which email address do you want on the site?',
     'The site shows drvarungopal@outlook.com. If you would rather use another address, tell me which.'),
]

if __name__ == '__main__':
    main(*sys.argv[1:3])
