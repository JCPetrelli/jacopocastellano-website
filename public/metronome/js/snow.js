// Gentle falling snow on a full-page canvas, behind the controls. Used by seasonal themes.
let canvas, ctx, flakes = [], raf = null, w = 0, h = 0, dpr = 1;

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  w = innerWidth; h = innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function makeFlake(anywhere) {
  const depth = Math.random();          // 0 far, 1 near
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -10,
    r: 0.8 + depth * 2.4,
    vy: 0.25 + depth * 0.9,
    sway: 0.4 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2,
    a: 0.35 + depth * 0.55,
  };
}

function tick(t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (const f of flakes) {
    f.y += f.vy;
    f.x += Math.sin(t / 1600 + f.phase) * 0.25 * f.sway;
    if (f.y > h + 6) Object.assign(f, makeFlake(false));
    if (f.x < -6) f.x = w + 6; else if (f.x > w + 6) f.x = -6;
    ctx.globalAlpha = f.a;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  raf = requestAnimationFrame(tick);
}

export function startSnow() {
  if (raf || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'snow';
    canvas.setAttribute('aria-hidden', 'true');
    ctx = canvas.getContext('2d');
    addEventListener('resize', () => canvas.isConnected && resize());
  }
  document.body.prepend(canvas);
  resize();
  const n = Math.round(Math.min(140, (w * h) / 11000));
  flakes = Array.from({ length: n }, () => makeFlake(true));
  raf = requestAnimationFrame(tick);
}

export function stopSnow() {
  if (raf) cancelAnimationFrame(raf);
  raf = null;
  canvas?.remove();
}
