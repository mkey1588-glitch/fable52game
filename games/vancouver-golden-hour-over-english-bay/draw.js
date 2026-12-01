// Vancouver, golden hour over English Bay.
// Drawn procedurally with the Canvas 2D API, simulating dry media on toothy paper:
//   soft pastel (broad grainy fills), colored pencil (directional hatching),
//   oil pastel (waxy opaque highlights), and charcoal / conte (dark accents).
(function () {
'use strict';

const CW = 3600, H = 2400;     // canvas
const OX = 1200, XL = -1200, W = 2400;   // scene x runs XL..CW; the first drawing sits at 0..1200
const cv = document.getElementById('c');
cv.width = CW; cv.height = H;
const ctx = cv.getContext('2d');

// ---------- seeded randomness ----------
let seed = 20261114;
function R() {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rr = (a, b) => a + (b - a) * R();
const ri = (a, b) => Math.floor(rr(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const gauss = () => (R() + R() + R() + R() - 2) / 1.2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- value noise (deterministic lattice hash) ----------
function hash2(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, oct) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < (oct || 4); i++) { s += a * vnoise(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; }
  return s / n;
}

// ---------- color helpers ----------
function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
// jittered color: every stroke gets a slightly different hue/value, like a real stick
function jc(c, amt, a) {
  const [r, g, b] = typeof c === 'string' ? hex(c) : c;
  const k = (amt === undefined ? 10 : amt), v = gauss() * k;
  return 'rgba(' + clamp(Math.round(r + v + gauss() * k * 0.5), 0, 255) + ',' +
    clamp(Math.round(g + v + gauss() * k * 0.5), 0, 255) + ',' +
    clamp(Math.round(b + v + gauss() * k * 0.5), 0, 255) + ',' + (a === undefined ? 1 : a) + ')';
}
function mix(c1, c2, t) {
  const a = hex(c1), b = hex(c2);
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// ---------- paper: one shared height map gives the tooth for every medium ----------
const PAPER = [236, 225, 204];
const hmap = new Float32Array(CW * H);
(function buildPaper() {
  const img = ctx.createImageData(CW, H), d = img.data;
  for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < CW; x++, i++) {
      // laid-paper tooth: fine pits + medium clumps + faint horizontal chain lines
      let h = 0.46 * vnoise(x / 2.1, y / 2.1) + 0.24 * vnoise(x / 4.7 + 50, y / 4.7) +
        0.2 * hash2(x * 7 + 3, y * 13 + 1) + 0.1 * vnoise(x / 60, y / 9);
      h += 0.035 * Math.sin(y * 0.9 + vnoise(x / 90, y / 90) * 4);
      hmap[i] = h;
      const big = fbm(x / 260, y / 260, 3) - 0.5;
      const sh = 0.93 + 0.13 * h + big * 0.05;
      const fleck = hash2(x * 3 + 11, y * 5 + 7) > 0.9993 ? 0.86 : 1;
      d[i * 4] = PAPER[0] * sh * fleck; d[i * 4 + 1] = PAPER[1] * sh * fleck;
      d[i * 4 + 2] = PAPER[2] * (sh - big * 0.04) * fleck; d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
})();

// A grain mask says how much pigment each paper pixel catches for a given medium.
function makeMask(lo, hi, floor) {
  const c = document.createElement('canvas'); c.width = CW; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(CW, H), d = img.data;
  for (let i = 0; i < CW * H; i++) {
    const t = floor + (1 - floor) * sstep(lo, hi, hmap[i]);
    d[i * 4 + 3] = 255 * t;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const TOOLS = {
  pastel: { mask: makeMask(0.36, 0.56, 0.05), blend: 'source-over' },   // soft pastel, skips the pits
  smudge: { mask: makeMask(0.22, 0.6, 0.45), blend: 'source-over' },    // finger-rubbed pastel
  pencil: { mask: makeMask(0.3, 0.6, 0.12), blend: 'multiply' },        // colored pencil, glazes
  oil:    { mask: makeMask(0.24, 0.44, 0.22), blend: 'source-over' },   // oil pastel, waxy & opaque
  char:   { mask: makeMask(0.38, 0.6, 0.04), blend: 'multiply' },       // charcoal / conte
};

const L = document.createElement('canvas'); L.width = CW; L.height = H;
const lg = L.getContext('2d');
const L2 = document.createElement('canvas'); L2.width = CW; L2.height = H;
const lg2 = L2.getContext('2d');

// Draw a batch of strokes with one medium, let the paper tooth bite it, lay it on the sheet.
function layer(tool, fn, opt) {
  const T = TOOLS[tool]; opt = opt || {};
  lg.clearRect(0, 0, CW, H);
  if (opt.blur) {
    lg2.clearRect(0, 0, CW, H);
    lg2.save(); lg2.translate(OX, 0); fn(lg2); lg2.restore();
    lg.filter = 'blur(' + opt.blur + 'px)'; lg.drawImage(L2, 0, 0); lg.filter = 'none';
  } else { lg.save(); lg.translate(OX, 0); fn(lg); lg.restore(); }
  lg.globalCompositeOperation = 'destination-in';
  lg.drawImage(T.mask, 0, 0);
  lg.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = opt.blend || T.blend;
  ctx.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
  ctx.drawImage(L, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

// ---------- hand-made marks ----------
// one pencil-like mark: slightly bowed, uneven pressure, never quite straight
function mark(g, x1, y1, x2, y2, w, color, a) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len, bow = len * rr(-0.05, 0.05);
  const mx = (x1 + x2) / 2 + nx * bow + gauss() * 0.6, my = (y1 + y2) / 2 + ny * bow + gauss() * 0.6;
  g.strokeStyle = color; g.globalAlpha = a; g.lineCap = 'round';
  g.lineWidth = w * rr(0.75, 1.25);
  g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke();
  if (R() < 0.45) { // pressure: re-trace part of the stroke a bit heavier
    const t0 = rr(0, 0.5), t1 = t0 + rr(0.2, 0.5);
    g.lineWidth = w * rr(0.9, 1.5); g.globalAlpha = a * 0.6;
    g.beginPath(); g.moveTo(lerp(x1, x2, t0) + nx * bow * 0.7, lerp(y1, y2, t0) + ny * bow * 0.7);
    g.lineTo(lerp(x1, x2, t1) + nx * bow * 0.7, lerp(y1, y2, t1) + ny * bow * 0.7); g.stroke();
  }
}
// side-of-the-stick pastel stroke: a bundle of streaks with uneven coverage
function streak(g, x1, y1, x2, y2, w, color, a) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len, n = Math.max(2, Math.ceil(w / 2.3)), bow = len * rr(-0.06, 0.06);
  g.lineCap = 'round'; g.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * w + gauss() * 0.7;
    const s = rr(-0.06, 0.04) * len, e = rr(-0.04, 0.06) * len;
    const ax = x1 + nx * o + dx / len * s, ay = y1 + ny * o + dy / len * s;
    const bx = x2 + nx * o + dx / len * e, by = y2 + ny * o + dy / len * e;
    g.globalAlpha = a * (R() < 0.12 ? 0.15 : rr(0.45, 1));
    g.lineWidth = rr(1.6, 3.4);
    g.beginPath(); g.moveTo(ax, ay);
    g.quadraticCurveTo((ax + bx) / 2 + nx * bow + gauss(), (ay + by) / 2 + ny * bow + gauss(), bx, by);
    g.stroke();
  }
}
// wobble a polygon outline so no edge is ruler-straight
function wobPoly(pts, amp, step) {
  const out = [], s0 = rr(0, 999); step = step || 14;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) {
      const x = lerp(a[0], b[0], k / n), y = lerp(a[1], b[1], k / n);
      out.push([x + (vnoise(x / 23 + s0, y / 23) - 0.5) * 2 * amp + gauss() * amp * 0.2,
                y + (vnoise(x / 23, y / 23 + s0) - 0.5) * 2 * amp + gauss() * amp * 0.2]);
    }
  }
  return out;
}
function tracePoly(g, pts) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
// Fill a shape the way a hand does: rows of short overlapping strokes at one angle.
// o: {angle, gap, len, w, color | colorFn(x,y), alpha, wob, stick(bool), jit, skip}
function hatch(g, pts, o) {
  const poly = wobPoly(pts, o.wob === undefined ? 2.5 : o.wob, 12);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of poly) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
  const ca = Math.cos(o.angle), sa = Math.sin(o.angle), len = o.len || 60, gap = o.gap || 4;
  const draw = o.stick ? streak : mark, alpha = o.alpha === undefined ? 0.6 : o.alpha;
  g.save(); tracePoly(g, poly); g.clip();
  for (let v = -rad; v < rad; v += gap * rr(0.55, 1.5)) {
    let u = -rad + rr(-len, 0);
    while (u < rad) {
      const l = len * rr(0.55, 1.45), dv = gauss() * gap * 0.35, tilt = gauss() * 0.035 * l;
      const ax = cx + ca * u - sa * (v + dv), ay = cy + sa * u + ca * (v + dv);
      const bx = cx + ca * (u + l) - sa * (v + dv + tilt), by = cy + sa * (u + l) + ca * (v + dv + tilt);
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      if (mx > x0 - l && mx < x1 + l && my > y0 - l && my < y1 + l && R() > (o.skip || 0.04)) {
        const c = typeof o.color === 'function' ? o.color(mx, my) : o.color;
        if (c) draw(g, ax, ay, bx, by, o.w || 1.6, jc(c, o.jit === undefined ? 9 : o.jit), alpha * rr(0.6, 1.15));
      }
      u += l * rr(0.7, 1.05);
    }
  }
  g.restore();
}
// a loose wandering outline, as if drawn in one or two passes without lifting much
function sketchLine(g, pts, w, color, a, amp) {
  amp = amp === undefined ? 1.2 : amp;
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = Math.max(1, Math.round(d / 26));
    for (let k = 0; k < n; k++) {
      const t0 = k / n - rr(0, 0.04), t1 = (k + 1) / n + rr(0, 0.04);
      mark(g, lerp(p[0], q[0], t0) + gauss() * amp, lerp(p[1], q[1], t0) + gauss() * amp,
        lerp(p[0], q[0], t1) + gauss() * amp, lerp(p[1], q[1], t1) + gauss() * amp, w, color, a * rr(0.6, 1.1));
    }
  }
}
// tight circular scribble, for foliage, cloud bellies, smudgy dots
function scribble(g, cx, cy, rx, ry, w, color, a, turns) {
  g.strokeStyle = color; g.globalAlpha = a; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  let th = rr(0, 6.28); const n = Math.round((turns || 3) * 14);
  for (let i = 0; i <= n; i++) {
    const r = Math.sqrt(rr(0.02, 1)), x = cx + Math.cos(th) * rx * r + gauss() * 0.5, y = cy + Math.sin(th) * ry * r + gauss() * 0.5;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
    th += rr(0.5, 2.2);
  }
  g.stroke();
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// ================= SKY =================
const HOR = 1150;            // far shoreline under the mountains
const SKY = [[0, '#8ea6cc'], [300, '#aab6d8'], [540, '#cfbdd6'], [740, '#ecc4c4'], [900, '#f6cfa6'], [1040, '#f9dc9a'], [1160, '#f5c07c']];
function ramp(stops, v) {
  if (v <= stops[0][0]) return hex(stops[0][1]);
  for (let i = 1; i < stops.length; i++) if (v <= stops[i][0])
    return mix(stops[i - 1][1], stops[i][1], (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  return hex(stops[stops.length - 1][1]);
}
function skyCol(x, y) {
  // sun is low on the left: sky warms toward the west, patches drift in value
  const yy = y + 40 - Math.abs(x - 150) * 0.07 + (fbm(x / 240, y / 170, 3) - 0.5) * 230;
  return ramp(SKY, yy);
}
const skyBox = rect(XL - 20, -20, CW + 40, HOR + 60);
// underpainting: side of a soft pastel, rubbed in with a finger
layer('smudge', g => hatch(g, skyBox, { angle: -0.12, gap: 15, len: 210, w: 30, stick: true, color: skyCol, alpha: 0.55, jit: 6 }), { blur: 7 });
// second pass, visible streaks on a slight diagonal
layer('pastel', g => hatch(g, skyBox, { angle: -0.3, gap: 11, len: 130, w: 15, stick: true, color: skyCol, alpha: 0.5, jit: 12, skip: 0.18 }));
// third pass: opposite diagonal, lighter tints dragged over
layer('pastel', g => hatch(g, skyBox, { angle: 0.22, gap: 19, len: 90, w: 10, stick: true, alpha: 0.4, jit: 10, skip: 0.45,
  color: (x, y) => { const c = skyCol(x, y - 90); return [c[0] + 12, c[1] + 10, c[2] + 6]; } }));
// colored-pencil hatching glazed on top: violet up high, rose and ochre lower down
layer('pencil', g => hatch(g, skyBox, { angle: -0.62, gap: 6.5, len: 70, w: 1.5, alpha: 0.3, skip: 0.3,
  color: (x, y) => y < 420 ? '#6f86c2' : y < 760 ? (R() < 0.5 ? '#c58aa8' : '#9d8fc4') : (R() < 0.6 ? '#e8a05a' : '#e58d86') }));
// sun glow low on the left, behind the ridge
layer('smudge', g => {
  for (let i = 0; i < 130; i++) {
    const a = rr(0, 6.28), r = Math.abs(gauss()) * 190, x = 150 + Math.cos(a) * r * 1.7, y = 1075 + Math.sin(a) * r * 0.5;
    streak(g, x - rr(30, 80), y, x + rr(30, 80), y + rr(-8, 8), rr(8, 16), jc(r < 120 ? '#fff0b8' : '#fbd58c', 8), 0.4);
  }
}, { blur: 4 });

// ================= CLOUDS =================
// A cumulus is a heap of puffs sitting on a flattish base. Light comes from the lower left.
function makeCloud(cx, base, w, h, n) {
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const t = (i + rr(0.1, 0.9)) / n, x = cx + (t - 0.5) * w;
    const dome = Math.pow(Math.sin(Math.PI * clamp(t * 0.9 + 0.08, 0, 1)), 0.8) * (0.55 + 0.45 * vnoise(i * 1.7 + cx, base));
    const r = w / n * rr(0.9, 1.7) * (0.6 + dome * 0.7);
    const levels = Math.max(1, Math.round(dome * h / (r * 1.1)));
    for (let k = 0; k < levels; k++) {
      const kk = k / Math.max(1, levels), rk = r * (1 - kk * 0.35) * rr(0.8, 1.15);
      puffs.push({ x: x + gauss() * r * 0.3 + kk * w * 0.04, y: base - rk * 0.55 - kk * dome * h * 0.95, r: rk, lift: kk });
    }
  }
  return { cx, base, w, h, puffs };
}
const CLOUDS = [
  makeCloud(820, 600, 760, 400, 9),
  makeCloud(250, 330, 560, 230, 8),
  makeCloud(1010, 235, 380, 120, 6),
  makeCloud(300, 835, 430, 130, 7),
  makeCloud(960, 905, 330, 90, 6),
  makeCloud(585, 150, 250, 70, 5),
  // west panel
  makeCloud(-690, 540, 700, 340, 9),
  makeCloud(-1000, 250, 420, 150, 6),
  makeCloud(-320, 215, 430, 130, 6),
  makeCloud(-950, 815, 420, 140, 7),
  makeCloud(-400, 870, 360, 100, 6),
  makeCloud(-150, 665, 260, 80, 5),
  // east panel
  makeCloud(1650, 440, 640, 300, 9),
  makeCloud(2160, 250, 460, 170, 7),
  makeCloud(1420, 170, 300, 90, 5),
  makeCloud(1500, 835, 400, 120, 7),
  makeCloud(2090, 720, 520, 190, 8),
  makeCloud(2290, 935, 300, 80, 5),
];
function cloudClip(g, c) { // keep the base flat-ish and wobbly
  g.beginPath(); g.moveTo(XL - 50, -50); g.lineTo(W + 50, -50);
  for (let x = W + 50; x >= XL - 50; x -= 20) g.lineTo(x, c.base + (fbm(x / 60, c.base / 30, 2) - 0.5) * 20 + gauss());
  g.closePath(); g.clip();
}
function drawCloud(c) {
  const s = c.puffs.slice().sort((a, b) => a.y - b.y);
  // 1. shadow mass, mauve to dusty violet, rubbed soft
  layer('smudge', g => {
    cloudClip(g, c);
    for (const p of s) for (let i = 0; i < 5; i++)
      scribble(g, p.x + gauss() * 3, p.y + gauss() * 3, p.r * 0.95, p.r * 0.85, p.r * 0.34,
        jc(p.lift < 0.3 ? '#a68fb4' : '#c59fb6', 10), 0.5, 3);
  }, { blur: 5 });
  // 2. warm body: salmon and pink scribbled toward the light
  layer('pastel', g => {
    cloudClip(g, c);
    for (const p of s) for (let i = 0; i < 6; i++)
      scribble(g, p.x - p.r * 0.2 + gauss() * 4, p.y - p.r * 0.1 + gauss() * 4, p.r * 0.8, p.r * 0.72, rr(5, 11),
        jc(pick(['#f2b3a6', '#f4bfae', '#eea6a8', '#f7c9a8']), 9), 0.42, 2.5);
  });
  // 3. cream tops catching the sun
  layer('pastel', g => {
    cloudClip(g, c);
    for (const p of s) for (let i = 0; i < 5; i++)
      scribble(g, p.x - p.r * 0.3 + gauss() * 3, p.y - p.r * 0.32 + gauss() * 3, p.r * 0.6, p.r * 0.5, rr(4, 9),
        jc(pick(['#fbeccb', '#fdf3dc', '#fbe2b6']), 6), 0.5, 2.5);
  });
  // 4. oil-pastel highlights on the sunward rims, thick and waxy
  layer('oil', g => {
    cloudClip(g, c);
    for (const p of s) {
      if (p.r < 16) continue;
      for (let i = 0; i < 4; i++) {
        const a0 = rr(3.3, 4.3), a1 = a0 + rr(0.4, 0.9), rr2 = p.r * rr(0.72, 0.95);
        g.strokeStyle = jc('#fff6e2', 5); g.globalAlpha = rr(0.5, 0.85); g.lineWidth = rr(3, 6.5); g.lineCap = 'round';
        g.beginPath(); g.arc(p.x + gauss() * 2, p.y + gauss() * 2, rr2, a0, a1); g.stroke();
      }
    }
  });
  // 5. pencil: violet hatching in the bellies, loose rosy contour loops
  layer('pencil', g => {
    cloudClip(g, c);
    for (const p of s) {
      const q = [[p.x - p.r * 0.5, p.y + p.r * 0.05], [p.x + p.r, p.y - p.r * 0.5], [p.x + p.r, p.y + p.r], [p.x - p.r * 0.7, p.y + p.r]];
      hatch(g, q, { angle: -0.85 + gauss() * 0.08, gap: 5.5, len: p.r * 0.9, w: 1.4, color: pick(['#7d6fae', '#8e6a9c', '#a0668a']), alpha: 0.3, wob: 6, skip: 0.2 });
      for (let i = 0; i < 2; i++) {
        const a0 = rr(2.8, 4.2), a1 = a0 + rr(0.9, 2.0);
        g.strokeStyle = jc('#b0627c', 14); g.globalAlpha = rr(0.25, 0.5); g.lineWidth = rr(1, 1.8);
        g.beginPath(); g.ellipse(p.x + gauss() * 2, p.y + gauss() * 2, p.r * rr(0.9, 1.02), p.r * rr(0.85, 1), rr(-0.2, 0.2), a0, a1); g.stroke();
      }
    }
  });
  // 6. glowing orange underside along the base
  layer('pastel', g => {
    for (let i = 0; i < c.w / 9; i++) {
      const x = c.cx + rr(-0.46, 0.46) * c.w, y = c.base - rr(2, 16);
      streak(g, x - rr(14, 40), y + rr(-2, 2), x + rr(14, 40), y + rr(-3, 3), rr(3, 7), jc(pick(['#f5a878', '#f3978a', '#f8bd86']), 8), 0.4);
    }
  });
}
CLOUDS.forEach(drawCloud);
// thin lit streaks of cirrus near the horizon
layer('pastel', g => {
  for (let i = 0; i < 140; i++) {
    const x = rr(XL + 60, W - 60), y = rr(940, 1060) - Math.min(40, Math.abs(x - 600) * 0.03), l = rr(50, 170);
    streak(g, x, y, x + l, y - l * rr(0.02, 0.07), rr(2.5, 6), jc(pick(['#f7a57e', '#f4b6a8', '#fde3b0', '#e99aa4']), 8), rr(0.3, 0.6));
  }
});

// ================= NORTH SHORE MOUNTAINS =================
function ridgeFn(cps, rough, sd) {
  return x => {
    let i = 1; while (i < cps.length - 1 && cps[i][0] < x) i++;
    const a = cps[i - 1], b = cps[i], t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
    return lerp(a[1], b[1], t) + (fbm(x / 34 + sd, sd, 3) - 0.5) * rough + (vnoise(x / 7 + sd, 3) - 0.5) * rough * 0.25;
  };
}
const farRidge = ridgeFn([[-1220, 1092], [-1000, 1078], [-800, 1086], [-600, 1060], [-420, 1072], [-250, 1040], [-120, 1010], [-20, 992], [120, 968], [260, 1004], [420, 985], [600, 946], [680, 930], [770, 955], [900, 930], [1000, 893], [1100, 884], [1220, 915], [1400, 900], [1560, 925], [1750, 890], [1900, 905], [2100, 880], [2250, 900], [2420, 890]], 16, 3.3);
// the Lions: West Lion a rounded dome, East Lion a sharper tooth
const mainRidge = ridgeFn([[-1220, 1118], [-1050, 1100], [-900, 1112], [-760, 1086], [-640, 1098], [-520, 1066], [-420, 1078], [-320, 1046], [-220, 1058], [-120, 1028], [-20, 1034], [60, 1002], [140, 1014], [220, 978], [300, 992], [356, 968], [384, 936], [398, 900], [410, 880], [424, 876], [436, 890], [448, 922], [460, 940],
  [474, 926], [488, 892], [498, 868], [507, 874], [517, 904], [532, 940], [560, 964], [620, 978], [700, 952], [780, 968], [850, 934], [905, 908], [960, 938], [1020, 918], [1090, 948], [1150, 934], [1220, 962], [1300, 930], [1380, 948], [1460, 905], [1540, 922], [1620, 958], [1720, 930], [1800, 900], [1870, 880], [1940, 905], [2040, 940], [2140, 915], [2230, 880], [2300, 895], [2420, 930]], 12, 7.7);
const frontRidge = ridgeFn([[-1220, 1140], [-900, 1136], [-600, 1128], [-400, 1120], [-200, 1116], [-20, 1112], [120, 1104], [240, 1116], [340, 1108], [450, 1086], [600, 1096], [800, 1084], [1000, 1100], [1220, 1090], [1500, 1098], [1800, 1086], [2100, 1096], [2420, 1088]], 24, 5.1);
function ridgePoly(fn, bottom) {
  const p = []; for (let x = XL - 20; x <= W + 20; x += 6) p.push([x, fn(x)]);
  p.push([W + 20, bottom], [XL - 20, bottom]); return p;
}
// which way does this bit of slope face? ribs lean down-right from the crest
function litAt(fn, x, y) {
  const d = y - fn(x), xs = x - d * 0.55 + (fbm(x / 45, y / 45, 2) - 0.5) * 70;
  return (fn(xs - 9) - fn(xs + 9)) * (1 - 2 * sstep(-60, -360, x)) + (vnoise(x / 26, y / 40) - 0.5) * 9;   // >0 : climbing to the right = faces the sun
}
// far range, pale lilac with a blush
layer('smudge', g => hatch(g, ridgePoly(farRidge, HOR), { angle: 0.5, gap: 8, len: 60, w: 12, stick: true, alpha: 0.6, wob: 2,
  color: (x, y) => mix('#b9a6cc', '#f0c6a8', sstep(0, 110, y - farRidge(x)) * 0.8 + (litAt(farRidge, x, y) > 0 ? 0.25 : 0)) }), { blur: 2 });
layer('pencil', g => hatch(g, ridgePoly(farRidge, HOR), { angle: 0.95, gap: 6, len: 34, w: 1.3, alpha: 0.25, color: '#8a7fb8', skip: 0.3 }));

const mainPoly = ridgePoly(mainRidge, HOR + 8);
function mainCol(x, y) {
  const d = y - mainRidge(x), lit = litAt(mainRidge, x, y);
  const haze = sstep(60, 190, d);                       // gold haze swallows the lower slopes
  let c = lit > 0 ? mix('#f2a07e', '#f8c796', clamp(lit / 14, 0, 1)) : mix('#6a70a8', '#585f96', clamp(-lit / 14, 0, 1));
  const forest = sstep(22, 80, d + (vnoise(x / 30, 2) - 0.5) * 30);  // treeline: rock above, blue-green forest below
  const fc = lit > 0 ? [150, 132, 118] : [70, 92, 122];
  c = [lerp(c[0], fc[0], forest), lerp(c[1], fc[1], forest), lerp(c[2], fc[2], forest)];
  c = [lerp(c[0], 226, haze * 0.62), lerp(c[1], 170, haze * 0.62), lerp(c[2], 138, haze * 0.62)];
  const far = sstep(-150, -1000, x) * 0.5;               // the ranges toward Howe Sound thin out into the air
  return [lerp(c[0], 214, far), lerp(c[1], 184, far), lerp(c[2], 200, far)];
}
// 1. soft pastel block-in
layer('smudge', g => hatch(g, mainPoly, { angle: 0.7, gap: 7, len: 50, w: 11, stick: true, alpha: 0.75, color: mainCol, wob: 1.6, jit: 7 }), { blur: 1.6 });
// 2. sunlit faces: strokes run down-left, the way the slopes fall toward the light
layer('pastel', g => hatch(g, mainPoly, { angle: -0.95, gap: 6, len: 30, w: 6, stick: true, alpha: 0.6, wob: 1.6, skip: 0.1,
  color: (x, y) => litAt(mainRidge, x, y) > 1 ? mainCol(x, y) : null }));
// 3. shadow faces: strokes run down-right
layer('pastel', g => hatch(g, mainPoly, { angle: 1.0, gap: 6, len: 32, w: 6, stick: true, alpha: 0.6, wob: 1.6, skip: 0.1,
  color: (x, y) => litAt(mainRidge, x, y) <= 1 ? mainCol(x, y) : null }));
// 4. pencil modelling: indigo in the gullies, burnt orange on the lit rock
layer('pencil', g => {
  hatch(g, mainPoly, { angle: 1.05, gap: 4.5, len: 26, w: 1.3, alpha: 0.42, wob: 2, skip: 0.15,
    color: (x, y) => litAt(mainRidge, x, y) < -2 && y - mainRidge(x) < 150 ? '#3b3f86' : null });
  hatch(g, mainPoly, { angle: -0.9, gap: 5, len: 22, w: 1.2, alpha: 0.35, wob: 2, skip: 0.25,
    color: (x, y) => litAt(mainRidge, x, y) > 3 && y - mainRidge(x) < 120 ? '#d8683c' : null });
  hatch(g, mainPoly, { angle: 0.15, gap: 7, len: 40, w: 1.2, alpha: 0.22, wob: 2, skip: 0.35,
    color: (x, y) => y - mainRidge(x) > 70 ? '#4a6f8e' : null });
});
// 5. conte crest line, broken and re-stated, plus rib lines dropping from the peaks
layer('char', g => {
  const pts = []; for (let x = XL + 30; x <= W - 30; x += 9) pts.push([x, mainRidge(x) + 0.5]);
  sketchLine(g, pts, 1.3, '#3a3160', 0.5, 0.8);
  for (let i = 0; i < 180; i++) {
    let x = rr(XL + 40, W - 40), y = mainRidge(x) + rr(2, 14); const lit = litAt(mainRidge, x, y + 20) > 0, pts2 = [[x, y]];
    for (let k = 0; k < ri(2, 5); k++) { x += (lit ? -1 : 1) * rr(5, 13) + gauss() * 2; y += rr(8, 17); pts2.push([x, y]); }
    sketchLine(g, pts2, 1.1, lit ? '#8a4a4a' : '#2f2f66', rr(0.2, 0.45), 0.7);
  }
});
// 6. last light: waxy cream-pink dabs on the Lions and the highest shoulders
layer('oil', g => {
  for (let i = 0; i < 380; i++) {
    const x = R() < 0.2 ? rr(386, 520) : rr(XL + 40, W - 40), y = mainRidge(x) + rr(1, 26);
    if (litAt(mainRidge, x, y) < 3) continue;
    mark(g, x, y, x - rr(3, 8), y + rr(4, 11), rr(2, 3.6), jc(pick(['#ffd9ae', '#ffc6a0', '#ffe7c4']), 6), rr(0.5, 0.85));
  }
});
// front hills: the forested slopes of West Vancouver, deep teal sinking into haze
const frontPoly = ridgePoly(frontRidge, HOR + 10);
layer('pastel', g => hatch(g, frontPoly, { angle: 0.1, gap: 5, len: 44, w: 7, stick: true, alpha: 0.6, wob: 1.5,
  color: (x, y) => mix('#5d7482', '#a78d86', sstep(0, 70, y - frontRidge(x)) * 0.5 + (fbm(x / 80, y / 20, 2) - 0.5) * 0.5) }));
layer('pencil', g => {
  hatch(g, frontPoly, { angle: 1.3, gap: 4, len: 13, w: 1.3, alpha: 0.4, color: () => pick(['#2e5262', '#3a4f7a', '#345c54']), skip: 0.2 });
  hatch(g, frontPoly, { angle: -0.4, gap: 6, len: 20, w: 1.2, alpha: 0.25, color: '#c9703f', skip: 0.5 });
});
layer('oil', g => { // houses on the hillside catching the sun
  for (let i = 0; i < 390; i++) {
    const x = rr(XL + 40, W - 40), y = frontRidge(x) + rr(14, 58);
    if (y > HOR - 4) continue;
    mark(g, x, y, x + rr(1.5, 4), y + rr(-0.6, 0.6), rr(1.4, 2.4), jc(pick(['#ffe2a6', '#ffd08a', '#fff0cf', '#f7b98a']), 6), rr(0.5, 0.9));
  }
});

// ================= ENGLISH BAY =================
const SHORE = 2040;   // where the foreground seawall takes over
const WATER = [[0, '#f8d8a0'], [0.07, '#f4c49c'], [0.2, '#e2adb0'], [0.4, '#b3a2c6'], [0.62, '#8497c2'], [0.82, '#6a88b4'], [1, '#56769e']];
const glitterX = y => 190 + (y - HOR) * 0.1;          // the sun's path across the bay
function waterCol(x, y) {
  let t = (y - HOR) / (SHORE - HOR);
  t += clamp(x / 1200 - 0.5, -0.9, 1.4) * 0.16 + (fbm(x / 300, y / 40, 3) - 0.5) * 0.22;
  const c = ramp(WATER, clamp(t, 0, 1));
  const gl = Math.exp(-Math.pow((x - glitterX(y)) / (70 + (y - HOR) * 0.22), 2)) * 0.55;
  return [lerp(c[0], 252, gl), lerp(c[1], 214, gl), lerp(c[2], 150, gl)];
}
const waterBox = rect(XL - 20, HOR - 4, CW + 40, SHORE - HOR + 120);
layer('smudge', g => hatch(g, waterBox, { angle: 0.01, gap: 13, len: 220, w: 26, stick: true, color: waterCol, alpha: 0.6, jit: 6 }), { blur: 5 });
// horizontal pastel strokes that get longer and fatter as the water comes toward us
for (let b = 0; b < 7; b++) {
  const y0 = HOR + (SHORE + 100 - HOR) * Math.pow(b / 7, 1.5), y1 = HOR + (SHORE + 100 - HOR) * Math.pow((b + 1) / 7, 1.5);
  layer('pastel', g => hatch(g, rect(XL - 20, y0 - 3, CW + 40, y1 - y0 + 6), { angle: gauss() * 0.012, gap: 4 + b * 1.6, len: 40 + b * 34, w: 4 + b * 1.7,
    stick: true, color: waterCol, alpha: 0.55, jit: 13, skip: 0.15, wob: 0 }));
}
layer('pencil', g => {
  hatch(g, waterBox, { angle: 0.02, gap: 7, len: 80, w: 1.4, alpha: 0.3, skip: 0.3,
    color: (x, y) => y < HOR + 150 ? pick(['#d97a5a', '#c7799a']) : pick(['#3f5fa8', '#49689a', '#6a5fa6', '#2f7a8c']) });
  hatch(g, rect(XL - 20, HOR + 380, CW + 40, SHORE - HOR - 300), { angle: -0.05, gap: 11, len: 120, w: 1.6, alpha: 0.3, skip: 0.4, color: '#2c4f8a' });
});
// wavelets: little dark arcs with a light crest above them
layer('pencil', g => {
  for (let i = 0; i < 2700; i++) {
    const t = Math.pow(R(), 0.6), y = HOR + 30 + t * (SHORE - HOR), x = rr(XL + 30, W - 30), l = 6 + t * 34;
    g.strokeStyle = jc('#34558f', 14); g.globalAlpha = rr(0.2, 0.5); g.lineWidth = rr(1, 1.4 + t);
    g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - l * rr(0.1, 0.22), x + l, y + rr(-1, 1)); g.stroke();
  }
});
layer('oil', g => {
  for (let i = 0; i < 1500; i++) {   // sun glitter, thick dashes of cream and yellow
    const t = Math.pow(R(), 0.8), y = HOR + 6 + t * (SHORE - HOR), sp = 34 + (y - HOR) * 0.2;
    const x = glitterX(y) + gauss() * sp, l = 3 + t * 20 * rr(0.4, 1.2);
    if (Math.abs(x - glitterX(y)) > sp * 1.7 && R() < 0.7) continue;
    mark(g, x - l, y, x + l, y + rr(-1, 1), 1.6 + t * 3.2, jc(pick(['#fff3c9', '#ffe6a0', '#ffd98a', '#fff9e6']), 5), rr(0.5, 0.95));
  }
  for (let i = 0; i < 780; i++) {    // pink sky-flecks scattered wider on the water
    const t = R(), y = HOR + 20 + t * (SHORE - HOR), x = rr(XL + 40, W - 40), l = 4 + t * 16;
    mark(g, x - l, y, x + l, y + rr(-1, 1), 1.4 + t * 2.4, jc(pick(['#f7c3b4', '#f3d2c8', '#d4c6e6']), 6), rr(0.3, 0.6));
  }
});

// ================= LIONS GATE BRIDGE =================
const BR = { deck: 1126, t1: 132, t2: 318, top: 1052, left: 34, right: 392, foot: 1154 };
function cableY(x) {   // main cable: side spans nearly straight, centre span a hanging curve
  if (x < BR.t1) return lerp(BR.deck - 2, BR.top, Math.pow((x - BR.left) / (BR.t1 - BR.left), 1.25));
  if (x > BR.t2) return lerp(BR.top, BR.deck - 2, 1 - Math.pow((BR.right - x) / (BR.right - BR.t2), 1.25));
  const u = (x - BR.t1) / (BR.t2 - BR.t1) * 2 - 1;
  return lerp(BR.deck - 9, BR.top, u * u);
}
layer('pencil', g => {
  const GREEN = ['#2f8f68', '#3aa074', '#27775a', '#4aa883'];
  for (let x = BR.left + 6; x < BR.right - 4; x += rr(5.5, 7.5)) {   // suspenders
    if (Math.abs(x - BR.t1) < 5 || Math.abs(x - BR.t2) < 5) continue;
    mark(g, x + gauss() * 0.5, cableY(x), x + gauss() * 0.7, BR.deck, 0.9, jc('#2f8f68', 12), rr(0.35, 0.7));
  }
  for (let pass = 0; pass < 3; pass++) {                               // main cables, re-stated
    const pts = []; for (let x = BR.left; x <= BR.right; x += 8) pts.push([x, cableY(x) + gauss() * 0.5]);
    sketchLine(g, pts, 1.5, pick(GREEN), 0.7, 0.5);
  }
  for (let pass = 0; pass < 4; pass++)                                 // deck with its stiffening truss
    sketchLine(g, [[-10, BR.deck + pass * 1.6 + 2], [BR.right + 20, BR.deck + pass * 1.6]], 1.7, pick(GREEN), 0.8, 0.6);
  for (let x = 0; x < BR.right; x += rr(4, 6)) mark(g, x, BR.deck + 1, x + 3, BR.deck + 7, 0.9, jc('#1f6a52', 10), 0.6);
  for (const tx of [BR.t1, BR.t2]) {                                   // towers: two legs and cross bracing
    for (const s of [-4.5, 4.5]) for (let k = 0; k < 3; k++)
      sketchLine(g, [[tx + s * 0.75, BR.top - 5], [tx + s * 1.25, BR.foot]], 2.1, pick(GREEN), 0.85, 0.5);
    for (let y = BR.top + 6; y < BR.deck - 12; y += 15) {
      mark(g, tx - 4, y, tx + 5, y + 13, 1, '#1f6a52', 0.8); mark(g, tx + 4, y, tx - 5, y + 13, 1, '#1f6a52', 0.8);
    }
    mark(g, tx - 5, BR.top - 2, tx + 5, BR.top - 2, 2, '#1f6a52', 0.9);
  }
  for (const px of [-2, 44, 90]) sketchLine(g, [[px, BR.deck + 6], [px + 1, BR.foot]], 2, '#4d7f74', 0.7, 0.5);  // north viaduct piers
});
layer('char', g => {   // shadow accents under the deck and on the tower's dark side
  sketchLine(g, [[0, BR.deck + 8], [BR.right, BR.deck + 7]], 1.2, '#16382f', 0.55, 0.5);
  for (const tx of [BR.t1, BR.t2]) sketchLine(g, [[tx + 6, BR.top], [tx + 7.5, BR.foot]], 1.2, '#16382f', 0.6, 0.4);
});
layer('oil', g => {    // sun on the west faces, and the bridge's wobbling reflection
  for (const tx of [BR.t1, BR.t2]) for (let y = BR.top; y < BR.foot - 8; y += rr(7, 12))
    mark(g, tx - 6, y, tx - 6.5, y + rr(4, 7), 1.8, jc('#b9e6b4', 8), 0.8);
  for (let x = 10; x < BR.right; x += rr(14, 26)) mark(g, x, BR.deck - 1, x + rr(6, 12), BR.deck - 1, 1.5, jc('#c6ecc0', 8), 0.6);
  for (const tx of [BR.t1, BR.t2]) for (let k = 0; k < 9; k++)
    mark(g, tx - rr(3, 9), BR.foot + 4 + k * 4.5, tx + rr(3, 9), BR.foot + 4 + k * 4.5 + gauss(), 1.7, jc('#3a8f72', 10), 0.55 - k * 0.04);
});

// ================= STANLEY PARK =================
const PARK = { x0: 366, x1: 800, base: 1184 };
function parkTop(x) {
  const rise = sstep(PARK.x0, PARK.x0 + 46, x);                       // Prospect Point bluff at the bridge end
  const body = 1100 - 14 * Math.sin((x - 380) / 150) - (fbm(x / 40, 4.2, 3) - 0.5) * 26 - (vnoise(x / 6, 8) - 0.5) * 9;
  return lerp(PARK.base - 4, body, rise);
}
const parkPoly = (() => {
  const p = []; for (let x = PARK.x0; x <= PARK.x1; x += 5) p.push([x, parkTop(x)]);
  p.push([PARK.x1, PARK.base], [PARK.x0 - 8, PARK.base + 1]); return p;
})();
// dark reflection first, dragged sideways into the water
layer('pastel', g => {
  for (let i = 0; i < 420; i++) {
    const x = rr(PARK.x0 - 10, PARK.x1), d = Math.abs(gauss()) * 34, l = rr(8, 30);
    streak(g, x - l, PARK.base + 3 + d, x + l, PARK.base + 3 + d + gauss(), rr(2, 4.5), jc(pick(['#3c5a54', '#4a5f6e', '#2f4a48']), 8), 0.5 * Math.exp(-d / 34));
  }
});
// block-in: deep bottle green rubbed in, then heaps of scribbled canopy
layer('smudge', g => hatch(g, parkPoly, { angle: 0.2, gap: 5, len: 36, w: 9, stick: true, alpha: 0.85, wob: 1.5, color: () => pick(['#2a4a3c', '#24433a', '#30523a']) }), { blur: 1.5 });
layer('pastel', g => {
  g.save(); tracePoly(g, wobPoly(parkPoly, 2, 10)); g.clip();
  for (let i = 0; i < 1500; i++) {
    const x = rr(PARK.x0, PARK.x1), top = parkTop(x), y = rr(top - 2, PARK.base), r = rr(4, 9);
    const hi = sstep(26, 0, y - top), west = vnoise(x / 18, y / 14);     // crowns and west sides catch the sun
    const c = hi * west > 0.34 ? pick(['#7d8a3a', '#96903c', '#5f7f3e', '#a89a44']) : pick(['#1f3d34', '#2b4f3c', '#1a3038', '#345c40', '#274a47']);
    scribble(g, x, y, r, r * 0.8, rr(2, 4), jc(c, 8), rr(0.45, 0.8), 1.6);
  }
  g.restore();
});
layer('pencil', g => {
  hatch(g, parkPoly, { angle: 1.45, gap: 3.6, len: 11, w: 1.3, alpha: 0.5, skip: 0.2, color: () => pick(['#123a35', '#1c2f4e', '#234a2c']) });  // upright fir strokes
  for (let x = PARK.x0 + 30; x < PARK.x1; x += rr(3, 9)) {     // spiky fir tips breaking the skyline
    const y = parkTop(x), h = rr(4, 11);
    mark(g, x, y + 3, x + gauss() * 0.8, y - h, 1.3, jc('#1c3a34', 8), rr(0.5, 0.9));
    mark(g, x - 2.5, y + 2, x + 2.5, y + 2, 1.1, jc('#1c3a34', 8), 0.5);
  }
});
layer('char', g => {   // charcoal weight low in the trees and under the bluff
  hatch(g, rect(PARK.x0, PARK.base - 30, PARK.x1 - PARK.x0, 28), { angle: 0.05, gap: 4, len: 26, w: 1.6, alpha: 0.4, color: '#141f24', skip: 0.3, wob: 3 });
});
layer('oil', g => {
  for (let i = 0; i < 120; i++) {   // gold-green lights on the canopy
    const x = rr(PARK.x0 + 30, PARK.x1 - 20), y = parkTop(x) + rr(1, 16);
    mark(g, x, y, x - rr(2, 5), y + rr(1, 4), rr(1.6, 2.8), jc(pick(['#c7b64e', '#a9b354', '#e0c060']), 8), rr(0.45, 0.8));
  }
  // the park seawall: a pale ribbon at the water's edge, with a few specks of people
  for (let pass = 0; pass < 2; pass++) {
    const pts = []; for (let x = PARK.x0 - 6; x <= PARK.x1; x += 22) pts.push([x, PARK.base + 1 + pass * 1.4 + Math.sin(x / 70) * 1.2]);
    sketchLine(g, pts, 2, pick(['#e9c9a4', '#d9b698']), 0.8, 0.6);
  }
  for (let i = 0; i < 16; i++) { const x = rr(PARK.x0 + 10, PARK.x1 - 100); mark(g, x, PARK.base - 1, x + 0.3, PARK.base - 4, 1.4, pick(['#f6e6d0', '#e2584a', '#3d4a8a', '#f4c64e']), 0.9); }
  // little white lighthouse-ish beacon at Prospect Point
  mark(g, PARK.x0 + 4, PARK.base - 2, PARK.x0 + 4, PARK.base - 11, 2.4, '#f7ecd8', 0.95);
  mark(g, PARK.x0 + 4, PARK.base - 12, PARK.x0 + 4.4, PARK.base - 14, 2, '#d8503c', 0.95);
});

// dense, nearly opaque fill with short stick strokes (still ragged at the edges)
function solid(g, pts, color, o) {
  o = o || {};
  hatch(g, pts, { angle: o.angle === undefined ? 1.5 : o.angle, gap: o.gap || 2.6, len: o.len || 18, w: o.w || 4, stick: true,
    alpha: o.alpha || 0.95, wob: o.wob === undefined ? 1 : o.wob, color, jit: o.jit === undefined ? 7 : o.jit, skip: 0.02 });
}

// ================= WEST END =================
const WE = { x0: 742, x1: 1575, base: 1212 };   // West End running east into the downtown core
const towers = [];
(function planTowers() {
  for (let row = 0; row < 2; row++) {
    let x = WE.x0 + (row ? 36 : 14);
    while (x < WE.x1 - 50) {
      const w = row ? rr(30, 50) : rr(24, 38), grow = sstep(760, 1000, x);
      const core = sstep(1130, 1330, x) * sstep(WE.x1, 1470, x);            // downtown stands taller
      const h = (row ? rr(80, 150) : rr(70, 130)) * (0.62 + 0.55 * grow + 0.55 * core) * (R() < 0.18 ? 1.3 : 1);
      towers.push({ row, x, w, h, base: WE.base - (row ? 0 : 7), lit: rr(0.36, 0.5),
        glass: pick(['#7f86b4', '#6f95a8', '#8a7fae', '#5f7d9c', '#77a09c']), roof: ri(0, 3), fl: rr(4.2, 6) });
      x += w + (row ? rr(4, 26) : rr(2, 16));
    }
  }
})();
// low land under the towers: beach, seawall and street trees
const wePoly = (() => {
  const p = []; for (let x = WE.x0; x <= WE.x1; x += 8) p.push([x, WE.base - 20 * sstep(WE.x0, WE.x0 + 50, x) * sstep(WE.x1, WE.x1 - 30, x) - (fbm(x / 30, 9.1, 2) - 0.5) * 12]);
  p.push([WE.x1 + 6, WE.base + 9], [WE.x0 - 10, WE.base + 5]); return p;
})();
// reflections first: the orange glow of the glass pulled down into the bay
layer('pastel', g => {
  for (const t of towers) {
    if (!t.row) continue;
    const n = Math.round(t.h / 5);
    for (let k = 0; k < n; k++) {
      const d = 6 + k * rr(4.5, 6.5), y = WE.base + 8 + d, l = t.w * rr(0.3, 0.75);
      const lit = R() < 0.6, cx = t.x + (lit ? t.w * 0.25 : t.w * 0.7) + gauss() * 3;
      streak(g, cx - l, y, cx + l, y + gauss() * 0.6, rr(2, 4.5), jc(lit ? pick(['#f79a4e', '#fbb860', '#f48358']) : pick(['#6c6f9e', '#5a6a8e']), 8), 0.6 * Math.exp(-d / 95));
    }
  }
  for (let i = 0; i < 320; i++) { const x = rr(WE.x0, WE.x1), d = Math.abs(gauss()) * 12; streak(g, x - 14, WE.base + 9 + d, x + 14, WE.base + 9 + d, 3, jc('#3d4f58', 8), 0.45); }
});
function drawTowers(row) {
  const ts = towers.filter(t => t.row === row);
  const faces = t => { const top = t.base - t.h, lw = t.w * t.lit; return { top, lw, L: rect(t.x, top, lw, t.h), S: rect(t.x + lw - 1, top + 2, t.w - lw + 1, t.h - 2) }; };
  // block-in: west faces orange, south faces holding the cool of the sky
  layer('smudge', g => { for (const t of ts) { const f = faces(t);
    solid(g, f.L, (x, y) => mix('#fcc66e', '#ee7f45', sstep(f.top, t.base, y) * 0.8 + rr(-0.12, 0.12)), { wob: 1.3 });
    solid(g, f.S, (x, y) => mix(t.glass, '#c98f9c', sstep(t.base, f.top, y) * 0.35 + rr(-0.1, 0.15)), { wob: 1.3 }); } }, { blur: 0.8 });
  layer('pastel', g => { for (const t of ts) { const f = faces(t);
    hatch(g, f.L, { angle: 1.52 + gauss() * 0.03, gap: 3.4, len: 26, w: 3.5, stick: true, alpha: 0.75, wob: 1.4, skip: 0.15, color: () => pick(['#fbb45a', '#f79548', '#ffd082', '#f1783f']) });
    hatch(g, f.S, { angle: 1.6 + gauss() * 0.03, gap: 4, len: 22, w: 3.5, stick: true, alpha: 0.5, wob: 1.4, skip: 0.3, color: () => pick([t.glass, '#b58aa6', '#e2a48c', '#56648f']) }); } });
  // pencil: floor slabs, mullions, a wandering outline
  layer('pencil', g => { for (const t of ts) { const f = faces(t);
    for (let y = f.top + t.fl; y < t.base - 2; y += t.fl * rr(0.9, 1.1)) {
      if (R() < 0.9) mark(g, t.x + f.lw, y + gauss() * 0.4, t.x + t.w + rr(-2, 1), y + gauss() * 0.6, 1, jc('#343c78', 12), rr(0.3, 0.6));
      if (R() < 0.75) mark(g, t.x + rr(-1, 1), y + gauss() * 0.4, t.x + f.lw, y + gauss() * 0.5, 0.9, jc('#b8481f', 12), rr(0.25, 0.5));
    }
    for (let x = t.x + f.lw + rr(4, 7); x < t.x + t.w - 2; x += rr(5, 8)) sketchLine(g, [[x, f.top + 3], [x + gauss(), t.base]], 0.9, '#3a4484', 0.3, 0.5);
    sketchLine(g, [[t.x, t.base], [t.x + gauss() * 0.6, f.top], [t.x + t.w, f.top + 1.5], [t.x + t.w + gauss() * 0.6, t.base]], 1.2, '#4b3560', 0.55, 0.6);
    sketchLine(g, [[t.x + f.lw, f.top], [t.x + f.lw + gauss() * 0.5, t.base]], 1.1, '#8a3f3a', 0.5, 0.5);
  } });
  layer('char', g => { for (const t of ts) { const f = faces(t);   // rooftop plant, antennas, the dark edge away from the sun
    const rx = t.x + t.w * rr(0.25, 0.5), rw = t.w * rr(0.3, 0.45), rh = rr(4, 9);
    if (t.roof) { solid(g, rect(rx, f.top - rh, rw, rh + 1), '#5b4d6c', { gap: 2, len: 8, w: 2.5, alpha: 0.7 }); }
    if (t.roof === 2) mark(g, rx + rw / 2, f.top - rh, rx + rw / 2 + gauss(), f.top - rh - rr(10, 22), 1, '#2b2740', 0.8);
    sketchLine(g, [[t.x + t.w - 1, f.top + 4], [t.x + t.w - 1 + gauss() * 0.5, t.base]], 1.5, '#2b2a4e', 0.45, 0.5);
  } });
  layer('oil', g => { for (const t of ts) { const f = faces(t);    // glass catching fire
    for (let i = 0; i < t.h * 0.32; i++) { const x = t.x + rr(1.5, f.lw - 2), y = rr(f.top + 3, t.base - 4);
      mark(g, x, y, x + rr(1, 3.5), y + gauss() * 0.3, rr(1.6, 2.6), jc(pick(['#fff1b4', '#ffe08a', '#fff8dc', '#ffc76a']), 5), rr(0.55, 0.95)); }
    for (let i = 0; i < t.h * 0.1; i++) { const x = t.x + f.lw + rr(2, t.w - f.lw - 3), y = rr(f.top + 4, t.base - 4);
      mark(g, x, y, x + rr(1, 3), y, rr(1.4, 2.2), jc(pick(['#ffd98c', '#f6b0a0', '#cfe3ea']), 6), rr(0.4, 0.8)); }
    sketchLine(g, [[t.x + 0.5, f.top + 2], [t.x + 0.5, t.base - 3]], 1.6, '#ffe6a6', 0.55, 0.5);
  } });
}
drawTowers(0);
drawTowers(1);
// the shore under them
layer('pastel', g => {
  g.save(); tracePoly(g, wobPoly(wePoly, 1.5, 10)); g.clip();
  for (let i = 0; i < 1700; i++) {
    const x = rr(WE.x0 - 6, WE.x1), y = rr(WE.base - 26, WE.base + 2), r = rr(3, 7);
    const c = R() < 0.24 ? pick(['#d98a3c', '#c9a23e', '#b9602f', '#8f9440']) : pick(['#24423a', '#2f5140', '#1f3440', '#3a5a3c']);
    scribble(g, x, y, r, r * 0.8, rr(2, 3.6), jc(c, 8), rr(0.5, 0.85), 1.6);
  }
  g.restore();
});
layer('oil', g => {
  for (let pass = 0; pass < 3; pass++) {   // English Bay beach, a sandy line
    const pts = []; for (let x = WE.x0 - 4; x <= WE.x1; x += 24) pts.push([x, WE.base + 4 + pass * 1.6 + Math.sin(x / 60) * 1.2]);
    sketchLine(g, pts, 2.2, pick(['#f0cfa0', '#e6bd92', '#f6dcb2']), 0.85, 0.6);
  }
  for (let i = 0; i < 50; i++) { const x = rr(WE.x0 + 10, WE.x1 - 20); mark(g, x, WE.base + 3, x + 0.3, WE.base - 1, 1.5, pick(['#f6e6d0', '#e2584a', '#3d4a8a', '#f4c64e', '#2b2a44']), 0.9); }
});
layer('char', g => hatch(g, rect(WE.x0, WE.base - 12, WE.x1 - WE.x0, 14), { angle: 0.04, gap: 4, len: 22, w: 1.5, alpha: 0.35, color: '#141f24', skip: 0.4, wob: 2 }));

// ================= POINT GREY & KITSILANO (west panel) =================
const kShore = ridgeFn([[-1220, 1345], [-900, 1340], [-780, 1338], [-700, 1320], [-600, 1306], [-520, 1296], [-450, 1264], [-380, 1250], [-250, 1205], [-140, 1175], [-60, 1158]], 5, 2.2);
const kTop = ridgeFn([[-1220, 1128], [-900, 1122], [-600, 1126], [-400, 1132], [-250, 1140], [-140, 1148], [-60, 1156]], 7, 6.4);
const KX1 = -62;
const kitsPoly = (() => { const p = []; for (let x = XL - 20; x <= KX1; x += 8) p.push([x, kTop(x)]); for (let x = KX1; x >= XL - 20; x -= 8) p.push([x, kShore(x)]); return p; })();
const kDepth = (x, y) => clamp((y - kTop(x)) / Math.max(4, kShore(x) - kTop(x)), 0, 1);
layer('pastel', g => {   // reflection and wet sand under the shore
  for (let i = 0; i < 700; i++) { const x = rr(XL, KX1), d = Math.abs(gauss()) * (8 + (kShore(x) - 1158) * 0.12), l = rr(8, 30);
    streak(g, x - l, kShore(x) + 3 + d, x + l, kShore(x + l) + 3 + d, rr(2, 4), jc(pick(['#4a5a66', '#5d5a7a', '#3f5650']), 8), 0.42 * Math.exp(-d / 30)); }
});
layer('smudge', g => solid(g, kitsPoly, (x, y) => { const t = kDepth(x, y);    // hazy uplands far off, deep greens near the water
  return mix('#a9a0b4', pick(['#3a5a48', '#2f5040', '#46643f']), sstep(0.02, 0.75, t) * (0.55 + 0.45 * sstep(-100, -700, x))); }, { angle: 0.08, gap: 3, len: 34, w: 7, wob: 1.5 }), { blur: 1.4 });
layer('pastel', g => {
  g.save(); tracePoly(g, wobPoly(kitsPoly, 1.5, 10)); g.clip();
  for (let i = 0; i < 5200; i++) {      // tree crowns, bigger as the land comes toward us
    const x = rr(XL, KX1), t = Math.pow(R(), 0.7), y = lerp(kTop(x), kShore(x), t), r = 2.5 + t * 6 * sstep(-80, -700, x) + rr(0, 2);
    const sun = vnoise(x / 16, y / 10) > 0.56;
    const c = t < 0.25 ? pick(['#8f8fa6', '#7f8f96', '#b09a9a']) : sun ? pick(['#8f9440', '#b79a3e', '#d98a3c', '#6f8a3e']) : pick(['#24423a', '#2f5140', '#1f3440', '#3a5a3c', '#2a4a50']);
    scribble(g, x, y, r, r * 0.7, rr(1.8, 3.4), jc(c, 8), rr(0.4, 0.8), 1.5);
  }
  g.restore();
});
layer('oil', g => {
  for (let i = 0; i < 900; i++) {       // roofs and sunlit walls among the trees
    const x = rr(XL + 40, -200), t = rr(0.12, 0.9), y = lerp(kTop(x), kShore(x), t), w = 2 + t * 7;
    mark(g, x, y, x + w, y + rr(-0.6, 0.6), 1.6 + t * 3, jc(pick(['#ffe2a6', '#f7b98a', '#fff0cf', '#e88a6a', '#d9c8d0', '#f3a060']), 7), rr(0.5, 0.9));
    if (t > 0.45 && R() < 0.5) mark(g, x, y - 2 - t * 2, x + w, y - 2 - t * 2, 1.4 + t, jc(pick(['#8a4a44', '#5a5a7a', '#6a4a5a']), 8), 0.8);
  }
  for (let pass = 0; pass < 4; pass++) {   // the beaches: Kitsilano, Jericho, Spanish Banks
    const pts = []; for (let x = XL; x <= KX1; x += 20) pts.push([x, kShore(x) - 1 - pass * (1 + 2.2 * sstep(-380, -470, x) * sstep(-640, -560, x))]);
    sketchLine(g, pts, 2.4, pick(['#f3d3a2', '#ecc79a', '#f8e0b6']), 0.85, 0.7);
  }
  for (let x = -330; x < -110; x += rr(5, 12)) mark(g, x, kShore(x) - 4, x + rr(-1, 1), kShore(x) - rr(9, 16) * sstep(-90, -260, x), 2.2, jc('#f2c594', 8), 0.75);  // sand cliffs
  for (let i = 0; i < 40; i++) { const x = rr(-640, -380); mark(g, x, kShore(x) - 3, x + 0.3, kShore(x) - 8, 1.6, pick(['#f6e6d0', '#e2584a', '#3d4a8a', '#f4c64e', '#2b2a44']), 0.9); }
  const px = -560; for (let k = 0; k < 3; k++) mark(g, px, kShore(px) - 9 - k, px + 62, kShore(px + 62) - 10 - k, 2, jc('#6fc6c8', 6), 0.9);   // Kits Pool
});
layer('pencil', g => {
  hatch(g, kitsPoly, { angle: 1.4, gap: 4.5, len: 10, w: 1.2, alpha: 0.4, skip: 0.25, color: (x, y) => kDepth(x, y) > 0.3 ? pick(['#123a35', '#1c2f4e', '#234a2c']) : null });
  hatch(g, kitsPoly, { angle: 0.1, gap: 6, len: 26, w: 1.1, alpha: 0.25, skip: 0.4, color: (x, y) => kDepth(x, y) < 0.4 ? '#7a6aa8' : '#b0623a' });
  const sk = []; for (let x = XL + 30; x <= KX1; x += 12) sk.push([x, kTop(x)]); sketchLine(g, sk, 1.1, '#5a4f7a', 0.4, 0.7);
});

// ---- Vanier Park: open lawn on Kits Point and the planetarium's white crown ----
layer('pastel', g => {
  for (let i = 0; i < 260; i++) { const x = rr(-790, -610), y = kShore(x) - rr(6, 40);
    streak(g, x - rr(8, 20), y, x + rr(8, 20), y + gauss(), rr(3, 5), jc(pick(['#9aa84a', '#b3ac48', '#7f9a44', '#c4b454']), 8), 0.6); }
});
layer('oil', g => {
  const cx = -700, cy = 1287;
  solid(g, [[cx - 20, cy], [cx + 20, cy], [cx + 18, cy - 9], [cx - 18, cy - 9]], '#e9d6c0', { gap: 1.8, len: 9, w: 2.4, wob: 0.6 });
  solid(g, [[cx - 27, cy - 8], [cx + 27, cy - 8], [cx + 9, cy - 25], [cx - 9, cy - 25]], (x) => x > cx ? '#fff3d8' : '#d9c4cc', { angle: 1.2, gap: 1.6, len: 10, w: 2.4, wob: 0.7 });
  mark(g, cx, cy - 25, cx, cy - 31, 1.6, '#fff3d8', 0.9);
  for (let i = 0; i < 9; i++) { const x = rr(-770, -630); mark(g, x, kShore(x) - 5, x + 0.3, kShore(x) - 10, 1.6, pick(['#f6e6d0', '#e2584a', '#3d4a8a', '#f4c64e']), 0.9); }
  mark(g, -655, 1262, -640, 1250, 1.2, '#e2584a', 0.9); mark(g, -640, 1250, -632, 1256, 3, '#e2584a', 0.9);   // somebody's kite
});
layer('pencil', g => {
  const cx = -700, cy = 1287;
  sketchLine(g, [[cx - 27, cy - 8], [cx - 9, cy - 25], [cx + 9, cy - 25], [cx + 27, cy - 8], [cx - 27, cy - 8]], 1, '#5a4a6a', 0.6, 0.5);
  for (let k = -2; k <= 2; k++) mark(g, cx + k * 4, cy - 25, cx + k * 11, cy - 8, 0.9, '#7a5a7a', 0.5);
  sketchLine(g, [[cx - 20, cy - 8], [cx - 20, cy], [cx + 20, cy], [cx + 20, cy - 8]], 1, '#5a4a6a', 0.5, 0.5);
});

// ================= BURRARD BRIDGE, striding out of the frame toward us =================
(function burrard() {
  const D = t => [-792 - 345 * t, 1321 + 128 * t], S = t => 0.7 + 0.95 * t, T0 = 0.42, T1 = 0.78;
  const wl = t => D(t)[1] + 36 * S(t);                                  // waterline under the deck
  const piers = [0.06, 0.2, T0, T1, 0.98, 1.16];
  layer('pastel', g => {   // reflections of the piers
    for (const t of piers) { const [x] = D(t), s = S(t); for (let k = 0; k < 8; k++) streak(g, x - 9 * s, wl(t) + 3 + k * 4 * s, x + 9 * s, wl(t) + 3 + k * 4 * s + gauss(), 3, jc(k % 2 ? '#e9c09a' : '#5d5a7a', 8), 0.5 - k * 0.05); }
  });
  layer('oil', g => {
    for (const t of piers) { const [x, y] = D(t), s = S(t), main = t === T0 || t === T1, w = (main ? 9 : 5) * s;   // concrete piers, lit from the sun side
      solid(g, [[x - w, y], [x + w, y], [x + w * 1.15, wl(t)], [x - w * 1.15, wl(t)]], (px) => px > x ? '#f6cfa0' : '#a890a8', { gap: 2, len: 12, w: 2.6, wob: 0.8 });
      if (main) {  // the art-deco towers with their little galleries
        const h = 52 * s;
        solid(g, [[x - w, y - h], [x + w, y - h], [x + w, y], [x - w, y]], (px) => px > x ? '#fbd9a8' : '#b098ac', { gap: 2, len: 14, w: 2.6, wob: 0.8 });
        solid(g, [[x - w * 1.25, y - h - 5 * s], [x + w * 1.25, y - h - 5 * s], [x + w * 1.1, y - h], [x - w * 1.1, y - h]], '#f3c090', { angle: 0.1, gap: 1.8, len: 10, w: 2.4, wob: 0.6 });
        mark(g, x, y - h - 5 * s, x, y - h - 13 * s, 2 * s, '#e9b888', 0.9);
        mark(g, x - w * 0.3, y - h * 0.55, x + w * 0.3, y - h * 0.55, 3 * s, '#5a4a6a', 0.8); mark(g, x, y - h * 0.85, x, y - h * 0.3, 1.2 * s, '#ffe9b0', 0.8);
      }
    }
    for (let k = 0; k < 5; k++) sketchLine(g, [D(-0.03), D(1.2)].map(([x, y]) => [x, y + k * 1.8]), 3.2, pick(['#e9c9a8', '#f3d3ac', '#d9b49c']), 0.9, 0.6);   // the deck
  });
  layer('pencil', g => {
    const STEEL = ['#3f6a66', '#4a7a70', '#35545c'];
    for (let pass = 0; pass < 3; pass++) {       // the steel through-truss between the towers, a shallow arch
      const top = []; for (let t = T0; t <= T1 + 0.001; t += 0.03) { const [x, y] = D(t), u = (t - T0) / (T1 - T0); top.push([x, y - (16 + 30 * Math.sin(Math.PI * u)) * S(t) + gauss() * 0.6]); }
      sketchLine(g, top, 2.8, pick(STEEL), 0.9, 0.5);
    }
    for (let t = T0 + 0.03, k = 0; t < T1; t += 0.03, k++) { const [x, y] = D(t), u = (t - T0) / (T1 - T0), h = (16 + 30 * Math.sin(Math.PI * u)) * S(t), [x2, y2] = D(t + 0.03);
      mark(g, x, y, x, y - h, 2, jc('#3f6a66', 10), 0.9); mark(g, x, k % 2 ? y : y - h, x2, k % 2 ? y2 - h : y2, 1.6, jc('#4a7a70', 10), 0.8); }
    for (let t = -0.02; t < 1.2; t += 0.014) { if (t > T0 && t < T1) continue; const [x, y] = D(t), s = S(t), [x2, y2] = D(t + 0.014);   // deck trusses under the approach spans
      mark(g, x, y + 3, x2, y2 + 9 * s, 1, jc('#3f6a66', 10), 0.6); mark(g, x, y + 9 * s, x2, y2 + 3, 1, jc('#3f6a66', 10), 0.5); }
    sketchLine(g, [D(-0.02), D(1.2)].map(([x, y]) => [x, y + 9 * S(0.5)]), 1.3, '#35545c', 0.6, 0.6);
    for (let t = 0; t < 1.18; t += 0.02) { const [x, y] = D(t); mark(g, x, y - 1, x, y - 4 * S(t), 0.9, '#6a5a7a', 0.6); }   // railing and lamp standards
  });
  layer('char', g => { for (let k = 0; k < 3; k++) sketchLine(g, [D(-0.03), D(1.2)].map(([x, y]) => [x, y + 8 + k * 1.5]), 1.8, '#2b2a44', 0.6, 0.6);
    for (const t of piers) { const [x, y] = D(t), s = S(t); sketchLine(g, [[x - 5 * s, y + 4], [x - 6 * s, wl(t)]], 1.3, '#3a3458', 0.5, 0.5); } });
  layer('oil', g => { for (let i = 0; i < 14; i++) { const t = rr(0, 1.15), [x, y] = D(t), s = S(t); mark(g, x, y - 2.5 * s, x + 5 * s, y - 2.5 * s, 2.6 * s, pick(['#e2584a', '#f6e6d0', '#3d4a8a', '#f4c64e', '#d8d8e6']), 0.9); } });  // traffic
})();

// ================= CANADA PLACE: five white sails on a pier =================
(function canadaPlace() {
  const x0 = WE.x1 - 14, x1 = 1862, b = 1197, deck = 1215, N = 5, sw = 46;
  layer('pastel', g => { for (let i = 0; i < 150; i++) { const x = rr(x0, x1 + 10), d = Math.abs(gauss()) * 22, l = rr(8, 24);
    streak(g, x - l, deck + 6 + d, x + l, deck + 6 + d + gauss() * 0.5, rr(2, 4), jc(d < 9 ? '#4a4a6e' : pick(['#fbe6c8', '#f3c9a8', '#c9bcd8']), 7), 0.5 * Math.exp(-d / 34)); } });
  layer('oil', g => {
    solid(g, [[x0, b], [x1 - 6, b], [x1 + 16, b + 9], [x1 + 10, deck], [x0, deck]], (x, y) => y > deck - 6 ? '#8a7f9a' : '#f1dcc0', { angle: 0.02, gap: 1.8, len: 22, w: 2.6, wob: 0.8 });   // the long hall and its prow
    for (let i = 0; i < N; i++) {
      const cx = x0 + 44 + i * sw, pk = b - rr(50, 56);
      solid(g, [[cx - sw / 2, b], [cx - 11, b - 13], [cx - 1, pk], [cx + 1, b]], (x, y) => mix('#fff6e0', '#fbcf9c', sstep(pk, b, y) * 0.8), { angle: 1.15, gap: 1.6, len: 14, w: 2.6, wob: 0.8 });   // lit west slope
      solid(g, [[cx - 1, pk], [cx + 11, b - 13], [cx + sw / 2, b], [cx - 1, b]], () => pick(['#cdbfdc', '#d9c6d6', '#bfb2d6']), { angle: -1.15, gap: 1.6, len: 14, w: 2.6, wob: 0.8 });       // lilac east slope
      mark(g, cx - 1, pk + 2, cx - 1, pk - 9, 1.3, '#fff6e0', 0.9);
    }
    for (let x = x0 + 8; x < x1; x += rr(7, 12)) mark(g, x, b + 6, x + rr(2, 5), b + 6, 2, jc(pick(['#ffe08a', '#fff1b4', '#f6a868']), 5), rr(0.5, 0.9));   // windows along the promenade
    mark(g, x1 + 8, b + 6, x1 + 8, b - 22, 1.2, '#f3ead8', 0.9); mark(g, x1 + 9, b - 21, x1 + 17, b - 19, 4, '#d8402e', 0.9);   // the flag at the prow
  });
  layer('pencil', g => {
    for (let i = 0; i < N; i++) { const cx = x0 + 44 + i * sw;
      sketchLine(g, [[cx - sw / 2, b], [cx - 11, b - 13], [cx - 1, b - 52], [cx + 11, b - 13], [cx + sw / 2, b]], 1, '#6a5a86', 0.5, 0.8);
      hatch(g, [[cx, b - 48], [cx + 10, b - 13], [cx + sw / 2, b], [cx, b]], { angle: -1.1, gap: 3, len: 12, w: 1, alpha: 0.35, color: '#7a6aae', wob: 1 }); }
    sketchLine(g, [[x0, deck], [x1 + 10, deck]], 1.3, '#3a3458', 0.6, 0.6);
    for (let x = x0 + 4; x < x1 + 6; x += rr(6, 10)) mark(g, x, deck, x + gauss() * 0.5, deck + 7, 1.2, '#3a3458', 0.6);   // piles
  });
})();

// ================= COAL HARBOUR MARINA under the towers =================
layer('oil', g => {
  for (let r = 0; r < 3; r++) {
    const y = WE.base + 20 + r * 15, xa = 1255 + r * 24, xb = 1548 - r * 18, pts = [];
    for (let x = xa; x <= xb; x += 30) pts.push([x, y + Math.sin(x / 50 + r) * 1.2]);
    sketchLine(g, pts, 2, '#e9d2b4', 0.8, 0.5);                               // the floats
    for (let x = xa + 5; x < xb; x += rr(7, 13)) { const s = 1 + r * 0.25, up = R() < 0.5 ? -1 : 1;
      mark(g, x, y + up * 3 * s, x + rr(-0.6, 0.6), y + up * 9 * s, 3 * s, jc(pick(['#fbf2e2', '#f3e2c8', '#dfe6f0', '#f6c9a8', '#2d3f74']), 5), 0.92);   // hulls nosed in
    }
  }
});
layer('pencil', g => {
  for (let r = 0; r < 3; r++) { const y = WE.base + 20 + r * 15, xa = 1255 + r * 24, xb = 1548 - r * 18;
    for (let x = xa + 5; x < xb; x += rr(6, 15)) { const h = rr(14, 30) * (1 + r * 0.2); mark(g, x, y + rr(-4, 4), x + gauss() * 0.6, y - h, 0.9, jc(pick(['#3a3458', '#5a4a6a', '#8a5a4a']), 10), rr(0.5, 0.85)); }
    for (let i = 0; i < 60; i++) { const x = rr(xa, xb), d = rr(10, 20); mark(g, x - rr(3, 8), y + d, x + rr(3, 8), y + d, 1, jc('#4a4a80', 10), 0.35); }
  }
});

// ================= NORTH VANCOUVER across the inlet (east panel) =================
const NV = { x0: 1600, x1: 2340, y: HOR + 3 };
layer('oil', g => {
  for (let i = 0; i < 260; i++) {      // Lonsdale: low blocks and a few slim towers, hazy and warm
    const u = R(), x = lerp(NV.x0, NV.x1, u), c = Math.exp(-Math.pow((x - 2010) / 110, 2)), h = rr(3, 9) + c * rr(4, 34) * (R() < 0.5 ? 1 : 0.4), w = rr(3, 6);
    mark(g, x, NV.y, x + gauss() * 0.4, NV.y - h, w, jc(pick(['#f2b48a', '#e9c2a0', '#c9a6b4', '#f7cf9c', '#b8a2c0']), 7), rr(0.6, 0.9));
    if (h > 12) mark(g, x - w * 0.3, NV.y - 2, x - w * 0.3, NV.y - h + 1, 1.2, '#ffe6a8', 0.8);
  }
  for (const [x, w, h] of [[1910, 42, 15], [1942, 30, 10]]) solid(g, [[x - w / 2, NV.y], [x - 3, NV.y - h], [x + 3, NV.y - h], [x + w / 2, NV.y]], (px) => px < x ? '#fbe36a' : '#d9b548', { angle: 1.2, gap: 1.6, len: 8, w: 2.2, wob: 0.6 });   // the yellow sulphur piles
  for (let k = 0; k < 6; k++) mark(g, 2180 + k * 11, NV.y, 2180 + k * 11, NV.y - 26, 7, jc('#e9dcc8', 5), 0.9);   // grain silos
  mark(g, 2172, NV.y - 29, 2246, NV.y - 29, 3, '#b8a2a8', 0.85);
  for (let pass = 0; pass < 2; pass++) sketchLine(g, [[NV.x0, NV.y + 1 + pass], [NV.x1, NV.y + 2 + pass]], 1.8, pick(['#e9c9a4', '#d9b698']), 0.7, 0.6);   // wharves
  solid(g, [[1964, NV.y], [2052, NV.y], [2052, NV.y - 9], [1964, NV.y - 9]], '#e9cdb0', { angle: 0.02, gap: 1.6, len: 12, w: 2.2, wob: 0.6 });   // the quay market
  mark(g, 2008, NV.y - 9, 2008, NV.y - 24, 2, '#e9cdb0', 0.9); mark(g, 2003, NV.y - 25, 2013, NV.y - 25, 3, '#d8503c', 0.9);
});
layer('pencil', g => {
  for (const cx of [1790, 1822, 1856, 2100]) {      // container cranes, orange stick insects
    const y = NV.y, h = 34;
    mark(g, cx - 5, y, cx - 5, y - h, 1.5, '#d9562f', 0.9); mark(g, cx + 5, y, cx + 5, y - h, 1.5, '#d9562f', 0.9);
    mark(g, cx - 5, y - h * 0.6, cx + 5, y - h * 0.6, 1.1, '#d9562f', 0.8); mark(g, cx - 18, y - h, cx + 12, y - h, 1.6, '#d9562f', 0.9);
    mark(g, cx, y - h, cx + 1, y - h - 12, 1.2, '#d9562f', 0.85); mark(g, cx + 1, y - h - 12, cx - 18, y - h, 0.9, '#b8481f', 0.7); mark(g, cx + 1, y - h - 12, cx + 12, y - h, 0.9, '#b8481f', 0.7);
  }
  for (let i = 0; i < 26; i++) { const x = rr(1780, 1900), yy = NV.y - rr(1, 7); mark(g, x, yy, x + rr(4, 9), yy, 2, jc(pick(['#b8481f', '#2f5c9a', '#3a7a5a', '#8a3a4a']), 10), 0.7); }   // stacked boxes
  hatch(g, rect(NV.x0, NV.y + 4, NV.x1 - NV.x0, 16), { angle: 0.02, gap: 4, len: 24, w: 1.2, alpha: 0.35, skip: 0.35, color: () => pick(['#4a4a80', '#b0623a']), wob: 2 });
});

// ================= THE SEABUS, halfway over =================
(function seabus() {
  const x = 2010, y = 1318, L = 104;
  layer('pastel', g => {
    for (let k = 0; k < 7; k++) streak(g, x - L * 0.45 + gauss() * 4, y + 4 + k * 3.4, x + L * 0.45 + gauss() * 4, y + 4 + k * 3.4, 3, jc(k % 2 ? '#fbe6c8' : '#4a5a8e', 7), 0.5 - k * 0.06);
    for (let i = 0; i < 46; i++) { const d = rr(0, 210); streak(g, x + L / 2 + d, y + rr(-1, 3) + d * 0.012 * gauss(), x + L / 2 + d + rr(10, 30), y + 1 + gauss() * (1 + d * 0.03), rr(2, 3.5), jc('#fdf3e2', 5), 0.55 * (1 - d / 230)); }   // wake
  });
  layer('oil', g => {
    solid(g, [[x - L / 2, y - 5], [x + L / 2, y - 5], [x + L / 2 - 4, y + 2], [x - L / 2 + 4, y + 2]], '#2f4f9a', { angle: 0.02, gap: 1.6, len: 14, w: 2.4, wob: 0.6 });                      // twin hulls
    solid(g, [[x - L / 2 + 3, y - 19], [x + L / 2 - 3, y - 19], [x + L / 2, y - 5], [x - L / 2, y - 5]], (px, py) => py < y - 13 ? '#fbf1dc' : '#f3e2c8', { angle: 0.02, gap: 1.6, len: 14, w: 2.4, wob: 0.6 });   // cabin
    for (const s of [-1, 1]) solid(g, [[x + s * L * 0.34 - 8, y - 27], [x + s * L * 0.34 + 8, y - 27], [x + s * L * 0.34 + 10, y - 19], [x + s * L * 0.34 - 10, y - 19]], '#f6ead2', { angle: 0.02, gap: 1.5, len: 8, w: 2.2, wob: 0.5 });   // a wheelhouse at each end
    mark(g, x - L / 2 + 4, y - 8, x + L / 2 - 4, y - 8, 2.2, '#f0b43c', 0.95);
    mark(g, x - L / 2 + 2, y - 17, x - L / 2 + 1, y - 7, 2, '#f6a868', 0.8);
    mark(g, x, y - 19, x, y - 34, 1.2, '#f3ead8', 0.9);
  });
  layer('pencil', g => {
    for (let px = x - L / 2 + 8; px < x + L / 2 - 6; px += rr(5, 7)) mark(g, px, y - 13.5, px + 3, y - 13.5, 3.2, jc('#2a3566', 8), 0.8);   // window band
    for (const s of [-1, 1]) mark(g, x + s * L * 0.34 - 6, y - 23, x + s * L * 0.34 + 6, y - 23, 2.6, '#2a3566', 0.8);
    sketchLine(g, [[x - L / 2 + 3, y - 19], [x + L / 2 - 3, y - 19], [x + L / 2, y - 5], [x + L / 2 - 4, y + 2], [x - L / 2 + 4, y + 2], [x - L / 2, y - 5], [x - L / 2 + 3, y - 19]], 1.1, '#2b2a4e', 0.6, 0.5);
  });
})();

// ================= FREIGHTERS AT ANCHOR =================
const SHIPS = [
  { x: 318, y: 1252, L: 118, dir: 1, hull: '#3a3250', boot: '#a8483a', fun: '#d8a03a' },
  { x: 628, y: 1322, L: 196, dir: -1, hull: '#27304e', boot: '#b5452f', fun: '#c2402e' },
  { x: 925, y: 1452, L: 268, dir: 1, hull: '#2c2a3e', boot: '#bb4f33', fun: '#2f5c9a' },
  { x: -330, y: 1392, L: 170, dir: 1, hull: '#34304e', boot: '#b04a36', fun: '#e9e2d6' },
  { x: -760, y: 1600, L: 300, dir: -1, hull: '#232a44', boot: '#b5452f', fun: '#d8a03a' },
  { x: 30, y: 1262, L: 96, dir: -1, hull: '#3a3250', boot: '#a8483a', fun: '#c2402e' },
  { x: 1790, y: 1560, L: 250, dir: -1, hull: '#2a3a36', boot: '#b5452f', fun: '#f3ead8' },
];
function shipGeo(s) {
  const L = s.L, hH = L * 0.07, P = (u, v) => [s.x + s.dir * u, s.y - v];
  return { L, hH, P,
    hull: [P(-L / 2, hH), P(L / 2 + L * 0.035, hH * 1.2), P(L / 2 - L * 0.015, 0), P(-L / 2 + L * 0.015, 0)],
    boot: [P(-L / 2 + L * 0.008, hH * 0.42), P(L / 2 + L * 0.008, hH * 0.42), P(L / 2 - L * 0.015, -1), P(-L / 2 + L * 0.015, -1)],
    house: [P(-L * 0.45, hH), P(-L * 0.33, hH), P(-L * 0.33, hH + L * 0.085), P(-L * 0.45, hH + L * 0.085)],
    funnel: [P(-L * 0.425, hH + L * 0.085), P(-L * 0.385, hH + L * 0.085), P(-L * 0.385, hH + L * 0.125), P(-L * 0.425, hH + L * 0.125)] };
}
layer('pastel', g => {   // reflections
  for (const s of SHIPS) for (let k = 0; k < 9; k++) {
    const d = 3 + k * s.L * 0.016, l = s.L * rr(0.2, 0.5) * (1 - k * 0.05), cx = s.x + gauss() * s.L * 0.12;
    streak(g, cx - l, s.y + d, cx + l, s.y + d + gauss() * 0.5, rr(2, 4), jc(k < 3 ? s.boot : '#3f3e62', 8), 0.6 - k * 0.055);
  }
});
layer('oil', g => {
  for (const s of SHIPS) { const q = shipGeo(s), L = s.L;
    solid(g, q.hull, s.hull, { angle: 0.03, gap: 2, len: 22, w: 3, wob: 0.8 });
    solid(g, q.boot, s.boot, { angle: 0.02, gap: 1.8, len: 18, w: 2.5, wob: 0.7 });
    solid(g, q.house, (x, y) => (x - s.x) * s.dir < -L * 0.4 === (s.dir > 0) ? '#fbd9a0' : '#e6cdbb', { gap: 2, len: 10, w: 2.5, wob: 0.8 });
    solid(g, q.funnel, s.fun, { gap: 1.6, len: 6, w: 2, wob: 0.5 });
    for (let u = -0.26; u < 0.42; u += 0.115) {            // hatch covers and deck cranes
      const a = q.P(u * L, q.hH + 1.5), b = q.P((u + 0.08) * L, q.hH + 1.5);
      mark(g, a[0], a[1], b[0], b[1], L * 0.022, jc('#b8743e', 10), 0.9);
      const c0 = q.P((u + 0.095) * L, q.hH), c1 = q.P((u + 0.095) * L, q.hH + L * 0.06), c2 = q.P((u + 0.03) * L, q.hH + L * 0.048);
      mark(g, c0[0], c0[1], c1[0], c1[1], Math.max(1.2, L * 0.009), jc('#e9c27a', 8), 0.9);
      mark(g, c1[0], c1[1], c2[0], c2[1], Math.max(1, L * 0.006), jc('#e9c27a', 8), 0.8);
    }
    const m0 = q.P(L * 0.47, q.hH), m1 = q.P(L * 0.47, q.hH + L * 0.07); mark(g, m0[0], m0[1], m1[0], m1[1], 1.2, '#e9c27a', 0.8);
    // sun raking the west-facing end and the sheer line
    const e0 = q.P(-s.dir * L / 2 + (s.dir > 0 ? 2 : -2) * 0, 0); void e0;
    const wx = s.x - L / 2 + 2; mark(g, wx, s.y - q.hH + 1, wx + 1, s.y - 2, 2.2, '#f7a060', 0.75);
    sketchLine(g, [[s.x - L / 2, s.y - q.hH - 0.5], [s.x + L / 2, s.y - q.hH * 1.05]], 1.3, '#f6b678', 0.55, 0.5);
  }
});
layer('char', g => {
  for (const s of SHIPS) { const q = shipGeo(s), L = s.L;
    sketchLine(g, [q.hull[3], q.hull[2]], 1.5, '#15141f', 0.6, 0.5);
    sketchLine(g, [q.hull[0], q.hull[1], q.hull[2]], 1.1, '#1b1a2a', 0.5, 0.5);
    for (let k = 1; k < 4; k++) { const a = q.P(-L * 0.447, q.hH + L * 0.021 * k), b = q.P(-L * 0.333, q.hH + L * 0.021 * k); mark(g, a[0], a[1], b[0], b[1], 0.9, '#3a3458', 0.6); }
    const b0 = q.P(L * 0.5, q.hH * 0.8), b1 = q.P(L * 0.56, -L * 0.012); mark(g, b0[0], b0[1], b1[0], b1[1], 0.8, '#2b2a44', 0.5);   // anchor chain
    const f = q.P(-L * 0.405, q.hH + L * 0.125); mark(g, f[0] - 2, f[1] + 1, f[0] + 2, f[1] + 1, 2, '#1b1a2a', 0.8);
  }
});

// ================= SAILBOATS =================
const BOATS = [[236, 1404, 30, 1], [462, 1548, 44, -1], [742, 1668, 62, 1], [1062, 1318, 24, -1], [1040, 1640, 40, 1], [150, 1752, 70, 1], [560, 1418, 26, 1],
  [-180, 1520, 36, 1], [-520, 1470, 30, -1], [-940, 1800, 78, 1], [-420, 1760, 60, -1], [-80, 1840, 70, 1], [-640, 1420, 24, 1], [-1010, 1480, 34, -1],
  [1380, 1420, 30, 1], [1560, 1760, 66, -1], [2140, 1480, 36, 1], [1960, 1820, 74, 1], [2250, 1700, 52, -1], [1300, 1620, 44, 1], [2080, 1280, 20, -1]];
layer('pastel', g => {
  for (const [x, y, s] of BOATS) for (let k = 0; k < 7; k++) {
    const d = 3 + k * s * 0.11, l = s * rr(0.1, 0.24), cx = x + s * 0.06 + gauss() * s * 0.06;
    streak(g, cx - l, y + d, cx + l, y + d, rr(2, 3.5), jc(k % 3 === 2 ? '#5a5f8e' : '#fbe4c0', 6), 0.6 - k * 0.07);
  }
});
layer('oil', g => {
  for (const [x, y, s, d] of BOATS) {
    const lean = d * s * rr(0.03, 0.08), top = [x + lean, y - s];
    const main = [[top[0] + d, top[1] + s * 0.04], [x + d * 1.5, y - s * 0.13], [x + d * s * 0.44, y - s * 0.12]];
    const jib = [[top[0] - d, top[1] + s * 0.1], [x - d * 1.5, y - s * 0.1], [x - d * s * 0.3, y - s * 0.09]];
    const dark = x < 330;   // boats in the sun path read as silhouettes
    solid(g, main, dark ? '#6e5a7c' : (px) => mix('#fff1d2', '#f6b98e', clamp((px - x) / (s * 0.44) * d * 0.5 + 0.5, 0, 1) * 0.8), { angle: 1.25 * d, gap: 1.8, len: s * 0.3, w: 2.4, wob: 0.8 });
    solid(g, jib, dark ? '#7c6484' : '#fde2bc', { angle: -1.2 * d, gap: 1.8, len: s * 0.25, w: 2.4, wob: 0.8 });
    mark(g, x - s * 0.3, y - s * 0.03, x + s * 0.34, y - s * 0.03, Math.max(2, s * 0.085), jc(dark ? '#3a3050' : pick(['#fbf2e2', '#2d3f74', '#f6efe0']), 5), 0.95);
    mark(g, x - s * 0.27, y + s * 0.01, x + s * 0.3, y + s * 0.01, 1.2, jc('#8e3b33', 8), 0.7);
  }
});
layer('pencil', g => {
  for (const [x, y, s, d] of BOATS) {
    sketchLine(g, [[x, y - s * 0.05], [x + d * s * 0.05, y - s * 1.03]], 1.1, '#3a2f4a', 0.75, 0.4);
    hatch(g, [[x + d * 2, y - s * 0.5], [x + d * s * 0.44, y - s * 0.12], [x + d * 2, y - s * 0.12]], { angle: 0.9 * d, gap: 3, len: s * 0.2, w: 1, alpha: 0.35, color: '#c0607c', wob: 1 });
    mark(g, x + s * 0.02 * d, y - s * 0.09, x + s * 0.02 * d, y - s * 0.16, 1.6, '#2b2a44', 0.8);   // someone at the tiller
  }
});

// ================= SEAPLANE =================
(function seaplane() {
  const cx = 648, cy = 842, k = 1.45, rot = 0.1;
  const T = pts => pts.map(([px, py]) => { const c = Math.cos(rot), s = Math.sin(rot); return [cx + (px * c - py * s) * k, cy + (px * s + py * c) * k]; });
  const fus = T([[-42, -1], [-12, -8], [16, -9], [28, -6], [40, -1], [38, 4], [28, 7], [4, 8], [-20, 4]]);
  const fin = T([[-43, 0], [-51, -21], [-42, -21], [-30, -6]]);
  const wing = T([[-10, -10], [24, -10.5], [27, -14.5], [-14, -14]]);
  const floatA = T([[-24, 17], [26, 16.5], [37, 13.5], [30, 21], [-20, 22]]);
  const floatB = T([[-18, 14], [30, 13.5], [40, 11], [36, 15], [-16, 16]]);
  layer('oil', g => {
    solid(g, floatB, '#9a9cb8', { angle: 0.1, gap: 1.6, len: 14, w: 2.2, wob: 0.6 });
    solid(g, fus, (x, y) => y > cy + 5 * k ? '#f3b98a' : '#fbf1dc', { angle: 0.12, gap: 1.6, len: 16, w: 2.4, wob: 0.8 });
    solid(g, fin, '#f6c04a', { angle: 1.2, gap: 1.6, len: 10, w: 2.2, wob: 0.6 });
    solid(g, floatA, (x, y) => y > cy + 20 * k ? '#f0b48a' : '#e9e2dc', { angle: 0.1, gap: 1.6, len: 14, w: 2.2, wob: 0.6 });
    solid(g, wing, '#4c4a78', { angle: 0.08, gap: 1.5, len: 14, w: 2.2, wob: 0.6 });
    const st = T([[-36, 1.5], [34, 1.5], [-48, -3], [-34, -3.5], [-12, -15], [26, -15.5]]);
    mark(g, st[0][0], st[0][1], st[1][0], st[1][1], 3, '#f1b23a', 0.95);                      // cheat line
    mark(g, st[2][0], st[2][1], st[3][0], st[3][1], 3.2, '#fbf1dc', 0.95);                    // tailplane
    mark(g, st[4][0], st[4][1], st[5][0], st[5][1], 2.4, '#fff3d6', 0.9);                     // sun on the wing top
  });
  layer('pencil', g => {
    for (const p of [fus, fin, floatA, wing]) sketchLine(g, p.concat([p[0]]), 1.1, '#3b3560', 0.6, 0.5);
    const s = T([[-6, 7], [-9, 17], [14, 8], [17, 16.5], [-6, 7], [17, 16.5], [4, -9], [10, 6], [8, -5], [24, -5.5], [41, -14], [41.5, 13], [10, -4], [22, -4.5]]);
    for (let i = 0; i < 8; i += 2) mark(g, s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], 1.3, '#3b3560', 0.75);   // float and wing struts
    mark(g, s[8][0], s[8][1], s[9][0], s[9][1], 3.4, '#2a3566', 0.85);                                        // cabin windows
    for (let i = 0; i < 4; i++) mark(g, s[10][0] + gauss(), s[10][1], s[11][0] + gauss(), s[11][1], 1, '#6d6a92', 0.3);   // prop blur
  });
})();
// gulls
layer('char', g => {
  for (const [x, y, s] of [[420, 1010, 9], [455, 1030, 7], [880, 1010, 8], [200, 1180, 6], [690, 1230, 7], [1010, 760, 8], [1050, 778, 6], [330, 1900, 13], [380, 1870, 10], [840, 1890, 11],
    [-700, 1000, 9], [-660, 1022, 7], [-300, 1700, 12], [-250, 1672, 9], [-900, 1930, 13], [1500, 1000, 8], [1900, 1180, 7], [1940, 1196, 6], [2200, 1900, 13], [1650, 1880, 11]]) {
    g.strokeStyle = '#34304e'; g.globalAlpha = 0.75; g.lineWidth = 1.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - s, y - s * rr(0.1, 0.5)); g.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y);
    g.quadraticCurveTo(x + s * 0.5, y - s * 0.75, x + s * 1.1, y - s * rr(0.1, 0.5)); g.stroke();
  }
});

