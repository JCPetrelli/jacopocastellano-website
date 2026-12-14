// Modern shapes: the digital clip-on metronome, the LED sweep, the bouncing ball.
import { VB, el, clear, lerp, lightOne, flash } from './util.js';

/* ---------- LCD: seven-segment digits, a segment "pendulum" and one LED per beat ---------- */
const DW = 30, DH = 52, T = 6.5;
const SEG = {
  a: [T * 0.75, 0, DW - T * 1.5, T], g: [T * 0.75, DH / 2 - T / 2, DW - T * 1.5, T], d: [T * 0.75, DH - T, DW - T * 1.5, T],
  f: [0, T * 0.75, T, DH / 2 - T * 1.1], b: [DW - T, T * 0.75, T, DH / 2 - T * 1.1],
  e: [0, DH / 2 + T * 0.35, T, DH / 2 - T * 1.1], c: [DW - T, DH / 2 + T * 0.35, T, DH / 2 - T * 1.1],
};
const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const BARS = 11;

export const lcd = {
  id: 'lcd',
  icon: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M7 9.5h4v4H7zM13.5 9.5h3.5"/><circle cx="8" cy="16.3" r=".6"/><circle cx="11" cy="16.3" r=".6"/><circle cx="14" cy="16.3" r=".6"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-lcd">
    <rect class="body" x="44" y="16" width="232" height="168" rx="24"/>
    <rect class="screen" x="64" y="34" width="192" height="104" rx="9"/>
    <g class="digits" transform="translate(98 46) skewX(-6)"></g>
    <text class="unit" x="236" y="92" text-anchor="end">BPM</text>
    <g class="bars"></g>
    <g class="leds"></g>
    <circle class="power" x="0" cx="258" cy="164" r="2.6"/></svg>`,
  setup(svg, s) {
    const dg = clear(svg.querySelector('.digits'));
    for (let i = 0; i < 3; i++) {
      const g = el('g', { transform: `translate(${i * (DW + 10)} 0)`, class: 'digit' }, dg);
      for (const [k, [x, y, w, h]] of Object.entries(SEG)) el('rect', { x, y, width: w, height: h, rx: T / 2, 'data-s': k }, g);
    }
    const bars = clear(svg.querySelector('.bars'));
    for (let i = 0; i < BARS; i++) el('rect', { x: 92 + i * 13, y: 116, width: 9, height: 12, rx: 1.5 }, bars);
    const leds = clear(svg.querySelector('.leds'));
    const n = s.accents.length, span = Math.min(170, n * 20);
    s.accents.forEach((lvl, i) => el('circle', {
      cx: n === 1 ? 160 : 160 - span / 2 + (i * span) / (n - 1), cy: 162, r: lvl === 2 ? 5 : 4,
      class: 'led' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : ''),
    }, leds));
    this.tempo(svg, s.bpm);
  },
  tempo(svg, bpm) {
    const txt = String(bpm).padStart(3, ' ');
    svg.querySelectorAll('.digit').forEach((g, i) => {
      const on = txt[i] === ' ' ? '' : DIGITS[+txt[i]];
      g.querySelectorAll('rect').forEach((r) => r.classList.toggle('on', on.includes(r.dataset.s)));
    });
  },
  frame(svg, t) { lightOne(svg.querySelectorAll('.bars rect'), Math.round(((t.swing + 1) / 2) * (BARS - 1))); },
  beat(svg, e) { lightOne(svg.querySelectorAll('.led'), e.beat); },
  rest(svg) { lightOne(svg.querySelectorAll('.bars rect'), (BARS - 1) / 2); lightOne(svg.querySelectorAll('.led'), -1); },
};

/* ---------- Sweep: a light that runs side to side and leaves a fading trail ---------- */
const TRAIL = 9, X0 = 40, X1 = 280;
export const sweep = {
  id: 'sweep',
  icon: '<path d="M3 12h18" opacity=".4"/><circle cx="15" cy="12" r="2.6"/><path d="M3 9v6M21 9v6"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-sweep">
    <line class="track" x1="${X0}" y1="100" x2="${X1}" y2="100"/>
    <g class="ticks"></g>
    <rect class="end l" x="${X0 - 14}" y="78" width="3" height="44" rx="1.5"/>
    <rect class="end r" x="${X1 + 11}" y="78" width="3" height="44" rx="1.5"/>
    <g class="trail"></g>
    <circle class="head" cx="160" cy="100" r="9"/></svg>`,
  setup(svg) {
    const trail = clear(svg.querySelector('.trail'));
    for (let i = TRAIL; i > 0; i--) el('circle', { cx: 160, cy: 100, r: 9 - i * 0.6, opacity: (0.5 * (1 - i / (TRAIL + 1))).toFixed(2) }, trail);
    const ticks = clear(svg.querySelector('.ticks'));
    for (let i = 0; i <= 12; i++) { const x = lerp(X0, X1, i / 12); el('line', { x1: x, y1: i % 6 ? 96 : 92, x2: x, y2: i % 6 ? 104 : 108 }, ticks); }
  },
  frame(svg, t) {
    const x = (sw) => 160 + ((X1 - X0) / 2) * sw;
    svg.querySelector('.head').setAttribute('cx', x(t.swing).toFixed(1));
    // dir * cos(pi * (phase - d)) stays valid across the beat boundary, so the trail is exact.
    svg.querySelectorAll('.trail circle').forEach((c, k) => {
      const d = (TRAIL - k) * 0.028;
      c.setAttribute('cx', x(t.dir * Math.cos(Math.PI * (t.phase - d))).toFixed(1));
    });
  },
  beat(svg, e, t) { if (e.level > 0) flash(svg.querySelector(t.count % 2 ? '.end.r' : '.end.l'), e.level === 2 ? 'accent' : 'on', 200); },
  rest(svg) {
    svg.querySelector('.head').setAttribute('cx', 160);
    svg.querySelectorAll('.trail circle').forEach((c) => c.setAttribute('cx', 160));
  },
};

