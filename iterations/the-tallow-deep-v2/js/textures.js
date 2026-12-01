import { TAU, clamp, lerp, smooth, angDiff, hashStr, RNG } from './core.js';

/* =====================================================================
   PROCEDURAL TEXTURES
   Every surface is painted at startup into a 2D texture array
   (albedo + normal/gloss). Alpha encodes cutout (<0.5) and emission.
   ===================================================================== */
const TS = 128;                 // texture size
const TL = {};                  // layer name -> index
const W_OUT = [0, 0, 0];

function ihash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const x0 = ((xi % px) + px) % px, y0 = ((yi % py) + py) % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = ihash(x0, y0, s), b = ihash(x1, y0, s), c = ihash(x0, y1, s), d = ihash(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// tileable fractal noise on the unit square; fx/fy = lattice cells across the tile
function fbm(u, v, fx, oct, s, fy = fx, gain = 0.5) {
  let sum = 0, amp = 1, norm = 0, a = fx, b = fy;
  for (let o = 0; o < oct; o++) { sum += amp * vnoise(u * a, v * b, a, b, s + o * 131); norm += amp; amp *= gain; a *= 2; b *= 2; }
  return sum / norm;
}
function worley(u, v, n, s) {
  const px = u * n, py = v * n, xi = Math.floor(px), yi = Math.floor(py);
  let f1 = 9, f2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j, wx = ((cx % n) + n) % n, wy = ((cy % n) + n) % n;
    const fx = cx + 0.1 + 0.8 * ihash(wx, wy, s), fy = cy + 0.1 + 0.8 * ihash(wx, wy, s + 77);
    const dx = fx - px, dy = fy - py, d = Math.sqrt(dx * dx + dy * dy);
    if (d < f1) { f2 = f1; f1 = d; id = wy * n + wx; } else if (d < f2) f2 = d;
  }
  W_OUT[0] = f1; W_OUT[1] = f2; W_OUT[2] = id; return W_OUT;
}

function newLayer() { const n = TS * TS; return { c: new Float32Array(n * 3), a: new Float32Array(n).fill(1), h: new Float32Array(n).fill(0.5), g: new Float32Array(n).fill(0.06), bump: 5 }; }
function px(t, i, r, g, b) { t.c[i * 3] = r; t.c[i * 3 + 1] = g; t.c[i * 3 + 2] = b; }
function each(t, fn) { for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) fn(x, y, x / TS, y / TS, y * TS + x); }
function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

// random-walk cracks carved into height/color
function cracks(t, n, seed, depth = 0.35, dark = 0.55) {
  const r = new RNG(seed);
  for (let k = 0; k < n; k++) {
    let x = r.range(0, TS), y = r.range(0, TS), a = r.range(0, TAU); const len = r.int(12, 40);
    for (let s = 0; s < len; s++) {
      a += r.range(-0.6, 0.6); x += Math.cos(a); y += Math.sin(a);
      const xi = ((Math.floor(x) % TS) + TS) % TS, yi = ((Math.floor(y) % TS) + TS) % TS, i = yi * TS + xi;
      t.h[i] = Math.max(0, t.h[i] - depth); t.c[i * 3] *= dark; t.c[i * 3 + 1] *= dark; t.c[i * 3 + 2] *= dark;
      if (r.chance(0.08)) { a += r.range(-1.2, 1.2); }
    }
  }
}

