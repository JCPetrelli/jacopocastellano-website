// JC-1727 — the store's full-size preview viewer (see PreviewViewer.astro).
// Large files load only when opened; the grid keeps its small clips.
// Opening it sends the GA4 event preview_play {item_id: product slug} (consent-gated).
import { track } from './track';

type Opener = HTMLElement & { dataset: DOMStringMap };

export function initViewer(): void {
  const dlg = document.getElementById('pv') as HTMLDialogElement | null;
  if (!dlg) return;
  const box = document.getElementById('pv-media')!;
  const title = document.getElementById('pv-title')!;
  const caption = document.getElementById('pv-caption')!;
  const count = document.getElementById('pv-count')!;
  const prev = document.getElementById('pv-prev') as HTMLButtonElement;
  const next = document.getElementById('pv-next') as HTMLButtonElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let set: Opener[] = [];
  let at = 0;

  // Only openers the visitor can see (a group filter hides tiles).
  const visible = (name: string) =>
    [...document.querySelectorAll<Opener>(`[data-open="${name}"]`)].filter((el) => !el.closest('[hidden]'));

  function show(i: number): void {
    at = (i + set.length) % set.length;
    const el = set[at];
    const d = el.dataset;
    box.replaceChildren();
    box.style.removeProperty('--pv-bg');
    box.className = 'pv-media';
    if (d.kind === 'image') {
      const img = new Image();
      img.src = d.large!;
      img.alt = d.title || '';
      box.append(img);
    } else {
      const tile = d.kind === 'tile' ? el.closest<HTMLElement>('.pp-tile') : null;
      const v = document.createElement('video');
      v.src = tile ? tile.querySelector('video')!.dataset.src! : d.large!;
      v.muted = true; v.loop = true; v.playsInline = true; v.controls = reduced;
      if (!reduced) v.autoplay = true;
      if (tile) {
        box.classList.add('pv-square');
        box.style.setProperty('--pv-bg', getComputedStyle(tile).getPropertyValue('--tile-bg'));
      }
      box.append(v);
    }
    title.textContent = d.title || '';
    caption.textContent = d.caption || '';
    caption.hidden = !d.caption;
    count.textContent = set.length > 1 ? `${at + 1} / ${set.length}` : '';
    prev.hidden = next.hidden = set.length < 2;
  }

  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<Opener>('[data-open]');
    if (!el || dlg.contains(el)) return;
    set = visible(el.dataset.open!);
    show(Math.max(0, set.indexOf(el)));
    dlg.showModal();
    const item = document.querySelector<HTMLElement>('[data-view-item]')?.dataset.viewItem;
    track('preview_play', { item_id: item || el.dataset.title || el.dataset.open });
  });
  prev.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => show(at + 1));
  document.getElementById('pv-close')!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });  // backdrop
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && set.length > 1) show(at - 1);
    if (e.key === 'ArrowRight' && set.length > 1) show(at + 1);
  });
  dlg.addEventListener('close', () => { if (!dlg.open) box.replaceChildren(); });  // stop and free the video (the event is async)
}
