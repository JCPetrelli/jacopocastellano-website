// The two original visuals: a pendulum arm on a scale, and a ring of beat segments.
import { VB, el, clear, polar, lightOne, flash, rotate } from './util.js';

const SWING = 30;

export const pendulum = {
  id: 'pendulum',
  icon: '<path d="M3.5 10.5a12 12 0 0 1 17 0" opacity=".45"/><path d="M12 21 15.6 6.5"/><rect x="12.9" y="10" width="3.6" height="3" rx=".6" transform="rotate(14 14.7 11.5)"/><circle cx="12" cy="21" r=".9"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-pendulum">
    <path class="scale" d="M 62 62 A 150 150 0 0 1 258 62" />
    <g class="scale-ticks"></g>
    <g class="arm"><line x1="160" y1="186" x2="160" y2="28" /><rect class="weight" x="148" y="70" width="24" height="22" rx="3" /></g>
    <circle class="pivot" cx="160" cy="186" r="5" /></svg>`,
  setup(svg) {
    const g = clear(svg.querySelector('.scale-ticks'));
    for (let a = -SWING; a <= SWING; a += 5) {
      const long = a % 15 === 0;
      const [x1, y1] = polar(160, 186, 150, a);
      const [x2, y2] = polar(160, 186, long ? 138 : 143, a);
      el('line', { x1, y1, x2, y2 }, g);
    }
  },
  tempo(svg, bpm) { svg.querySelector('.weight').setAttribute('y', (34 + ((bpm - 20) / 280) * 106).toFixed(1)); },
  start(svg) { const a = svg.querySelector('.arm'); rotate(a, SWING, 160, 186, false); a.style.transition = 'transform .08s ease-out'; },
  frame(svg, t) { rotate(svg.querySelector('.arm'), SWING * t.swing, 160, 186); },
  rest(svg) { rotate(svg.querySelector('.arm'), 0, 160, 186, true); },
};

export const ring = {
  id: 'ring',
  icon: '<path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"/><path d="M20.5 12A8.5 8.5 0 1 1 12 3.5" opacity=".4"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-ring"><g transform="translate(50 -10)"><g class="ring-segs"></g><circle class="ring-pulse" cx="110" cy="110" r="62" /></g></svg>`,
  setup(svg, s) {
    const g = clear(svg.querySelector('.ring-segs'));
    const n = s.accents.length, R = 92, C = 110;
    const gap = n === 1 ? 0 : Math.min(14, 90 / n);
    s.accents.forEach((lvl, i) => {
      let a0 = (i * 360) / n + gap / 2, a1 = ((i + 1) * 360) / n - gap / 2;
      if (n === 1) { a0 = 0.01; a1 = 359.99; }
      const [x0, y0] = polar(C, C, R, a0), [x1, y1] = polar(C, C, R, a1);
      el('path', { d: `M ${x0} ${y0} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`, class: 'seg' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : '') }, g);
    });
  },
  beat(svg, e) {
    lightOne(svg.querySelectorAll('.seg'), e.beat);
    if (e.level > 0) flash(svg.querySelector('.ring-pulse'), 'go', 500);
  },
  rest(svg) { lightOne(svg.querySelectorAll('.seg'), -1); },
};
