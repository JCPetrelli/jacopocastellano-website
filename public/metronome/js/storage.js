// Optional memory: settings go into one first-party cookie, only when the player turns it on.
const NAME = 'da_metronome';
const YEAR = 60 * 60 * 24 * 365;
const path = () => location.pathname.replace(/[^/]*$/, '') || '/';

export const DEFAULTS = Object.freeze({
  bpm: 96,
  beats: 4,
  subdivision: 1,
  accents: [2, 1, 1, 1],
  sound: 'woodblock',
  theme: 'ivory',
  volume: 0.8,
  trainer: { on: false, step: 2, every: 4, target: 140 },
  remember: false,
});

const fresh = () => JSON.parse(JSON.stringify(DEFAULTS));

/** Merges a stored object onto the defaults, dropping anything malformed. */
export function sanitize(raw, valid = {}) {
  const s = fresh();
  if (!raw || typeof raw !== 'object') return s;
  const num = (v, lo, hi, d) => (Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : d);
  s.bpm = Math.round(num(raw.bpm, 20, 300, s.bpm));
  s.beats = Math.round(num(raw.beats, 1, 16, s.beats));
  s.subdivision = [1, 2, 3, 4].includes(+raw.subdivision) ? +raw.subdivision : 1;
  s.volume = num(raw.volume, 0, 1, s.volume);
  if (typeof raw.sound === 'string' && (!valid.sounds || valid.sounds.includes(raw.sound))) s.sound = raw.sound;
  if (typeof raw.theme === 'string' && (!valid.themes || valid.themes.includes(raw.theme))) s.theme = raw.theme;
  const acc = Array.isArray(raw.accents) ? raw.accents.map((a) => ([0, 1, 2].includes(+a) ? +a : 1)) : [];
  s.accents = Array.from({ length: s.beats }, (_, i) => acc[i] ?? (i === 0 ? 2 : 1));
  if (raw.trainer && typeof raw.trainer === 'object') {
    const t = raw.trainer;
    s.trainer = {
      on: !!t.on,
      step: Math.round(num(t.step, 1, 20, 2)),
      every: Math.round(num(t.every, 1, 64, 4)),
      target: Math.round(num(t.target, 20, 300, 140)),
    };
  }
  s.remember = !!raw.remember;
  return s;
}

export function load(valid) {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(NAME + '='));
  if (!hit) return fresh();
  try {
    return sanitize({ ...JSON.parse(decodeURIComponent(hit.slice(NAME.length + 1))), remember: true }, valid);
  } catch {
    return fresh();
  }
}

export function save(settings) {
  if (!settings.remember) return;
  const { remember, ...data } = settings;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${NAME}=${encodeURIComponent(JSON.stringify(data))}; Max-Age=${YEAR}; Path=${path()}; SameSite=Lax${secure}`;
}

export function forget() {
  document.cookie = `${NAME}=; Max-Age=0; Path=${path()}; SameSite=Lax`;
}
