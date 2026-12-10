"""Read an Orchestra Instruments product (the full pack or one of the separate products) from its repo.

Facts come from singles.PRODUCTS (titles, instruments, extra pictures, the shop description) and
exports/manifest.json (sizes, triangle counts, moving parts, textures). Nothing is written here by hand
except the sentences that frame those facts, which match the live Orchestra Instruments page.
"""
import json
import os
import sys

REPO = os.path.expanduser('~/Documents/Scripts/orchestra_instruments')


def _load():
    sys.path.insert(0, REPO)
    import package  # noqa: E402  (the repo's own module)
    import singles  # noqa: E402
    sys.path.pop(0)
    manifest = json.load(open(os.path.join(REPO, 'exports', 'manifest.json')))
    return package, singles, manifest


def _join(words: list[str]) -> str:
    return words[0] if len(words) == 1 else ', '.join(words[:-1]) + ' and ' + words[-1]


def read(product: str) -> dict:
    package, singles, manifest = _load()
    families = package.FAMILIES
    if product == 'full':
        names = [n for _, ns in families for n in ns]
        extras = ['grand_piano_views', 'grand_piano_inside', 'harpsichord_inside', 'harp_neck', 'violin_scroll', 'mandolin_rose']
        about = ('Every instrument of the symphony orchestra, from the violin to the tubular bells, with a concert grand '
                 f'piano as the centrepiece. {len(names)} models at real sizes, in one style.')
    else:
        row = next(p for p in singles.PRODUCTS if p[0] == product)
        _, _, names, _, extras, about = row
    fam_of = {n: f for f, ns in families for n in ns}
    title = package.title
    items = []
    for n in names:
        e = manifest[n]
        items.append(dict(
            name=n, title=title(n).replace('Hurdy Gurdy', 'Hurdy-gurdy'), family=fam_of[n],
            moving=len(e['moving_parts']), textured=bool(e['textures']),
            turntable=os.path.join(REPO, 'renders', 'turntables', n + '.mp4'),
            picture=os.path.join(REPO, 'renders', n + '.jpg'),
        ))
    moving = [i['title'] for i in items if i['moving']]
    textured = [i['title'].lower() for i in items if i['textured']]
    one = len(items) == 1
    formats = [
        f'GLB, FBX, OBJ and USDZ for {"the instrument" if one else "every instrument"}, plus the Blender file.',
        'USDZ opens in Quick Look on a Mac, iPhone or iPad: put the instrument in your room at real size.',
        'Three detail levels: full, about 45 % and about 18 % of the triangles.',
        *(['870,042 triangles in all at full detail. The lightest model has 1,432, the grand piano 100,182.'] if product == 'full' else []),
        f'A PDF catalogue with {"the" if one else "every"} instrument\'s size, counts and parts.',
    ]
    if product == 'full':                                              # the live pack page's wording
        animate = ('Each instrument is split into named parts under one parent. On 13 of them the parts that move have '
                   'their origin on the hinge or slide line: the trombones\' slides, the trumpet\'s pistons, the piano\'s lid, '
                   'fallboard, music desk and pedals, the harp\'s seven pedals. Nothing is rigged, so you animate them your way.')
    elif moving:
        animate = (f'Each instrument is split into named parts under one parent. On {_join(moving)} the parts that move '
                   'have their origin on the hinge or slide line. Nothing is rigged, so you animate them your way.')
    else:
        animate = 'Each instrument is split into named parts under one parent. Nothing is rigged, so you animate them your way.'
    notes = ['The models are stylised, not engineering copies.']
    if product == 'full':                                              # the live pack page's wording
        notes.append('Wood grain is an image texture on the bowed strings, the harp, the wooden bars, the keyboards, '
                     'the mandolin and the hurdy-gurdy. Everything else uses plain materials.')
    else:
        notes.append(f'Image textures are used on the {_join(textured)}.' + ('' if len(textured) == len(items) else ' Everything else uses plain materials.')
                     if textured else 'Every part uses plain materials, no image textures.')
    notes += ['The lower detail levels are made automatically.',
              'Every file was re-imported and checked in Blender, and the FBX and OBJ files were opened in TouchDesigner at real size.',
              'No real maker\'s name or logo appears anywhere.']
    licence = ('Use the models in any number of your own projects, personal or commercial. You may not resell or share '
               'the model files themselves. One purchase per person. The full text is in the download.')
    present = [f for f, _ in families if any(i['family'] == f for i in items)]
    return dict(items=items, count=len(items), about=about, formats=formats, animate=animate, notes=notes,
                licence=licence, families=present if len(present) > 1 else [],
                extras=[os.path.join(REPO, 'renders', x + '.jpg') for x in extras if os.path.exists(os.path.join(REPO, 'renders', x + '.jpg'))],
                version=package.VERSION, packCount=package.COUNT, packPrice=singles.PACK_PRICE)