// ================= THE SEAWALL (foreground) =================
const PW = 80;
const wallY = x => 2046 + 22 * Math.sin((x - 150) / 380) + (x - 600) * 0.012;
const band = (f0, f1) => { const p = []; for (let x = XL - 20; x <= W + 20; x += 20) p.push([x, f0(x)]); for (let x = W + 20; x >= XL - 20; x -= 20) p.push([x, f1(x)]); return p; };
const pathTop = x => wallY(x) + 13, pathBot = x => wallY(x) + 13 + PW + (fbm(x / 50, 1.3, 2) - 0.5) * 10;
const copingP = band(wallY, pathTop), pathP = band(pathTop, pathBot), grassP = band(x => pathBot(x) - 2, () => H + 20);
const TREES = [{ x: 1004, y: 2196, s: 1 }, { x: -820, y: 2210, s: 1.15 }, { x: -300, y: 2188, s: 0.85 }, { x: 1680, y: 2204, s: 1.1 }, { x: 2190, y: 2190, s: 0.9 }];
const treeShade = (x, y) => { for (const T of TREES) { const u = (x - T.x) - (y - T.y) * 2.2; if (y > T.y - 8 && u > -30 && u < 150 * T.s + (y - T.y)) return 1; } return 0; };
// dark wet line where the wall meets the bay
layer('pastel', g => { for (let i = 0; i < 780; i++) { const x = rr(XL, W), d = Math.abs(gauss()) * 7; streak(g, x - 20, wallY(x) - 2 - d, x + 20, wallY(x + 20) - 2 - d, 3, jc('#3c4a70', 8), 0.5); } });
layer('smudge', g => {
  solid(g, copingP, () => pick(['#e6cbb2', '#d9b9a6', '#efd6b6']), { angle: 0.03, gap: 2.4, len: 30, w: 4, wob: 1.2 });
  solid(g, pathP, (x, y) => mix('#d6ac98', '#b7909a', sstep(pathTop(x), pathBot(x), y) * 0.7 + (fbm(x / 120, y / 30, 2) - 0.5) * 0.6), { angle: 0.04, gap: 3, len: 60, w: 6, wob: 1.5 });
  solid(g, grassP, (x, y) => treeShade(x, y) ? pick(['#2c4a44', '#27413f']) : mix('#55753a', '#2f5038', fbm(x / 90, y / 40, 3) * 1.3 - 0.2 + (y - 2150) / 500), { angle: 1.3, gap: 3.2, len: 26, w: 6, wob: 2 });
}, { blur: 1.2 });
layer('pastel', g => {
  hatch(g, pathP, { angle: 0.05, gap: 6, len: 70, w: 5, stick: true, alpha: 0.45, skip: 0.35, color: () => pick(['#e9bd9c', '#c79aa0', '#f0c9a2', '#b48aa2']) });
  hatch(g, grassP, { angle: 1.25, gap: 5, len: 22, w: 4, stick: true, alpha: 0.6, skip: 0.2, wob: 2,
    color: (x, y) => treeShade(x, y) ? pick(['#24403c', '#2f4d50']) : fbm(x / 70, y / 26, 2) > 0.5 ? pick(['#9aa23e', '#b7a842', '#7f9440', '#c9b24e']) : pick(['#3f6638', '#2c5236', '#4c7440']) });
});
layer('pencil', g => {
  for (let x = XL - 10; x < W; x += rr(22, 34)) mark(g, x, wallY(x) + 1, x + gauss(), pathTop(x) - 1, 1.1, jc('#7a5a64', 10), 0.6);   // granite coping joints
  const top = [], bot = []; for (let x = XL + 30; x <= W - 30; x += 30) { top.push([x, wallY(x)]); bot.push([x, pathTop(x)]); }
  sketchLine(g, top, 1.3, '#4a4468', 0.6, 0.7); sketchLine(g, bot, 1.2, '#8a5f66', 0.5, 0.7);
  hatch(g, pathP, { angle: 0.06, gap: 8, len: 60, w: 1.2, alpha: 0.28, skip: 0.4, color: () => pick(['#8a5f86', '#b0624a', '#5f6aa0']) });
  hatch(g, grassP, { angle: 1.35, gap: 4, len: 15, w: 1.3, alpha: 0.42, skip: 0.2, color: () => pick(['#1f4a34', '#2a3f66', '#3a5a24', '#1c3a3a']) });
  hatch(g, grassP, { angle: 1.75, gap: 7, len: 13, w: 1.2, alpha: 0.3, skip: 0.4, color: '#7a5a24' });
});
layer('oil', g => {
  // painted line dividing walkers from wheels, worn and broken
  for (let x = XL + 40; x < W - 40; x += rr(26, 40)) { const y = pathTop(x) + PW * 0.46; mark(g, x, y, x + rr(12, 20), pathTop(x + 16) + PW * 0.46, 2.2, jc('#fff0cc', 5), rr(0.5, 0.9)); }
  for (let x = XL - 10; x < W; x += rr(10, 26)) mark(g, x, wallY(x) + 3, x + rr(6, 16), wallY(x + 10) + 3, 2, jc('#fff2d6', 5), rr(0.4, 0.8));   // sun on the coping
  for (let i = 0; i < 1500; i++) {    // lit blades and fallen leaves
    const x = rr(XL + 40, W - 40), y = rr(pathBot(x) + 2, H - 60); if (treeShade(x, y) && R() < 0.8) continue;
    R() < 0.75 ? mark(g, x, y, x + rr(-3, 1), y - rr(5, 11), 1.5, jc(pick(['#d6c458', '#b9c052', '#e8d070']), 8), rr(0.4, 0.8))
               : mark(g, x, y, x + rr(2, 5), y + rr(-1, 1), 2.2, jc(pick(['#e8873a', '#d9562f', '#f0b040']), 8), 0.85);
  }
});

