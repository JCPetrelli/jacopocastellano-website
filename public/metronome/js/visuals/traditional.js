// Traditional shapes: the wooden pyramid metronome, the grandfather-clock pendulum, the pocket watch.
import { VB, el, clear, polar, lightOne, flash, rotate, clamp01, easeOutBack } from './util.js';

/* ---------- Maelzel: wooden pyramid case, arm pivoting low, sliding weight ---------- */
const MZ_SWING = 22;
export const maelzel = {
  id: 'maelzel',
  icon: '<path d="M6.5 21h11L14.5 3h-5z"/><path d="M12 18.5 14.8 7"/><path d="M12.6 11.2h2.6" stroke-width="2.4"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-maelzel">
    <defs>
      <linearGradient id="mzWood" x1="0" x2="1"><stop offset="0" class="wa"/><stop offset=".5" class="wb"/><stop offset="1" class="wa"/></linearGradient>
    </defs>
    <rect class="plinth" x="104" y="186" width="112" height="9" rx="2.5"/>
    <polygon class="case" points="116,187 204,187 176,12 144,12"/>
    <polygon class="window" points="138,172 182,172 168,32 152,32"/>
    <g class="mz-scale"></g>
    <rect class="cap" x="141" y="7" width="38" height="7" rx="2"/>
    <g class="arm"><line x1="160" y1="176" x2="160" y2="16"/><path class="weight" d="M151 0h18l-3 16h-12z"/></g>
    <circle class="pivot" cx="160" cy="176" r="4"/></svg>`,
  setup(svg) {
    const g = clear(svg.querySelector('.mz-scale'));
    for (let i = 0; i <= 14; i++) {
      const y = 44 + i * 8.6, w = i % 2 ? 3 : 6;
      el('line', { x1: 160 - 7 - w, y1: y, x2: 160 - 7, y2: y }, g);
      el('line', { x1: 160 + 7, y1: y, x2: 160 + 7 + w, y2: y }, g);
    }
  },
  tempo(svg, bpm) { svg.querySelector('.weight').setAttribute('transform', `translate(0 ${(30 + ((bpm - 20) / 280) * 110).toFixed(1)})`); },
  start(svg) { const a = svg.querySelector('.arm'); rotate(a, MZ_SWING, 160, 176); a.style.transition = 'transform .08s ease-out'; },
  frame(svg, t) { rotate(svg.querySelector('.arm'), MZ_SWING * t.swing, 160, 176); },
  beat(svg, e) { if (e.level === 2) flash(svg.querySelector('.window'), 'on', 160); },
  rest(svg) { rotate(svg.querySelector('.arm'), 0, 160, 176, true); },
};

/* ---------- Grandfather: a long pendulum hanging from a bracket ---------- */
const GF_SWING = 15;
export const grandfather = {
  id: 'grandfather',
  icon: '<path d="M8 3h8M12 3v12"/><circle cx="12" cy="17.5" r="3"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-grandfather">
    <path class="trail" d="${(() => { const [x0, y0] = polar(160, 10, 162, 180 + GF_SWING + 3); const [x1, y1] = polar(160, 10, 162, 180 - GF_SWING - 3); return `M ${x0} ${y0} A 162 162 0 0 0 ${x1} ${y1}`; })()}"/>
    <rect class="bracket" x="128" y="2" width="64" height="7" rx="3.5"/>
    <g class="arm"><line x1="160" y1="10" x2="160" y2="150"/><circle class="bob" cx="160" cy="164" r="18"/><circle class="bob-ring" cx="160" cy="164" r="11"/></g>
    <circle class="pivot" cx="160" cy="10" r="4"/></svg>`,
  start(svg) { const a = svg.querySelector('.arm'); rotate(a, GF_SWING, 160, 10); a.style.transition = 'transform .08s ease-out'; },
  frame(svg, t) { rotate(svg.querySelector('.arm'), GF_SWING * t.swing, 160, 10); },
  beat(svg, e) { if (e.level > 0) flash(svg.querySelector('.bob'), e.level === 2 ? 'accent' : 'on', 180); },
  rest(svg) { rotate(svg.querySelector('.arm'), 0, 160, 10, true); },
};

/* ---------- Pocket watch: a hand that ticks from beat mark to beat mark ---------- */
const PC = [160, 106];
export const pocket = {
  id: 'pocket',
  icon: '<circle cx="12" cy="13" r="8"/><path d="M12 13V8.5M10.5 3h3M12 3v2"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-pocket">
    <rect class="crown" x="151" y="0" width="18" height="9" rx="2.5"/>
    <circle class="case" cx="${PC[0]}" cy="${PC[1]}" r="92"/>
    <circle class="dial" cx="${PC[0]}" cy="${PC[1]}" r="83"/>
    <g class="minor"></g><g class="marks"></g>
    <g class="hand"><line x1="160" y1="122" x2="160" y2="34"/><circle class="tail" cx="160" cy="124" r="4"/></g>
    <circle class="cap" cx="${PC[0]}" cy="${PC[1]}" r="4.5"/></svg>`,
  setup(svg, s) {
    const minor = clear(svg.querySelector('.minor')), marks = clear(svg.querySelector('.marks'));
    for (let i = 0; i < 60; i++) {
      const [x1, y1] = polar(...PC, 80, i * 6), [x2, y2] = polar(...PC, 77, i * 6);
      el('line', { x1, y1, x2, y2 }, minor);
    }
    s.accents.forEach((lvl, i) => {
      const a = (i * 360) / s.accents.length;
      const [x1, y1] = polar(...PC, 79, a), [x2, y2] = polar(...PC, lvl === 2 ? 62 : 68, a);
      el('line', { x1, y1, x2, y2, class: 'mark' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : '') }, marks);
    });
  },
  frame(svg, t) {
    // Rest on the mark, then step to the next one in the last fifth of the beat, with a little overshoot.
    const step = easeOutBack(clamp01((t.phase - 0.8) / 0.2));
    rotate(svg.querySelector('.hand'), ((t.beat + step) / t.beats) * 360, ...PC);
  },
  beat(svg, e) { lightOne(svg.querySelectorAll('.mark'), e.beat); },
  rest(svg) { rotate(svg.querySelector('.hand'), 0, ...PC, true); lightOne(svg.querySelectorAll('.mark'), -1); },
};
