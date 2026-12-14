// Expressive shapes: the conductor's baton, water rings, a turntable, an orbit.
import { VB, el, clear, lerp, polar, lightOne, flash, rotate } from './util.js';

/* ---------- Maestro: the baton traces the real conducting pattern ---------- */
function pattern(n) {
  const down = [160, 176], up = [156, 54];
  if (n === 1) return [down];
  if (n === 2) return [down, [182, 92]];
  if (n === 3) return [down, [250, 146], up];
  if (n === 4) return [down, [70, 140], [252, 146], up];
  const mid = n - 2, left = Math.ceil(mid / 2), right = mid - left, pts = [down];
  for (let i = 0; i < left; i++) pts.push([lerp(118, 64, left === 1 ? 1 : i / (left - 1)), lerp(150, 118, left === 1 ? 1 : i / (left - 1))]);
  for (let i = 0; i < right; i++) pts.push([lerp(206, 260, right === 1 ? 1 : i / (right - 1)), lerp(118, 150, right === 1 ? 0 : i / (right - 1))]);
  pts.push(up);
  return pts;
}
function segPoint(a, b, u, single, toDown) {
  // Quadratic curve with a rebound above the line; the last beat falls straight into the downbeat;
  // a 1-beat pattern goes straight up and down.
  const c = single ? [a[0], a[1] - 120] : toDown ? [a[0] - 6, a[1] + 10]
    : b[1] < 80 ? [b[0] + 46, b[1] + 6] // rising into the last beat: sweep in from the side
    : [(a[0] + b[0]) / 2, Math.max(14, Math.min(a[1], b[1]) - 62)];
  const x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0];
  const y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1];
  return [x, y];
}
const TRAIL_N = 14;
export const maestro = {
  id: 'maestro',
  icon: '<path d="M12 19c-4-1-6-5-4-8 1.5-2 5-1.5 6 .5s-1 5-2 7.5"/><path d="M14 4 19 1.5"/><circle cx="12" cy="19" r="1.2"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-maestro"><path class="guide"/><g class="nums"></g><polyline class="trail"/><line class="baton"/><circle class="tip" r="7"/></svg>`,
  setup(svg, s) {
    this.pts = pattern(s.accents.length);
    const n = this.pts.length, single = n === 1;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = this.pts[i], b = this.pts[(i + 1) % n];
      for (let k = 0; k <= 24; k++) { const [x, y] = segPoint(a, b, k / 24, single, n > 1 && i === n - 1); d += `${i === 0 && k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `; }
    }
    svg.querySelector('.guide').setAttribute('d', d);
    const nums = clear(svg.querySelector('.nums'));
    this.pts.forEach(([x, y], i) => {
      const t = el('text', { x: x + (x < 160 ? -18 : 18), y: y + 5, 'text-anchor': 'middle', class: 'num' + (s.accents[i] === 2 ? ' accent' : '') }, nums);
      t.textContent = i + 1;
    });
    this.draw(svg, 0);
  },
  at(pos) {
    const n = this.pts.length, i = ((Math.floor(pos) % n) + n) % n, u = pos - Math.floor(pos);
    return segPoint(this.pts[i], this.pts[(i + 1) % n], Math.pow(u, 1.7), n === 1, n > 1 && i === n - 1);
  },
  draw(svg, pos) {
    const [x, y] = this.at(pos);
    svg.querySelector('.tip').setAttribute('cx', x.toFixed(1));
    svg.querySelector('.tip').setAttribute('cy', y.toFixed(1));
    const b = svg.querySelector('.baton');
    b.setAttribute('x1', x.toFixed(1)); b.setAttribute('y1', y.toFixed(1));
    b.setAttribute('x2', (x + 58).toFixed(1)); b.setAttribute('y2', (y + 40).toFixed(1));
    let pl = '';
    for (let k = TRAIL_N; k >= 0; k--) { const [tx, ty] = this.at(pos - k * 0.03); pl += `${tx.toFixed(1)},${ty.toFixed(1)} `; }
    svg.querySelector('.trail').setAttribute('points', pl);
  },
  frame(svg, t) { this.draw(svg, t.beat + t.phase); },
  beat(svg, e) { lightOne(svg.querySelectorAll('.num'), e.beat); },
  rest(svg) { this.draw(svg, 0); svg.querySelector('.trail').setAttribute('points', ''); lightOne(svg.querySelectorAll('.num'), -1); },
};

/* ---------- Ripple: each beat drops a ring on still water ---------- */
const POOL = 7;
export const ripple = {
  id: 'ripple',
  icon: '<circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="12" r="5" opacity=".7"/><circle cx="12" cy="12" r="9" opacity=".35"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-ripple"><g class="rings"></g><circle class="drop" cx="160" cy="100" r="5"/></svg>`,
  setup(svg) {
    const g = clear(svg.querySelector('.rings'));
    this.rings = Array.from({ length: POOL }, () => ({ node: el('circle', { cx: 160, cy: 100, r: 0, opacity: 0 }, g), born: -1 }));
    this.next = 0;
  },
  frame(svg, t) {
    for (const r of this.rings) {
      if (r.born < 0) continue;
      const age = (t.now - r.born) / (r.life || 1);
      if (age >= 1 || age < 0) { r.node.setAttribute('opacity', 0); if (age >= 1) r.born = -1; continue; }
      const ease = 1 - Math.pow(1 - age, 2.2);
      r.node.setAttribute('r', (6 + ease * r.size).toFixed(1));
      r.node.setAttribute('opacity', ((1 - age) * r.strength).toFixed(3));
      r.node.setAttribute('stroke-width', (r.width * (1 - age * 0.7)).toFixed(2));
    }
    svg.querySelector('.drop').setAttribute('r', (4 + 4 * Math.pow(1 - t.phase, 4)).toFixed(2));
  },
  beat(svg, e) {
    if (e.level === 0) return;
    const r = this.rings[this.next++ % POOL];
    Object.assign(r, { born: e.time, life: e.dur * 2.6, strength: e.level === 2 ? 1 : 0.8, size: e.level === 2 ? 98 : 78, width: e.level === 2 ? 3.2 : 2.2 });
  },
  rest(svg) { this.rings.forEach((r) => { r.born = -1; r.node.setAttribute('opacity', 0); }); svg.querySelector('.drop').setAttribute('r', 4); },
};

