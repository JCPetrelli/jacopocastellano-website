// Drives the active visual from the engine's queue, on the audio clock.
import { visualById } from './visuals/index.js';

export class Animator {
  constructor(engine, settings, { stage, beats, barNum }) {
    Object.assign(this, { engine, s: settings, stage, beats, barNum });
    this.vis = null;
    this.last = null;
    this.count = 0;
    this.bar = 0;
    this.frame = this.frame.bind(this);
  }

  /** Mounts a visual (on theme change) or rebuilds it (beats or accents changed). */
  mount(id = this.vis?.id) {
    this.vis = visualById(id);
    this.stage.innerHTML = this.vis.markup;
    this.svg = this.stage.querySelector('svg');
    this.vis.setup?.(this.svg, this.s);
    this.vis.tempo?.(this.svg, this.s.bpm);
    if (!this.engine.playing) this.vis.rest?.(this.svg, this.s);
  }

  tempo(bpm) { this.vis?.tempo?.(this.svg, bpm); }

  start() {
    this.last = null;
    this.count = 0;
    this.bar = 0;
    this.barNum.textContent = '1';
    this.vis.start?.(this.svg, this.s);
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.beats.querySelectorAll('.on').forEach((n) => n.classList.remove('on'));
    this.vis.rest?.(this.svg, this.s);
  }

  hit(e, t) {
    this.beats.querySelectorAll('.on').forEach((n) => n.classList.remove('on'));
    const dot = this.beats.children[e.beat];
    if (dot) dot.classList.add('on');
    if (e.beat === 0) this.barNum.textContent = String(++this.bar);
    this.count++;
    this.vis.beat?.(this.svg, { ...e, level: this.s.accents[e.beat] ?? 1 }, { ...t, count: this.count });
  }

  frame() {
    const { ctx, queue } = this.engine;
    if (!ctx) return;
    const now = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
    while (queue.length && queue[0].time <= now) {
      const e = queue.shift();
      if (e.sub === 0) { this.last = e; this.hit(e, { now }); }
    }
    if (this.last) {
      const phase = Math.min(1, Math.max(0, (now - this.last.time) / this.last.dur));
      const dir = this.count % 2 ? 1 : -1;
      this.vis.frame?.(this.svg, {
        now, phase, dir, swing: dir * Math.cos(Math.PI * phase),
        beat: Math.min(this.last.beat, this.s.beats - 1), beats: this.s.beats, count: this.count, dur: this.last.dur,
      });
    }
    this.raf = requestAnimationFrame(this.frame);
  }
}