// ---- people on the path ----
const FOLK = [
  { k: 'bike', x: 205, d: 0.72, dir: 1, c: '#d8482f' }, { k: 'walk', x: 330, d: 0.2, dir: -1, c: '#2f5c9a' }, { k: 'walk', x: 349, d: 0.24, dir: -1, c: '#e9b23a' },
  { k: 'jog', x: 468, d: 0.34, dir: 1, c: '#e25a8a' }, { k: 'bike', x: 600, d: 0.8, dir: -1, c: '#2f8f68' }, { k: 'dog', x: 716, d: 0.22, dir: 1, c: '#7a4a9a' },
  { k: 'bike', x: 842, d: 0.66, dir: 1, c: '#f0c040' }, { k: 'bike', x: 893, d: 0.74, dir: 1, c: '#3a6fb0' }, { k: 'walk', x: 975, d: 0.3, dir: 1, c: '#c2402e' },
  { k: 'kid', x: 992, d: 0.33, dir: 1, c: '#3aa0a0' }, { k: 'jog', x: 1090, d: 0.26, dir: -1, c: '#f08a3a' }, { k: 'walk', x: 118, d: 0.25, dir: 1, c: '#5a8a4a' },
  { k: 'bike', x: -1040, d: 0.7, dir: 1, c: '#3a6fb0' }, { k: 'walk', x: -930, d: 0.22, dir: 1, c: '#e25a8a' }, { k: 'walk', x: -912, d: 0.26, dir: 1, c: '#f3ead8' },
  { k: 'dog', x: -720, d: 0.3, dir: -1, c: '#c2402e' }, { k: 'jog', x: -600, d: 0.24, dir: 1, c: '#f0c040' }, { k: 'bike', x: -500, d: 0.76, dir: -1, c: '#d8482f' },
  { k: 'bike', x: -452, d: 0.68, dir: -1, c: '#2f8f68' }, { k: 'walk', x: -360, d: 0.2, dir: -1, c: '#7a4a9a' }, { k: 'kid', x: -344, d: 0.24, dir: -1, c: '#f08a3a' },
  { k: 'walk', x: -200, d: 0.3, dir: 1, c: '#2f5c9a' }, { k: 'jog', x: -90, d: 0.36, dir: -1, c: '#3aa0a0' }, { k: 'bike', x: -10, d: 0.74, dir: 1, c: '#e9b23a' },
  { k: 'walk', x: 1250, d: 0.24, dir: -1, c: '#3aa0a0' }, { k: 'bike', x: 1340, d: 0.7, dir: 1, c: '#c2402e' }, { k: 'jog', x: 1450, d: 0.3, dir: 1, c: '#7a4a9a' },
  { k: 'walk', x: 1560, d: 0.2, dir: 1, c: '#e9b23a' }, { k: 'walk', x: 1578, d: 0.25, dir: 1, c: '#2f5c9a' }, { k: 'bike', x: 1760, d: 0.78, dir: -1, c: '#2f8f68' },
  { k: 'dog', x: 1880, d: 0.28, dir: 1, c: '#d8482f' }, { k: 'bike', x: 2010, d: 0.66, dir: 1, c: '#e25a8a' }, { k: 'bike', x: 2060, d: 0.74, dir: 1, c: '#f0c040' },
  { k: 'kid', x: 2130, d: 0.3, dir: -1, c: '#5a8a4a' }, { k: 'walk', x: 2148, d: 0.26, dir: -1, c: '#f3ead8' }, { k: 'jog', x: 2270, d: 0.34, dir: -1, c: '#3a6fb0' },
].map(f => { f.fy = pathTop(f.x) + 6 + f.d * (PW - 10); f.s = 0.9 + 0.35 * f.d; return f; });
const lamps = [-1000, -560, -130, 270, 790, 1290, 1800, 2260];
layer('pencil', g => {   // long evening shadows thrown across the path
  for (const f of FOLK) { const h = (f.k === 'kid' ? 24 : 40) * f.s;
    for (let i = 0; i < 5; i++) mark(g, f.x + gauss() * 2, f.fy + gauss(), f.x + h * 2.1 + gauss() * 4, f.fy + h * 0.42 + gauss() * 2, f.k === 'bike' ? 3.5 : 2.6, jc('#4b4684', 10), 0.38); }
  for (const lx of lamps) for (let i = 0; i < 4; i++) mark(g, lx, pathTop(lx) - 2, lx + 190 + gauss() * 4, pathTop(lx) + 36 + gauss() * 2, 2, jc('#4b4684', 10), 0.3);
  for (let i = 0; i < 4; i++) mark(g, 548, pathBot(548) + 34, 660, pathBot(548) + 60 + gauss() * 3, 5, jc('#2b3a5a', 8), 0.35);   // bench shadow
});
function limb(g, a, b, w, c, al) { mark(g, a[0], a[1], b[0], b[1], w, c, al === undefined ? 0.95 : al); }
layer('oil', g => {
  const SKIN = ['#e9b990', '#c98c66', '#f2c9a4', '#8a5a44'], DARK = ['#2b2a44', '#3a2f3a', '#24344e'];
  for (const f of FOLK) { const { x, fy, s, dir } = f, leg = pick(DARK), skin = pick(SKIN);
    if (f.k === 'bike') {
      const r = 8.5 * s, xr = x - dir * 12 * s, xf = x + dir * 13 * s, yw = fy - r;
      g.strokeStyle = '#26243a'; g.lineWidth = 1.5 * s; g.globalAlpha = 0.9;
      for (const wx of [xr, xf]) for (let p = 0; p < 2; p++) { g.beginPath(); g.ellipse(wx + gauss() * 0.5, yw + gauss() * 0.5, r * rr(0.92, 1.05), r * rr(0.92, 1.05), rr(0, 3), 0, 6.6); g.stroke(); }
      const seat = [x - dir * 5 * s, fy - 23 * s], crank = [x + dir * 1 * s, yw + 1], bar = [x + dir * 10 * s, fy - 25 * s];
      limb(g, [xr, yw], seat, 1.6 * s, f.c); limb(g, seat, crank, 1.6 * s, f.c); limb(g, [xr, yw], crank, 1.4 * s, f.c);
      limb(g, crank, bar, 1.6 * s, f.c); limb(g, seat, [bar[0] - dir * 2, bar[1] + 3 * s], 1.6 * s, f.c); limb(g, bar, [xf, yw], 1.5 * s, '#26243a');
      const hip = [seat[0], seat[1] - 3 * s], sh = [x + dir * 4 * s, fy - 39 * s], knee = [x + dir * 4 * s, fy - 18 * s];
      limb(g, hip, knee, 3 * s, leg); limb(g, knee, [crank[0] + dir * 2, crank[1] + 3 * s], 2.6 * s, leg);
      limb(g, hip, sh, 5.5 * s, pick(['#f3ead8', '#e2584a', '#3d4a8a', '#f4c64e', '#4a8a6a']));
      limb(g, sh, bar, 2.2 * s, skin);
      const hd = [sh[0] + dir * 3 * s, sh[1] - 5 * s]; limb(g, hd, [hd[0] + 0.4, hd[1] + 0.4], 5.6 * s, skin); limb(g, [hd[0] - 2.5 * s, hd[1] - 2.4 * s], [hd[0] + 2.5 * s, hd[1] - 2.8 * s], 3 * s, f.c);
      continue;
    }
    const h = (f.k === 'kid' ? 24 : 40) * s, jog = f.k === 'jog', st = (jog ? 0.26 : 0.13) * h;
    const hip = [x, fy - h * 0.47], sh = [x + dir * (jog ? 3 : 0.8) * s, fy - h * 0.82], hd = [sh[0] + dir * 0.6, fy - h * 0.93];
    limb(g, hip, [x + dir * st, fy - (jog ? h * 0.06 : 0)], 2.8 * s, leg);
    if (jog) { const kn = [x - dir * st * 0.5, fy - h * 0.2]; limb(g, hip, kn, 2.8 * s, leg); limb(g, kn, [x - dir * st * 1.4, fy - h * 0.26], 2.4 * s, leg); }
    else limb(g, hip, [x - dir * st, fy], 2.8 * s, leg);
    limb(g, [hip[0], hip[1] + 1], sh, (f.k === 'kid' ? 4.6 : 6) * s, f.c);
    limb(g, sh, [x + dir * h * (jog ? 0.16 : 0.07), fy - h * (jog ? 0.62 : 0.5)], 2 * s, f.c, 0.85);
    limb(g, sh, [x - dir * h * (jog ? 0.14 : 0.06), fy - h * 0.55], 2 * s, f.c, 0.85);
    limb(g, hd, [hd[0] + 0.4, hd[1] + 0.4], (f.k === 'kid' ? 4.6 : 5.4) * s, skin);
    limb(g, [hd[0] - 2 * s, hd[1] - 2.6 * s], [hd[0] + 1.5 * s, hd[1] - 3 * s], 2.6 * s, pick(['#3a2a2a', '#c9a23e', '#6a3a2a', '#e9e2d6', '#2b2a44']));
    limb(g, [x - 2.6 * s, fy - h * 0.8], [x - 2.8 * s, fy - h * 0.5], 1.3 * s, '#ffe2a8', 0.8);     // rim light from the west
    if (f.k === 'dog') { const dx = x + dir * 26 * s, dy = fy + 2;
      limb(g, [dx - 6 * s, dy - 7 * s], [dx + 6 * s, dy - 7.5 * s], 5 * s, '#c9a070'); limb(g, [dx + dir * 7 * s, dy - 10 * s], [dx + dir * 9 * s, dy - 11 * s], 4 * s, '#c9a070');
      for (const o of [-5, -3, 4, 6]) limb(g, [dx + o * s, dy - 5 * s], [dx + o * s + gauss() * 0.5, dy], 1.4 * s, '#a07a50');
      limb(g, [dx - dir * 7 * s, dy - 9 * s], [dx - dir * 10 * s, dy - 14 * s], 1.4 * s, '#c9a070');
      limb(g, [x + dir * h * 0.07, fy - h * 0.5], [dx + dir * 5 * s, dy - 10 * s], 0.8, '#3a2f3a', 0.7); }
  }
});
// lamp standards, and a bench with two people watching the freighters
layer('char', g => {
  for (const lx of lamps) { const y0 = pathTop(lx) - 2;
    for (let k = 0; k < 3; k++) sketchLine(g, [[lx + gauss() * 0.5, y0], [lx + 1 + gauss() * 0.5, y0 - 150]], 2, '#24223a', 0.75, 0.5);
    sketchLine(g, [[lx + 1, y0 - 150], [lx + 9, y0 - 160], [lx + 20, y0 - 157]], 1.8, '#24223a', 0.8, 0.5);
    mark(g, lx - 3, y0, lx + 4, y0, 4, '#24223a', 0.8); }
  const bx = 500, by = pathBot(540) + 40;
  for (let k = 0; k < 3; k++) { sketchLine(g, [[bx, by - 15 - k * 5], [bx + 86, by - 13 - k * 5]], 3, '#3a2c34', 0.85, 0.6); }
  sketchLine(g, [[bx - 3, by], [bx + 90, by + 2]], 3.4, '#2b222c', 0.9, 0.6);
  for (const o of [6, 80]) { mark(g, bx + o, by - 26, bx + o, by + 13, 2.6, '#2b222c', 0.9); mark(g, bx + o - 4, by + 13, bx + o + 5, by + 13, 2.4, '#2b222c', 0.8); }
});
layer('oil', g => {
  for (const lx of lamps) { const y0 = pathTop(lx) - 159; mark(g, lx + 18, y0 + 3, lx + 26, y0 + 3.5, 5, '#ffe9a8', 0.95); mark(g, lx - 1.5, pathTop(lx) - 140, lx - 1, pathTop(lx) - 20, 1.3, '#f6a868', 0.7); }
  const bx = 500, by = pathBot(540) + 40;
  for (const [o, c, hc] of [[30, '#b8442f', '#3a2a2a'], [52, '#3f6a9a', '#d9c9a8']]) {    // seen from behind, shoulders above the backrest
    limb(g, [bx + o, by - 20], [bx + o + 0.5, by - 38], 13, c); limb(g, [bx + o, by - 46], [bx + o + 0.5, by - 45.5], 9.5, '#dba882'); limb(g, [bx + o - 3.5, by - 50], [bx + o + 3.5, by - 50.5], 5, hc);
    limb(g, [bx + o - 7, by - 37], [bx + o - 7.5, by - 24], 1.6, '#ffdf9e', 0.8); }
  for (let k = 0; k < 3; k++) mark(g, bx + 4, by - 27 + k * 5, bx + 82, by - 25 + k * 5, 1.1, '#e9a868', 0.55);
});

