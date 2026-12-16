// Sample-accurate metronome: a worker timer wakes a look-ahead scheduler that books
// every click on the AudioContext clock. The UI reads `queue` to draw in sync.
import { soundById } from './sounds.js';

const LOOKAHEAD = 0.12; // seconds of audio booked ahead
const TICK_MS = 25;

function makeTimer() {
  const src = `let id=null;onmessage=e=>{if(e.data==='start'){clearInterval(id);id=setInterval(()=>postMessage(0),${TICK_MS});}else{clearInterval(id);id=null;}}`;
  try {
    return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  } catch {
    // Fallback when workers are unavailable: a plain interval on the main thread.
    let id = null;
    const fake = { onmessage: null };
    fake.postMessage = (m) => {
      clearInterval(id);
      if (m === 'start') id = setInterval(() => fake.onmessage && fake.onmessage(), TICK_MS);
    };
    return fake;
  }
}

/** Level of a pulse: 2 accent, 1 normal, 0 silent. Subdivisions sound only when their beat is not silent. */
export function pulseKind(accents, beat, sub) {
  const level = accents[beat] ?? 1;
  if (level === 0) return null;
  if (sub > 0) return 'sub';
  return level === 2 ? 'accent' : 'beat';
}

export class Engine {
  constructor(settings, { onBar } = {}) {
    this.s = settings; // live object: bpm, beats, subdivision, accents, sound, volume
    this.onBar = onBar;
    this.ctx = null;
    this.playing = false;
    this.queue = [];
    this.timer = makeTimer();
    this.timer.onmessage = () => this.schedule();
  }

  ensureContext() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'interactive' });
    this.master = this.ctx.createGain();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.ratio.value = 4;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);
    this.setVolume(this.s.volume);
  }

  setVolume(v) {
    if (this.master) this.master.gain.setTargetAtTime(Math.pow(v, 1.6), this.ctx.currentTime, 0.01);
  }

  async start() {
    this.ensureContext();
    if (navigator.audioSession) {
      try { navigator.audioSession.type = 'playback'; } catch { /* Safari only */ }
    }
    if (this.ctx.state !== 'running') await this.ctx.resume();
    this.beat = 0;
    this.sub = 0;
    this.bar = 0;
    this.next = this.ctx.currentTime + 0.06;
    this.queue = [];
    this.playing = true;
    this.schedule();
    this.timer.postMessage('start');
  }

  stop() {
    this.playing = false;
    this.timer.postMessage('stop');
    this.queue = [];
  }

  /** Plays one sound now (sound picker preview). */
  preview(id, kind = 'accent') {
    this.ensureContext();
    if (this.ctx.state !== 'running') this.ctx.resume();
    soundById(id).play(this.ctx, this.master, this.ctx.currentTime + 0.01, kind, 60 / this.s.bpm);
  }

  schedule() {
    if (!this.playing) return;
    const ctx = this.ctx;
    // After a long stall (tab asleep) restart from now instead of firing a burst.
    if (this.next < ctx.currentTime - 0.2) this.next = ctx.currentTime + 0.05;
    while (this.next < ctx.currentTime + LOOKAHEAD) {
      const s = this.s;
      if (this.beat >= s.beats) this.beat = 0;
      const kind = pulseKind(s.accents, this.beat, this.sub);
      if (kind) soundById(s.sound).play(ctx, this.master, this.next, kind, 60 / s.bpm);
      this.queue.push({ time: this.next, beat: this.beat, sub: this.sub, dur: 60 / s.bpm });
      this.next += 60 / s.bpm / s.subdivision;
      this.sub++;
      if (this.sub >= s.subdivision) {
        this.sub = 0;
        this.beat++;
        if (this.beat >= s.beats) {
          this.beat = 0;
          this.bar++;
          if (this.onBar) this.onBar(this.bar);
        }
      }
    }
  }
}
