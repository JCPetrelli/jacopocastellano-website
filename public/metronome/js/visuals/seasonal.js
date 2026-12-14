// Seasonal visual: a Christmas tree whose baubles light one per beat, the star flares on accents.
import { VB, el, clear, lerp, lightOne, flash } from './util.js';

const TOP = [160, 30];
const LAYERS = [ // [y of the layer's base, half width]
  [86, 40], [134, 62], [178, 86],
];

function star(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `;
  }
  return d + 'Z';
}

/** Points along a garland that zigzags down the tree, one bauble per beat. */
function baublePoints(n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.55 : 0.12 + (i / (n - 1)) * 0.8;  // 0 = top, 1 = bottom
    const y = lerp(TOP[1] + 18, 170, t);
    const half = 8 + t * 72;
    const side = i % 2 ? 1 : -1;
    pts.push([160 + side * half * (0.35 + 0.45 * ((i * 0.37) % 1)), y]);
  }
  return pts;
}

export const tree = {
  id: 'tree',
  icon: '<path d="M12 3.5 7 10h3l-4 5.5h4L6 21h12l-4-5.5h4L14 10h3z"/><circle cx="12" cy="3" r=".9"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-tree">
    <path class="snowbank" d="M40 192 C 90 178, 130 186, 160 182 S 240 176, 280 192 Z"/>
    <rect class="trunk" x="152" y="176" width="16" height="14" rx="2"/>
    <g class="layers"></g>
    <g class="lights"></g>
    <path class="garland"/>
    <g class="baubles"></g>
    <path class="star-glow" d="${star(TOP[0], TOP[1] - 6, 22)}"/>
    <path class="star" d="${star(TOP[0], TOP[1] - 6, 12)}"/></svg>`,
  setup(svg, s) {
    const layers = clear(svg.querySelector('.layers'));
    let prevY = TOP[1] - 2;
    LAYERS.forEach(([y, half], i) => {
      const topY = i === 0 ? prevY : prevY - 18;
      el('path', { d: `M160 ${topY} L${160 + half} ${y} Q160 ${y + 8} ${160 - half} ${y} Z`, class: 'layer' }, layers);
      prevY = y;
    });
    // Fairy lights: fixed positions inside the tree, twinkling on their own (CSS), not on the beat.
    const lights = clear(svg.querySelector('.lights'));
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const t = 0.1 + rnd() * 0.88, y = lerp(TOP[1] + 14, 172, t), half = 6 + t * 70;
      const c = el('circle', { cx: (160 + (rnd() * 2 - 1) * half * 0.85).toFixed(1), cy: y.toFixed(1), r: (0.9 + rnd() * 0.9).toFixed(1) }, lights);
      c.style.animationDelay = `${(-rnd() * 4).toFixed(2)}s`;
      c.style.animationDuration = `${(2.4 + rnd() * 2.6).toFixed(2)}s`;
    }
    const pts = baublePoints(s.accents.length);
    let d = '';
    pts.forEach(([x, y], i) => { d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `; });
    svg.querySelector('.garland').setAttribute('d', pts.length > 1 ? d : '');
    const g = clear(svg.querySelector('.baubles'));
    pts.forEach(([x, y], i) => {
      const lvl = s.accents[i];
      el('circle', { cx: x, cy: y, r: lvl === 2 ? 6 : 4.6, class: 'bauble' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : '') + ` c${i % 3}` }, g);
    });
  },
  beat(svg, e) {
    lightOne(svg.querySelectorAll('.bauble'), e.beat);
    if (e.level === 2) flash(svg.querySelector('.star-glow'), 'on', 420);
  },
  rest(svg) { lightOne(svg.querySelectorAll('.bauble'), -1); },
};
