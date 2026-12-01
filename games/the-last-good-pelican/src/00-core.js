/* 00-core.js : the shared hand. Maths, deterministic noise, pencil line, cel paint, gouache,
   lettering and colour grades. Every drawing in the film goes through this kit so the whole
   minute looks like one person made it. Nothing here reads the clock: all randomness is seeded. */
'use strict';
var PEL = { W: 1920, H: 1080, FPS: 60, DUR: 60, TWOS: 12 };
(function () {
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  /* ---------- easing + keys ---------- */
  const E = {
    lin: t => t,
    in: t => t * t,
    out: t => 1 - (1 - t) * (1 - t),
    io: t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t),
    in3: t => t * t * t,
    out3: t => 1 - Math.pow(1 - t, 3),
    io3: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    antic: t => { const c = 1.4; return t * t * ((c + 1) * t - c); },
    snap: t => 1 - Math.pow(1 - t, 5),
    hold: t => t < 1 ? 0 : 1
  };
  // key(t, [[time, value, easeIntoThisKey], ...])  value is a number or an array of numbers
  function key(t, ks) {
    const n = ks.length;
    if (t <= ks[0][0]) return ks[0][1];
    if (t >= ks[n - 1][0]) return ks[n - 1][1];
    let i = 1; while (ks[i][0] < t) i++;
    const a = ks[i - 1], b = ks[i];
    let u = (t - a[0]) / (b[0] - a[0]);
    const e = b[2]; u = (typeof e === 'function' ? e : E[e || 'io'])(u);
    if (typeof a[1] === 'number') return a[1] + (b[1] - a[1]) * u;
    return a[1].map((v, j) => v + (b[1][j] - v) * u);
  }

  /* ---------- deterministic noise ---------- */
  function h1(n) { n = (n + 0x7ed55d16) | 0; n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  function h2(a, b) { return h1((Math.imul(a | 0, 0x1f123bb5) ^ Math.imul((b | 0) + 0x632be5ab, 0x9e3779b1)) | 0); }
  function rng(seed) { let s = (seed | 0) + 0x9e3779b9; return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function n1(x, seed) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h2(i, seed), h2(i + 1, seed), u) * 2 - 1; }
  function n2(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const s = seed | 0, a = h2(xi + s * 57, yi), b = h2(xi + 1 + s * 57, yi), c = h2(xi + s * 57, yi + 1), d = h2(xi + 1 + s * 57, yi + 1);
    return lerp(lerp(a, b, u), lerp(c, d, u), v) * 2 - 1;
  }
  // tileable value noise: lattice wraps every px, py cells (for pattern tiles without seams)
  function n2p(x, y, seed, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const w = (i, p) => ((i % p) + p) % p, s = (seed | 0) * 57, x0 = w(xi, px), x1 = w(xi + 1, px), y0 = w(yi, py), y1 = w(yi + 1, py);
    return lerp(lerp(h2(x0 + s, y0), h2(x1 + s, y0), u), lerp(h2(x0 + s, y1), h2(x1 + s, y1), u), v) * 2 - 1;
  }
  function fbm1(x, seed, oct) { let s = 0, a = 1, f = 1, m = 0; for (let i = 0; i < (oct || 3); i++) { s += a * n1(x * f, seed + i * 17); m += a; a *= .5; f *= 2; } return s / m; }
  function fbm2(x, y, seed, oct) { let s = 0, a = 1, f = 1, m = 0; for (let i = 0; i < (oct || 4); i++) { s += a * n2(x * f, y * f, seed + i * 13); m += a; a *= .5; f *= 2; } return s / m; }

  /* ---------- geometry ---------- */
  function resample(P, step) {
    const n = P.length; if (n < 2) return P.slice();
    let total = 0; const seg = new Array(n - 1);
    for (let i = 0; i < n - 1; i++) { seg[i] = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); total += seg[i]; }
    if (total < 1e-6) return [[P[0][0], P[0][1]], [P[n - 1][0], P[n - 1][1]]];
    const m = Math.max(1, Math.round(total / step)), ds = total / m;
    const out = [[P[0][0], P[0][1]]]; let i = 0, acc = 0;
    for (let k = 1; k < m; k++) {
      const target = k * ds; while (i < n - 2 && acc + seg[i] < target) { acc += seg[i]; i++; }
      const u = seg[i] > 0 ? (target - acc) / seg[i] : 0;
      out.push([P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u]);
    }
    out.push([P[n - 1][0], P[n - 1][1]]);
    return out;
  }
  // Catmull-Rom through points -> dense polyline
  function crom(P, seg, closed) {
    seg = seg || 8; const n = P.length; if (n < 3) return P.map(p => [p[0], p[1]]);
    const out = [], g = i => closed ? P[((i % n) + n) % n] : P[i < 0 ? 0 : i >= n ? n - 1 : i];
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let j = 0; j < seg; j++) {
        const t = j / seg, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) out.push([P[n - 1][0], P[n - 1][1]]);
    return out;
  }
  function bez(p0, p1, p2, p3, n) { const o = []; n = n || 16; for (let i = 0; i <= n; i++) { const t = i / n, m = 1 - t; o.push([m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]); } return o; }
  function arc(cx, cy, rx, ry, a0, a1, n, rot) { const o = []; n = n || 24; const c = Math.cos(rot || 0), s = Math.sin(rot || 0); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; }
  function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
  function bbox(P) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; }

  /* ---------- 2x3 matrices (same layout as canvas: a b c d e f) ---------- */
  const M = {
    id: () => [1, 0, 0, 1, 0, 0],
    mul: (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]],
    tr: (x, y) => [1, 0, 0, 1, x, y],
    rot: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; },
    sc: (sx, sy) => [sx, 0, 0, sy == null ? sx : sy, 0, 0],
    // parent · translate · rotate · scale
    trs: (P, x, y, a, sx, sy) => { const c = Math.cos(a || 0), s = Math.sin(a || 0); sx = sx == null ? 1 : sx; sy = sy == null ? sx : sy; return M.mul(P, [c * sx, s * sx, -s * sy, c * sy, x, y]); },
    ap: (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]],
    pts: (m, P) => { const o = new Array(P.length); for (let i = 0; i < P.length; i++) { const p = P[i]; o[i] = [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; } return o; },
    scaleOf: m => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])),
    flip: m => (m[0] * m[3] - m[1] * m[2]) < 0
  };

  /* ---------- colour ---------- */
  function rgb(c) { if (typeof c !== 'string') return c; let s = c.charAt(0) === '#' ? c.slice(1) : c; if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]; const v = parseInt(s, 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
  function css(c, a) { c = rgb(c); const r = Math.round(clamp(c[0], 0, 255)), g = Math.round(clamp(c[1], 0, 255)), b = Math.round(clamp(c[2], 0, 255)); return (a == null || a >= 1) ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')'; }
  function mix(a, b, t) { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // tone(c, +k) lifts toward warm paper white, tone(c, -k) sinks toward a cool dark (never pure black)
  function tone(c, k) { return k >= 0 ? mix(c, [255, 248, 234], k) : mix(c, [34, 30, 48], -k); }
  function lum(c) { c = rgb(c); return .3 * c[0] + .59 * c[1] + .11 * c[2]; }

  /* ---------- the kit ---------- */
  const K = {
    boilN: 0,        // drawing index (changes 12 times a second): strokes re-wobble when it changes
    lw: 1,           // line weight multiplier for the current view (thin in wides)
    wob: 1,          // wobble multiplier (rough characters raise it)
    ink: [58, 49, 47],
    blue: [118, 150, 205],
    grade: null,
    warp: 0,         // drawing-boil amplitude in film px at line weight 1 (0 = off; K.cels switches it on)
    warpF: 1 / 130,  // its spatial frequency (one wobble per ~130 px)
    warpCel: 1.25    // the amplitude K.cels uses
  };

  /* drawing boil. A person redraws every shape on every drawing, and no two drawings agree exactly. While cels
     are being drawn (K.warp > 0) every point of every stroke and every fill passes through a smooth
     displacement field that is different for each drawing index, so silhouettes are re-drawn, not re-used.
     Amplitude and wavelength follow the line weight of the current view (bigger drawing, broader wobble). */
  function warpXY(x, y) {
    const a = K.warp * K.lw; if (!(a > 0)) return [x, y];
    const f = K.warpF / K.lw, sd = (K.boilN * 7919) | 0;
    return [x + a * n2(x * f, y * f, sd + 11), y + a * n2(x * f + 31.7, y * f - 12.3, sd + 29)];
  }
  function warpPts(P) { if (!(K.warp > 0)) return P; const o = new Array(P.length); for (let i = 0; i < P.length; i++) o[i] = warpXY(P[i][0], P[i][1]); return o; }

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  // paper tooth: what makes a ribbon of colour read as graphite dragged over paper
  const TOOTH = 256; let toothA = null; const patCache = new Map();
  function buildTooth() {
    toothA = new Uint8ClampedArray(TOOTH * TOOTH);
    for (let y = 0; y < TOOTH; y++) for (let x = 0; x < TOOTH; x++) {
      const fine = h2(x * 3 + 11, y * 7 + 5), mid = n2p(x * 80 / TOOTH, y * 80 / TOOTH, 3, 80, 80) * .5 + .5, lo = n2p(x * 18 / TOOTH, y * 18 / TOOTH, 9, 18, 18) * .5 + .5;
      let a = .30 + .50 * fine + .30 * mid + .14 * lo;
      if (h2(x + 911, y + 373) < .09) a *= .3;            // pinholes where the pencil skipped a valley
      toothA[y * TOOTH + x] = clamp(a, .1, 1) * 255;
    }
  }
  function pat(ctx, col) {
    const c = rgb(col), r = (c[0] >> 3) << 3, g = (c[1] >> 3) << 3, b = (c[2] >> 3) << 3, id = (r << 16) | (g << 8) | b;
    let p = patCache.get(id); if (p) return p;
    if (!toothA) buildTooth();
    const cv = canvas(TOOTH, TOOTH), x = cv.getContext('2d'), im = x.createImageData(TOOTH, TOOTH), d = im.data;
    for (let i = 0; i < TOOTH * TOOTH; i++) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = toothA[i]; }
    x.putImageData(im, 0, 0);
    p = ctx.createPattern(cv, 'repeat');
    if (patCache.size > 400) patCache.clear();
    patCache.set(id, p); return p;
  }

  /* pencil line: variable width ribbon, pressure taper at both ends, wobble that boils on twos,
     small overshoot past the ends. pts are in SCREEN px (film space 1920x1080).
     o: { w, col, a, seed, wob, over, t0, t1, tmax, press, still, lift, step } */
  function line(ctx, pts, o) {
    o = o || {};
    const seed = ((o.seed | 0) * 7 + 3) | 0;
    const w = (o.w == null ? 2.4 : o.w) * K.lw;
    const wob = (o.wob == null ? 1 : o.wob) * K.wob;
    const bN = o.still ? 0 : K.boilN;
    const P = (K.warp > 0 && !o.still) ? warpPts(resample(pts, o.step || (w > 3 ? 3 : 4))) : resample(pts, o.step || (w > 3 ? 3 : 4));
    let n = P.length; if (n < 2) return;
    const ov = (o.over == null ? 2.2 : o.over) * (0.5 + h2(seed, bN));
    if (ov > 0) {
      let dx = P[0][0] - P[1][0], dy = P[0][1] - P[1][1], l = Math.hypot(dx, dy) || 1; P.unshift([P[0][0] + dx / l * ov, P[0][1] + dy / l * ov]);
      n = P.length; dx = P[n - 1][0] - P[n - 2][0]; dy = P[n - 1][1] - P[n - 2][1]; l = Math.hypot(dx, dy) || 1; P.push([P[n - 1][0] + dx / l * ov * .8, P[n - 1][1] + dy / l * ov * .8]);
      n = P.length;
    }
    const L = new Float32Array(n); for (let i = 1; i < n; i++) L[i] = L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const total = L[n - 1]; if (total < .5) return;
    const tmax = o.tmax || 46;
    const t0 = clamp((o.t0 == null ? .2 : o.t0) * total, 1.5, tmax), t1 = clamp((o.t1 == null ? .26 : o.t1) * total, 1.5, tmax * 1.2);
    const press = o.press == null ? 1 : o.press, lift = o.lift || 0;
    const cx = new Float32Array(n), cy = new Float32Array(n), ux = new Float32Array(n), uy = new Float32Array(n), hws = new Float32Array(n), eL = new Float32Array(n), eR = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = P[i > 0 ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : n - 1];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = -ty, ny = tx, s = L[i];
      const d = wob * (0.85 * n1(s * .011, seed) + 0.4 * n1(s * .043, seed + 71)) + wob * 0.5 * n1(s * .031 + 3.3, seed + 131 + bN * 977);
      let pr = Math.pow(Math.min(1, s / t0), .62) * Math.pow(Math.min(1, (total - s) / t1), .8);
      pr *= 0.70 + 0.46 * (0.5 + 0.5 * n1(s * .017, seed + 17 + bN * 31));          // the hand leans and lets up
      if (lift) { const g = n1(s * .017, seed + 211); if (g > 1 - lift) pr *= 0.12; }
      hws[i] = Math.max(.18, w * pr * press * .5);
      cx[i] = P[i][0] + nx * d; cy[i] = P[i][1] + ny * d; ux[i] = nx; uy[i] = ny;
      eL[i] = 1 + .34 * n1(s * .23, seed + 301); eR[i] = 1 + .34 * n1(s * .23, seed + 302);   // graphite edge is never clean
    }
    const col = pat(ctx, o.col || K.inkC()), al = o.a == null ? .92 : o.a;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(cx[0] + ux[0] * hws[0] * eL[0], cy[0] + uy[0] * hws[0] * eL[0]);
    for (let i = 1; i < n; i++) ctx.lineTo(cx[i] + ux[i] * hws[i] * eL[i], cy[i] + uy[i] * hws[i] * eL[i]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(cx[i] - ux[i] * hws[i] * eR[i], cy[i] - uy[i] * hws[i] * eR[i]);
    ctx.closePath(); ctx.globalAlpha = al * .7; ctx.fill();
    if (w > 1.3) {   // the core: where the lead bit hardest
      ctx.beginPath(); ctx.moveTo(cx[0] + ux[0] * hws[0] * .5, cy[0] + uy[0] * hws[0] * .5);
      for (let i = 1; i < n; i++) ctx.lineTo(cx[i] + ux[i] * hws[i] * .5, cy[i] + uy[i] * hws[i] * .5);
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(cx[i] - ux[i] * hws[i] * .56, cy[i] - uy[i] * hws[i] * .56);
      ctx.closePath(); ctx.globalAlpha = al * .8; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /* searching, unresolved line: several shorter strokes that overlap, lean off the contour each in its own
     way and overshoot at different places, the way a hand feels for a shape before committing; then one
     surer pass over the stretch it trusts. (Not parallel copies of one stroke.) */
  function rough(ctx, pts, o) {
    o = o || {}; const seed = o.seed | 0, P = resample(pts, 5), m = P.length; if (m < 3) return;
    const total = plen(P), bz = o.still ? 0 : (K.boilN >> 1), w0 = o.w || 2, a0 = o.a == null ? .8 : o.a;
    const n = Math.max(2, Math.min(7, Math.round(total / 150) + (o.n || 3) - 2));
    for (let i = 0; i < n; i++) {
      const c = (i + .5) / n + (h2(seed + i * 9, 5) - .5) * .5 / n, half = (.5 / n) * (1.25 + h2(seed + i * 9, 6) * .9);
      const a = Math.max(0, Math.floor((c - half) * m)), b = Math.min(m, Math.ceil((c + half) * m)); if (b - a < 3) continue;
      const lean = (h2(seed + i * 9 + bz * 131, 7) - .5) * w0 * 1.7 * K.wob, sub = [];
      for (let k = a; k < b; k++) { const u = (k - a) / (b - a - 1), p = P[k], q = P[Math.min(m - 1, k + 1)], r = P[Math.max(0, k - 1)]; const tx = q[0] - r[0], ty = q[1] - r[1], l = Math.hypot(tx, ty) || 1, d = lean * Math.sin(u * Math.PI); sub.push([p[0] - ty / l * d, p[1] + tx / l * d]); }
      line(ctx, sub, Object.assign({}, o, { seed: seed * 5 + i * 37, w: w0 * (0.72 + 0.5 * h2(seed, i)), wob: (o.wob || 1) * 1.3, a: a0 * (0.58 + 0.38 * h2(seed + 3, i)), over: 4 + h2(seed, i + 20) * 8, lift: 0, t0: .28, t1: .34 }));
    }
    if (o.commit !== 0) { const a = Math.floor(m * (.1 + h2(seed, 31) * .2)), b = Math.floor(m * (.72 + h2(seed, 32) * .24)); if (b - a > 3) line(ctx, P.slice(a, b), Object.assign({}, o, { seed: seed * 7 + 1, w: w0 * 1.05, wob: (o.wob || 1) * .9, a: a0, over: 3, lift: 0 })); }
  }
  function trace(ctx, pts) { if (K.warp > 0) pts = warpPts(pts); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  // hand-cut edge for painted shapes
  function wobbly(pts, amp, seed, freq) { const P = resample(pts.concat([pts[0]]), 6), o = []; let s = 0; freq = freq || .02; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; s += l; const d = amp * (n1(s * freq, seed) * .7 + n1(s * freq * 3.7, seed + 5) * .3); o.push([a[0] - dy / l * d, a[1] + dx / l * d]); } return o; }
  function fill(ctx, pts, col, o) { o = o || {}; const P = o.wob ? wobbly(pts, o.wob, (o.seed | 0) + (o.still ? 0 : (K.boilN >> 1) * 13)) : pts; trace(ctx, P); ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.fillStyle = typeof col === 'string' ? col : css(col); ctx.fill(); ctx.globalAlpha = 1; }
  /* cel paint: flat colour plus ONE shadow tone. The shadow is the part of the shape that the same
     shape, shifted toward the light by (dx,dy), does not cover. */
  function cel(ctx, pts, base, shade, o) {
    o = o || {}; const b = typeof base === 'string' ? base : css(base);
    if (!shade) { trace(ctx, pts); ctx.fillStyle = b; ctx.fill(); return; }
    trace(ctx, pts); ctx.fillStyle = typeof shade === 'string' ? shade : css(shade); ctx.fill();
    ctx.save(); ctx.clip();
    const P2 = o.edge === 0 ? pts : wobbly(pts, o.edge || 1.2, (o.seed | 0) + 400 + (K.boilN >> 1) * 7, .03);
    ctx.translate(o.dx == null ? -5 : o.dx, o.dy == null ? -6 : o.dy); trace(ctx, P2); ctx.fillStyle = b; ctx.fill();
    ctx.restore();
  }

  /* ---------- gouache (used when the backgrounds are painted, once, before playback) ---------- */
  function softBlob(ctx, x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, a)); g.addColorStop(.55, css(col, a * .55)); g.addColorStop(1, css(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  // one loaded brush stroke: an opaque body plus bristle streaks that run its length and fray at the ends
  function brush(ctx, pts, w, col, o) {
    o = o || {}; const R = rng(o.seed || 1), P = resample(pts, Math.max(3, w * .22)), n = P.length; if (n < 2) return;
    const dry = o.dry || 0, a = o.a == null ? .92 : o.a, vr = o.vary == null ? .08 : o.vary, seed = o.seed | 0;
    const nx = new Float32Array(n), ny = new Float32Array(n), L = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = P[i > 0 ? i - 1 : 0], q = P[i < n - 1 ? i + 1 : n - 1]; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; nx[i] = -dy / l; ny[i] = dx / l; if (i) L[i] = L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); }
    const total = L[n - 1] || 1, wf = i => { const u = L[i] / total; return w * .5 * (0.82 + .2 * n1(L[i] * .02, seed + 3)) * Math.pow(Math.min(1, u / .06 + .35), .6) * Math.pow(Math.min(1, (1 - u) / .1 + .2), .7); };
    if (dry < .85) {
      ctx.beginPath(); for (let i = 0; i < n; i++) { const h = wf(i); const x = P[i][0] + nx[i] * h, y = P[i][1] + ny[i] * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (let i = n - 1; i >= 0; i--) { const h = wf(i); ctx.lineTo(P[i][0] - nx[i] * h, P[i][1] - ny[i] * h); }
      ctx.closePath(); ctx.globalAlpha = a * (1 - dry * .8); ctx.fillStyle = css(col); ctx.fill();
    }
    const nb = Math.max(3, Math.round(w / (o.bristle || 3.2)));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let b = 0; b < nb; b++) {
      const off = ((b + R() * .8) / nb - .5) * w * .96, c = tone(col, (R() - .5) * 2 * vr);
      let i0 = Math.floor(R() * R() * n * (.12 + dry * .5)), i1 = n - Math.floor(R() * R() * n * (.2 + dry * .5));
      ctx.strokeStyle = css(c); ctx.globalAlpha = a * (.22 + R() * .4); ctx.lineWidth = Math.max(.6, w / nb * (.5 + R() * 1.1));
      ctx.beginPath(); let pen = false;
      for (let i = i0; i < i1; i++) {
        if (dry && n1(L[i] * .05 + b * 9.1, seed + b) > 1 - dry * 1.1) { pen = false; continue; }
        const k = off / (w * .5), h = wf(i) * k; const x = P[i][0] + nx[i] * h, y = P[i][1] + ny[i] * h;
        pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true;
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /* a painted shape: flat body, mottled with soft pigment blooms, darker where the paint pooled at
     the edge. o: { seed, edge (px of hand-cut wobble), mottle (count), vary, pool (alpha), poolW, a } */
  function wash(ctx, pts, col, o) {
    o = o || {}; const seed = o.seed | 0, R = rng(seed + 5), P = o.edge ? wobbly(pts, o.edge, seed, o.efreq) : pts, bb = bbox(P);
    ctx.save(); trace(ctx, P); ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.fillStyle = css(col); ctx.fill(); ctx.globalAlpha = 1; ctx.clip();
    const m = o.mottle == null ? 36 : o.mottle, vr = o.vary == null ? .1 : o.vary, sz = Math.max(bb[2] - bb[0], bb[3] - bb[1]);
    for (let i = 0; i < m; i++) softBlob(ctx, lerp(bb[0], bb[2], R()), lerp(bb[1], bb[3], R()), sz * (.05 + R() * .22), tone(col, (R() - .5) * 2 * vr), .10 + R() * .16);
    if (o.pool !== 0) { ctx.lineJoin = 'round'; trace(ctx, P); ctx.strokeStyle = css(tone(col, -.3), o.pool || .2); ctx.lineWidth = o.poolW || 7; ctx.stroke(); ctx.strokeStyle = css(tone(col, -.45), (o.pool || .2) * .8); ctx.lineWidth = (o.poolW || 7) * .3; ctx.stroke(); }
    ctx.restore();
  }
  // short flat dab (leaf, roof tile, glint)
  function dab(ctx, x, y, l, w, ang, col, a) { const c = Math.cos(ang), s = Math.sin(ang); ctx.beginPath(); ctx.moveTo(x - c * l * .5, y - s * l * .5); ctx.quadraticCurveTo(x - s * w, y + c * w, x + c * l * .5, y + s * l * .5); ctx.quadraticCurveTo(x + s * w * .7, y - c * w * .7, x - c * l * .5, y - s * l * .5); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = css(col); ctx.fill(); ctx.globalAlpha = 1; }

  // paper: fibres and tooth, multiplied over paint. Built once.
  let grainCv = null;
  function grainTile() {
    if (grainCv) return grainCv;
    const S = 512, cv = canvas(S, S), x = cv.getContext('2d'), im = x.createImageData(S, S), d = im.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const f = h2(i * 5 + 1, j * 3 + 7), m = n2p(i * 112 / S, j * 112 / S, 21, 112, 112), l = n2p(i * 18 / S, j * 18 / S, 22, 18, 18);
      const v = 240 + (f - .5) * 20 + m * 7 + l * 3, k = (j * S + i) * 4; d[k] = v + 1; d[k + 1] = v; d[k + 2] = v - 3; d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    const R = rng(77); x.lineCap = 'round';
    for (let i = 0; i < 260; i++) { const px = R() * S, py = R() * S, a = R() * TAU, l = 6 + R() * 22; x.strokeStyle = R() < .5 ? 'rgba(120,105,90,.10)' : 'rgba(255,255,255,.16)'; x.lineWidth = .6 + R() * .7; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * .5 + (R() - .5) * 6, py + Math.sin(a) * l * .5 + (R() - .5) * 6, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    grainCv = cv; return cv;
  }
  function grain(ctx, w, h, a, ox, oy) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat'); ctx.translate(ox || 0, oy || 0); ctx.fillRect(-(ox || 0), -(oy || 0), w, h); ctx.restore(); }

  /* cels: characters are drawn on their own sheet, given the faint streak of hand-mixed paint,
     and laid over the background. draw(c) receives a context in film px. alpha fades the whole sheet. */
  let celCv = null, streakP = null;
  function streakTile() {
    const S = 512, cv = canvas(S, S), x = cv.getContext('2d'), im = x.createImageData(S, S), d = im.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const v = n2p(i * 4 / S, j * 17 / S, 41, 4, 17) * .6 + n2p(i * 11 / S, j * 46 / S, 42, 11, 46) * .4, k = (j * S + i) * 4, f = h2(i * 3 + 2, j * 5 + 1);
      if (v > 0) { d[k] = 255; d[k + 1] = 250; d[k + 2] = 240; d[k + 3] = v * 15 + f * 4; } else { d[k] = 52; d[k + 1] = 44; d[k + 2] = 70; d[k + 3] = -v * 13 + f * 5; }
    }
    x.putImageData(im, 0, 0); return cv;
  }
  function cels(ctx, draw, alpha) {
    const tr = ctx.getTransform(), k = tr.a, w = Math.round(PEL.W * k), h = Math.round(PEL.H * k);
    if (!celCv) celCv = canvas(4, 4);
    if (celCv.width !== w || celCv.height !== h) { celCv.width = w; celCv.height = h; }
    const c = celCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, k, 0, 0);
    const w0 = K.warp; K.warp = K.warpCel;
    try { draw(c); } finally { K.warp = w0; }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop';
    if (!streakP) streakP = c.createPattern(streakTile(), 'repeat');
    c.fillStyle = streakP; c.fillRect(0, 0, PEL.W, PEL.H); c.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (alpha != null) ctx.globalAlpha = alpha; ctx.drawImage(celCv, 0, 0); ctx.restore();
  }

  /* out of focus. Halve the picture n times, then double it back: every step is a smooth resample, so the
     result is a true soft blur with no blocky enlargement. */
  const pyrCv = [];
  function pyramid(src, sw, sh, n, reuse) {       // returns a canvas of size sw x sh holding src blurred by 2^n
    let cur = src, w = sw, h = sh; const chain = [];
    for (let i = 0; i < n; i++) {
      const nw = Math.max(2, Math.ceil(w / 2)), nh = Math.max(2, Math.ceil(h / 2));
      let c = reuse ? (pyrCv[i] || (pyrCv[i] = canvas(4, 4))) : canvas(nw, nh);
      if (c.width !== nw || c.height !== nh) { c.width = nw; c.height = nh; }
      const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, nw, nh); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, w, h, 0, 0, nw, nh);
      chain.push([c, nw, nh]); cur = c; w = nw; h = nh;
    }
    for (let i = n - 2; i >= 0; i--) {             // back up, one doubling at a time
      const c = chain[i][0], x = c.getContext('2d'); x.clearRect(0, 0, chain[i][1], chain[i][2]); x.drawImage(cur, 0, 0, w, h, 0, 0, chain[i][1], chain[i][2]); cur = c; w = chain[i][1]; h = chain[i][2];
    }
    return [cur, w, h];
  }
  let softCv = null;
  // soft(ctx, amount, draw): draw(c) paints in film px; the result is laid down blurred by about `amount` px-widths
  function soft(ctx, amount, draw) {
    if (amount <= 1.02) { draw(ctx); return; }
    const base = Math.min(amount, 2), w = Math.ceil(PEL.W / base), h = Math.ceil(PEL.H / base);
    if (!softCv) softCv = canvas(4, 4);
    if (softCv.width !== w || softCv.height !== h) { softCv.width = w; softCv.height = h; }
    const s = softCv.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.globalAlpha = 1; s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, w, h); s.setTransform(1 / base, 0, 0, 1 / base, 0, 0);
    draw(s);
    const n = Math.max(0, Math.round(Math.log2(amount / base))), r = n > 0 ? pyramid(softCv, w, h, n, true) : [softCv, w, h];
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(r[0], 0, 0, r[1], r[2], 0, 0, PEL.W, PEL.H); ctx.restore();
  }
  // a half-size, out-of-focus copy of a painted layer (amount = blur strength, about 4 to 16)
  function softCopy(src, amount) {
    const n = Math.max(1, Math.round(Math.log2(amount))), r = pyramid(src, src.width, src.height, n, false);
    return r[0];
  }

  /* ---------- hand lettering: a stroke alphabet written for this film ----------
     grid: baseline y=0, x-height 4, ascender 7, descender -2.6. '~' = curved stroke. */
  const GL = {
    a: [3.7, '~3,3.3 2,4 .9,3.4 .4,2 .9,.5 1.9,0 3,1|3,4 3,.8 3.5,0'],
    b: [3.5, '.5,7 .5,0|~.5,2.8 1.5,4 2.6,3.6 3.1,2 2.6,.5 1.5,0 .5,1'],
    c: [3.1, '~2.9,3.2 1.9,4 .9,3.5 .4,2 .9,.5 1.9,0 2.9,.8'],
    d: [3.7, '~3,3 2,4 .9,3.4 .4,2 .9,.5 1.9,0 3,1|3,7 3,.7 3.5,0'],
    e: [3.3, '~.5,2.1 2.9,2.3 2.6,3.5 1.7,4 .8,3.4 .4,2 .9,.5 1.9,0 3,.8'],
    f: [2.5, '~2.4,6.6 1.7,7 1.1,6.3 1,5 1,0|.2,4 2.1,4'],
    g: [3.7, '~3,3.2 2,4 .9,3.4 .4,2.2 .9,.9 1.9,.5 3,1.4|~3,4 3,-1 2.5,-2.3 1.4,-2.6 .5,-2'],
    h: [3.5, '.5,7 .5,0|~.5,2.6 1.5,3.9 2.5,3.7 2.9,2.6 2.9,0'],
    i: [1.3, '.6,4 .6,0|.6,5.6 .7,5.75'],
    j: [1.7, '~1,4 1,-1.2 .7,-2.3 0,-2.5|1,5.6 1.1,5.75'],
    k: [3.2, '.5,7 .5,0|2.8,4 .5,1.6|1.4,2.4 3,0'],
    l: [1.4, '~.6,7 .6,.8 1,0'],
    m: [5.1, '.5,4 .5,0|~.5,2.8 1.4,3.9 2.2,3.6 2.5,2.6 2.5,0|~2.5,2.8 3.4,3.9 4.2,3.6 4.5,2.6 4.5,0'],
    n: [3.5, '.5,4 .5,0|~.5,2.7 1.5,3.9 2.5,3.7 2.9,2.6 2.9,0'],
    o: [3.5, '~1.7,4 .8,3.5 .4,2 .8,.5 1.7,0 2.6,.5 3,2 2.6,3.5 1.7,4 1.2,3.8'],
    p: [3.5, '.5,4 .5,-2.6|~.5,2.8 1.5,4 2.6,3.6 3.1,2 2.6,.5 1.5,0 .5,1'],
    q: [3.7, '~3,3 2,4 .9,3.4 .4,2 .9,.5 1.9,0 3,1|3,4 3,-2.6'],
    r: [2.7, '.5,4 .5,0|~.5,2.6 1.3,3.8 2.4,3.8'],
    s: [2.9, '~2.5,3.4 1.6,4 .7,3.5 .7,2.6 1.5,2 2.3,1.4 2.3,.5 1.4,0 .4,.6'],
    t: [2.5, '~1,6.2 1,.9 1.5,0 2.2,.3|.1,4 2.1,4'],
    u: [3.5, '~.5,4 .5,1.3 1,.2 1.9,.1 2.9,1.2|2.9,4 2.9,0'],
    v: [3.2, '.3,4 1.6,0 2.9,4'],
    w: [4.7, '.3,4 1.3,0 2.3,3.4 3.3,0 4.3,4'],
    x: [3.1, '.4,4 2.7,0|2.7,4 .4,0'],
    y: [3.2, '.3,4 1.7,.3|~3,4 1.4,-1.2 .8,-2.3 .1,-2.4'],
    z: [3.1, '.4,4 2.7,4 .4,0 2.8,0'],
    '0': [3.5, '~1.7,6 .8,5.2 .4,3 .8,.8 1.7,0 2.6,.8 3,3 2.6,5.2 1.7,6 1.3,5.8'],
    '1': [2.4, '.6,4.8 1.6,6 1.6,0'],
    '2': [3.4, '~.5,4.8 1.2,5.9 2.3,5.8 2.8,4.6 2,3 .4,0|.4,0 3,0'],
    '3': [3.3, '~.5,5.2 1.4,6 2.5,5.5 2.6,4.2 1.5,3.2|~1.5,3.2 2.7,2.6 2.9,1.2 2,.1 .4,.6'],
    '4': [3.5, '2.3,6 .3,1.8 3.2,1.8|2.3,6 2.3,0'],
    '5': [3.3, '2.8,6 .8,6 .6,3.4|~.6,3.4 1.7,3.9 2.8,3 2.9,1.4 1.9,.1 .4,.5'],
    '6': [3.4, '~2.7,5.6 1.7,6 .8,4.8 .4,2.4 .9,.5 1.8,0 2.8,.8 2.9,2.2 2,3.3 .9,2.9 .5,2'],
    '7': [3.3, '.4,6 3,6 1.3,0'],
    '8': [3.4, '~1.7,3.2 .7,4.2 .9,5.5 1.7,6 2.5,5.5 2.7,4.2 1.7,3.2 .5,1.9 .7,.5 1.7,0 2.7,.5 2.9,1.9 1.7,3.2'],
    '9': [3.4, '~2.8,3.8 2,2.9 .9,3 .4,4.3 1,5.6 1.9,6 2.8,5.3 2.9,3.2 2.4,1 1.3,0 .5,.4'],
    '.': [1.4, '.5,.0 .8,.1 .75,.45 .5,.4 .55,.1'], ',': [1.3, '.7,.4 .4,-.9'], ':': [1.3, '.6,.1 .7,.3|.6,3 .7,3.2'], '-': [2.6, '.4,2 2.2,2.05'],
    "'": [1.1, '.6,7 .5,5.6'], '!': [1.3, '.6,7 .6,2|.6,.1 .7,.3'], '/': [2.6, '2.2,7 .3,-.6'], ' ': [2.1, '']
  };
  for (const k in GL) GL[k][1] = GL[k][1] ? GL[k][1].split('|').map(s => { const cv = s.charAt(0) === '~'; const p = (cv ? s.slice(1) : s).split(' ').map(q => q.split(',').map(Number)); return cv ? crom(p, 6) : p; }) : [];
  function textWidth(str, size) { let w = 0; for (const ch of str.toLowerCase()) w += (GL[ch] || GL[' '])[0]; return w * size / 7; }
  /* text(ctx, 'fable 5.2', x, y, size, o): x,y = left end of the baseline, size = ascender height in px.
     o: { col, w, seed, slant, prog (0..1 write-on), M (matrix: text laid out in that space), align:'c', still } */
  function text(ctx, str, x, y, size, o) {
    o = o || {}; const u = size / 7, seed = o.seed | 0, sl = o.slant == null ? .1 : o.slant; str = str.toLowerCase();
    if (o.align === 'c') x -= textWidth(str, size) / 2;
    let total = 0; if (o.prog != null) for (const ch of str) for (const st of (GL[ch] || GL[' '])[1]) total += plen(st) + 1.5;
    let done = 0, pen = x, idx = 0; const lim = o.prog == null ? 1e9 : o.prog * total;
    for (const ch of str) {
      const g = GL[ch] || GL[' ']; idx++;
      const jy = (h2(seed + idx * 3, 1) - .5) * u * .5, jr = (h2(seed + idx * 3, 2) - .5) * .07, js = 1 + (h2(seed + idx * 3, 3) - .5) * .1;
      for (let k = 0; k < g[1].length; k++) {
        const st = g[1][k], l = plen(st) + 1.5; if (done >= lim) return; let pts = st;
        if (done + l > lim) { const f = (lim - done) / l; pts = st.slice(0, Math.max(2, Math.ceil(st.length * f))); }
        done += l;
        const c = Math.cos(jr), s = Math.sin(jr);
        let Q = pts.map(p => { const gx = (p[0] + p[1] * sl) * u * js, gy = -p[1] * u * js; return [pen + gx * c - gy * s, y + jy + gx * s + gy * c]; });
        if (o.M) Q = M.pts(o.M, Q);
        line(ctx, Q, { w: o.w == null ? Math.max(1.2, size * .075) : o.w, col: o.col, seed: seed + idx * 17 + k, wob: o.wob == null ? .5 : o.wob, over: .6, t0: .1, t1: .16, still: o.still, a: o.a, step: 2.5 });
      }
      pen += g[0] * u;
    }
  }

  /* ---------- colour script: grades ----------
     A grade is the light of a shot applied to the model-sheet colours. */
  const GRADES = {
    neutral: { mul: [1, 1, 1], sat: 1, ble: 0 },
    dawn:    { mul: [.60, .70, .93], sat: .72, ble: 0 },       // cold blue pre-dawn
    dawn2:   { mul: [.78, .80, .92], sat: .82, ble: 0 },       // first warmth on the wall
    gold:    { mul: [1.05, .95, .78], sat: 1.06, ble: 0 },     // golden hour on the road
    bleach:  { mul: [1.02, 1.0, .96], sat: .5, ble: .2 },      // the fall: colour drains (cels keep a little more than the paintings, so the figures still read)
    dusk:    { mul: [1.0, .925, .9], sat: .94, ble: .03 },     // the touch: warmth comes back
    rose:    { mul: [.96, .85, .9], sat: .95, ble: 0 }         // ending: deep rose and violet (he stays a white bird in pink light)
  };
  function gradeMix(a, b, t) { a = typeof a === 'string' ? GRADES[a] : a; b = typeof b === 'string' ? GRADES[b] : b; return { mul: [lerp(a.mul[0], b.mul[0], t), lerp(a.mul[1], b.mul[1], t), lerp(a.mul[2], b.mul[2], t)], sat: lerp(a.sat, b.sat, t), ble: lerp(a.ble, b.ble, t) }; }
  function setGrade(g) { K.grade = typeof g === 'string' ? GRADES[g] : g; }
  // graded(colour, pure): pure colours (the scarf) keep their saturation whatever the light does
  function graded(c, pure) {
    c = rgb(c); const g = K.grade || GRADES.neutral, m = g.mul;
    let r = c[0] * (pure ? lerp(1, m[0], .45) : m[0]), gg = c[1] * (pure ? lerp(1, m[1], .45) : m[1]), b = c[2] * (pure ? lerp(1, m[2], .45) : m[2]);
    if (!pure) { const L = .3 * r + .59 * gg + .11 * b, s = g.sat; r = L + (r - L) * s; gg = L + (gg - L) * s; b = L + (b - L) * s; r += (248 - r) * g.ble; gg += (244 - gg) * g.ble; b += (236 - b) * g.ble; }
    return [clamp(r, 0, 255), clamp(gg, 0, 255), clamp(b, 0, 255)];
  }
  /* model-sheet colours. The scarf is the only saturated red in the film: nothing else may sit
     between hue 345 and 15 degrees with saturation above 45%. */
  const PAL = {
    feather: '#f4eee3', featherSh: '#c6c5d3', featherDk: '#9ea0b8',
    bill: '#efc48d', billSh: '#cf9a6c', pouch: '#f3d2a2', pouchSh: '#d8a878', nail: '#c98f5e',
    skin: '#e9bda6', skinSh: '#cf9c8a',
    iris: '#b8843a', irisDk: '#7c5524', pupil: '#2b2523', eyeWhite: '#f6f1e8',
    leg: '#d79b55', legSh: '#b47a45',
    scarf: '#d9261c', scarfSh: '#a31715',
    frame: '#4f7f86', frameSh: '#38606a', tyre: '#403e46', rim: '#b9bcc2', metal: '#8f949c', metalSh: '#666a74',
    leather: '#8c6b4d', leatherSh: '#6a4f3a', bag: '#b9aa8b', bagSh: '#93856d', tag: '#efe6d0',
    ink: '#3a312f', blue: '#7696cd'
  };
  K.c = function (name) { return graded(PAL[name] || name, name === 'scarf' || name === 'scarfSh'); };
  K.inkC = function () { return graded(PAL.ink); };
  K.blueC = function () { return graded(PAL.blue); };

  Object.assign(K, { warpXY, warpPts, line, rough, fill, cel, cels, trace, wobbly, brush, wash, dab, softBlob, grain, grainTile, soft, softCopy, text, textWidth, canvas, pat, setGrade, gradeMix, graded, GRADES, PAL });
  Object.assign(PEL, { K, M, E, key, clamp, sat, lerp, smooth, h1, h2, rng, n1, n2, n2p, fbm1, fbm2, resample, crom, bez, arc, plen, bbox, rgb, css, mix, tone, lum, TAU });
})();
