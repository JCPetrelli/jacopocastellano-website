// Ten looks. Colours and type live in css/themes.css under [data-theme]; this list
// drives the picker, the browser bar colour and which visual (pendulum or ring) shows.
export const THEMES = [
  { id: 'ivory', name: 'Ivory', note: 'Concert hall', vis: 'pendulum', swatch: ['#f5f1e8', '#9c6b2f', '#1d1a16'] },
  { id: 'noir', name: 'Noir', note: 'Black and gold', vis: 'pendulum', swatch: ['#0b0b0c', '#c9a45c', '#f3efe6'] },
  { id: 'bauhaus', name: 'Bauhaus', note: 'Primary forms', vis: 'ring', swatch: ['#f2ede3', '#d6312b', '#1f4e9c'] },
  { id: 'nordic', name: 'Nordic', note: 'Quiet light', vis: 'ring', swatch: ['#eef1f4', '#5b7a99', '#22303c'] },
  { id: 'neon', name: 'Neon', note: 'Late night', vis: 'ring', swatch: ['#0a0614', '#ff3fb4', '#3ff0ff'] },
  { id: 'forest', name: 'Forest', note: 'Moss and brass', vis: 'pendulum', swatch: ['#12231b', '#c8a24a', '#e9e4d4'] },
  { id: 'terracotta', name: 'Terracotta', note: 'Mediterranean clay', vis: 'pendulum', swatch: ['#efe2d3', '#c0582f', '#3b2219'] },
  { id: 'ocean', name: 'Ocean', note: 'Deep water', vis: 'ring', swatch: ['#0b1d2e', '#4fd1c5', '#e6f1f7'] },
  { id: 'paper', name: 'Paper', note: 'Ink on white', vis: 'ring', swatch: ['#ffffff', '#000000', '#777777'] },
  { id: 'rose', name: 'Rosé', note: 'Blush and plum', vis: 'pendulum', swatch: ['#f6e9e7', '#b24a6b', '#3d1f2b'] },
];

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