// ---- a young maple by the path, turning ----
TREES.forEach(function maple(TREE) {
  const tips = [], segs = [];
  (function grow(x, y, a, len, w, n) {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; segs.push([x, y, x2, y2, w]);
    if (n === 0 || len < 14) { tips.push([x2, y2]); return; }
    if (n < 3) tips.push([x2, y2]);
    const k = n > 3 ? 2 : ri(2, 3);
    for (let i = 0; i < k; i++) grow(x2, y2, a + (i - (k - 1) / 2) * rr(0.45, 0.8) + gauss() * 0.12, len * rr(0.62, 0.8), w * 0.66, n - 1);
  })(TREE.x, TREE.y + 6, -1.53 + gauss() * 0.05, 92 * TREE.s, 9 * TREE.s, 5);
  layer('char', g => { for (const [a, b, c, d, w] of segs) for (let k = 0; k < Math.max(1, w / 2); k++) mark(g, a + gauss() * w * 0.2, b, c + gauss() * w * 0.2, d, Math.max(1.1, w * 0.5), jc(k ? '#3a2a34' : '#2a2030', 8), 0.8); });
  layer('oil', g => { for (const [a, b, c, d, w] of segs) if (w > 3) mark(g, a - w * 0.4, b, c - w * 0.35, d, 1.5, '#f0a060', 0.7); });   // sun down the trunk
  layer('pastel', g => {
    for (const [x, y] of tips) for (let i = 0; i < 14; i++) {
      const px = x + gauss() * 24, py = y + gauss() * 19, west = px < x - 4 || py < y - 6;
      scribble(g, px, py, rr(7, 14), rr(6, 11), rr(2.5, 5), jc(west ? pick(['#f29a3a', '#f6b84a', '#ee7a3a', '#fbd06a']) : pick(['#c2452f', '#a83a3a', '#d9662f', '#8a3a4a']), 9), rr(0.4, 0.75), 1.8);
    }
  });
  layer('pencil', g => { for (const [x, y] of tips) hatch(g, [[x - 8, y - 4], [x + 30, y - 12], [x + 34, y + 22], [x - 2, y + 24]], { angle: -0.9, gap: 4.5, len: 16, w: 1.2, alpha: 0.35, color: () => pick(['#8a2f3a', '#6a2f5a']), wob: 5, skip: 0.3 }); });
  layer('oil', g => { for (const [x, y] of tips) for (let i = 0; i < 7; i++) { const px = x - Math.abs(gauss()) * 16 + 4, py = y + gauss() * 15; mark(g, px, py, px + rr(2, 6), py + rr(-3, 3), rr(2.2, 3.6), jc(pick(['#ffd878', '#ffc04e', '#ffe9a0', '#f9a23e']), 6), rr(0.5, 0.9)); } });
});

