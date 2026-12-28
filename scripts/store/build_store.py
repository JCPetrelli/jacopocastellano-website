"""Build the store's page data and preview media from the product sources.

    python3 scripts/store/build_store.py            (or `just store`)
    python3 scripts/store/build_store.py <slug>...  (only these products)

Reads src/data/store/catalog.json. For each product writes src/data/store/generated/<slug>.json
and its preview media under public/store-media/. Lottie packs come from the lottie_animations repo,
the Orchestra products from orchestra_instruments. Only previews are published (small MP4 clips,
pictures): never the Lottie files or 3D models people buy.
"""
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor

import lottie_source
import media
import orchestra_source

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CATALOG = os.path.join(SITE, 'src', 'data', 'store', 'catalog.json')
OUT = os.path.join(SITE, 'src', 'data', 'store', 'generated')
PUBLIC = os.path.join(SITE, 'public')
MEDIA = '/store-media'
POOL = ThreadPoolExecutor(max_workers=6)

FORMAT_NAMES = {'.json': 'JSON', '.lottie': 'dotLottie', '.png': 'PNG'}


def _url(*parts: str) -> str:
    return '/'.join([MEDIA, *parts])


USED: set[str] = set()  # every media file this run writes or keeps, for the stale-file sweep


def _disk(url: str) -> str:
    path = os.path.join(PUBLIC, url.lstrip('/'))
    USED.add(path)
    return path


def _code(text: str) -> str:
    """Listing text to safe HTML: escape, then `code` spans."""
    t = text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', t)


def build_lottie(p: dict) -> dict:
    src = lottie_source.read(p['source']['pack'])
    info, slug = src['info'], p['slug']
    jobs, bgs = [], {}
    for v in src['variants'] or ['']:
        first = next(i for i in src['items'] if i['variant'] == v)
        bgs[v] = media.corner_colour(first['preview'])
    by_base: dict[str, dict] = {}
    for it in src['items']:
        url = _url(slug, it['file'] + '.mp4')
        jobs.append(POOL.submit(media.clip, it['preview'], _disk(url), p['source'].get('preset', 'lottie')))
        e = by_base.setdefault(it['base'], dict(
            title=it['title'], description=it['description'], seconds=it['seconds'], oneShot=it['oneShot'],
            group=it['group'], media={}))
        e['media'][it['variant'] or 'default'] = dict(src=url, bg=bgs[it['variant']])
    hero = _url(slug, 'hero.mp4')
    card = _url(slug, 'card.mp4')
    if src['showcase']:
        jobs.append(POOL.submit(media.clip, src['showcase'], _disk(hero), 'lottie_hero'))
        jobs.append(POOL.submit(media.clip, src['showcase'], _disk(card), 'lottie_card'))
    for j in jobs:
        j.result()
    exts = [m.group(0) for f in info['formats'] for m in [re.search(r'\.\w+', f)] if m]
    first = src['items'][0]
    facts = [{'value': str(src['count']), 'label': 'animations'}]
    if src['variants']:
        facts.append({'value': '2', 'label': 'versions each: dark and light'})
    if exts:
        facts.append({'value': str(len(exts)), 'label': 'files each: ' + ', '.join(FORMAT_NAMES.get(e, e) for e in exts)})
    if first['fps']:
        facts.append({'value': first['fps'], 'label': f'fps, {first["size"].replace("x", " × ")}, transparent'})
    if info['zip'] and len(facts) < 4:
        v, u = info['zip'].split()
        facts.append({'value': v, 'label': f'{u} download in all'})
    specs_text = ' '.join(info['specs']).lower()
    faq = [{'q': 'How do I play the files on a website?',
            'a': 'Load lottie-web or a dotLottie player and point it at the .json or .lottie file.'
                 + (' Use <code>loop: false</code> for the ones that play once.' if any(i['oneShot'] for i in src['items']) else '')}]
    if 'easy to change' in specs_text:
        faq.append({'q': 'Can I change the colours?', 'a': 'Yes. The files are vector shapes only, so any Lottie editor can recolour them.'})
    if src['variants']:
        faq.append({'q': 'Do they work on dark and light pages?', 'a': 'Yes. Every animation comes in a dark and a light version. Switch between them in the gallery above.'})
    if 'client work' in info['licence'].lower():
        faq.append({'q': 'Can I use them in client work?', 'a': 'Yes, in your own and your clients\' projects. You may not resell or share the files themselves.'})
    return dict(
        type='lottie', name=info['name'], summary=info['summary'], intro=[_code(x) for x in info['intro']],
        notes=[_code(x) for x in info['notes']], inside=[_code(x) for x in info['inside']],
        formats=[_code(x) for x in info['formats']], specs=[_code(x) for x in info['specs']],
        licence=_code(info['licence']), tags=info['tags'], count=src['count'], variants=src['variants'],
        groups=src['groupNames'], items=list(by_base.values()), facts=facts[:4], faq=faq,
        hero=hero if src['showcase'] else '', heroLarge=hero if src['showcase'] else '',
        card=card if src['showcase'] else '',
    )


