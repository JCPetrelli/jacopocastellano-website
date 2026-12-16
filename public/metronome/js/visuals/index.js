// Registry of metronome visuals. Each one: { id, icon, markup, setup?, tempo?, start?, frame?, beat?, rest? }.
import { pendulum, ring } from './classic.js';
import { maelzel, grandfather, pocket } from './traditional.js';
import { lcd, sweep, bounce } from './modern.js';
import { maestro, ripple, vinyl, orbit } from './expressive.js';
import { tree } from './seasonal.js';
import { heart } from './heart.js';

export const VISUALS = Object.fromEntries(
  [pendulum, ring, maelzel, grandfather, pocket, lcd, sweep, bounce, maestro, ripple, vinyl, orbit, tree, heart].map((v) => [v.id, v]),
);
export const visualById = (id) => VISUALS[id] || pendulum;