/* ---------- Vinyl: the record turns once per bar, beat marks light on the rim ---------- */
const VC = [150, 100];
export const vinyl = {
  id: 'vinyl',
  icon: '<circle cx="11" cy="12" r="8"/><circle cx="11" cy="12" r="2.6"/><path d="M20.5 3.5 16 15.5"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-vinyl">
    <g class="marks"></g>
    <g class="disc">
      <circle class="record" cx="${VC[0]}" cy="${VC[1]}" r="88"/>
      <g class="grooves"></g>
      <circle class="label" cx="${VC[0]}" cy="${VC[1]}" r="28"/>
      <rect class="notch" x="${VC[0] - 1.4}" y="${VC[1] - 27}" width="2.8" height="10" rx="1.4"/>
      <circle class="hole" cx="${VC[0]}" cy="${VC[1]}" r="2.6"/>
    </g>
    <path class="shine" d="M${VC[0]} ${VC[1]} L${VC[0] - 30} ${VC[1] - 84} A 88 88 0 0 1 ${VC[0] + 20} ${VC[1] - 86} Z"/>
    <path class="shine" d="M${VC[0]} ${VC[1]} L${VC[0] + 30} ${VC[1] + 84} A 88 88 0 0 1 ${VC[0] - 20} ${VC[1] + 86} Z"/>
    <g class="tonearm"><circle class="arm-base" cx="276" cy="34" r="11"/><path class="arm" d="M276 34 L272 118 L246 146"/><rect class="head" x="236" y="140" width="16" height="10" rx="2" transform="rotate(40 244 145)"/></g></svg>`,
  setup(svg, s) {
    const gr = clear(svg.querySelector('.grooves'));
    for (let r = 36; r <= 84; r += 3.2) el('circle', { cx: VC[0], cy: VC[1], r }, gr);
    const marks = clear(svg.querySelector('.marks'));
    s.accents.forEach((lvl, i) => {
      const [x, y] = polar(...VC, 96, (i * 360) / s.accents.length);
      el('circle', { cx: x, cy: y, r: lvl === 2 ? 3.6 : 2.6, class: 'mark' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : '') }, marks);
    });
  },
  frame(svg, t) { rotate(svg.querySelector('.disc'), ((t.beat + t.phase) / t.beats) * 360, ...VC); },
  beat(svg, e) { lightOne(svg.querySelectorAll('.mark'), e.beat); if (e.level === 2) flash(svg.querySelector('.tonearm'), 'nudge', 160); },
  rest(svg) { rotate(svg.querySelector('.disc'), 0, ...VC, true); lightOne(svg.querySelectorAll('.mark'), -1); },
};

/* ---------- Orbit: a planet with a comet tail circles through the beat stations ---------- */
const OC = [160, 100], OR = 82, TAIL = 12;
export const orbit = {
  id: 'orbit',
  icon: '<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="12" r="8.5" opacity=".4"/><circle cx="18" cy="6" r="1.8"/>',
  markup: `<svg viewBox="${VB}" class="vis vis-orbit">
    <circle class="path" cx="${OC[0]}" cy="${OC[1]}" r="${OR}"/>
    <circle class="sun" cx="${OC[0]}" cy="${OC[1]}" r="11"/>
    <g class="stations"></g><g class="tail"></g><circle class="planet" r="7"/></svg>`,
  setup(svg, s) {
    const st = clear(svg.querySelector('.stations'));
    s.accents.forEach((lvl, i) => {
      const [x, y] = polar(...OC, OR, (i * 360) / s.accents.length);
      el('circle', { cx: x, cy: y, r: lvl === 2 ? 5 : 3.6, class: 'station' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : '') }, st);
    });
    const tail = clear(svg.querySelector('.tail'));
    for (let k = TAIL; k > 0; k--) el('circle', { r: (6.5 * (1 - k / (TAIL + 2))).toFixed(2), opacity: (0.45 * (1 - k / (TAIL + 1))).toFixed(2) }, tail);
    this.beats = s.accents.length;
    this.draw(svg, 0);
  },
  draw(svg, pos) {
    const n = this.beats, put = (node, p) => { const [x, y] = polar(...OC, OR, (p / n) * 360); node.setAttribute('cx', x.toFixed(1)); node.setAttribute('cy', y.toFixed(1)); };
    put(svg.querySelector('.planet'), pos);
    svg.querySelectorAll('.tail circle').forEach((c, k) => put(c, pos - (TAIL - k) * 0.022 * Math.max(1, n / 4)));
  },
  frame(svg, t) { this.draw(svg, t.beat + t.phase); },
  beat(svg, e) {
    lightOne(svg.querySelectorAll('.station'), e.beat);
    if (e.level > 0) flash(svg.querySelector('.sun'), e.level === 2 ? 'accent' : 'on', 220);
  },
  rest(svg) { this.draw(svg, 0); svg.querySelectorAll('.tail circle').forEach((c) => c.setAttribute('cx', -50)); lightOne(svg.querySelectorAll('.station'), -1); },
};