def build_orchestra(p: dict) -> dict:
    src = orchestra_source.read(p['source']['product'])
    jobs, items = [], []
    for it in src['items']:
        url = _url('orchestra', it['name'] + '.mp4')
        large = _url('orchestra', 'large', it['name'] + '.mp4')
        jobs.append(POOL.submit(media.clip, it['turntable'], _disk(url), 'turntable'))
        jobs.append(POOL.submit(media.clip, it['turntable'], _disk(large), 'turntable_large'))
        items.append(dict(title=it['title'], family=it['family'], moving=it['moving'] > 0, video=url, large=large,
                          size=' × '.join(str(v) for v in it['size_mm']), tris=[it['triangles'][k] for k in ('lod0', 'lod1', 'lod2')],
                          parts=it['parts']))
    pics = []
    for x in src['extras']:
        name = os.path.basename(x)
        url, large = _url('orchestra', 'pics', name), _url('orchestra', 'pics', 'large', name)
        jobs.append(POOL.submit(media.picture, x, _disk(url), 'picture'))
        jobs.append(POOL.submit(media.picture, x, _disk(large), 'picture_large'))
        pics.append(dict(src=url, large=large))
    first = src['items'][0]
    lead = 'grand_piano' if p['source']['product'] == 'full' else first['name']
    lead_tt = os.path.join(orchestra_source.REPO, 'renders', 'turntables', lead + '.mp4')
    hero_src = os.path.join(orchestra_source.REPO, 'renders', 'film', 'orchestra_instruments_v3.mp4') \
        if p['source']['product'] == 'full' else lead_tt
    name = 'promo' if p['source']['product'] == 'full' else lead
    hero = _url('orchestra', 'hero-' + name + '.mp4')
    jobs.append(POOL.submit(media.clip, hero_src, _disk(hero), 'model_hero'))
    card = _url('orchestra', 'card-' + lead + '.mp4')
    jobs.append(POOL.submit(media.clip, lead_tt, _disk(card), 'model_card'))
    for j in jobs:
        j.result()
    one = src['count'] == 1
    facts = [{'value': str(src['count']), 'label': 'instrument' if one else 'instruments'},
             {'value': '5', 'label': 'formats: GLB, FBX, OBJ, USDZ, Blender'},
             {'value': '3', 'label': 'detail levels' + ('' if one else ' each')},
             {'value': '1:1', 'label': 'real size, in metres' if one else 'real sizes, in metres'}]
    faq = [{'q': 'Which programs open the files?', 'a': 'Any 3D program that reads GLB, FBX, OBJ or USDZ, and Blender for the .blend file. USDZ also opens in Quick Look on a Mac, iPhone or iPad.'},
           {'q': 'Are the models rigged?', 'a': 'There is no armature. Each instrument is split into named parts, and the parts that move have their pivot on the hinge, slide or axis, so you can animate them or attach them to your own rig.'},
           {'q': 'Can I retexture them?', 'a': next(v for k, v in src['tech'] if k == 'UV maps')},
           {'q': 'Which game engines?', 'a': f'The files were opened in {orchestra_source._join(orchestra_source.TESTED)}. GLB and FBX are standard, so other engines read them too, but only those are tested.'},
           {'q': 'Can I use them in commercial work?', 'a': 'Yes, in any number of your own projects, personal or commercial. You may not resell or share the model files themselves.'}]
    if p['source']['product'] != 'full':
        faq.append({'q': 'Is there a bigger pack?', 'a': f'Yes: Orchestra Instruments has all {src["packCount"]} instruments of the symphony orchestra for €{src["packPrice"]}.'})
    return dict(type='orchestra', about=src['about'], formats=src['formats'], animate=src['animate'], notes=src['notes'],
                licence=src['licence'], families=src['families'], tech=src['tech'], items=items, pictures=pics, count=src['count'],
                facts=facts, faq=faq, hero=hero, heroLarge=hero, card=card, version=src['version'], updated=src['updated'], history=src['history'], whatsNew=src['whatsNew'],
                packCount=src['packCount'], packPrice=src['packPrice'])


def main(only: list[str]) -> None:
    cat = json.load(open(CATALOG))
    os.makedirs(OUT, exist_ok=True)
    for p in cat['products']:
        if only and p['slug'] not in only:
            continue
        kind = p['source']['type']
        if kind == 'lottie':
            data = build_lottie(p)
        elif kind == 'orchestra':
            data = build_orchestra(p)
        else:
            data = dict(type='external')
        json.dump(data, open(os.path.join(OUT, p['slug'] + '.json'), 'w'), indent=1, ensure_ascii=False)
        print(f'{p["slug"]}: {kind}, {len(data.get("items", []))} items')
    known = {p['slug'] + '.json' for p in cat['products']}
    for f in os.listdir(OUT):
        if f.endswith('.json') and f not in known:
            os.remove(os.path.join(OUT, f))
            print('removed stale', f)
    media.save_cache()
    if not only:  # a full run knows every file: drop previews no product uses any more
        root = os.path.join(PUBLIC, MEDIA.lstrip('/'))
        for d, _, files in os.walk(root):
            for f in files:
                path = os.path.join(d, f)
                if path not in USED:
                    os.remove(path)
                    print('removed stale media', os.path.relpath(path, PUBLIC))


if __name__ == '__main__':
    main(sys.argv[1:])
