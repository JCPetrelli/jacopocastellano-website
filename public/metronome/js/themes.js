// Twenty looks. Colours and type live in css/themes.css under [data-theme]; this list
// drives the picker, the browser bar colour and which visual (js/visuals/) is drawn.
// group 'colour': the classic pendulum or ring in ten palettes. group 'shape': ten metronome shapes.
// group 'clinic': Cardio, a beating 3D heart with ECG, its own heart sound and clinical rate labels.
export const THEMES = [
  { id: 'ivory', group: 'colour', name: 'Ivory', note: 'Concert hall', vis: 'pendulum', bar: '#f5f1e8' },
  { id: 'noir', group: 'colour', name: 'Noir', note: 'Black and gold', vis: 'pendulum', bar: '#0b0b0c' },
  { id: 'bauhaus', group: 'colour', name: 'Bauhaus', note: 'Primary forms', vis: 'ring', bar: '#f2ede3' },
  { id: 'nordic', group: 'colour', name: 'Nordic', note: 'Quiet light', vis: 'ring', bar: '#eef1f4' },
  { id: 'neon', group: 'colour', name: 'Neon', note: 'Late night', vis: 'ring', bar: '#0a0614' },
  { id: 'forest', group: 'colour', name: 'Forest', note: 'Moss and brass', vis: 'pendulum', bar: '#12231b' },
  { id: 'terracotta', group: 'colour', name: 'Terracotta', note: 'Mediterranean clay', vis: 'pendulum', bar: '#efe2d3' },
  { id: 'ocean', group: 'colour', name: 'Ocean', note: 'Deep water', vis: 'ring', bar: '#0b1d2e' },
  { id: 'paper', group: 'colour', name: 'Paper', note: 'Ink on white', vis: 'ring', bar: '#ffffff' },
  { id: 'rose', group: 'colour', name: 'Rosé', note: 'Blush and plum', vis: 'pendulum', bar: '#f6e9e7' },

  { id: 'walnut', group: 'shape', name: 'Walnut', note: 'Wooden pyramid', vis: 'maelzel', bar: '#211812' },
  { id: 'oxford', group: 'shape', name: 'Oxford', note: 'Grandfather clock', vis: 'grandfather', bar: '#121a2b' },
  { id: 'pocket', group: 'shape', name: 'Pocket', note: 'Pocket watch', vis: 'pocket', bar: '#e9e7e2' },
  { id: 'lcd', group: 'shape', name: 'LCD', note: 'Digital clip-on', vis: 'lcd', bar: '#232527' },
  { id: 'studio', group: 'shape', name: 'Studio', note: 'LED sweep', vis: 'sweep', bar: '#0c0c0d' },
  { id: 'bounce', group: 'shape', name: 'Bounce', note: 'Bouncing ball', vis: 'bounce', bar: '#fff3e4' },
  { id: 'maestro', group: 'shape', name: 'Maestro', note: "Conductor's baton", vis: 'maestro', bar: '#faf7f2' },
  { id: 'lake', group: 'shape', name: 'Lake', note: 'Water rings', vis: 'ripple', bar: '#dde9e7' },
  { id: 'vinyl', group: 'shape', name: 'Vinyl', note: 'Turntable', vis: 'vinyl', bar: '#141414' },
  { id: 'orbit', group: 'shape', name: 'Orbit', note: 'Planet and stations', vis: 'orbit', bar: '#05070f' },

  { id: 'cardio', group: 'clinic', name: 'Cardio', note: 'Beating heart', vis: 'heart', bar: '#0a0d12', sound: 'heart', clinical: true },

  { id: 'christmas', group: 'season', season: 'christmas', name: 'Christmas', note: 'Snow and lights', vis: 'tree', bar: '#0e2219', snow: true },
];

/** Christmas season: 1 December to 6 January (Epiphany). `?christmas` in the address shows it any day. */
export function inSeason(season, date = new Date(), search = '') {
  if (!season) return true;
  if (new RegExp(`[?&]${season}\\b`).test(search)) return true;
  const m = date.getMonth(), d = date.getDate();
  return season === 'christmas' ? m === 11 || (m === 0 && d <= 6) : false;
}

/** The themes offered right now. */
export const availableThemes = (date, search) => THEMES.filter((t) => inSeason(t.season, date, search));

/** The style a direct link asks for: `?style=<id>` for any style on offer, or the short `?cardio`. */
/** The style a direct link asks for: ?style=<id>, or the short ?<id> (?cardio, ?neon...). */
export function linkedTheme(search = '', themes = THEMES) {
  const p = new URLSearchParams(search);
  const asked = [p.get('style'), ...[...p.keys()].filter((k) => k !== 'style')].filter(Boolean);
  for (const id of asked) {
    const t = themes.find((x) => x.id === id.toLowerCase());
    if (t) return t;
  }
  return null;
}

/** The direct link to a style: the short ?<id>, or the bare page for the default style. */
export const styleLink = (base, id) => (id && id !== THEMES[0].id ? `${base}?${id}` : base);

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
