// Twenty metronome voices, all synthesized with the Web Audio API (no samples to load).
// Every voice is play(ctx, out, time, kind, rr): kind is 'accent', 'beat' or 'sub'; rr is the beat length in seconds.
import { systole } from './cardio.js';

const LEVEL = { accent: 1, beat: 0.72, sub: 0.42 };

let noiseCache = new WeakMap();

function noiseBuffer(ctx) {
  let buf = noiseCache.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, buf);
  }
  return buf;
}

function env(ctx, out, t, gain, attack, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(out);
  return g;
}

function tone(ctx, out, t, { type = 'sine', freq, to, glide = 0.05, gain = 0.5, attack = 0.001, decay = 0.08 }) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
  o.connect(env(ctx, out, t, gain, attack, decay));
  o.start(t);
  o.stop(t + attack + decay + 0.02);
}

function noise(ctx, out, t, { filter = 'bandpass', freq = 3000, q = 1, gain = 0.5, attack = 0.001, decay = 0.05 }) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx);
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  s.connect(f);
  f.connect(env(ctx, out, t, gain, attack, decay));
  s.start(t, Math.random() * 0.5);
  s.stop(t + attack + decay + 0.02);
}

const pick = (kind, accent, beat, sub = beat) => (kind === 'accent' ? accent : kind === 'beat' ? beat : sub);