/* ---- Painters ---- */
function blockSample(x, y, rows, cols, seed, mw) {
  const rh = TS / rows, bw = TS / cols;
  const row = Math.floor(y / rh);
  const off = ((row % 2) * 0.5 + ihash(row, 3, seed) * 0.25) * bw;
  let bx = (x + off) % TS; if (bx < 0) bx += TS;
  const col = Math.floor(bx / bw);
  const lx = bx - col * bw, ly = y - row * rh;
  const jag = (vnoise(x / 5, y / 5, TS / 5, TS / 5, seed + 3) - 0.5) * 2.4;
  const edge = Math.min(lx, bw - lx, ly, rh - ly) + jag;
  return { edge, id: row * 37 + col + 1, mortar: edge < mw };
}
function paintBlocks(t, o) {
  const { rows = 6, cols = 2, base = [0.42, 0.39, 0.34], mortar = [0.13, 0.12, 0.1], seed = 1, mw = 1.3, grime = 0.55, varc = 0.5 } = o;
  each(t, (x, y, u, v, i) => {
    const b = blockSample(x, y, rows, cols, seed, mw);
    const n1 = fbm(u, v, 8, 4, seed + 5), n2 = fbm(u, v, 3, 4, seed + 9), n3 = fbm(u, v, 32, 2, seed + 11);
    const h0 = ihash(b.id, 1, seed), h1 = ihash(b.id, 2, seed);
    if (b.mortar) {
      t.h[i] = 0.12 + n1 * 0.1;
      const k = 0.7 + n1 * 0.5; px(t, i, mortar[0] * k, mortar[1] * k, mortar[2] * k);
    } else {
      const bev = smooth(0, 3.2, b.edge - mw);
      t.h[i] = 0.4 + bev * 0.34 + (n1 - 0.5) * 0.28 + (n3 - 0.5) * 0.08 + h0 * 0.08;
      const k = (0.72 + h0 * varc) * (0.78 + n1 * 0.42) * (0.92 + n3 * 0.16);
      const tint = (h1 - 0.5) * 0.08;
      let r = base[0] * k + tint, g = base[1] * k, bb = base[2] * k - tint * 0.5;
      const st = smooth(0.48, 0.78, n2) * grime; r *= 1 - st * 0.5; g *= 1 - st * 0.48; bb *= 1 - st * 0.42;
      const edgeDark = 0.75 + 0.25 * bev; px(t, i, r * edgeDark, g * edgeDark, bb * edgeDark);
    }
    t.g[i] = 0.05 + smooth(0.55, 0.8, n2) * 0.25;
  });
}
function paintPlaster(t, seed) {
  const tmp = newLayer(); paintBlocks(tmp, { rows: 8, cols: 3, base: [0.46, 0.36, 0.29], seed: seed + 1, grime: 0.3 });
  each(t, (x, y, u, v, i) => {
    const peel = fbm(u, v, 3, 5, seed); const n = fbm(u, v, 10, 3, seed + 4); const big = fbm(u, v, 2, 3, seed + 8);
    const streak = fbm(u, v, 22, 3, seed + 12, 2);
    const m = smooth(0.6, 0.63, peel);
    let base = mixc([0.47, 0.47, 0.39], [0.38, 0.4, 0.32], big);
    let k = 0.82 + n * 0.3; base = [base[0] * k, base[1] * k, base[2] * k];
    const s = smooth(0.52, 0.8, streak) * 0.45 * (0.4 + big);
    base = [base[0] * (1 - s * 0.8), base[1] * (1 - s * 0.75), base[2] * (1 - s * 0.9)];
    const lip = smooth(0.56, 0.6, peel) * (1 - m);
    const c = mixc(base, [tmp.c[i * 3], tmp.c[i * 3 + 1], tmp.c[i * 3 + 2]], m);
    const d = 1 - lip * 0.35; px(t, i, c[0] * d, c[1] * d, c[2] * d);
    t.h[i] = m > 0.5 ? tmp.h[i] * 0.55 : 0.68 + n * 0.08 + lip * 0.1;
    t.g[i] = 0.05 + s * 0.2;
  });
  cracks(t, 5, seed + 20, 0.25, 0.6);
}
function paintPlanks(t, o) {
  const { n = 6, base = [0.36, 0.24, 0.15], seed = 3, gap = 1.3, dirt = 0.5 } = o;
  const ph = TS / n;
  each(t, (x, y, u, v, i) => {
    const p = Math.floor(y / ph), ly = y - p * ph;
    const joint = ihash(p, 9, seed) * TS; let dj = Math.abs(((x - joint) % TS + TS) % TS); dj = Math.min(dj, TS - dj);
    const hp = ihash(p, 4, seed);
    const grain = fbm(u + hp, v, 2, 4, seed + p, 48);
    const rings = 0.5 + 0.5 * Math.sin((grain * 14 + hp * 20) * 1.0);
    const n = fbm(u, v, 12, 3, seed + 7);
    const k = (0.7 + hp * 0.45) * (0.72 + rings * 0.35) * (0.85 + n * 0.25);
    let c = [base[0] * k, base[1] * k, base[2] * k];
    const dz = fbm(u, v, 3, 4, seed + 19); const st = smooth(0.5, 0.8, dz) * dirt; c = c.map(q => q * (1 - st * 0.55));
    const e = Math.min(ly, ph - ly), isGap = e < gap || dj < 0.8;
    t.h[i] = isGap ? 0.1 : 0.62 + rings * 0.08 + smooth(0, 2.5, e) * 0.15 - (1 - smooth(0, 1.5, dj)) * 0.3;
    if (isGap) c = [0.04, 0.03, 0.02];
    // nails
    if (Math.abs(dj - 3.5) < 1.1 && Math.abs(ly - ph / 2) < 1.1) { c = [0.12, 0.11, 0.1]; t.h[i] = 0.8; }
    px(t, i, c[0], c[1], c[2]); t.g[i] = 0.1 + rings * 0.08 - st * 0.08;
  });
}
function paintFlag(t, o) {
  const { n = 5, base = [0.38, 0.37, 0.35], seed = 4, moss = 0, grout = [0.08, 0.075, 0.07] } = o;
  each(t, (x, y, u, v, i) => {
    const w = worley(u, v, n, seed); const e = w[1] - w[0], id = w[2];
    const nz = fbm(u, v, 9, 4, seed + 3), big = fbm(u, v, 3, 3, seed + 6);
    const h0 = ihash(id, 5, seed);
    const edge = e + (nz - 0.5) * 0.06;
    let c, hh;
    if (edge < 0.05) { c = grout.map(q => q * (0.8 + nz * 0.4)); hh = 0.05 + nz * 0.1; }
    else {
      const k = (0.72 + h0 * 0.42) * (0.8 + nz * 0.35);
      c = [base[0] * k + (h0 - 0.5) * 0.04, base[1] * k, base[2] * k - (h0 - 0.5) * 0.03];
      hh = 0.45 + smooth(0.05, 0.14, edge) * 0.3 + (nz - 0.5) * 0.25;
    }
    const st = smooth(0.55, 0.8, big) * 0.5; c = c.map(q => q * (1 - st * 0.6));
    if (moss > 0) {
      const mm = smooth(0.55, 0.7, fbm(u, v, 5, 5, seed + 30)) * moss;
      c = mixc(c, [0.14 * (0.7 + nz), 0.2 * (0.7 + nz), 0.08], mm * (edge < 0.08 ? 1 : 0.7)); hh += mm * 0.1;
    }
    px(t, i, c[0], c[1], c[2]); t.h[i] = hh; t.g[i] = 0.08 + st * 0.5 + moss * 0.15;
  });
  cracks(t, 4, seed + 40, 0.3, 0.5);
}
function paintCeilWood(t, seed) {
  paintPlanks(t, { n: 8, base: [0.22, 0.16, 0.11], seed, dirt: 0.8 });
  each(t, (x, y, u, v, i) => {
    const bx = Math.min(x, TS - x); // beam centered at tile edge
    if (bx < 14) {
      const n = fbm(u, v, 4, 4, seed + 50, 30); const k = 0.6 + n * 0.5;
      px(t, i, 0.2 * k, 0.13 * k, 0.08 * k); t.h[i] = 0.9 - (bx > 11 ? (bx - 11) * 0.15 : 0) + n * 0.05; t.g[i] = 0.05;
    }
  });
}
function sdEllipse(x, y, rx, ry) { return (Math.hypot(x / rx, y / ry) - 1) * Math.min(rx, ry); }
function paintBoneWall(t, seed) {
  each(t, (x, y, u, v, i) => {
    const nz = fbm(u, v, 12, 3, seed), gr = fbm(u, v, 4, 4, seed + 3);
    let hh = 0.02, c = [0.05, 0.04, 0.03], inBone = false, socket = false;
    const band = Math.floor(y / 32), ly = y % 32;
    if (band % 2 === 0) { // skull row
      const off = band === 2 ? 16 : 0;
      let lx = ((x - off) % 32 + 32) % 32 - 16, sy = ly - 15;
      const sid = Math.floor(((x - off) % TS + TS) % TS / 32) + band * 5;
      const tilt = (ihash(sid, 1, seed) - 0.5) * 0.3; const cs = Math.cos(tilt), sn = Math.sin(tilt);
      const qx = lx * cs - sy * sn, qy = lx * sn + sy * cs;
      const cran = sdEllipse(qx, qy + 2.5, 12.5, 11);
      const jaw = Math.max(Math.abs(qx) - 7.5, Math.abs(qy - 8) - 4.2);
      const d = Math.min(cran, jaw);
      if (d < 0) {
        inBone = true;
        const dome = Math.sqrt(Math.max(0, 1 - (qx * qx) / 170 - ((qy + 2) * (qy + 2)) / 150));
        hh = 0.35 + dome * 0.55;
        const eyeL = sdEllipse(qx + 5, qy - 0.8, 3.9, 3.3), eyeR = sdEllipse(qx - 5, qy - 0.8, 3.9, 3.3);
        const nose = Math.max(Math.abs(qx) * 1.4 + (qy - 4.2) * 0.6 - 1.6, -(qy - 3));
        if (eyeL < 0 || eyeR < 0) { socket = true; hh = 0.12 + Math.min(-eyeL, -eyeR, 0) * 0; }
        if (nose < 0 && qy > 3 && qy < 7.6) { socket = true; hh = 0.18; }
        if (qy > 8.4 && qy < 11.5 && Math.abs(qx) < 6.5 && (Math.floor(qx + 20) % 2 === 0)) { hh = 0.3; socket = true; }
        if (qy > 7.8 && qy < 8.6 && Math.abs(qx) < 7) { hh -= 0.15; }
      }
    } else { // bone ends
      const r = 6.8, rowOff = (ly < 16 ? 0 : 8), cy = ly < 16 ? 8 : 24;
      let lx = ((x - rowOff) % 16 + 16) % 16 - 8; const ly2 = ly - cy;
      const d1 = Math.hypot(lx - 2.4, ly2) - 4.5, d2 = Math.hypot(lx + 2.4, ly2) - 4.5;
      const d = Math.min(d1, d2, Math.hypot(lx, ly2) - r + 2.4);
      if (d < 0) { inBone = true; hh = 0.4 + Math.min(1, -d / 3) * 0.4; if (Math.hypot(lx, ly2) < 1.4) { hh = 0.3; socket = true; } }
    }
    if (inBone) {
      const k = 0.72 + nz * 0.4, ao = 0.55 + hh * 0.5;
      c = [0.78 * k * ao, 0.71 * k * ao, 0.57 * k * ao];
      const g = smooth(0.45, 0.75, gr) * 0.55; c = [c[0] * (1 - g * 0.5), c[1] * (1 - g * 0.55), c[2] * (1 - g * 0.65)];
      if (socket) c = c.map(q => q * 0.18);
    }
    px(t, i, c[0], c[1], c[2]); t.h[i] = hh + (nz - 0.5) * 0.06; t.g[i] = inBone ? 0.12 : 0.02;
  });
  t.bump = 4;
}
function paintDirt(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 6, 5, seed), w = worley(u, v, 14, seed + 2);
    let c = mixc([0.2, 0.15, 0.1], [0.3, 0.24, 0.17], n), hh = 0.4 + n * 0.25;
    if (w[0] < 0.23) { const k = 0.5 + ihash(w[2], 1, seed) * 0.5; c = [0.32 * k, 0.3 * k, 0.27 * k]; hh = 0.65 + (0.23 - w[0]) * 1.2; }
    px(t, i, c[0], c[1], c[2]); t.h[i] = hh; t.g[i] = 0.03;
  });
}
function paintFlesh(t, seed) {
  each(t, (x, y, u, v, i) => {
    const w = worley(u, v, 5, seed); const bul = 1 - Math.min(1, w[0] * 1.4);
    const w2 = worley(u, v, 11, seed + 5); const vein = 1 - smooth(0.0, 0.07, w2[1] - w2[0]);
    const n = fbm(u, v, 8, 4, seed + 9);
    let c = mixc([0.3, 0.06, 0.07], [0.62, 0.22, 0.2], bul * 0.8 + n * 0.3);
    c = mixc(c, [0.2, 0.04, 0.12], vein * 0.8);
    const pus = w[0] < 0.06 && ihash(w[2], 3, seed) > 0.6;
    if (pus) c = [0.75, 0.62, 0.35];
    px(t, i, c[0], c[1], c[2]); t.h[i] = bul * 0.7 + vein * 0.15 + n * 0.15 + (pus ? 0.2 : 0); t.g[i] = 0.35 + bul * 0.35;
  });
  t.bump = 4;
}
function paintTallowFloor(t, seed) {
  each(t, (x, y, u, v, i) => {
    const pool = fbm(u, v, 3, 5, seed), n = fbm(u, v, 10, 4, seed + 3), fine = fbm(u, v, 32, 2, seed + 4);
    const soot = smooth(0.58, 0.82, fbm(u, v, 2, 4, seed + 8));
    // stepped plateaus like layers of poured, cooled wax
    const lv = pool * 5, step = Math.floor(lv), fr = lv - step, edge = smooth(0.78, 0.98, fr);
    const hgt = (step + smooth(0.0, 0.22, fr)) / 5;
    let c = mixc([0.5, 0.43, 0.29], [0.84, 0.77, 0.58], hgt * 0.8 + n * 0.25);
    c = c.map(q => q * (0.9 + fine * 0.15) * (1 - edge * 0.25));
    c = mixc(c, [0.12, 0.09, 0.06], soot * 0.65);
    const w = worley(u, v, 9, seed + 11); if (w[0] < 0.07 && ihash(w[2], 2, seed) > 0.7) c = [0.62, 0.58, 0.5];
    px(t, i, c[0], c[1], c[2]); t.h[i] = hgt * 0.8 + n * 0.1 - edge * 0.05; t.g[i] = 0.35 + (1 - soot) * 0.25;
  });
  t.bump = 3;
}
function paintDoor(t, seed) {
  each(t, (x, y, u, v, i) => {
    const pl = Math.floor(u * 4), lx = u * 4 - pl, hp = ihash(pl, 2, seed);
    const grain = fbm(u + hp, v, 30, 4, seed + pl, 2);
    const rings = 0.5 + 0.5 * Math.sin(grain * 16);
    const k = (0.65 + hp * 0.3) * (0.75 + rings * 0.3);
    let c = [0.3 * k, 0.2 * k, 0.12 * k], hh = 0.6 + rings * 0.06;
    const e = Math.min(lx, 1 - lx) * 32; if (e < 1) { c = [0.05, 0.035, 0.02]; hh = 0.2; }
    const bandA = Math.abs(v - 0.18) < 0.045, bandB = Math.abs(v - 0.82) < 0.045;
    if (bandA || bandB) {
      const n = fbm(u, v, 20, 3, seed + 70); c = [0.16 + n * 0.12, 0.13 + n * 0.06, 0.1 + n * 0.02]; hh = 0.85;
      const rv = (bandA ? 0.18 : 0.82); const rx = ((u * 8) % 1) - 0.5;
      if (Math.hypot(rx * 16, (v - rv) * 128) < 2.2) { c = c.map(q => q * 1.6); hh = 1; }
    }
    const lock = Math.hypot((u - 0.82) * 128, (v - 0.52) * 128);
    if (lock < 7) { c = [0.2, 0.17, 0.12]; hh = 0.9; if (Math.abs((u - 0.82) * 128) < 1.2 && Math.abs((v - 0.53) * 128) < 3) { c = [0.02, 0.02, 0.02]; hh = 0.5; } }
    px(t, i, c[0], c[1], c[2]); t.h[i] = hh; t.g[i] = (bandA || bandB) ? 0.4 : 0.08;
  });
}
function paintIron(t, seed, rustAmt = 0.6) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 8, 5, seed), r = fbm(u, v, 4, 5, seed + 3), pits = fbm(u, v, 32, 2, seed + 6);
    const rust = smooth(0.62 - rustAmt * 0.25, 0.75 - rustAmt * 0.2, r);
    let c = mixc([0.2, 0.2, 0.21], [0.32, 0.31, 0.3], n);
    c = mixc(c, mixc([0.35, 0.16, 0.07], [0.52, 0.3, 0.12], pits), rust);
    const plate = (Math.min(x % 64, 64 - x % 64) < 1.2) || (Math.min(y % 64, 64 - y % 64) < 1.2);
    let hh = 0.5 + rust * 0.12 + pits * 0.05; if (plate) { c = c.map(q => q * 0.4); hh = 0.2; }
    const rx = x % 64, ry = y % 64; for (const [a, b] of [[6, 6], [58, 6], [6, 58], [58, 58]]) if (Math.hypot(rx - a, ry - b) < 2.5) { hh = 0.9; c = c.map(q => q * 1.25); }
    px(t, i, c[0], c[1], c[2]); t.h[i] = hh; t.g[i] = 0.55 * (1 - rust) + 0.05;
  });
}
function paintCloth(t, seed, base = [0.6, 0.57, 0.49], stain = 0.6, blood = 0.35) {
  each(t, (x, y, u, v, i) => {
    const weave = (Math.sin(x * Math.PI * 0.5) * Math.sin(y * Math.PI * 0.5)) * 0.5 + 0.5;
    const fold = fbm(u, v, 3, 4, seed), n = fbm(u, v, 10, 3, seed + 2), s = fbm(u, v, 4, 5, seed + 5), b = fbm(u, v, 5, 5, seed + 9);
    const k = (0.75 + fold * 0.35) * (0.9 + weave * 0.1) * (0.9 + n * 0.15);
    let c = [base[0] * k, base[1] * k, base[2] * k];
    const st = smooth(0.58, 0.75, s) * stain; c = mixc(c, [0.42, 0.33, 0.18], st * 0.7);
    const bl = smooth(0.66, 0.72, b) * blood; c = mixc(c, [0.28, 0.03, 0.03], bl);
    px(t, i, c[0], c[1], c[2]); t.h[i] = fold * 0.7 + weave * 0.08; t.g[i] = 0.03 + bl * 0.4;
  });
  t.bump = 3;
}
function paintSkin(t, seed, base, veinCol, mottle = 0.4) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 6, 5, seed), m = fbm(u, v, 14, 3, seed + 4);
    const w = worley(u, v, 7, seed + 8); const vein = 1 - smooth(0, 0.05, w[1] - w[0]);
    const k = 0.8 + n * 0.3;
    let c = [base[0] * k, base[1] * k, base[2] * k];
    c = mixc(c, [base[0] * 0.6, base[1] * 0.55, base[2] * 0.6], smooth(0.5, 0.8, m) * mottle);
    c = mixc(c, veinCol, vein * 0.45);
    px(t, i, c[0], c[1], c[2]); t.h[i] = n * 0.5 + m * 0.2 + vein * 0.1; t.g[i] = 0.22 + n * 0.1;
  });
  t.bump = 3;
}
function paintWax(t, seed, base = [0.86, 0.79, 0.6]) {
  each(t, (x, y, u, v, i) => {
    const drip = fbm(u, v, 14, 4, seed, 2), n = fbm(u, v, 6, 4, seed + 3), soot = smooth(0.62, 0.85, fbm(u, v, 3, 4, seed + 7));
    const k = 0.78 + drip * 0.3 + n * 0.1;
    let c = [base[0] * k, base[1] * k, base[2] * k]; c = c.map(q => q * (1 - soot * 0.6));
    px(t, i, c[0], c[1], c[2]); t.h[i] = drip * 0.7 + n * 0.2; t.g[i] = 0.35 + drip * 0.2;
  });
  t.bump = 3;
}
function paintChar(t, seed) {
  each(t, (x, y, u, v, i) => {
    const w = worley(u, v, 7, seed); const crack = 1 - smooth(0, 0.05, w[1] - w[0]);
    const n = fbm(u, v, 8, 4, seed + 3), m = fbm(u, v, 3, 3, seed + 5);
    let c = [0.11 + n * 0.08, 0.095 + n * 0.06, 0.09 + n * 0.05], a = 1;
    if (crack > 0.2 && m > 0.22) { const k = smooth(0.2, 1, crack) * smooth(0.22, 0.45, m); c = mixc(c, [1.0, 0.4, 0.1], k); a = 1 - 0.45 * k; }
    px(t, i, c[0], c[1], c[2]); t.a[i] = a; t.h[i] = 0.55 + n * 0.3 - crack * 0.35; t.g[i] = 0.2;
  });
  t.bump = 4;
}
function paintBloodDecal(t, seed) {
  const r = new RNG(seed); const drops = [];
  for (let k = 0; k < 22; k++) { const a = r.range(0, TAU), d = r.range(0.22, 0.47); drops.push([0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, r.range(0.006, 0.03)]); }
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 5, 5, seed + 1);
    const d = Math.hypot(u - 0.5, v - 0.5) + (n - 0.5) * 0.28;
    let a = d < 0.27 ? 1 : 0;
    for (const [dx, dy, rr] of drops) if (Math.hypot(u - dx, v - dy) < rr) a = 1;
    const k = 0.7 + n * 0.5;
    px(t, i, 0.3 * k, 0.015, 0.02); t.a[i] = a ? 1 : 0; t.h[i] = a ? 0.55 + (0.27 - d) * 0.6 : 0.3; t.g[i] = 0.75;
  });
}
function paintBone(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 6, 5, seed), p = fbm(u, v, 40, 2, seed + 3);
    const k = 0.78 + n * 0.3; let c = [0.8 * k, 0.74 * k, 0.6 * k];
    if (p > 0.72) c = c.map(q => q * 0.7);
    px(t, i, c[0], c[1], c[2]); t.h[i] = n * 0.5 + p * 0.1; t.g[i] = 0.18;
  });
  cracks(t, 3, seed + 5, 0.25, 0.6);
}
function paintPaper(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 5, 5, seed), s = fbm(u, v, 3, 4, seed + 4);
    let c = mixc([0.78, 0.7, 0.52], [0.62, 0.52, 0.35], n * 0.6 + smooth(0.6, 0.8, s) * 0.6);
    const line = (y % 10 > 6) && x > 14 && x < 114 && y > 14 && y < 112 && (fbm(u, v, 32, 2, seed + y, 1) > 0.42);
    if (line) c = [0.18, 0.12, 0.08];
    px(t, i, c[0], c[1], c[2]); t.h[i] = n * 0.3; t.g[i] = 0.04;
  });
  t.bump = 2;
}
function paintCrate(t, seed) {
  paintPlanks(t, { n: 5, base: [0.42, 0.3, 0.18], seed, dirt: 0.4 });
  each(t, (x, y, u, v, i) => {
    const e = Math.min(x, y, TS - 1 - x, TS - 1 - y);
    const diag = Math.abs(x - y) < 8;
    if (e < 12 || diag) {
      const g = fbm(u, v, 3, 4, seed + 60, 20); const k = 0.6 + g * 0.5;
      px(t, i, 0.36 * k, 0.25 * k, 0.15 * k);
      t.h[i] = 0.85 - (e < 12 && e > 10 ? 0.3 : 0) - (diag && Math.abs(x - y) > 6 ? 0.3 : 0);
      if ((e < 12) && ((x % 42 === 6 || y % 42 === 6) && (x < 12 || y < 12 || x > 115 || y > 115))) { px(t, i, 0.1, 0.1, 0.1); t.h[i] = 1; }
    }
  });
}
function paintBars(t, seed) {
  each(t, (x, y, u, v, i) => {
    const bx = x % 32, bar = bx > 12 && bx < 20, band = Math.abs(y - 16) < 4 || Math.abs(y - 112) < 4;
    const n = fbm(u, v, 8, 4, seed); const rust = smooth(0.5, 0.7, fbm(u, v, 4, 4, seed + 2));
    let c = mixc([0.18, 0.18, 0.19], [0.4, 0.2, 0.09], rust); c = c.map(q => q * (0.75 + n * 0.5));
    if (bar) { const r = (bx - 16) / 4; t.h[i] = Math.sqrt(Math.max(0, 1 - r * r)); }
    if (band) t.h[i] = 0.9;
    t.a[i] = (bar || band) ? 1 : 0; px(t, i, c[0], c[1], c[2]); t.g[i] = 0.4 * (1 - rust);
  });
}
function paintRug(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 12, 3, seed), wear = fbm(u, v, 4, 5, seed + 3);
    const e = Math.min(x, y, TS - 1 - x, TS - 1 - y);
    let c = [0.34, 0.05, 0.06];
    if (e < 6) c = [0.18, 0.03, 0.03]; else if (e < 9) c = [0.62, 0.45, 0.16]; else if (e > 13 && e < 15) c = [0.52, 0.38, 0.14];
    const dx = Math.abs(u - 0.5), dy = Math.abs(v - 0.5);
    if (Math.abs(dx + dy - 0.22) < 0.018 || Math.abs(dx + dy - 0.12) < 0.012) c = [0.62, 0.45, 0.16];
    if (dx + dy < 0.06) c = [0.1, 0.05, 0.12];
    const k = 0.8 + n * 0.3; c = c.map(q => q * k);
    const w = smooth(0.6, 0.8, wear); c = mixc(c, [0.24, 0.18, 0.14], w * 0.7);
    px(t, i, c[0], c[1], c[2]); t.h[i] = 0.5 + n * 0.2 - w * 0.2; t.g[i] = 0.02;
  });
  t.bump = 2;
}
function paintPainting(t, seed) {
  each(t, (x, y, u, v, i) => {
    const e = Math.min(x, y, TS - 1 - x, TS - 1 - y);
    const n = fbm(u, v, 20, 3, seed);
    if (e < 11) {
      const g = fbm(u, v, 10, 3, seed + 3); const k = 0.5 + g * 0.6 + (e < 2 || (e > 7 && e < 9) ? -0.3 : 0.15);
      px(t, i, 0.5 * k, 0.37 * k, 0.15 * k); t.h[i] = e < 3 ? 0.4 : e > 8 ? 0.6 : 0.95; t.g[i] = 0.6; return;
    }
    let c = mixc([0.05, 0.045, 0.04], [0.14, 0.1, 0.07], smooth(0.9, 0.1, Math.hypot(u - 0.5, v - 0.35)));
    const fx = (x - 64) / 19, fy = (y - 58) / 27; const face = fx * fx + fy * fy;
    if (face < 1) { const sh = 0.55 + 0.45 * Math.sqrt(1 - face) - (fx > 0.2 ? 0.15 : 0); c = [0.72 * sh, 0.66 * sh, 0.56 * sh]; }
    const hair = Math.abs(x - 64) < 24 && y > 30 && y < 100 && face >= 0.9; if (hair && (Math.abs(x - 64) > 17 || y < 40)) c = [0.03, 0.025, 0.02];
    if (y > 88 && Math.abs(x - 64) < 34 + (y - 88) * 0.8 && face >= 1) c = [0.06, 0.05, 0.06];
    let a = 1;
    for (const ex of [55, 73]) { const d = Math.hypot(x - ex, y - 54); if (d < 4.6) { c = [0.01, 0.01, 0.01]; if (d < 1.3) { c = [0.9, 0.2, 0.1]; a = 0.62; } } }
    if (Math.abs(y - 74) < 1 && Math.abs(x - 64) < 6) c = [0.2, 0.05, 0.05];
    c = c.map(q => q * (0.85 + n * 0.25));
    px(t, i, c[0], c[1], c[2]); t.a[i] = a; t.h[i] = 0.5 + n * 0.1; t.g[i] = 0.3;
  });
  t.bump = 2;
}
function paintCobweb(t, seed) {
  const r = new RNG(seed); const spokes = []; for (let k = 0; k < 7; k++) spokes.push(k / 6 * Math.PI / 2 + r.range(-0.08, 0.08));
  each(t, (x, y, u, v, i) => {
    const d = Math.hypot(x, y), a = Math.atan2(y, x); let on = false;
    if (d < 124) {
      for (const s of spokes) if (Math.abs(angDiff(a, s)) * d < 0.7) on = true;
      const ring = (d + Math.sin(a * 11) * 2) % 13; if (ring < 0.9 && d > 8) on = true;
      if (fbm(u, v, 16, 2, seed) > 0.72 && d < 100) on = r.chance(0.3) || on;
    }
    px(t, i, 0.75, 0.74, 0.7); t.a[i] = on && d < 124 - fbm(u, v, 4, 2, seed + 2) * 40 ? 0.99 : 0; t.h[i] = 0.5; t.g[i] = 0.3;
  });
}
function paintStone(t, seed, base = [0.44, 0.43, 0.41]) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 6, 5, seed), vv = fbm(u, v, 3, 4, seed + 4);
    const vein = 1 - smooth(0, 0.03, Math.abs(vv - 0.5));
    const k = 0.72 + n * 0.45; let c = [base[0] * k, base[1] * k, base[2] * k]; c = c.map(q => q * (1 - vein * 0.25));
    px(t, i, c[0], c[1], c[2]); t.h[i] = n * 0.6; t.g[i] = 0.12;
  });
}
function paintBrass(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 6, 5, seed), tar = smooth(0.5, 0.8, fbm(u, v, 4, 5, seed + 2));
    let c = mixc([0.46, 0.35, 0.17], [0.16, 0.13, 0.08], tar * 0.85); c = c.map(q => q * (0.8 + n * 0.3));
    px(t, i, c[0], c[1], c[2]); t.h[i] = n * 0.3; t.g[i] = 0.75 - tar * 0.5;
  });
  t.bump = 2;
}
function paintTile(t, seed) {
  each(t, (x, y, u, v, i) => {
    const tx = Math.floor(x / 16), ty = Math.floor(y / 16), lx = x % 16, ly = y % 16;
    const id = ty * 8 + tx, hid = ihash(id, 3, seed);
    const n = fbm(u, v, 8, 4, seed + 1), gr = smooth(0.5, 0.8, fbm(u, v, 3, 5, seed + 4));
    const e = Math.min(lx, ly, 15 - lx, 15 - ly);
    let c = mixc([0.62, 0.68, 0.62], [0.7, 0.72, 0.66], hid); c = c.map(q => q * (0.85 + n * 0.2));
    let hh = 0.7;
    if (e < 1) { c = [0.2, 0.2, 0.18]; hh = 0.2; }
    if (hid < 0.06) { c = [0.1, 0.09, 0.08]; hh = 0.15; }
    c = mixc(c, [0.25, 0.2, 0.13], gr * 0.7);
    const bl = smooth(0.7, 0.74, fbm(u, v, 3, 5, seed + 9)); c = mixc(c, [0.3, 0.03, 0.03], bl * 0.9);
    px(t, i, c[0], c[1], c[2]); t.h[i] = hh + n * 0.05; t.g[i] = e < 1 ? 0.05 : 0.6 - gr * 0.4;
  });
  cracks(t, 4, seed + 11, 0.4, 0.4);
}
function paintGlow(t, seed, base, emis = 0.5) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 5, 5, seed); const k = 0.6 + n * 0.6;
    px(t, i, Math.min(1, base[0] * k), Math.min(1, base[1] * k), Math.min(1, base[2] * k)); t.a[i] = 1 - emis * 0.5 * (0.6 + n * 0.4); t.h[i] = n * 0.4; t.g[i] = 0.6;
  });
}
function paintFungus(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 6, 4, seed); const w = worley(u, v, 9, seed + 3);
    let c = [0.08 + n * 0.06, 0.08 + n * 0.05, 0.07], a = 1, hh = n * 0.4;
    if (w[0] < 0.2 && ihash(w[2], 1, seed) > 0.35) { const k = 1 - w[0] / 0.2; c = [0.25 * k + 0.1, 0.85 * k + 0.1, 0.75 * k + 0.1]; a = 1 - 0.4 * k; hh = 0.5 + k * 0.4; }
    px(t, i, c[0], c[1], c[2]); t.a[i] = a; t.h[i] = hh; t.g[i] = 0.4;
  });
}
function paintHair(t, seed) {
  each(t, (x, y, u, v, i) => {
    const s = fbm(u, v, 40, 3, seed, 2); const k = 0.4 + s * 0.8;
    px(t, i, 0.05 * k, 0.045 * k, 0.04 * k); t.h[i] = s; t.g[i] = 0.3;
  });
}
function paintSteel(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 4, 5, seed), sc = fbm(u, v, 64, 2, seed + 3, 3);
    let c = mixc([0.5, 0.51, 0.53], [0.7, 0.71, 0.72], n); if (sc > 0.7) c = c.map(q => q * 1.2);
    const rust = smooth(0.65, 0.8, fbm(u, v, 5, 4, seed + 8)); c = mixc(c, [0.35, 0.18, 0.08], rust);
    px(t, i, c[0], c[1], c[2]); t.h[i] = n * 0.2 + sc * 0.05; t.g[i] = 0.8 - rust * 0.6;
  });
  t.bump = 2;
}
function paintLeather(t, seed) {
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 16, 4, seed), w = worley(u, v, 20, seed + 1);
    const k = 0.7 + n * 0.4 - (w[1] - w[0] < 0.05 ? 0.2 : 0);
    px(t, i, 0.3 * k, 0.19 * k, 0.11 * k); t.h[i] = n * 0.5 + (w[1] - w[0]) * 0.8; t.g[i] = 0.2;
  });
  t.bump = 3;
}
function paintWriting(t, text, seed) {
  const cv = document.createElement('canvas'); cv.width = cv.height = TS; const g = cv.getContext('2d');
  const r = new RNG(seed);
  g.setTransform(0.5, 0, 0, 1, 0, 0);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('|'); const fs = lines.length > 1 ? 34 : 40;
  g.font = `bold ${fs}px Georgia, 'Times New Roman', serif`;
  const tops = [];
  lines.forEach((ln, k) => {
    const y = TS / 2 + (k - (lines.length - 1) / 2) * fs * 1.08;
    for (let j = 0; j < 3; j++) { g.save(); g.translate(r.range(-1.5, 1.5), r.range(-1, 1)); g.rotate(r.range(-0.02, 0.02)); g.fillText(ln, TS, y); g.restore(); }
    tops.push(y);
  });
  g.setTransform(1, 0, 0, 1, 0, 0);
  const img = g.getImageData(0, 0, TS, TS).data;
  // drips
  const alpha = new Float32Array(TS * TS); for (let i = 0; i < TS * TS; i++) alpha[i] = img[i * 4 + 3] / 255;
  for (let k = 0; k < 26; k++) {
    let x = r.int(8, TS - 8), ys = -1;
    for (let y = TS - 1; y >= 0; y--) if (alpha[y * TS + x] > 0.5) { ys = y; break; }
    if (ys < 0) continue;
    const len = r.int(5, 30), w = r.chance(0.3) ? 2 : 1;
    for (let y = ys; y < Math.min(TS, ys + len); y++) for (let q = 0; q < w; q++) alpha[y * TS + Math.min(TS - 1, x + q)] = 1;
    if (ys + len < TS) alpha[(ys + len) * TS + x] = 1;
  }
  each(t, (x, y, u, v, i) => {
    const n = fbm(u, v, 12, 3, seed + 1);
    px(t, i, 0.34 * (0.6 + n * 0.6), 0.02, 0.02); t.a[i] = alpha[i] > 0.45 ? 1 : 0; t.h[i] = alpha[i] * 0.6; t.g[i] = 0.55;
  });
  t.bump = 2;
}

