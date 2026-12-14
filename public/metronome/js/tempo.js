// Tempo helpers: Italian markings, clamping, tap tempo.
export const MIN_BPM = 20;
export const MAX_BPM = 300;

const MARKINGS = [
  [24, 'Larghissimo'], [40, 'Grave'], [60, 'Largo'], [66, 'Larghetto'], [76, 'Adagio'],
  [92, 'Andante'], [108, 'Andantino'], [120, 'Moderato'], [140, 'Allegretto'], [168, 'Allegro'],
  [178, 'Vivace'], [200, 'Presto'], [Infinity, 'Prestissimo'],
];

export const marking = (bpm) => MARKINGS.find(([max]) => bpm < max)[1];

export const clampBpm = (v) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(Number(v) || 0)));

/** Tap tempo: average of the last intervals; a pause over 2 s starts again. */
export class Tapper {
  constructor(now = () => performance.now()) {
    this.now = now;
    this.taps = [];
  }
  tap() {
    const t = this.now();
    if (this.taps.length && t - this.taps[this.taps.length - 1] > 2000) this.taps = [];
    this.taps.push(t);
    if (this.taps.length > 6) this.taps.shift();
    if (this.taps.length < 2) return null;
    const span = this.taps[this.taps.length - 1] - this.taps[0];
    return clampBpm(60000 / (span / (this.taps.length - 1)));
  }
}
