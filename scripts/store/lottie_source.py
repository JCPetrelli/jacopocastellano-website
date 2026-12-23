"""Read one Lottie pack from the lottie_animations repo: its Gumroad LISTING.md and metadata.csv.

Every text on a product page comes from these two files (or, for the two oldest packs that have no
LISTING.md, from the pack's README.md). Nothing is written here by hand.
"""
import csv
import os
import re

PACKS = os.path.expanduser('~/Documents/Scripts/lottie_animations/packs')
VARIANT = re.compile(r'-(dark|light)$')


def _section(text: str, heading: str) -> str:
    m = re.search(rf'^## {re.escape(heading)}[^\n]*\n(.*?)(?=^## |\Z)', text, re.S | re.M)
    return m.group(1).strip() if m else ''


def _paragraphs(block: str) -> list[str]:
    return [' '.join(p.split()) for p in re.split(r'\n\s*\n', block.strip()) if p.strip()]


def _bullets(block: str) -> list[str]:
    """Markdown bullets, with their wrapped continuation lines joined."""
    items, cur = [], None
    for line in block.splitlines():
        if line.startswith('- '):
            if cur is not None:
                items.append(cur)
            cur = line[2:].strip()
        elif cur is not None and line.startswith('  '):
            cur += ' ' + line.strip()
    if cur is not None:
        items.append(cur)
    return [' '.join(i.split()) for i in items]


def _split_top(text: str) -> list[str]:
    """Split on commas that are not inside brackets or quotes."""
    out, depth, cur, quote = [], 0, '', False
    for ch in text:
        if ch == '"':
            quote = not quote
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0 and not quote:
            out.append(cur.strip())
            cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out


def _parse_listing(text: str) -> dict:
    head = dict(re.findall(r'^- \*\*([^:*]+):\*\*\s*(.+)$', text, re.M))
    desc = _section(text, 'Description')
    blocks = re.split(r'\n\s*\n', desc)
    intro, inside, notes, formats, specs, licence = [], [], [], [], [], ''
    mode = 'intro'
    i = 0
    while i < len(blocks):
        b = blocks[i].strip()
        low = b.lower()
        if low.startswith('what is in the pack'):
            mode = 'inside'
        elif re.match(r'each \w+ comes as', low):
            mode = 'formats'
        elif b.startswith('- '):
            (inside if mode == 'inside' else formats if mode == 'formats' else notes).extend(_bullets(b))
            mode = 'notes' if mode == 'inside' else mode
        elif low.startswith('specs:'):
            specs = [s.strip() for s in re.split(r'(?<=\.)\s+', ' '.join(b[6:].split())) if s.strip()]
        elif low.startswith('license:') or low.startswith('licence:'):
            licence = ' '.join(b.split(':', 1)[1].split())
        elif mode == 'intro':
            intro.extend(_paragraphs(b))
        else:
            notes.extend(_paragraphs(b))
        i += 1
    m = re.search(r'\(([\d.]+ ?MB)\)', head.get('Buyer file', ''))
    tags = [t.strip() for t in _section(text, 'Tags').replace('\n', ' ').split(',') if t.strip()]
    return dict(name=head.get('Name', ''), summary=' '.join(_section(text, 'Summary').split()),
                intro=intro, inside=inside, notes=notes, formats=formats, specs=specs,
                licence=licence[:1].upper() + licence[1:], zip=m.group(1) if m else '', tags=tags)


def _storefront(text: str) -> str:
    """Old READMEs talk about marketplaces ("Gumroad extras (over IconScout's ...)"); the site does not."""
    return re.sub(r'^Gumroad extras \([^)]*\):\s*', 'Also included: ', text)


def _parse_readme(root: str) -> dict:
    """The two oldest packs: a README.md for the pack and the buyer's README.txt / LICENSE.txt, no listing."""
    text = open(os.path.join(root, 'README.md')).read()
    paras = _paragraphs(text.split('\n## ')[0].split('\n', 1)[1].split('\n|')[0])
    buyer = open(os.path.join(root, 'gumroad', 'README.txt')).read()
    formats = [f'`{m[0]}`: {m[1].strip()}' for m in re.findall(r'^\s+(\.\w+)\s+(.+)$', buyer, re.M) if m[0] != '.gif']
    if not formats:
        line = re.search(r'^Each folder:(.*)$', buyer, re.M)
        formats = [f'`{e}`: {d}' for e, d in re.findall(r'(\.\w+) \(([^)]+)\)', line.group(1))] if line else []
    spec = re.search(r'^Specs:(.*?)(?:\n\s*\n|\Z)', buyer, re.S | re.M)
    specs = [x.strip() for x in re.split(r'(?<=\.)\s+', ' '.join(spec.group(1).split())) if x.strip()] if spec else []
    lic = open(os.path.join(root, 'gumroad', 'LICENSE.txt')).read()
    use = re.search(r'personal and commercial projects: ([^;]+);', lic)
    licence = (f'Personal and commercial use ({use.group(1).strip()}). No resale or redistribution of the files. '
               'The full text is in LICENSE.txt inside the zip.') if use else ''
    return dict(name=text.splitlines()[0].lstrip('# ').split(':')[0], summary='', intro=paras[:1],
                inside=[], notes=[_storefront(x) for x in paras[1:]], formats=formats, specs=specs, licence=licence, zip='', tags=[])