/* The ordered list of texture layers */
const WRITINGS = ['TURN BACK', "DON'T LOOK|AWAY", 'THE LIGHT|HURTS THEM', 'WHEN THE BELL|TOLLS, RUN', 'MAREN|WAS HERE', 'IT DRINKS|THE LIGHT', 'WE ARE|THE WICK', 'KEEP IT LIT'];
const TEX_LIST = [
  ['BRICK', t => { paintBlocks(t, { rows: 6, cols: 2, base: [0.43, 0.4, 0.35], seed: 11 }); cracks(t, 4, 12); }],
  ['PLASTER', t => paintPlaster(t, 21)],
  ['WOOD', t => paintPlanks(t, { n: 6, base: [0.36, 0.25, 0.16], seed: 31 })],
  ['FLAG', t => paintFlag(t, { n: 4, seed: 41 })],
  ['CEILWOOD', t => paintCeilWood(t, 51)],
  ['BONEWALL', t => paintBoneWall(t, 61)],
  ['DIRT', t => paintDirt(t, 71)],
  ['FLESH', t => paintFlesh(t, 81)],
  ['TALLOW', t => paintTallowFloor(t, 91)],
  ['DOOR', t => paintDoor(t, 101)],
  ['IRON', t => paintIron(t, 111)],
  ['CLOTH', t => paintCloth(t, 121)],
  ['SKIN', t => paintSkin(t, 131, [0.58, 0.6, 0.58], [0.3, 0.24, 0.4], 0.7)],
  ['WAX', t => paintWax(t, 141)],
  ['BLOOD', t => paintBloodDecal(t, 151)],
  ['BONE', t => paintBone(t, 161)],
  ['PAPER', t => paintPaper(t, 171)],
  ['CRATE', t => paintCrate(t, 181)],
  ['BARS', t => paintBars(t, 191)],
  ['MOSS', t => paintFlag(t, { n: 5, seed: 201, moss: 1, base: [0.3, 0.32, 0.3] })],
  ['RUG', t => paintRug(t, 211)],
  ['PAINT', t => paintPainting(t, 221)],
  ['COBWEB', t => paintCobweb(t, 231)],
  ['STONE', t => paintStone(t, 241)],
  ['BRASS', t => paintBrass(t, 251)],
  ['BLACKCLOTH', t => paintCloth(t, 261, [0.1, 0.09, 0.085], 0.2, 0.1)],
  ['TILE', t => paintTile(t, 271)],
  ['COFFIN', t => paintPlanks(t, { n: 4, base: [0.2, 0.13, 0.09], seed: 281, dirt: 0.7 })],
  ['EMBER', t => paintGlow(t, 291, [1.0, 0.55, 0.18], 0.9)],
  ['FUNGUS', t => paintFungus(t, 301)],
  ['HAIR', t => paintHair(t, 311)],
  ['STEEL', t => paintSteel(t, 321)],
  ['LEATHER', t => paintLeather(t, 331)],
  ['HANDSKIN', t => paintSkin(t, 341, [0.72, 0.56, 0.46], [0.5, 0.3, 0.3], 0.2)],
  ['WAXSKIN', t => paintWax(t, 351, [0.8, 0.76, 0.64])],
  ['CHAR', t => paintChar(t, 355)],
  ['GLOW', t => paintGlow(t, 361, [1.0, 0.85, 0.55], 1.0)],
  ['EYE', t => paintGlow(t, 371, [1.0, 0.92, 0.7], 1.0)],
  ['REDEYE', t => paintGlow(t, 381, [1.0, 0.25, 0.12], 1.0)],
  ['BLUEGLOW', t => paintGlow(t, 391, [0.55, 0.75, 1.0], 1.0)],
  ['DARKSTONE', t => { paintBlocks(t, { rows: 4, cols: 2, base: [0.24, 0.22, 0.21], seed: 401, grime: 0.8 }); cracks(t, 6, 402); }],
  ['CLOTHRED', t => paintCloth(t, 411, [0.36, 0.07, 0.07], 0.3, 0.2)],
  ['ROBE', t => paintCloth(t, 421, [0.24, 0.2, 0.16], 0.4, 0.25)],
  ...WRITINGS.map((w, k) => ['WRIT' + k, t => paintWriting(t, w, 500 + k * 7)])
];
TEX_LIST.forEach((d, i) => TL[d[0]] = i);

