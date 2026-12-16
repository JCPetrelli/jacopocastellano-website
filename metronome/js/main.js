// Da Metronome: wires settings, engine, drawing and controls together.
import { Engine } from './engine.js';
import { SOUNDS } from './sounds.js';
import { THEMES, themeById, availableThemes, inSeason, linkedTheme, styleLink } from './themes.js';
import { heartMarking } from './cardio.js';
import { startSnow, stopSnow } from './snow.js';
import { marking, clampBpm, Tapper, MIN_BPM, MAX_BPM } from './tempo.js';
import { load, save, forget } from './storage.js';
import { initShare } from './share.js';
import { Animator } from './visual.js';
import { visualById } from './visuals/index.js';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;

const THEMES_NOW = availableThemes(new Date(), location.search);
const SOUNDS_NOW = SOUNDS.filter((x) => inSeason(x.season, new Date(), location.search));
const s = load({ sounds: SOUNDS_NOW.map((x) => x.id), themes: THEMES_NOW.map((x) => x.id) });
// In season, the seasonal style is the default for anyone without a saved style.
if (!s.remember) s.theme = THEMES_NOW.find((t) => t.season)?.id || s.theme;
// A direct link to a style (?style=cardio, or the short ?cardio) wins over both, and brings the style's own sound.
const LINKED = linkedTheme(location.search, THEMES_NOW);
if (LINKED) { s.theme = LINKED.id; if (LINKED.sound) s.sound = LINKED.sound; }
let soundBefore = null; // the sound to return to when leaving a style that brought its own
const engine = new Engine(s, { onBar: trainerStep });
const anim = new Animator(engine, s, { stage: $('visual'), beats: $('beats'), barNum: $('barNum') });
const tapper = new Tapper();

let saveTimer;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => save(s), 250);
}

const METERS = [['2/4', 2], ['3/4', 3], ['4/4', 4], ['5/4', 5], ['6/8', 6], ['7/8', 7], ['9/8', 9], ['12/8', 12]];

/* ---------- tempo ---------- */
function setBpm(v, { quiet = false } = {}) {
  s.bpm = clampBpm(v);
  $('bpm').textContent = s.bpm;
  $('marking').textContent = themeById(s.theme).clinical ? heartMarking(s.bpm) : marking(s.bpm);
  const r = $('bpmRange');
  r.value = s.bpm;
  r.style.setProperty('--fill', `${((s.bpm - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100}%`);
  anim.tempo(s.bpm);
  if (!quiet) persist();
}

function trainerStep(bar) {
  const t = s.trainer;
  if (!t.on || bar % t.every !== 0) return;
  if (s.bpm < t.target) setBpm(Math.min(t.target, s.bpm + t.step));
  else if (s.bpm > t.target) setBpm(Math.max(t.target, s.bpm - t.step));
}

/* ---------- rhythm ---------- */
function renderBeats() {
  const box = $('beats');
  box.replaceChildren();
  box.classList.toggle('many', s.beats > 8);
  s.accents.forEach((lvl, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'beat' + (lvl === 2 ? ' accent' : lvl === 0 ? ' silent' : '');
    b.setAttribute('aria-label', `Beat ${i + 1}: ${['silent', 'normal', 'accent'][lvl]}`);
    b.appendChild(document.createElement('i'));
    b.addEventListener('click', () => {
      s.accents[i] = (s.accents[i] + 2) % 3; // accent -> normal -> silent -> accent
      renderBeats();
      persist();
    });
    box.appendChild(b);
  });
  if (anim.vis) anim.mount();
  $('beatsOut').textContent = s.beats;
  document.querySelectorAll('#meters button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === s.beats)));
}

function setBeats(n) {
  n = Math.min(16, Math.max(1, n));
  s.accents = Array.from({ length: n }, (_, i) => s.accents[i] ?? (i === 0 ? 2 : 1));
  s.beats = n;
  renderBeats();
  persist();
}

function setSub(n) {
  s.subdivision = n;
  document.querySelectorAll('#subdiv button').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.sub === n)));
  persist();
}

