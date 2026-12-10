// JC-1727 — store product page: preview clips that play while on screen, group filter, Dark/Light switch
// and the buy bar. The clips are videos of the animations, never the Lottie files.
import { initCards } from './storeCards';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tiles: load the clip when near the screen, play while visible, pause when not.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) {
      if (!v.src) v.src = v.dataset.src!;
      if (reduced) { v.preload = 'metadata'; continue; }
      v.play().catch(() => {});
    } else v.pause();
  }
}, { rootMargin: '150px' });
document.querySelectorAll<HTMLVideoElement>('.pp-tile video[data-src]').forEach((v) => io.observe(v));

// Hero clip: no autoplay for reduced motion.
const hero = document.querySelector<HTMLVideoElement>('.pp-stage video');
if (hero && reduced) { hero.removeAttribute('autoplay'); hero.pause(); }

// Group filter
const tiles = [...document.querySelectorAll<HTMLElement>('.pp-tile')];
document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-on', b === btn));
  const f = btn.dataset.filter;
  tiles.forEach((t) => { t.hidden = f !== 'all' && t.dataset.group !== f; });
}));

// Dark / Light: swap every tile's clip and background.
document.querySelectorAll<HTMLButtonElement>('[data-variant]').forEach((btn) => {
  if (btn.tagName !== 'BUTTON') return;
  btn.addEventListener('click', () => {
    const v = btn.dataset.variant!;
    document.querySelectorAll('button[data-variant]').forEach((b) => b.classList.toggle('is-on', b === btn));
    const grid = document.querySelector<HTMLElement>('.pp-grid');
    if (grid) grid.dataset.variant = v;
    tiles.forEach((t) => {
      const media = JSON.parse(t.dataset.media || '{}');
      const clip = media[v];
      if (!clip) return;
      t.style.setProperty('--tile-bg', clip.bg);
      const vid = t.querySelector('video')!;
      const wasLoaded = !!vid.getAttribute('src');
      vid.dataset.src = clip.src;
      if (wasLoaded) { vid.src = clip.src; if (!reduced) vid.play().catch(() => {}); }
    });
  });
});

// Buy bar: shown once the hero buy row has scrolled away, hidden at the closing call to action.
const sticky = document.getElementById('pp-sticky');
const heroBuy = document.getElementById('pp-buy');
const end = document.querySelector('.oi-end');
if (sticky && heroBuy) {
  let pastHero = false, atEnd = false;
  const set = () => {
    const on = pastHero && !atEnd;
    sticky.classList.toggle('is-on', on);
    sticky.setAttribute('aria-hidden', String(!on));
    sticky.querySelector('a')?.setAttribute('tabindex', on ? '0' : '-1');
  };
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; set(); }).observe(heroBuy);
  if (end) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; set(); }).observe(end);
}

initCards();