/* Convert painted layers into GPU-ready byte arrays */
function finalizeLayer(t, alb, nrm, off) {
  const S = TS;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, o = off + i * 4;
    alb[o] = clamp(t.c[i * 3], 0, 1) * 255; alb[o + 1] = clamp(t.c[i * 3 + 1], 0, 1) * 255; alb[o + 2] = clamp(t.c[i * 3 + 2], 0, 1) * 255; alb[o + 3] = clamp(t.a[i], 0, 1) * 255;
    const hl = t.h[y * S + (x - 1 + S) % S], hr = t.h[y * S + (x + 1) % S], hu = t.h[((y - 1 + S) % S) * S + x], hd = t.h[((y + 1) % S) * S + x];
    let nx = -(hr - hl) * t.bump, ny = -(hd - hu) * t.bump, nz = 1; const l = 1 / Math.hypot(nx, ny, nz); nx *= l; ny *= l; nz *= l;
    nrm[o] = (nx * 0.5 + 0.5) * 255; nrm[o + 1] = (ny * 0.5 + 0.5) * 255; nrm[o + 2] = (nz * 0.5 + 0.5) * 255; nrm[o + 3] = clamp(t.g[i], 0, 1) * 255;
  }
}

/* Sprite atlas for particles/billboards: 4x4 cells of 64px */
const SPR = { GLOW: 0, FLAME: 1, SMOKE: 2, SPARK: 3, DROP: 4, DUST: 5, RING: 6, FIRE: 7, SPLAT: 8, SHARD: 9, WISP: 10, EMBER: 11, RUNE: 12, EYES: 13, GAS: 14, BEAM: 15 };
function buildSpriteAtlas() {
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S * 4; const g = cv.getContext('2d');
  const cell = (k, fn) => { g.save(); g.translate((k % 4) * S, Math.floor(k / 4) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); fn(g); g.restore(); };
  const radial = (g, stops, r = 32) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, r); for (const [o, c] of stops) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, S, S); };
  cell(SPR.GLOW, g => radial(g, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.55)'], [0.6, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]));
  const flame = (g, cx, cy, w, hgt) => {
    const gr = g.createRadialGradient(cx, cy + hgt * 0.25, 1, cx, cy + hgt * 0.1, hgt * 0.62);
    gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(0.25, 'rgba(255,225,140,1)'); gr.addColorStop(0.55, 'rgba(255,140,40,.85)'); gr.addColorStop(1, 'rgba(200,50,10,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy - hgt * 0.5);
    g.bezierCurveTo(cx + w * 0.55, cy - hgt * 0.05, cx + w * 0.5, cy + hgt * 0.4, cx, cy + hgt * 0.46);
    g.bezierCurveTo(cx - w * 0.5, cy + hgt * 0.4, cx - w * 0.55, cy - hgt * 0.05, cx, cy - hgt * 0.5); g.fill();
  };
  cell(SPR.FLAME, g => flame(g, 32, 32, 30, 60));
  cell(SPR.SMOKE, g => {
    const id = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x - 32, y - 32) / 32; const n = fbm(x / S, y / S, 4, 4, 7); const a = Math.max(0, 1 - d) * smooth(0.25, 0.75, n + (1 - d) * 0.35); const o = (y * S + x) * 4; id.data[o] = id.data[o + 1] = id.data[o + 2] = 200; id.data[o + 3] = a * 255; }
    g.putImageData(id, (SPR.SMOKE % 4) * S, Math.floor(SPR.SMOKE / 4) * S);
  });
  cell(SPR.SPARK, g => { radial(g, [[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(255,240,200,.9)'], [0.4, 'rgba(255,200,120,.15)'], [1, 'rgba(0,0,0,0)']], 30); g.fillStyle = 'rgba(255,250,230,.8)'; g.fillRect(30, 6, 4, 52); g.fillRect(6, 30, 52, 4); });
  cell(SPR.DROP, g => radial(g, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(255,255,255,.9)'], [0.75, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']], 28));
  cell(SPR.DUST, g => radial(g, [[0, 'rgba(255,255,255,.95)'], [0.3, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']], 14));
  cell(SPR.RING, g => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.stroke(); g.lineWidth = 1; g.globalAlpha = 0.5; g.beginPath(); g.arc(32, 32, 24, 0, TAU); g.stroke(); });
  cell(SPR.FIRE, g => { flame(g, 22, 36, 22, 44); flame(g, 42, 32, 24, 54); flame(g, 32, 40, 30, 40); });
  cell(SPR.SPLAT, g => {
    const r = new RNG(99); g.fillStyle = '#fff';
    g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = 14 + r.range(-4, 7); g.lineTo(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr); } g.fill();
    for (let k = 0; k < 14; k++) { const a = r.range(0, TAU), d = r.range(18, 30); g.beginPath(); g.arc(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, r.range(1, 3.5), 0, TAU); g.fill(); }
  });
  cell(SPR.SHARD, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 4); g.lineTo(40, 30); g.lineTo(34, 60); g.lineTo(26, 34); g.closePath(); g.fill(); });
  cell(SPR.WISP, g => { for (let k = 0; k < 5; k++) { g.globalAlpha = 0.25; radial(g, [[0, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']], 30 - k * 5); } });
  cell(SPR.EMBER, g => radial(g, [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,200,100,1)'], [0.5, 'rgba(255,90,20,.4)'], [1, 'rgba(0,0,0,0)']], 16));
  cell(SPR.RUNE, g => {
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.5; g.beginPath(); g.arc(32, 32, 29, 0, TAU); g.stroke(); g.beginPath(); g.arc(32, 32, 22, 0, TAU); g.stroke();
    g.lineWidth = 1.6; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(32 + Math.cos(a) * 23, 32 + Math.sin(a) * 23); g.lineTo(32 + Math.cos(a + 0.2) * 28, 32 + Math.sin(a + 0.2) * 28); g.lineTo(32 + Math.cos(a + 0.35) * 23, 32 + Math.sin(a + 0.35) * 23); g.stroke(); }
    g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 4 / 5 * Math.PI - Math.PI / 2; g.lineTo(32 + Math.cos(a) * 18, 32 + Math.sin(a) * 18); } g.closePath(); g.stroke();
  });
  cell(SPR.EYES, g => { for (const x of [22, 42]) { const gr = g.createRadialGradient(x, 32, 0, x, 32, 9); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 10, 22, 20, 20); } });
  cell(SPR.GAS, g => {
    const id = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x - 32, y - 32) / 32; const n = fbm(x / S, y / S, 3, 4, 13); const a = Math.max(0, 1 - d * d) * n; const o = (y * S + x) * 4; id.data[o] = id.data[o + 1] = id.data[o + 2] = 255; id.data[o + 3] = a * 255; }
    g.putImageData(id, (SPR.GAS % 4) * S, Math.floor(SPR.GAS / 4) * S);
  });
  cell(SPR.BEAM, g => { const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); const g2 = g.createLinearGradient(0, 0, 0, S); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g2; g.fillRect(0, 0, S, S); });
  return cv;
}


/* ---------------------------------------------------------------------
   Asset bootstrap — paint textures in slices so the loader can update
--------------------------------------------------------------------- */
async function buildTextures(progress, renderer) {
  const n = TEX_LIST.length, size = TS * TS * 4;
  const alb = new Uint8Array(size * n), nrm = new Uint8Array(size * n);
  for (let i = 0; i < n; i++) {
    const t = newLayer(); TEX_LIST[i][1](t); finalizeLayer(t, alb, nrm, i * size);
    if (i % 3 === 2) { progress && progress(i / n); await new Promise(r => setTimeout(r, 0)); }
  }
  const spr = buildSpriteAtlas();
  if (renderer) renderer.uploadTextures(alb, nrm, n, spr);
}

export { TS, TL, SPR, TEX_LIST, WRITINGS, buildSpriteAtlas, buildTextures };