// ---- the Inukshuk on its rock point (east panel), and drift logs on a scrap of beach (west panel) ----
(function inukshuk() {
  const x = 1935, y = wallY(1935) - 6;
  layer('oil', g => {
    solid(g, [[x - 86, y + 8], [x - 60, y - 14], [x - 10, y - 24], [x + 48, y - 18], [x + 84, y + 8]], (px, py) => px < x - 20 || py < y - 16 ? pick(['#c9a48e', '#d9b498', '#b8948a']) : pick(['#6a6078', '#7a6a7c', '#5a566e']), { angle: 0.5, gap: 2.2, len: 16, w: 4, wob: 2.5 });
    const stone = (cx, cy, w, h) => solid(g, [[cx - w / 2, cy - h], [cx + w / 2, cy - h + 1], [cx + w / 2, cy], [cx - w / 2, cy]], (px) => px < cx - w * 0.15 ? '#f2c9a0' : pick(['#8f8496', '#7c7388', '#9a8c98']), { angle: 0.05, gap: 1.8, len: 10, w: 2.6, wob: 1 });
    stone(x - 11, y - 22, 10, 24); stone(x + 11, y - 22, 10, 24);       // legs
    stone(x, y - 46, 36, 10); stone(x, y - 56, 60, 9);                   // hips and outstretched arms
    stone(x, y - 65, 22, 12); stone(x, y - 77, 13, 10);                  // chest and head
  });
  layer('char', g => {
    for (const [cx, cy, w, h] of [[x - 11, y - 22, 10, 24], [x + 11, y - 22, 10, 24], [x, y - 46, 36, 10], [x, y - 56, 60, 9], [x, y - 65, 22, 12], [x, y - 77, 13, 10]])
      sketchLine(g, [[cx - w / 2, cy], [cx + w / 2, cy], [cx + w / 2, cy - h]], 1.2, '#2b2740', 0.6, 0.6);
    hatch(g, [[x - 80, y + 6], [x - 10, y - 20], [x + 80, y + 6]], { angle: 0.6, gap: 4, len: 14, w: 1.3, alpha: 0.4, color: '#2b2740', skip: 0.3, wob: 3 });
  });
})();
layer('oil', g => {
  for (const [x, l, a] of [[-1010, 70, -0.05], [-930, 54, 0.08], [-870, 80, -0.1], [-790, 46, 0.04], [-700, 64, -0.02]]) {
    const y = wallY(x) - 7;
    for (let k = 0; k < 4; k++) mark(g, x, y - k * 2, x + l, y - k * 2 + l * a, 3.2, jc(k > 1 ? '#f0d2ac' : '#a8846e', 7), 0.9);
    mark(g, x - 1, y - 7, x - 1, y + 1, 3, '#7a5a4e', 0.9);
  }
  for (let i = 0; i < 90; i++) { const x = rr(-1100, -640); mark(g, x, wallY(x) - rr(1, 5), x + rr(8, 22), wallY(x) - rr(1, 5), 3, jc('#ecca9c', 7), 0.7); }   // sand
});

