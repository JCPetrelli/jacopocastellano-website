// Cardio style: one cardiac cycle per beat, shared by the 3D heart, the ECG trace and the heart sound.
// Time `tau` is seconds since the beat (the click = S1 = ventricular systole starts); `rr` is the beat length.
// DOM-free, so the logic tests can run it.

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

/** Mechanical systole: ~0.32 s at 60 bpm, shorter as the rate rises (Bazett-shaped), never over 45% of the cycle. */
export const systole = (rr) => Math.min(0.45 * rr, 0.3 * Math.sqrt(rr) + 0.02);

/** PR interval: 0.16 s, squeezed at very high rates. */
export const prInterval = (rr) => Math.min(0.16, 0.28 * rr);

/** Contraction strength per beat level: accent 1, normal 0.85, silent 0 (a dropped beat: P wave, no QRS). */
export const strength = (level) => (level === 2 ? 1 : level === 0 ? 0 : 0.85);

/** Ventricles (v) and atria (a), 0 = relaxed, 1 = fully contracted. Atria kick in late diastole, before the next beat. */
export function mechanics(tau, rr, level = 1) {
  const ts = systole(rr);
  const v = strength(level) * clamp01(smooth(0.015, 0.015 + 0.38 * ts, tau) - smooth(0.78 * ts, 1.15 * ts, tau));
  const a = gauss(tau, rr - prInterval(rr) + 0.07, Math.min(0.05, 0.12 * rr));
  return { v, a };
}

/** Lead II-like ECG in millivolt-ish units: P before the next beat, QRS on the beat, T at the end of systole. */
export function ecg(tau, rr, level = 1) {
  const ts = systole(rr);
  let y = 0.15 * gauss(tau, rr - prInterval(rr) + 0.04, 0.028);
  const k = strength(level);
  if (k > 0) {
    y += -0.12 * gauss(tau, 0.012, 0.007)
      + 1.05 * k * gauss(tau, 0.03, 0.009)
      - 0.28 * gauss(tau, 0.049, 0.009)
      + 0.3 * gauss(tau, ts - 0.07, Math.max(0.03, 0.15 * ts));
  }
  return y;
}

/** The Italian marking's clinical twin, shown under the heart. */
export function heartMarking(bpm) {
  if (bpm < 60) return 'Sinus bradycardia';
  if (bpm <= 100) return 'Normal sinus rhythm';
  return 'Sinus tachycardia';
}
