// Small SVG helpers shared by the visuals. Every visual draws in a 320 x 200 viewBox.
export const NS = 'http://www.w3.org/2000/svg';
export const VB = '0 0 320 200';

export function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

export const clear = (g) => { g.replaceChildren(); return g; };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export const easeOutBack = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

/** Point on a circle, angle in degrees clockwise from 12 o'clock. */
export function polar(cx, cy, r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

/** Adds a class for a moment (beat flashes). */
export function flash(node, cls = 'on', ms = 140) {
  if (!node) return;
  node.classList.remove(cls);
  void node.getBoundingClientRect();
  node.classList.add(cls);
  clearTimeout(node._flash);
  node._flash = setTimeout(() => node.classList.remove(cls), ms);
}

/** Lights exactly one element of a list. */
export function lightOne(list, i, cls = 'on') {
  list.forEach((n, k) => n.classList.toggle(cls, k === i));
}

/** Rotates a group around a point, optionally with a CSS transition (for coming to rest). */
export function rotate(node, deg, cx, cy, ease = false) {
  node.style.transition = ease ? 'transform .7s cubic-bezier(.3,.7,.3,1)' : 'none';
  node.style.transformOrigin = `${cx}px ${cy}px`;
  node.style.transform = `rotate(${deg.toFixed(2)}deg)`;
}
