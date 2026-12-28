"""Read an Orchestra Instruments product (the full pack or one of the separate products) from its repo.

Facts come from singles.PRODUCTS (titles, instruments, extra pictures, the shop description) and
exports/manifest.json (sizes, triangle counts, moving parts, textures). Nothing is written here by hand
except the sentences that frame those facts, which match the live Orchestra Instruments page.
"""
import datetime
import json
import os
import sys

REPO = os.path.expanduser('~/Documents/Scripts/orchestra_instruments')
# Programs the files were opened in (checked by hand or by script); the page names only these.
TESTED = ['Blender', 'Godot 4.7', 'Unreal Engine 5.5', 'TouchDesigner']
TESTED_HOW = ['GLB and FBX import into Godot 4.7 at real size, Y-up, with every part, UV map and texture.',
              'GLB and FBX import into Unreal Engine 5.5 at real size, with every part and texture.',
              'FBX and OBJ open in TouchDesigner at real size.']


def _zip_mb(product: str, package) -> float | None:
    name = f'Orchestra_Instruments_V{package.VERSION}.zip' if product == 'full' else os.path.join('singles', f'{product}_V{package.VERSION}.zip')
    path = os.path.join(REPO, 'dist', name)
    return round(os.path.getsize(path) / 1e6, 1) if os.path.exists(path) else None


def _load():
    sys.path.insert(0, REPO)
    import package  # noqa: E402  (the repo's own module)
    import singles  # noqa: E402
    sys.path.pop(0)
    manifest = json.load(open(os.path.join(REPO, 'exports', 'manifest.json')))
    return package, singles, manifest


def _day(iso: str) -> str:
    d = datetime.date.fromisoformat(iso)
    return f'{d.day} {d:%B %Y}'


def _join(words: list[str]) -> str:
    return words[0] if len(words) == 1 else ', '.join(words[:-1]) + ' and ' + words[-1]


def _weights(items: list[dict]) -> str:
    full = {i['name']: i['triangles']['lod0'] for i in items}
    light = sum(i['triangles']['lod2'] for i in items)
    return (f'{sum(full.values()):,} triangles in all at full detail, {light:,} in the lightest files. '
            f'At full detail the lightest model has {min(full.values()):,}, the grand piano {full["grand_piano"]:,}.')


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
            size_mm=e['size_mm'], triangles=e['triangles'], parts=len(e['parts']),
            sockets=len([x for x in e.get('empties', []) if '_socket_' in x]),
            turntable=os.path.join(REPO, 'renders', 'turntables', n + '.mp4'),
            picture=os.path.join(REPO, 'renders', n + '.jpg'),
        ))
    moving = [i['title'] for i in items if i['moving']]
    textured = [i['title'].lower() for i in items if i['textured']]
    one = len(items) == 1
    formats = [
        f'GLB, FBX, OBJ and USDZ for {"the instrument" if one else "every instrument"}, plus the Blender file.',
        'USDZ opens in Quick Look on a Mac, iPhone or iPad: put the instrument in your room at real size.',
        'Three detail levels in GLB and FBX: full, about 45 % and about 18 % of the triangles.',
        *([_weights(items)] if product == 'full' else []),
        f'A PDF catalogue with {"the" if one else "every"} instrument\'s size, counts and parts.',
    ]
    socketed = [i['title'] for i in items if i['sockets']]
    hinged = [i['title'] for i in items if i['moving'] and not i['sockets']]
    animate = 'Each instrument is split into named parts under one root.'
    if product == 'full':
        animate += (f' On {len([i for i in items if i["moving"]])} of them the parts that move have their own pivot, among them the trombones\' slides, '
                    'the trumpet\'s pistons, the piano\'s lid, fallboard, music desk and pedals, the harp\'s seven pedals, '
                    'the hurdy-gurdy\'s wheel and the harpsichord\'s lid.')
    elif hinged:
        animate += f' On {_join(hinged)} the parts that move have their pivot on the hinge, slide or axis.'
    if socketed:
        animate += (f' On {"the bowed strings" if product == "full" else _join(socketed)} every string, peg and tuner is its own object '
                    'with its pivot in place, and empties mark the contact points: bowing points, chin, shoulder, first position.')
    animate += ' There is no armature, so the parts fit any rig or animation of your own.'
    notes = ['The models are stylised, not engineering copies.']
    if product == 'full':                                              # the live pack page's wording
        notes.append('Wood grain is an image texture on the bowed strings, the harp, the wooden bars, the keyboards, '
                     'the mandolin and the hurdy-gurdy. Everything else has a plain colour, most with a roughness map.')
    else:
        notes.append(f'Colour textures are used on the {_join(textured)}.' + ('' if len(textured) == len(items) else ' Everything else has a plain colour, most with a roughness map.')
                     if textured else 'Every part has a plain colour, most with a roughness map.')
    notes += ['The two lighter detail levels keep the shape for real-time use; check them at the distance you need.',
              'Every file was re-imported and checked in Blender. ' + ' '.join(TESTED_HOW) ,
              'No real maker\'s name or logo appears anywhere.']
    licence = ('Use the models in any number of your own projects, personal or commercial. You may not resell or share '
               'the model files themselves. Personal licence: one person. Studio licence, chosen at checkout: up to 10 people '
               'in one studio, school or company. The full text is in the download.')
    present = [f for f, _ in families if any(i['family'] == f for i in items)]
    auto_uv = all('auto_uv' in manifest[n] for n in names)
    mb = _zip_mb(product, package)
    tech = [
        ['Units and axes', 'Metres, at real size. GLB and USDZ are Y-up; FBX and OBJ are written Y-up, −Z forward.'],
        ['Hierarchy', 'One root empty per instrument, every part a named mesh under it (Violin_bridge, Violin_peg_A …).'],
        ['UV maps', ('Every part has one. Wood parts keep a tiling map for the grain; every other part has a clean, '
                     'non-overlapping unwrap in 0–1, ready to bake or paint.') if auto_uv else 'Only the wood parts carry a UV map, for the grain.'],
        ['Textures', package.maps_text(manifest, names) + '.'],
        ['Materials', 'glTF metallic-roughness (Principled BSDF in Blender), named after what they are: ebony, brass, mahogany, felt …'],
        ['Detail levels', 'Full detail in every format; GLB and FBX also at about 45 % and 18 % of the triangles (LOD1 and LOD2).'],
        ['Opened in', _join(TESTED)],
        *([['Download', f'One ZIP, {mb} MB']] if mb else []),
        ['Version', f'{package.VERSION}. Updates are free for everyone who bought.'],
    ]
    return dict(items=items, count=len(items), about=about, formats=formats, animate=animate, notes=notes,
                licence=licence, families=present if len(present) > 1 else [], tech=tech,
                extras=[os.path.join(REPO, 'renders', x + '.jpg') for x in extras if os.path.exists(os.path.join(REPO, 'renders', x + '.jpg'))],
                version=package.VERSION, updated=_day(package.RELEASED), history=[list(h) for h in package.HISTORY],
                whatsNew=[x[2:] for x in package.NEW.splitlines()] if product == 'full' else [singles.NEW[product]],
                packCount=package.COUNT, packPrice=singles.PACK_PRICE)
