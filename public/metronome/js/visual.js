// Drawing: pendulum and ring, driven by the engine's queue on the audio clock.
const NS = 'http://www.w3.org/2000/svg';
const SWING = 30; // degrees each side

export function buildPendulumScale(svg) {
  const g = svg.querySelector('.scale-ticks');
  g.replaceChildren();
  for (let a = -SWING; a <= SWING; a += 5) {
    const r = (a * Math.PI) / 180;
    const long = a % 15 === 0;
    const x1 = 160 + Math.sin(r) * 150, y1 = 186 - Math.cos(r) * 150;
    const x2 = 160 + Math.sin(r) * (long ? 138 : 143), y2 = 186 - Math.cos(r) * (long ? 138 : 143);
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
    g.appendChild(l);
  }
}

/** Like a real metronome: the weight sits high for slow tempos, low for fast ones. */
export function setWeight(svg, bpm) {
  const y = 34 + ((bpm - 20) / 280) * 106;
  svg.querySelector('.weight').setAttribute('y', y.toFixed(1));
}

export function buildRing(svg, accents) {
  const g = svg.querySelector('.ring-segs');
  g.replaceChildren();
  const n = accents.length;
  const gap = n === 1 ? 0 : Math.min(14, 90 / n);
  const R = 92, C = 110;
  const pt = (deg) => {
    const r = ((deg - 90) * Math.PI) / 180;
    return `${(C + R * Math.cos(r)).toFixed(2)} ${(C + R * Math.sin(r)).toFixed(2)}`;
  };
  for (let i = 0; i < n; i++) {
    const p = document.createElementNS(NS, 'path');
    const span = 360 / n;
    let a0 = i * span + gap / 2, a1 = (i + 1) * span - gap / 2;
    if (n === 1) { a0 = 0.01; a1 = 359.99; }
    p.setAttribute('d', `M ${pt(a0)} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1)}`);
    p.setAttribute('class', 'seg' + (accents[i] === 2 ? ' accent' : accents[i] === 0 ? ' silent' : ''));
    g.appendChild(p);
  }
}

export class Animator {
  constructor(engine, { pendulum, ring, beats, barNum }) {
    Object.assign(this, { engine, pendulum, ring, beats, barNum });
    this.arm = pendulum.querySelector('.arm');
    this.pulse = ring.querySelector('.ring-pulse');
    this.last = null;
    this.count = 0;
    this.bar = 0;
    this.frame = this.frame.bind(this);
  }

  start() {
    this.last = null;
    this.count = 0;
    this.bar = 0;
    this.barNum.textContent = '1';
    // Lean to the first extreme while the first click is being booked (~60 ms).
    this.arm.style.transition = 'transform .08s ease-out';
    this.arm.style.transform = `rotate(${SWING}deg)`;
    setTimeout(() => { this.arm.style.transition = 'none'; }, 90);
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.clear();
    this.arm.style.transition = 'transform .6s cubic-bezier(.3,.7,.3,1)';
    this.arm.style.transform = 'rotate(0deg)';
  }

  clear() {
    this.beats.querySelectorAll('.on').forEach((e) => e.classList.remove('on'));
    this.ring.querySelectorAll('.on').forEach((e) => e.classList.remove('on'));
  }

  hit(e) {
    this.clear();
    const dot = this.beats.children[e.beat];
    if (dot) dot.classList.add('on');
    const seg = this.ring.querySelectorAll('.seg')[e.beat];
    if (seg) seg.classList.add('on');
    if (!dot || !dot.classList.contains('silent')) {
      this.pulse.classList.remove('go');
      void this.pulse.getBBox(); // restart the CSS animation
      this.pulse.classList.add('go');
    }
    if (e.beat === 0) this.barNum.textContent = String(++this.bar);
    this.count++;
  }

  frame() {
    const { ctx, queue } = this.engine;
    if (!ctx) return;
    const now = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
    while (queue.length && queue[0].time <= now) {
      const e = queue.shift();
      if (e.sub === 0) { this.last = e; this.hit(e); }
    }
    if (this.last) {
      const phase = Math.min(1, (now - this.last.time) / this.last.dur);
      const dir = this.count % 2 ? 1 : -1;
      const deg = SWING * dir * Math.cos(Math.PI * phase);
      this.arm.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    }
    this.raf = requestAnimationFrame(this.frame);
  }
}