STOP = set('a an the and with of in on to its it as at by for from into over under up out off one two three four five ten that then is are'.split())


def _words(text: str) -> set[str]:
    ws = re.findall(r'[a-z0-9]+', text.lower())
    ws = [w for w in ws if w not in STOP] or ws    # "two for one" is all stop words: keep them then
    return {w[:-1] if len(w) > 3 and w.endswith('s') else w for w in ws}


def _groups(inside: list[str], items: list[tuple[str, str]]) -> dict[str, str]:
    """Map each animation (base file name, title) to its 'What is in the pack' group.

    The listing names every animation in prose ("Awards: trophy, gold medal that flips, ..."), not always in
    the files' order. Each listed phrase is matched to the file whose title and file name share the most words
    with it, one phrase per file. The groups are used only when every bullet has a label, the counts add up
    and every file finds its own phrase; otherwise the page shows no group filter.
    """
    labelled = [b.split(':', 1) for b in inside]
    if not labelled or any(len(x) != 2 or len(x[0]) > 40 for x in labelled):
        return {}
    phrases = [(label.strip(), _words(ph)) for label, rest in labelled for ph in _split_top(rest.rstrip('.'))]
    if len(phrases) != len(items):
        return {}
    keys = [(base, _words(title) | _words(base.split('-', 1)[-1])) for base, title in items]
    pairs = sorted(((len(pw & kw) / max(1, min(len(pw), len(kw))), i, j)
                    for i, (_, pw) in enumerate(phrases) for j, (_, kw) in enumerate(keys) if pw & kw), reverse=True)
    used_p, used_k, out = set(), set(), {}
    for score, i, j in pairs:
        if i in used_p or j in used_k:
            continue
        used_p.add(i); used_k.add(j)
        out[keys[j][0]] = phrases[i][0]
    return out if len(out) == len(items) else {}


def read(pack: str) -> dict:
    root = os.path.join(PACKS, pack, 'package')
    listing = os.path.join(root, 'gumroad', 'LISTING.md')
    info = _parse_listing(open(listing).read()) if os.path.exists(listing) else _parse_readme(root)
    rows = list(csv.DictReader(open(os.path.join(root, 'metadata.csv'))))
    base_order, seen = [], set()
    for r in rows:
        b = VARIANT.sub('', r['file_name'])
        if b not in seen:
            seen.add(b)
            base_order.append((b, re.sub(r'\s*\((Dark|Light|One-Shot)\)', '', r['title'])))
    groups = _groups(info['inside'], base_order)
    order = {g: k for k, g in enumerate(dict.fromkeys(label.split(':', 1)[0].strip() for label in info['inside']))}
    items = []
    for r in rows:
        v = VARIANT.search(r['file_name'])
        title = re.sub(r'\s*\((Dark|Light)\)\s*$', '', r['title'])
        one = 'one-shot' in r['title'].lower() or 'plays once' in r['description'].lower()
        items.append(dict(
            file=r['file_name'], base=VARIANT.sub('', r['file_name']), variant=v.group(1) if v else '',
            title=re.sub(r'\s*\(One-Shot\)', '', title), description=r['description'],
            seconds=float(r['seconds'] or 0), kb=round(float(r['json_kb'] or 0)), fps=r.get('fps', ''),
            size=r.get('size', ''), oneShot=one, group=groups.get(VARIANT.sub('', r['file_name']), ''),
            preview=os.path.join(root, 'assets', r['file_name'], r['file_name'] + '.mp4'),
        ))
    showcase = sorted(f for f in os.listdir(os.path.join(root, 'pack-preview')) if f.startswith('pack-showcase') and '1920x1080' in f)
    showcase.sort(key=lambda f: ('light' in f, f))                     # dark first when there are two
    return dict(info=info, items=items, count=len(base_order), groupNames=sorted(set(groups.values()), key=lambda g: order.get(g, 99)),
                variants=sorted({i['variant'] for i in items if i['variant']}),
                showcase=os.path.join(root, 'pack-preview', showcase[0]) if showcase else '')
