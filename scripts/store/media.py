"""Preview media for the store pages: small H.264 clips and resized pictures.

Outputs are cached in media-cache.json: a file is only made again when its source is newer or its
preset changed, so a rebuild does not rewrite (and re-commit) every clip.
"""
import json
import os
import subprocess
import threading

from PIL import Image

# One place for every preview size. "Grid" sizes are about 2x the largest size a tile is shown at
# (sharp on Retina screens); "large" sizes are only loaded when someone opens a tile in the viewer.
# Heroes have no large size: the 1600 px file also serves the viewer (the repo is public on GitHub,
# keep public/store-media around 200-250 MB).
# Changing a preset re-encodes the files that use it on the next `just store`.
PRESETS = {
    # Lottie animations: the source MP4s are 800 px, so one 800 px file serves the grid and the viewer.
    # crf 30 looks the same as 27 on these flat shapes and is ~20% smaller (checked 2026-12-10).
    'lottie': dict(width=800, crf=30, fps=30, tune='animation'),
    # New packs from 2026-12-23 (catalog source "preset": "lottie_compact"): ~19% smaller, keeps store-media in budget
    # without re-encoding the older packs (every re-encode stays in the git history).
    'lottie_compact': dict(width=800, crf=33, fps=30, tune='animation'),
    'lottie_hero': dict(width=1600, crf=27, tune='animation'),       # pack showcase: hero and viewer
    'lottie_card': dict(width=720, crf=28, tune='animation'),        # store card hover clip
    'turntable': dict(width=720, crf=27),                            # Orchestra grid tile
    'turntable_large': dict(width=1600, crf=25),                     # Orchestra tile opened
    'model_hero': dict(width=1600, crf=26),                          # hero and viewer
    'model_card': dict(width=720, crf=27),
    'picture': dict(width=1000, quality=82),                         # detail render in the grid
    'picture_large': dict(width=2400, quality=86),                   # detail render opened
}

CACHE = os.path.join(os.path.dirname(__file__), 'media-cache.json')
_lock = threading.Lock()
try:
    _cache: dict = json.load(open(CACHE))
except (OSError, ValueError):
    _cache = {}


def _key(out: str) -> str:
    return os.path.relpath(out, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))


def _fresh(src: str, out: str, preset: str) -> bool:
    """True when `out` exists, is newer than `src` and was made with the same preset values."""
    want = json.dumps(PRESETS[preset], sort_keys=True)
    return (os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src)
            and _cache.get(_key(out)) == want)


def _done(out: str, preset: str) -> None:
    with _lock:
        _cache[_key(out)] = json.dumps(PRESETS[preset], sort_keys=True)


def save_cache() -> None:
    with open(CACHE, 'w') as f:
        json.dump(dict(sorted(_cache.items())), f, indent=0)


def clip(src: str, out: str, preset: str) -> str:
    """Encode a preview video with a named preset: H.264, no sound, fast start. Returns `out`."""
    if _fresh(src, out, preset):
        return out
    o = PRESETS[preset]
    os.makedirs(os.path.dirname(out), exist_ok=True)
    vf = (f"fps={o['fps']}," if 'fps' in o else '') + f"scale='min({o['width']},iw)':-2:flags=lanczos"
    tune = ['-tune', o['tune']] if 'tune' in o else []
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf, '-c:v', 'libx264', '-crf', str(o['crf']),
        '-preset', 'slow', *tune, '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', out,
    ], check=True)
    _done(out, preset)
    return out


def picture(src: str, out: str, preset: str) -> str:
    """Resize a picture to at most the preset width and save it as JPEG. Returns `out`."""
    if _fresh(src, out, preset):
        return out
    o = PRESETS[preset]
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im = Image.open(src).convert('RGB')
    if im.width > o['width']:
        im = im.resize((o['width'], round(im.height * o['width'] / im.width)), Image.LANCZOS)
    im.save(out, 'JPEG', quality=o['quality'], optimize=True, progressive=True)
    _done(out, preset)
    return out


def corner_colour(video: str) -> str:
    """The colour of the top-left pixel at 1 s: the preview's background, used behind the tile."""
    raw = subprocess.run([
        'ffmpeg', '-v', 'error', '-ss', '1', '-i', video, '-frames:v', '1',
        '-vf', 'crop=4:4:0:0,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-',
    ], check=True, capture_output=True).stdout
    r, g, b = raw[:3]
    return f'#{r:02x}{g:02x}{b:02x}'