/* ---------- Bounce: a ball that hops from beat pad to beat pad ---------- */
const FLOOR = 172;
export const bounce = {
  id: 'bounce',
  icon: '<circle cx="15" cy="7" r="2.6"/><path d="M4 19h4M10 19h4M16 19h4"/><path d="M5.5 16.5C7 9 10 6 12.4 6.6" opacity=".45"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-bounce">
    <g class="pads"></g><ellipse class="shadow" cx="160" cy="${FLOOR + 1}" rx="10" ry="2.5"/>
    <g class="ball-g"><circle class="ball" cx="0" cy="-10" r="10"/></g></svg>`,
  setup(svg, s) {
    const n = s.accents.length;
    this.xs = s.accents.map((_, i) => (n === 1 ? 160 : lerp(52, 268, i / (n - 1))));
    const w = n === 1 ? 44 : Math.min(40, (216 / (n - 1)) * 0.6);
    const pads = clear(svg.querySelector('.pads'));
    s.accents.forEach((lvl, i) => el('rect', {
      x: this.xs[i] - w / 2, y: FLOOR + (lvl === 2 ? -1 : 0), width: w, height: lvl === 2 ? 7 : 5, rx: 2.5,
      class: 'pad' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : ''),
    }, pads));
    this.place(svg, this.xs[0], 0, 1);
  },
  place(svg, x, h, squash) {
    svg.querySelector('.ball-g').setAttribute('transform', `translate(${x.toFixed(1)} ${(FLOOR - h).toFixed(1)}) scale(${(1 / squash).toFixed(3)} ${squash.toFixed(3)})`);
    const sh = svg.querySelector('.shadow');
    sh.setAttribute('cx', x.toFixed(1));
    sh.setAttribute('rx', (10 - h * 0.04).toFixed(1));
    sh.style.opacity = (0.35 - h * 0.002).toFixed(2);
  },
  frame(svg, t) {
    const xs = this.xs, from = xs[t.beat] ?? xs[0], to = xs[(t.beat + 1) % xs.length];
    const p = t.phase, h = (xs.length === 1 ? 90 : 105) * 4 * p * (1 - p);
    const squash = p < 0.06 ? 0.78 + p * 3.6 : p > 0.96 ? 1 - (p - 0.96) * 4 : 1;
    this.place(svg, lerp(from, to, p), h, squash);
  },
  beat(svg, e) { lightOne(svg.querySelectorAll('.pad'), e.beat); },
  rest(svg) { this.place(svg, this.xs[0], 0, 1); lightOne(svg.querySelectorAll('.pad'), -1); },
};