export const SOUNDS = [
  {
    id: 'click', name: 'Classic Click',
    play(ctx, out, t, k) { tone(ctx, out, t, { type: 'square', freq: pick(k, 1600, 1100, 900), gain: 0.22 * LEVEL[k], decay: 0.03 }); },
  },
  {
    id: 'woodblock', name: 'Woodblock',
    play(ctx, out, t, k) {
      const f = pick(k, 1180, 860, 760);
      tone(ctx, out, t, { type: 'triangle', freq: f * 1.04, to: f, glide: 0.02, gain: 0.7 * LEVEL[k], decay: 0.07 });
      noise(ctx, out, t, { freq: f * 1.5, q: 4, gain: 0.25 * LEVEL[k], decay: 0.02 });
    },
  },
  {
    id: 'clave', name: 'Clave',
    play(ctx, out, t, k) { tone(ctx, out, t, { freq: pick(k, 3000, 2500, 2200), gain: 0.55 * LEVEL[k], decay: 0.06 }); },
  },
  {
    id: 'cowbell', name: 'Cowbell',
    play(ctx, out, t, k) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = pick(k, 1000, 800); bp.Q.value = 1.2; bp.connect(out);
      const r = pick(k, 1.15, 1);
      tone(ctx, bp, t, { type: 'square', freq: 587 * r, gain: 0.35 * LEVEL[k], decay: 0.25 });
      tone(ctx, bp, t, { type: 'square', freq: 845 * r, gain: 0.35 * LEVEL[k], decay: 0.25 });
    },
  },
  {
    id: 'rimshot', name: 'Rimshot',
    play(ctx, out, t, k) {
      tone(ctx, out, t, { type: 'triangle', freq: pick(k, 1900, 1700, 1500), gain: 0.45 * LEVEL[k], decay: 0.03 });
      noise(ctx, out, t, { filter: 'highpass', freq: 2500, gain: 0.4 * LEVEL[k], decay: 0.04 });
    },
  },
  {
    id: 'hihat', name: 'Hi-Hat',
    play(ctx, out, t, k) { noise(ctx, out, t, { filter: 'highpass', freq: 7000, gain: 0.55 * LEVEL[k], decay: pick(k, 0.18, 0.05, 0.035) }); },
  },
  {
    id: 'kick', name: 'Soft Kick',
    play(ctx, out, t, k) {
      tone(ctx, out, t, { freq: pick(k, 170, 140, 120), to: 42, glide: 0.12, gain: 0.95 * LEVEL[k], decay: 0.28 });
      noise(ctx, out, t, { filter: 'lowpass', freq: 1200, gain: 0.12 * LEVEL[k], decay: 0.01 });
    },
  },
  {
    id: 'sine', name: 'Pure Sine',
    play(ctx, out, t, k) { tone(ctx, out, t, { freq: pick(k, 1320, 880, 660), gain: 0.45 * LEVEL[k], attack: 0.003, decay: 0.1 }); },
  },
  {
    id: 'beep', name: 'Digital Beep',
    play(ctx, out, t, k) { tone(ctx, out, t, { type: 'square', freq: pick(k, 2000, 1000, 800), gain: 0.14 * LEVEL[k], attack: 0.001, decay: 0.05 }); },
  },
  {
    id: 'marimba', name: 'Marimba',
    play(ctx, out, t, k) {
      const f = pick(k, 784, 523, 440);
      tone(ctx, out, t, { freq: f, gain: 0.6 * LEVEL[k], attack: 0.002, decay: 0.35 });
      tone(ctx, out, t, { freq: f * 4, gain: 0.18 * LEVEL[k], decay: 0.04 });
    },
  },
  {
    id: 'glock', name: 'Glockenspiel',
    play(ctx, out, t, k) {
      const f = pick(k, 2637, 2093, 1760);
      tone(ctx, out, t, { freq: f, gain: 0.32 * LEVEL[k], decay: 0.6 });
      tone(ctx, out, t, { freq: f * 2.76, gain: 0.1 * LEVEL[k], decay: 0.15 });
    },
  },
  {
    id: 'bell', name: 'Temple Bell',
    play(ctx, out, t, k) {
      const f = pick(k, 660, 440, 392);
      [[1, 0.35, 1.2], [2.41, 0.14, 0.7], [3.83, 0.08, 0.4], [5.4, 0.04, 0.25]].forEach(([m, g, d]) =>
        tone(ctx, out, t, { freq: f * m, gain: g * LEVEL[k], attack: 0.002, decay: d }));
    },
  },
  {
    id: 'tick', name: 'Clockwork Tick',
    play(ctx, out, t, k) {
      noise(ctx, out, t, { filter: 'highpass', freq: pick(k, 4200, 3200), gain: 0.6 * LEVEL[k], decay: 0.012 });
      tone(ctx, out, t, { freq: pick(k, 3600, 2900), gain: 0.18 * LEVEL[k], decay: 0.012 });
    },
  },
  {
    id: 'tock', name: 'Wooden Tock',
    play(ctx, out, t, k) {
      tone(ctx, out, t, { freq: pick(k, 520, 400, 360), to: pick(k, 480, 370, 330), glide: 0.03, gain: 0.7 * LEVEL[k], decay: 0.06 });
      noise(ctx, out, t, { filter: 'lowpass', freq: 1500, gain: 0.25 * LEVEL[k], decay: 0.02 });
    },
  },
  {
    id: 'shaker', name: 'Shaker',
    play(ctx, out, t, k) { noise(ctx, out, t, { freq: pick(k, 6000, 5000), q: 1.5, gain: 0.7 * LEVEL[k], attack: 0.012, decay: 0.08 }); },
  },
  {
    id: 'snap', name: 'Finger Snap',
    play(ctx, out, t, k) {
      noise(ctx, out, t, { freq: pick(k, 2800, 2300), q: 3, gain: 0.9 * LEVEL[k], decay: 0.045 });
      tone(ctx, out, t, { freq: 1800, gain: 0.08 * LEVEL[k], decay: 0.02 });
    },
  },
  {
    id: 'triangle', name: 'Triangle',
    play(ctx, out, t, k) {
      const f = pick(k, 4400, 3800, 3500);
      tone(ctx, out, t, { freq: f, gain: 0.14 * LEVEL[k], decay: pick(k, 1.1, 0.6, 0.3) });
      tone(ctx, out, t, { freq: f * 1.47, gain: 0.07 * LEVEL[k], decay: 0.4 });
    },
  },
  {
    id: 'bongo', name: 'Bongo',
    play(ctx, out, t, k) { tone(ctx, out, t, { freq: pick(k, 440, 330, 300), to: pick(k, 380, 290, 270), glide: 0.08, gain: 0.8 * LEVEL[k], decay: 0.16 }); },
  },
  {
    id: 'logdrum', name: 'Log Drum',
    play(ctx, out, t, k) {
      const f = pick(k, 294, 220, 196);
      tone(ctx, out, t, { freq: f * 1.25, to: f, glide: 0.02, gain: 0.8 * LEVEL[k], decay: 0.26 });
      tone(ctx, out, t, { freq: f * 2.9, gain: 0.12 * LEVEL[k], decay: 0.05 });
    },
  },
  {
    id: 'blip', name: '8-Bit Blip',
    play(ctx, out, t, k) { tone(ctx, out, t, { type: 'square', freq: pick(k, 880, 660, 520), to: pick(k, 1760, 1320, 1040), glide: 0.04, gain: 0.13 * LEVEL[k], decay: 0.06 }); },
  },
  {
    id: 'heart', name: 'Heartbeat',
    // S1 ("lub", mitral and tricuspid closing) on the beat; S2 ("dub", aortic and pulmonary valves) at the end of
    // systole, so the lub-dub gap follows the tempo like a real heart. Overtones keep it audible on phone speakers.
    play(ctx, out, t, k, rr = 1) {
      const L = LEVEL[k];
      tone(ctx, out, t, { freq: 72, to: 46, glide: 0.07, gain: 0.95 * L, attack: 0.008, decay: 0.15 });
      tone(ctx, out, t, { type: 'triangle', freq: 150, to: 96, glide: 0.05, gain: 0.26 * L, attack: 0.006, decay: 0.08 });
      noise(ctx, out, t, { filter: 'lowpass', freq: 240, q: 0.7, gain: 0.45 * L, attack: 0.004, decay: 0.06 });
      if (k === 'sub') return;
      const t2 = t + systole(rr);
      tone(ctx, out, t2, { freq: 98, to: 70, glide: 0.05, gain: 0.6 * L, attack: 0.005, decay: 0.09 });
      tone(ctx, out, t2, { type: 'triangle', freq: 200, to: 145, glide: 0.04, gain: 0.2 * L, attack: 0.004, decay: 0.05 });
      noise(ctx, out, t2, { filter: 'bandpass', freq: 320, q: 0.9, gain: 0.28 * L, attack: 0.003, decay: 0.035 });
    },
  },
  {
    id: 'sleighbells', name: 'Sleigh Bells', season: 'christmas',
    play(ctx, out, t, k) {
      // A few small bells struck a hair apart, like a strap of jingle bells.
      const n = k === 'accent' ? 5 : k === 'beat' ? 4 : 2;
      for (let i = 0; i < n; i++) {
        const tt = t + i * 0.011 + Math.random() * 0.006, f = 2600 + Math.random() * 1700;
        tone(ctx, out, tt, { freq: f, gain: 0.09 * LEVEL[k], decay: 0.16 + Math.random() * 0.1 });
        tone(ctx, out, tt, { freq: f * 1.51, gain: 0.04 * LEVEL[k], decay: 0.08 });
      }
      noise(ctx, out, t, { filter: 'highpass', freq: 6500, gain: 0.25 * LEVEL[k], decay: 0.07 });
    },
  },
];

export const soundById = (id) => SOUNDS.find((s) => s.id === id) || SOUNDS[0];
