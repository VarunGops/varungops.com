"""Mechanical checks for the notes' second pass, so the rewrite can't quietly change a fact.

  python3 scripts/notes/verify.py diff OLD.md NEW.md   every figure (dose, %, mmHg, days...) that the rewrite removed or added
  python3 scripts/notes/verify.py cites NOTE.md        every DOI looked up on Crossref: resolves, title and year, or NOT FOUND

A figure in the diff isn't wrong by itself (a correction changes one), but each one must be accounted for in the
note's verification report. Footnote text is left out of the figure diff: citations are checked by `cites`.
"""
import json
import re
import sys
import urllib.parse
import urllib.request
from collections import Counter

UNITS = {
    'mg': 'mg', 'milligrams': 'mg', 'g': 'g', 'grams': 'g', 'gram': 'g', 'mcg': 'microgram', 'µg': 'microgram',
    'μg': 'microgram', 'micrograms': 'microgram', 'microgram': 'microgram', 'kg': 'kg', 'ml': 'mL', 'mL': 'mL',
    'mm': 'mm', 'cm': 'cm', 'mmHg': 'mmHg', 'cmH2O': 'cmH2O', 'Gy': 'Gy', 'units': 'units', 'unit': 'units',
    'mmol/L': 'mmol/L', 'mmol': 'mmol', '%': '%',
    'h': 'hours', 'hr': 'hours', 'hrs': 'hours', 'hour': 'hours', 'hours': 'hours',
    'min': 'minutes', 'mins': 'minutes', 'minute': 'minutes', 'minutes': 'minutes',
    'day': 'days', 'days': 'days', 'week': 'weeks', 'weeks': 'weeks', 'wk': 'weeks', 'wks': 'weeks',
    'month': 'months', 'months': 'months', 'mo': 'months', 'year': 'years', 'years': 'years', 'yr': 'years', 'yrs': 'years',
}
NUM = r'\d+(?:[.,]\d+)?'
UNIT = '|'.join(sorted((re.escape(u) for u in UNITS), key=len, reverse=True))
FIGURE = re.compile(rf'(?<![\w.])({NUM}(?:\s?(?:–|-|to)\s?{NUM})?)\s?({UNIT})?(?![\w])')


def strip_footnotes(text):
    out, i = [], 0
    while i < len(text):
        if text.startswith('^[', i):
            depth, j = 0, i + 1
            while j < len(text):
                depth += {'[': 1, ']': -1}.get(text[j], 0)
                if depth == 0: break
                j += 1
            i = j + 1
        else:
            out.append(text[i]); i += 1
    return ''.join(out)


def body_numbers(text):
    """Figures in the prose, with their unit normalised; bare numbers are kept too (grades, scores, ratios)."""
    text = strip_footnotes(re.sub(r'^---\n.*?\n---\n', '', text, flags=re.S))
    text = re.sub(r'https?://\S+|\[\^\d+\]', '', text)
    out = []
    for num, unit in FIGURE.findall(text):
        num = re.sub(r'\s?(?:-|to)\s?', '–', num) if re.search(rf'{NUM}\s?(?:-|to)\s?{NUM}', num) else num
        num = re.sub(r'\s?–\s?', '–', num)
        u = UNITS.get(unit, unit) if unit else ''
        out.append(num + ('%' if u == '%' else (f' {u}' if u else '')))
    return out


def number_diff(old, new):
    a, b = Counter(body_numbers(old)), Counter(body_numbers(new))
    return sorted((a - b).elements()), sorted((b - a).elements())


def dois(text):
    found = re.findall(r'(?:doi:\s*|doi\.org/)(10\.\d{4,9}/(?:\([^\s()]*\)|[^\s,;()\]])+)', text, flags=re.I)
    seen = []
    for d in (d.rstrip('.') for d in found):
        if d not in seen: seen.append(d)
    return seen


def crossref(doi):
    url = 'https://api.crossref.org/works/' + urllib.parse.quote(doi)
    req = urllib.request.Request(url, headers={'User-Agent': 'notes-citation-check/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            m = json.load(r)['message']
        year = (m.get('issued', {}).get('date-parts') or [[None]])[0][0]
        return f"{(m.get('title') or ['?'])[0][:90]} ({(m.get('container-title') or ['?'])[0][:40]}, {year})"
    except Exception as e:  # noqa: BLE001 - any failure is reported, not raised
        return f'NOT FOUND ({type(e).__name__})'


def main(argv):
    if len(argv) == 3 and argv[0] == 'diff':
        removed, added = number_diff(open(argv[1]).read(), open(argv[2]).read())
        print(f'Figures removed by the rewrite ({len(removed)}): ' + ', '.join(removed))
        print(f'Figures added by the rewrite ({len(added)}): ' + ', '.join(added))
    elif len(argv) == 2 and argv[0] == 'cites':
        for d in dois(open(argv[1]).read()):
            print(f'{d}  ->  {crossref(d)}')
    else:
        print(__doc__); return 2
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
