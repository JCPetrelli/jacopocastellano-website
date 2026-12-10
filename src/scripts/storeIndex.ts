// JC-1727 — store page: search box and shelf chips filter one grid; with neither, the shelves show.
// Rows scroll sideways with arrow buttons; cards play their clip on hover.
import { initCards } from './storeCards';

const q = document.getElementById('st-q') as HTMLInputElement;
const browse = document.getElementById('st-browse')!;
const results = document.getElementById('st-results')!;
const title = document.getElementById('st-results-title')!;
const empty = document.getElementById('st-empty')!;
const cards = [...results.querySelectorAll<HTMLElement>('.sc')];
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-chip]')];
let chip = 'all';

function render() {
  const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = chip !== 'all' || words.length > 0;
  browse.hidden = filtering;
  results.hidden = !filtering;
  if (!filtering) return;
  let n = 0;
  cards.forEach((c) => {
    const ok = (chip === 'all' || c.dataset.shelf === chip) && words.every((w) => c.dataset.search!.includes(w));
    c.hidden = !ok;
    if (ok) n++;
  });
  const shelf = chips.find((c) => c.dataset.chip === chip)?.firstChild?.textContent?.trim();
  title.textContent = words.length ? `${n} result${n === 1 ? '' : 's'} for “${q.value.trim()}”${chip !== 'all' ? ` in ${shelf}` : ''}` : shelf ?? 'All products';
  empty.hidden = n > 0;
}

function setChip(id: string) {
  chip = id;
  chips.forEach((c) => c.classList.toggle('is-on', c.dataset.chip === id));
  render();
}

chips.forEach((c) => c.addEventListener('click', () => { setChip(c.dataset.chip!); document.querySelector('.st-tools')!.scrollIntoView({ block: 'start' }); }));
document.querySelectorAll<HTMLButtonElement>('[data-see]').forEach((b) => b.addEventListener('click', () => { setChip(b.dataset.see!); document.querySelector('.st-tools')!.scrollIntoView({ block: 'start' }); }));
document.getElementById('st-clear')!.addEventListener('click', () => { q.value = ''; setChip('all'); });
q.addEventListener('input', render);

// Rows: arrow buttons scroll by about one screen of cards.
document.querySelectorAll<HTMLElement>('.st-rail-wrap').forEach((w) => {
  const rail = w.querySelector<HTMLElement>('.st-rail')!;
  const prev = w.querySelector<HTMLButtonElement>('.prev')!;
  const next = w.querySelector<HTMLButtonElement>('.next')!;
  const update = () => {
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  prev.addEventListener('click', () => rail.scrollBy({ left: -rail.clientWidth * 0.9, behavior: 'smooth' }));
  next.addEventListener('click', () => rail.scrollBy({ left: rail.clientWidth * 0.9, behavior: 'smooth' }));
  rail.addEventListener('scroll', update, { passive: true });
  update();
});

// Feature clip: still for reduced motion.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll<HTMLVideoElement>('.st-feature video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });

initCards();