// ---- signature and a little stray pastel dust ----
layer('oil', g => {
  g.strokeStyle = '#f6e6c4'; g.globalAlpha = 0.7; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
  let x = 2120, y = 2296; g.beginPath(); g.moveTo(x, y);
  const sig = [[6, -22], [10, 2], [16, -12], [22, 1], [30, -9], [33, 0], [40, -7], [46, 1], [52, -8], [50, 2], [60, -6], [66, 1], [74, -8], [80, 0], [96, -3], [118, -6]];
  for (const [dx, dy] of sig) g.quadraticCurveTo(x + dx - 4 + gauss(), y + dy - 6 + gauss(), x + dx + gauss() * 0.6, y + dy + gauss() * 0.6);
  g.stroke();
  mark(g, 2116, 2306, 2240, 2300, 1.1, '#f6e6c4', 0.5);
  for (const [a, b, c, d] of [[1052, 2280, 1050, 2286], [1060, 2284, 1068, 2281], [1068, 2281, 1061, 2299], [1061, 2299, 1070, 2299], [1078, 2283, 1075, 2298], [1075, 2298, 1083, 2297], [1083, 2297, 1082, 2290], [1082, 2290, 1076, 2291]].map(q => [q[0] + 1200, q[1], q[2] + 1200, q[3]])) mark(g, a, b, c, d, 1.3, '#f6e6c4', 0.7);
});
layer('pastel', g => { for (let i = 0; i < 660; i++) { const x = rr(XL + 60, W - 60), y = rr(60, H - 60); mark(g, x, y, x + rr(-2, 2), y + rr(-2, 2), rr(1, 2.4), jc(pick(['#f2b3a6', '#8ea6cc', '#fbe2b6', '#6a88b4']), 10), rr(0.15, 0.4)); } });
})();
