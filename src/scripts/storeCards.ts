// JC-1727 — product cards play their preview clip while hovered (or, on touch screens, while in view).
const touch = matchMedia('(hover: none)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function start(v: HTMLVideoElement) {
  if (!v.src) {
    v.src = v.dataset.src!;
    v.addEventListener('playing', () => v.classList.add('ready'), { once: true });
  }
  v.play().catch(() => {});
}

export function initCards(root: ParentNode = document) {
  if (reduced) return;
  const vids = [...root.querySelectorAll<HTMLVideoElement>('.sc video[data-src]')];
  if (touch) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.intersectionRatio > 0.6) start(v); else v.pause();
    }), { threshold: [0, 0.6] });
    vids.forEach((v) => io.observe(v));
    return;
  }
  vids.forEach((v) => {
    const card = v.closest('.sc')!;
    card.addEventListener('mouseenter', () => start(v));
    card.addEventListener('mouseleave', () => v.pause());
  });
}