/* ---------- sound + style ---------- */
function renderSounds() {
  const box = $('sounds');
  SOUNDS_NOW.forEach((snd, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sound';
    b.setAttribute('role', 'radio');
    b.dataset.id = snd.id;
    b.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span></span>`;
    b.lastChild.textContent = snd.name;
    b.addEventListener('click', () => {
      setSound(snd.id);
      if (!engine.playing) engine.preview(snd.id);
    });
    box.appendChild(b);
  });
}

function setSound(id, { quiet = false } = {}) {
  s.sound = id;
  document.querySelectorAll('.sound').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === id)));
  if (!quiet) persist();
}

function renderStyles() {
  const box = $('styles');
  [['season', 'This season'], ['clinic', 'Medicine'], ['colour', 'Colours'], ['shape', 'Shapes']].forEach(([group, title]) => {
    if (!THEMES_NOW.some((t) => t.group === group)) return;
    const h = document.createElement('p');
    h.className = 'styles-title';
    h.textContent = title;
    box.appendChild(h);
    THEMES_NOW.filter((t) => t.group === group).forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'style-card';
      b.setAttribute('role', 'radio');
      b.dataset.id = t.id;
      // A small preview drawn with the style's own colours, type and shape.
      const pv = document.createElement('span');
      pv.className = 'preview';
      pv.dataset.theme = t.id;
      pv.innerHTML = `<svg class="pv-icon" viewBox="0 0 24 24" aria-hidden="true">${visualById(t.vis).icon}</svg><span class="pv-num">96</span><span class="pv-dots"><i></i><i></i><i></i><i></i></span>`;
      const meta = document.createElement('span');
      meta.className = 'meta';
      meta.innerHTML = '<b></b><small></small>';
      meta.firstChild.textContent = t.name;
      meta.lastChild.textContent = t.note;
      b.append(pv, meta);
      b.addEventListener('click', () => setTheme(t.id, { picked: true }));
      box.appendChild(b);
    });
  });
}

function setTheme(id, { picked = false, quiet = false } = {}) {
  const prev = themeById(s.theme);
  const t = THEMES_NOW.find((x) => x.id === id) || themeById('ivory');
  // Picking a style with its own sound switches to it; leaving it gives the previous sound back.
  if (picked && t.id !== prev.id) {
    if (t.sound && s.sound !== t.sound) { soundBefore = s.sound; setSound(t.sound); }
    else if (prev.sound && s.sound === prev.sound) { setSound(soundBefore || 'woodblock'); soundBefore = null; }
  }
  s.theme = t.id;
  root.dataset.theme = t.id;
  root.dataset.vis = t.vis;
  if (anim.vis?.id !== t.vis) anim.mount(t.vis);
  if (t.snow) startSnow(); else stopSnow();
  document.querySelector('meta[name="theme-color"]').setAttribute('content', t.bar);
  document.querySelectorAll('.style-card').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === t.id)));
  $('marking').textContent = t.clinical ? heartMarking(s.bpm) : marking(s.bpm);
  if (!quiet) persist();
  if (picked) {   // the address bar always holds the direct link to the style on screen
    const p = new URLSearchParams(location.search);
    [...p.keys()].filter((k) => k === 'style' || THEMES.some((x) => x.id === k.toLowerCase())).forEach((k) => p.delete(k));
    const rest = p.toString();
    const link = styleLink(location.pathname, t.id);
    history.replaceState(null, '', link + (rest ? (link.includes('?') ? '&' : '?') + rest : '') + location.hash);
  }
}

/* ---------- transport ---------- */
let wakeLock = null;
async function lockScreen() {
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* not allowed or unsupported */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && engine.playing) lockScreen();
});

async function toggle() {
  const btn = $('play');
  if (engine.playing) {
    engine.stop();
    anim.stop();
    wakeLock?.release().catch(() => {});
    wakeLock = null;
  } else {
    await engine.start();
    anim.start();
    lockScreen();
  }
  btn.setAttribute('aria-pressed', String(engine.playing));
  btn.setAttribute('aria-label', engine.playing ? 'Stop' : 'Start');
}

function tap() {
  const v = tapper.tap();
  if (v) setBpm(v);
  const b = $('tap');
  b.classList.add('hit');
  setTimeout(() => b.classList.remove('hit'), 110);
}

/* ---------- switches + trainer ---------- */
function setSwitch(el, on) { el.setAttribute('aria-checked', String(on)); }

const TRAINER_RANGE = { step: [1, 20], every: [1, 64], target: [20, 300] };

function paintTrainer() {
  const t = s.trainer;
  $('trStep').textContent = t.step;
  $('trEvery').textContent = t.every;
  $('trTarget').textContent = t.target;
  setSwitch($('trainerOn'), t.on);
  $('trainer').classList.toggle('off', !t.on);
}

function bindTrainer() {
  const t = s.trainer;
  document.querySelectorAll('[data-tr]').forEach((b) => {
    const key = b.dataset.tr, d = +b.dataset.d, [lo, hi] = TRAINER_RANGE[key];
    const bump = () => { t[key] = Math.min(hi, Math.max(lo, t[key] + d)); paintTrainer(); persist(); };
    let hold, rep;
    const end = () => { clearTimeout(hold); clearInterval(rep); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); bump(); hold = setTimeout(() => { rep = setInterval(bump, 70); }, 400); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, end));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); bump(); } });
  });
  $('trainerOn').addEventListener('click', () => { t.on = !t.on; paintTrainer(); persist(); });
  paintTrainer();

  setSwitch($('remember'), s.remember);
  $('remember').addEventListener('click', () => {
    s.remember = !s.remember;
    setSwitch($('remember'), s.remember);
    if (s.remember) save(s); else forget();
  });
}

/* ---------- tabs ---------- */
function bindTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
  select(tabs[0]);
}

/* ---------- direct manipulation of the big number ---------- */
function bindDrag() {
  const el = $('bpm');
  let y0 = null, b0 = 0;
  el.addEventListener('pointerdown', (e) => { y0 = e.clientY; b0 = s.bpm; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (y0 !== null) setBpm(b0 + Math.round((y0 - e.clientY) / 4)); });
  const end = () => { y0 = null; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('wheel', (e) => { e.preventDefault(); setBpm(s.bpm + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
}

/* ---------- press and hold on +/- ---------- */
function bindNudges() {
  document.querySelectorAll('.nudge').forEach((b) => {
    const step = +b.dataset.step;
    let hold, rep;
    const stopHold = () => { clearTimeout(hold); clearInterval(rep); };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      setBpm(s.bpm + step);
      hold = setTimeout(() => { rep = setInterval(() => setBpm(s.bpm + step), 60); }, 400);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stopHold));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setBpm(s.bpm + step); } });
  });
}

/* ---------- keyboard ---------- */
function bindKeys() {
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('shareDialog').open) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const onButton = e.target.closest('button');
    if (e.code === 'Space' && !onButton) { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowUp' && !e.target.matches('input[type="range"]')) { e.preventDefault(); setBpm(s.bpm + (e.shiftKey ? 10 : 1)); }
    else if (e.key === 'ArrowDown' && !e.target.matches('input[type="range"]')) { e.preventDefault(); setBpm(s.bpm - (e.shiftKey ? 10 : 1)); }
    else if (e.key === 't' || e.key === 'T') tap();
  });
}

/* ---------- start ---------- */
function init() {
  renderSounds();
  renderStyles();
  const meters = $('meters');
  METERS.forEach(([label, n]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.dataset.n = n;
    b.addEventListener('click', () => {
      s.accents = Array.from({ length: n }, (_, i) => (i === 0 ? 2 : 1));
      setBeats(n);
    });
    meters.appendChild(b);
  });

  setTheme(s.theme, { quiet: !!LINKED });
  setSound(s.sound, { quiet: !!LINKED });
  setSub(s.subdivision);
  renderBeats();
  setBpm(s.bpm, { quiet: true });

  $('bpmRange').addEventListener('input', (e) => setBpm(e.target.value));
  $('play').addEventListener('click', toggle);
  $('tap').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
  $('tap').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap(); } });
  document.querySelectorAll('[data-beats]').forEach((b) => b.addEventListener('click', () => setBeats(s.beats + +b.dataset.beats)));
  document.querySelectorAll('#subdiv button').forEach((b) => b.addEventListener('click', () => setSub(+b.dataset.sub)));
  const vol = $('volume');
  vol.value = s.volume;
  const paintVol = () => vol.style.setProperty('--fill', `${s.volume * 100}%`);
  paintVol();
  vol.addEventListener('input', () => { s.volume = +vol.value; engine.setVolume(s.volume); paintVol(); persist(); });

  bindTrainer();
  bindTabs();
  bindDrag();
  bindNudges();
  bindKeys();
  initShare();
}

init();
