// Cardio visual: a 3D anatomical heart that beats on the tempo (Three.js, heart3d.js) above a sweeping ECG trace (SVG).
// Each beat is one cardiac cycle (js/cardio.js): QRS and S1 on the click, T and S2 at the end of systole,
// the P wave and atrial kick just before the next beat. A silent beat is a dropped beat: P wave, no QRS.
import { VB, el } from './util.js';
import { mechanics, ecg } from '../cardio.js';
import { createHeartRenderer, heartCanvas } from './heart3d.js';

const N = 220;             // ECG samples across the screen
const SWEEP = 4;           // seconds per sweep
const GAP = 9;             // erased samples ahead of the pen
const X0 = 8, X1 = 312, BASE = 184, AMP = 20;
const xAt = (i) => X0 + ((X1 - X0) * i) / (N - 1);
const yAt = (v) => BASE - v * AMP;

const YAW = -0.38;  // the heart's fixed viewing angle (radians about the vertical)

// One heart at a time: the Animator rebuilds the markup when beats or accents change.
let live = null;

function makeState(svg, s) {
  return {
    svg, s,
    canvas: svg.parentNode.querySelector('canvas'),
    trace: svg.querySelector('.ecg-trace'),
    pen: svg.querySelector('.ecg-pen'),
    fallback: svg.querySelector('.heart-flat'),
    vals: new Float32Array(N),
    head: 0,
    playing: false,
    tau: 0, rr: 60 / s.bpm, level: 1, at: 0,
    prevRR: 60 / s.bpm, prevLevel: 1, count: -1,
    t0: performance.now(), last: performance.now(),
    raf: 0, renderer: null,
  };
}


/** Seconds since the current beat, carried forward from the Animator's last frame. */
const tauNow = (st, now) => st.tau + (now - st.at) / 1000;

function sampleAt(st, now, back) {
  const tau = tauNow(st, now) - back;
  return tau >= 0 ? ecg(tau, st.rr, st.level) : ecg(tau + st.prevRR, st.prevRR, st.prevLevel);
}

function drawTrace(st) {
  let d = '';
  const run = (from, to) => {
    for (let i = from; i < to; i++) d += `${i === from ? 'M' : 'L'}${xAt(i).toFixed(1)} ${yAt(st.vals[i]).toFixed(1)}`;
  };
  const h = Math.floor(st.head) % N;
  run(Math.min(N, h + GAP), N);
  run(0, h + 1);
  st.trace.setAttribute('d', d);
  st.pen.setAttribute('cx', xAt(h).toFixed(1));
  st.pen.setAttribute('cy', yAt(st.vals[h]).toFixed(1));
}

function loop(st) {
  if (live !== st || !st.canvas.isConnected) return;   // rebuilt or another style: this loop ends
  const now = performance.now();
  const dt = Math.min(0.1, (now - st.last) / 1000);
  st.last = now;

  let v = 0, a = 0, e = 0;
  if (st.playing && st.count >= 0) {
    const tau = tauNow(st, now);
    ({ v, a } = mechanics(tau, st.rr, st.level));
    e = mechanics(tau - 0.05, st.rr, st.level).v; // the arterial pulse follows ejection
    // ECG: write every sample the pen passed since the last frame
    const from = Math.floor(st.head), to = Math.floor(st.head + (dt / SWEEP) * N);
    for (let k = from + 1; k <= to; k++) st.vals[k % N] = sampleAt(st, now, ((to - k) * SWEEP) / N);
    st.head = (st.head + (dt / SWEEP) * N) % N;
    drawTrace(st);
  }

  const t = (now - st.t0) / 1000;
  const yaw = YAW + 0.03 * v;   // fixed anterior view, a slight turn on each beat
  if (st.renderer && !st.failed) st.renderer.draw({ v, a, e, yaw, pitch: 0.06 });
  else if (st.fallback) st.fallback.style.transform = `scale(${(1 - 0.09 * v + 0.03 * a).toFixed(3)})`;
  st.raf = requestAnimationFrame(() => loop(st));
}

export const heart = {
  id: 'heart',
  icon: '<path d="M2 13h4.5l1.8-4 2.7 9 2.6-12 2.2 7H22"/>',
  markup: `<div class="heart-wrap"><canvas class="heart-gl" aria-hidden="true"></canvas>
    <svg viewBox="${VB}" class="vis vis-heart" preserveAspectRatio="xMidYMax meet">
      <path class="heart-flat" d="M160 132 C 112 98, 108 52, 136 44 C 150 40, 158 50, 160 58 C 162 50, 170 40, 184 44 C 212 52, 208 98, 160 132 Z"/>
      <g class="ecg-grid"></g>
      <text class="ecg-lead" x="${X0}" y="${BASE - 26}">II</text>
      <path class="ecg-trace"/>
      <circle class="ecg-pen" r="2.2" cx="${X0}" cy="${BASE}"/>
    </svg></div>`,
  setup(svg, s) {
    const st = makeState(svg, s);
    if (live) {
      cancelAnimationFrame(live.raf);
      // rebuilt mid-play (beats or accents changed): keep beating and keep the trace
      for (const k of ['playing', 'vals', 'head', 'tau', 'rr', 'level', 'at', 'prevRR', 'prevLevel', 'count', 't0']) st[k] = live[k];
    }
    const grid = svg.querySelector('.ecg-grid');
    for (let x = X0; x <= X1 + 0.1; x += 19) el('line', { x1: x, x2: x, y1: BASE - 30, y2: BASE + 12 }, grid);
    for (let y = BASE - 30; y <= BASE + 12.1; y += 10.5) el('line', { x1: X0, x2: X1, y1: y, y2: y }, grid);
    st.renderer = createHeartRenderer(st.canvas);
    st.canvas = heartCanvas() || st.canvas;
    const wrap = svg.parentNode;
    wrap.classList.add('loading');
    st.renderer.ready.then((ok) => { st.failed = !ok; wrap.classList.remove('loading'); wrap.classList.toggle('no-gl', !ok); });
    drawTrace(st);
    live = st;
    st.raf = requestAnimationFrame(() => loop(st));
  },
  tempo(svg, bpm) { if (live && !live.playing) live.rr = live.prevRR = 60 / bpm; },
  start() { if (live) { live.playing = true; live.count = -1; live.tau = 0; live.at = performance.now(); } },
  frame(svg, f) {
    const st = live;
    if (!st) return;
    if (f.count !== st.count) {
      st.prevRR = st.rr; st.prevLevel = st.level;
      st.count = f.count;
    }
    st.rr = f.dur;
    st.level = st.s.accents[f.beat] ?? 1;
    st.tau = f.phase * f.dur;
    st.at = performance.now();
  },
  rest() { if (live) live.playing = false; },
};
