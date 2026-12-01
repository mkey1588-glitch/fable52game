'use strict';
// Every object in the game is a voxel model authored here in code, then sliced
// into a sprite stack by bakeModel(). No image assets.

const P = {
  rust: 0xbe4a2f, clay: 0xd77643, cream: 0xead4aa, tan: 0xe4a672, brown: 0xb86f50, dkbrown: 0x733e39, umber: 0x3e2731,
  maroon: 0xa22633, red: 0xe43b44, orange: 0xf77622, amber: 0xfeae34, yellow: 0xfee761,
  green: 0x63c74d, dkgreen: 0x3e8948, forest: 0x265c42, pine: 0x193c3e,
  navy: 0x124e89, blue: 0x0099db, cyan: 0x2ce8f5, white: 0xffffff, silver: 0xc0cbdc, steel: 0x8b9bb4, slate: 0x5a6988,
  dkslate: 0x3a4466, night: 0x262b44, ink: 0x181425, hot: 0xff0044, purple: 0x68386c, pink: 0xb55088, salmon: 0xf6757a,
  peach: 0xe8b796, skin: 0xc28569, tire: 0x23202e, bone: 0xe9e4d4, lime: 0xa8e85a,
};

const KART_CLASSES = {
  kart: { label: 'ALL-ROUNDER', speed: 3, accel: 3, handling: 3, weight: 3 },
  dart: { label: 'SPEEDSTER', speed: 5, accel: 2, handling: 2, weight: 2 },
  bruiser: { label: 'HEAVYWEIGHT', speed: 4, accel: 1, handling: 2, weight: 5 },
  pod: { label: 'FEATHER', speed: 2, accel: 5, handling: 5, weight: 1 },
};

const RACERS = [
  { id: 'bolt', name: 'BOLT', cls: 'kart', head: 'robot', body: P.red, body2: P.white, accent: P.amber, suit: P.steel, seat: P.night, hc1: P.silver, hc2: P.cyan, ui: '#e43b44' },
  { id: 'moss', name: 'MOSS', cls: 'pod', head: 'frog', body: P.green, body2: P.dkgreen, accent: P.yellow, suit: P.amber, seat: P.umber, hc1: 0x7bd95a, hc2: P.white, ui: '#63c74d' },
  { id: 'quack', name: 'QUACK', cls: 'dart', head: 'duck', body: P.blue, body2: P.yellow, accent: P.white, suit: P.navy, seat: P.ink, hc1: P.yellow, hc2: P.orange, ui: '#0099db' },
  { id: 'grizz', name: 'GRIZZ', cls: 'bruiser', head: 'bear', body: P.amber, body2: P.ink, accent: P.red, suit: P.dkgreen, seat: P.umber, hc1: P.brown, hc2: P.cream, ui: '#feae34' },
  { id: 'nova', name: 'NOVA', cls: 'dart', head: 'astro', body: P.white, body2: P.hot, accent: P.navy, suit: P.silver, seat: P.ink, hc1: P.white, hc2: P.amber, ui: '#c0cbdc' },
  { id: 'mimi', name: 'MIMI', cls: 'kart', head: 'cat', body: P.salmon, body2: P.white, accent: P.cyan, suit: P.pink, seat: P.purple, hc1: 0xfff1e8, hc2: P.salmon, ui: '#f6757a' },
  { id: 'bones', name: 'BONES', cls: 'bruiser', head: 'skull', body: P.purple, body2: P.ink, accent: P.lime, suit: P.night, seat: P.ink, hc1: P.bone, hc2: P.ink, ui: '#b55088' },
  { id: 'zip', name: 'ZIP', cls: 'pod', head: 'alien', body: P.cyan, body2: P.navy, accent: P.hot, suit: P.purple, seat: P.ink, hc1: 0x8ff0a0, hc2: P.hot, ui: '#2ce8f5' },
];

// ---------------------------------------------------------------- karts

function kartSym(m) {
  // fills both sides of the centreline: lateral index 0 is the pair of centre rows
  return (x0, x1, a, b, z0, z1, c) => {
    for (let l = a; l <= b; l++) { m.box(x0, 9 - l, z0, x1, 9 - l, z1, c); m.box(x0, 10 + l, z0, x1, 10 + l, z1, c); }
  };
}

function kartWheel(m, cx, cz, r, a, b, hub) {
  for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
    for (let z = Math.max(0, Math.floor(cz - r)); z <= Math.ceil(cz + r); z++) {
      const d2 = (x - cx) * (x - cx) + (z - cz) * (z - cz);
      if (d2 > r * r + 0.3) continue;
      for (let l = a; l <= b; l++) {
        const c = (l === b && d2 < r * r * 0.22 + 0.3) ? hub : (d2 > r * r * 0.6 ? P.tire : 0x2f2b3d);
        m.set(x, 9 - l, z, c); m.set(x, 10 + l, z, c);
      }
    }
}

function kartHead(m, hx, hz, r) {
  const t = r.head, c1 = r.hc1, c2 = r.hc2, cy = 9.5;
  const eyes = (x, z, c, l = 2) => { m.set(x, 9 - l, z, c); m.set(x, 10 + l, z, c); };
  if (t === 'robot') {
    m.box(hx - 3, 6, hz - 3, hx + 3, 13, hz + 2, c1);
    m.box(hx + 3, 7, hz - 1, hx + 3, 12, hz + 1, P.night);
    eyes(hx + 3, hz, EM(c2), 1); eyes(hx + 3, hz, EM(c2), 2);
    m.box(hx + 3, 8, hz - 2, hx + 3, 11, hz - 2, P.slate);
    m.box(hx - 1, 5, hz - 1, hx + 1, 5, hz + 1, P.slate); m.box(hx - 1, 14, hz - 1, hx + 1, 14, hz + 1, P.slate);
    m.box(hx, 9, hz + 3, hx, 9, hz + 5, P.slate);
    m.set(hx, 9, hz + 6, EM(P.hot));
  } else if (t === 'frog') {
    m.ball(hx, cy, hz - 0.5, 3.6, 4.3, 3.0, c1);
    m.paint((x, y, z) => (x >= hx + 2 && z === hz - 1 && y > 5 && y < 14) ? P.forest : undefined);
    for (const y of [7, 12]) {
      m.ball(hx + 1, y, hz + 3, 1.6, 1.6, 1.6, c2);
      m.set(hx + 2, y, hz + 3, P.ink); m.set(hx + 3, y, hz + 3, P.ink);
    }
  } else if (t === 'duck') {
    m.ball(hx, cy, hz, 3.4, 3.9, 3.4, c1);
    m.box(hx + 3, 8, hz - 1, hx + 5, 11, hz, c2);
    eyes(hx + 3, hz + 1, P.ink, 2);
    m.box(hx - 1, 9, hz + 4, hx, 10, hz + 4, c1);
    m.set(hx - 2, 9, hz + 5, c1);
  } else if (t === 'bear') {
    m.ball(hx, cy, hz, 3.5, 4.0, 3.4, c1);
    m.ball(hx, 6.2, hz + 3.2, 1.6, 1.6, 1.6, c1); m.ball(hx, 12.8, hz + 3.2, 1.6, 1.6, 1.6, c1);
    m.box(hx + 3, 8, hz - 2, hx + 4, 11, hz - 1, c2);
    m.box(hx + 4, 9, hz - 1, hx + 4, 10, hz - 1, P.ink);
    eyes(hx + 3, hz + 1, P.ink, 2);
  } else if (t === 'astro') {
    m.box(hx - 5, 7, hz - 5, hx - 3, 12, hz - 1, P.steel);
    m.ball(hx, cy, hz, 3.9, 4.3, 3.9, c1);
    m.paint((x, y, z) => (x >= hx + 1 && z >= hz - 2 && z <= hz + 1 && y >= 7 && y <= 12) ? EM(c2) : undefined);
    m.paint((x, y, z) => (x >= hx + 2 && z === hz + 1 && y >= 8 && y <= 9) ? EM(P.white) : undefined);
  } else if (t === 'cat') {
    m.ball(hx, cy, hz, 3.4, 3.9, 3.3, c1);
    for (const y of [6, 12]) {
      m.box(hx - 1, y, hz + 3, hx, y + 1, hz + 4, c1);
      m.set(hx - 1, y + (y === 6 ? 0 : 1), hz + 5, c1);
      m.set(hx, y + (y === 6 ? 1 : 0), hz + 3, c2);
    }
    eyes(hx + 3, hz, EM(P.green), 2);
    m.box(hx + 3, 9, hz - 1, hx + 3, 10, hz - 1, c2);
  } else if (t === 'skull') {
    m.ball(hx, cy, hz, 3.4, 3.9, 3.4, c1);
    m.box(hx, 7, hz - 4, hx + 3, 12, hz - 3, c1);
    m.paint((x, y, z) => {
      if (x < hx + 2) return undefined;
      if (z >= hz && z <= hz + 1 && (y === 7 || y === 8 || y === 11 || y === 12)) return P.ink;
      if (z === hz - 1 && (y === 9 || y === 10)) return P.ink;
      if (z <= hz - 3 && (y & 1)) return P.slate;
      return undefined;
    });
    eyes(hx + 2, hz, EM(P.lime), 2);
  } else if (t === 'alien') {
    m.ball(hx, cy, hz + 0.5, 3.2, 3.9, 4.2, c1);
    m.paint((x, y, z) => (x >= hx + 1 && z >= hz && z <= hz + 2 && (y <= 8 || y >= 11)) ? P.ink : undefined);
    for (const y of [7, 12]) { m.box(hx - 1, y, hz + 4, hx - 1, y, hz + 6, c1); m.set(hx - 1, y, hz + 7, EM(c2)); }
  } else {
    m.ball(hx, cy, hz, 3.4, 3.9, 3.4, c1);
    m.paint((x, y, z) => (x >= hx + 2 && z >= hz - 1 && z <= hz + 1) ? P.night : undefined);
    m.paint((x, y, z) => ((y === 9 || y === 10) && m.isTop(x, y, z) && z > hz) ? c2 : undefined);
  }
}

function buildKartVox(r) {
  const m = new Vox(30, 20, 20);
  const s = kartSym(m);
  const { body, body2, accent, suit, seat } = r;
  if (r.cls === 'kart') {
    kartWheel(m, 6, 3, 3.2, 6, 8, P.silver);
    kartWheel(m, 23, 2.5, 2.7, 6, 7, P.silver);
    s(4, 26, 0, 4, 1, 1, P.night);
    s(9, 21, 0, 4, 2, 4, body);
    s(22, 25, 0, 3, 2, 3, body);
    s(26, 27, 0, 2, 2, 2, body);
    s(27, 28, 0, 5, 1, 1, accent);
    s(28, 28, 0, 5, 2, 2, accent);
    s(11, 18, 5, 5, 2, 3, body2);
    s(15, 25, 0, 0, 4, 4, body2);
    m.paint((x, y, z) => (x >= 22 && (y === 9 || y === 10) && m.isTop(x, y, z)) ? body2 : undefined);
    s(3, 7, 0, 3, 2, 5, P.slate);
    s(4, 6, 1, 2, 6, 6, P.steel);
    s(1, 3, 2, 2, 4, 5, P.silver);
    s(0, 0, 2, 2, 4, 5, P.ink);
    s(8, 9, 0, 3, 4, 9, seat);
    s(10, 13, 0, 2, 4, 8, suit);
    s(14, 16, 3, 3, 6, 7, suit);
    s(17, 18, 0, 0, 4, 6, P.ink);
    s(17, 17, 0, 2, 7, 8, P.ink);
    kartHead(m, 12, 12, r);
    s(1, 2, 3, 3, 6, 9, P.night);
    s(0, 3, 0, 6, 10, 10, accent);
    s(0, 3, 6, 6, 9, 11, body2);
  } else if (r.cls === 'dart') {
    kartWheel(m, 6, 3.2, 3.5, 6, 8, accent);
    kartWheel(m, 23, 2.6, 2.9, 6, 7, accent);
    s(5, 7, 3, 5, 3, 3, P.slate);
    s(22, 24, 3, 5, 2, 2, P.slate);
    s(3, 25, 0, 2, 1, 3, body);
    s(26, 28, 0, 1, 1, 2, body);
    s(29, 29, 0, 0, 1, 1, body2);
    s(27, 29, 2, 6, 1, 1, accent);
    s(27, 29, 6, 6, 1, 3, body2);
    s(9, 17, 3, 4, 1, 3, body2);
    s(17, 18, 3, 4, 2, 3, P.ink);
    s(2, 7, 0, 2, 4, 5, body);
    s(4, 9, 0, 0, 6, 9, body);
    s(4, 5, 0, 0, 9, 10, body2);
    m.paint((x, y, z) => (x >= 18 && (y === 9 || y === 10) && m.isTop(x, y, z)) ? body2 : undefined);
    s(8, 9, 0, 1, 4, 7, seat);
    s(10, 13, 0, 2, 4, 7, suit);
    s(14, 16, 3, 3, 5, 6, suit);
    s(17, 17, 0, 1, 5, 7, P.ink);
    kartHead(m, 12, 11, r);
    s(0, 1, 3, 3, 4, 9, P.night);
    s(0, 3, 0, 6, 10, 11, accent);
    s(0, 3, 6, 6, 8, 12, body2);
    s(0, 0, 0, 1, 3, 4, EM(P.hot));
  } else if (r.cls === 'bruiser') {
    kartWheel(m, 7, 4.2, 4.5, 6, 9, accent);
    kartWheel(m, 22, 4.2, 4.5, 6, 9, accent);
    s(5, 24, 0, 4, 4, 5, P.night);
    s(4, 25, 0, 5, 6, 8, body);
    s(18, 25, 0, 5, 9, 9, body);
    s(18, 25, 0, 1, 10, 10, body2);
    s(20, 23, 3, 4, 10, 10, body2);
    s(4, 8, 0, 5, 9, 10, body);
    s(4, 8, 0, 5, 11, 11, body2);
    s(26, 27, 0, 5, 5, 8, P.steel);
    s(26, 26, 1, 4, 9, 9, P.steel);
    s(27, 27, 3, 4, 7, 8, EM(P.yellow));
    s(9, 9, 5, 5, 9, 16, P.silver);
    s(17, 17, 5, 5, 9, 16, P.silver);
    s(9, 17, 5, 5, 16, 16, P.silver);
    s(9, 9, 0, 5, 16, 16, P.silver);
    s(17, 17, 0, 5, 16, 16, P.silver);
    s(17, 17, 1, 3, 17, 17, EM(P.yellow));
    s(9, 10, 0, 3, 9, 12, seat);
    s(11, 14, 0, 2, 9, 11, suit);
    s(15, 16, 0, 1, 10, 11, P.ink);
    kartHead(m, 13, 14, r);
    s(5, 5, 4, 4, 11, 15, P.silver);
    s(5, 5, 4, 4, 16, 16, P.ink);
    s(4, 4, 2, 4, 7, 8, EM(P.hot));
  } else {
    m.fill((x, y, z) => {
      if (z !== 1) return undefined;
      const dx = (x - 15) / 11, dy = (y - 9.5) / 5.6;
      const d = dx * dx + dy * dy;
      return d < 1 ? EM(d > 0.55 ? accent : P.white) : undefined;
    });
    m.ball(15, 9.5, 5, 13, 7, 3.6, body);
    m.paint((x, y, z) => z <= 3 ? body2 : undefined);
    m.paint((x, y, z) => ((y === 6 || y === 13) && m.isTop(x, y, z)) ? accent : undefined);
    m.erase(11, 7, 7, 17, 12, 9);
    m.box(10, 7, 6, 11, 12, 9, seat);
    s(18, 19, 0, 2, 8, 10, EM(0x9ff3ff));
    s(12, 15, 0, 2, 6, 8, suit);
    kartHead(m, 14, 12, r);
    s(3, 10, 6, 7, 3, 6, body2);
    s(2, 2, 6, 7, 4, 5, EM(P.orange));
    s(11, 11, 6, 7, 4, 5, P.ink);
    for (let x = 3; x <= 9; x++) s(x, x, 0, 0, 8, 14 - (x - 3), accent);
    s(27, 28, 0, 1, 4, 5, EM(P.white));
  }
  return m;
}

// ---------------------------------------------------------------- scenery

function mOak(seed, c1, c2, c3, fruit) {
  const m = new Vox(26, 26, 32), r = new RNG(seed);
  m.cone(12.5, 12.5, 0, 2, 3.4, 2.2, P.dkbrown);
  m.cyl(12.5, 12.5, 3, 14, 2.2, P.dkbrown);
  m.paint((x, y, z) => hash3(x, y, z >> 1, seed) > 0.7 ? P.umber : undefined);
  m.ball(12.5, 12.5, 20.5, 10.5, 10.5, 8.5, c1);
  for (let i = 0; i < 6; i++) {
    m.ball(12.5 + r.range(-5, 5), 12.5 + r.range(-5, 5), 18 + r.range(-2, 6),
      r.range(4.5, 7), r.range(4.5, 7), r.range(3.5, 5.5), r.chance(0.5) ? c1 : c2);
  }
  m.paint((x, y, z, c) => {
    if (z < 11 || c === P.dkbrown || c === P.umber) return undefined;
    const h = hash3(x >> 1, y >> 1, z, seed);
    if (fruit && hash3(x, y, z, seed + 3) < 0.035) return fruit;
    if (m.isTop(x, y, z) && h > 0.55) return c3;
    if (h < 0.18) return c2;
    return undefined;
  });
  return m;
}

function mPine(seed, snow) {
  const m = new Vox(22, 22, 36);
  m.cyl(10.5, 10.5, 0, 6, 1.8, P.dkbrown);
  for (let z = 5; z <= 34; z++) {
    const t = (z - 5) / 29, tier = ((z - 5) % 8) / 8;
    const r = (1 - t) * 9.6 * (1 - 0.38 * tier) + 0.7;
    const col = tier < 0.3 ? P.forest : (hash2(z, seed, 3) > 0.5 ? 0x2f7a4a : P.dkgreen);
    m.cyl(10.5, 10.5, z, z, r, col);
  }
  if (snow) m.paint((x, y, z) => (z > 6 && m.isTop(x, y, z) && hash3(x, y, z, seed) > 0.22) ? 0xf2f7ff : undefined);
  return m;
}

function mPalm(seed, neon) {
  const m = new Vox(32, 32, 30);
  const trunk = neon ? P.purple : P.brown, ring = neon ? EM(P.cyan) : P.dkbrown;
  let tx = 14;
  for (let z = 0; z <= 22; z++) {
    tx = 13 + Math.sin(z / 22 * 1.3) * 3.5;
    m.cyl(tx, 15.5, z, z, z < 2 ? 2.3 : 1.5, (z % 4 === 3) ? ring : trunk);
  }
  const leafA = neon ? EM(P.hot) : P.dkgreen, leafB = neon ? EM(0xff6ad5) : P.green;
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU + 0.4 + seed;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let d = 0; d <= 13; d += 0.5) {
      const u = d / 13;
      const fz = 24 + 2.4 * Math.sin(u * Math.PI * 0.8) - u * u * 8;
      const fx = tx + ca * d, fy = 15.5 + sa * d;
      const c = u > 0.55 ? leafB : leafA;
      m.set(Math.round(fx), Math.round(fy), Math.round(fz), c);
      if (d > 2 && d < 11) {
        m.set(Math.round(fx - sa), Math.round(fy + ca), Math.round(fz), c);
        m.set(Math.round(fx + sa), Math.round(fy - ca), Math.round(fz - 0.4), c);
      }
    }
  }
  if (!neon) { m.set(Math.round(tx) + 1, 15, 22, P.umber); m.set(Math.round(tx) - 1, 16, 22, P.umber); m.set(Math.round(tx), 17, 21, P.umber); }
  return m;
}

function mCactus(seed) {
  const m = new Vox(16, 16, 24), g = 0x4f9a55, g2 = 0x6cc06a;
  m.cyl(7.5, 7.5, 0, 19, 2.4, g);
  m.ball(7.5, 7.5, 19.5, 2.4, 2.4, 2.2, g);
  m.box(10, 7, 8, 12, 8, 9, g); m.box(12, 7, 9, 13, 8, 15, g);
  m.box(2, 7, 11, 5, 8, 12, g); m.box(2, 7, 12, 3, 8, 17, g);
  m.paint((x, y) => ((x + y * 2 + seed) % 3 === 0) ? g2 : undefined);
  m.set(7, 7, 22, P.salmon); m.set(8, 8, 22, P.salmon); m.set(7, 8, 22, P.yellow); m.set(8, 7, 22, P.salmon);
  return m;
}

function mRock(seed, sx, sy, sz, cols) {
  const m = new Vox(sx, sy, sz);
  const cx = (sx - 1) / 2, cy = (sy - 1) / 2;
  m.fill((x, y, z) => {
    const nx = (x - cx) / (sx / 2), ny = (y - cy) / (sy / 2), nz = z / sz;
    const d = nx * nx + ny * ny + nz * nz * 0.9;
    const n = vnoise(x * 0.3 + seed, y * 0.3 + z * 0.15, seed) * 0.6 + vnoise(x * 0.7, (y + z) * 0.7, seed + 5) * 0.25;
    if (d > 0.42 + n * 0.62) return undefined;
    const band = (z + (vnoise(x * 0.2, y * 0.2, seed + 9) * 3 | 0)) / sz;
    return cols[Math.min(cols.length - 1, (band * cols.length) | 0)];
  });
  return m;
}

function mMesa(seed) {
  const m = new Vox(46, 40, 30);
  const strata = [0xa8552f, 0xbe6a3a, 0xd98d52, 0xb65a34, 0xe2a765, 0xc47445];
  m.fill((x, y, z) => {
    const nx = (x - 22.5) / 23, ny = (y - 19.5) / 20;
    const taper = 1 - (z / 30) * 0.45;
    const n = vnoise(x * 0.16 + seed, y * 0.16, seed) * 0.5 + vnoise(x * 0.5, y * 0.5 + z * 0.2, seed + 2) * 0.18;
    const top = 22 + vnoise(x * 0.1, y * 0.1, seed + 4) * 8;
    if (z > top) return undefined;
    if (nx * nx + ny * ny > (0.45 + n * 0.6) * taper * taper) return undefined;
    return strata[((z + (vnoise(x * 0.08, y * 0.08, seed + 7) * 4 | 0)) / 4 | 0) % strata.length];
  });
  return m;
}

function mBush(seed, c1, c2, berry) {
  const m = new Vox(14, 14, 9);
  m.ball(6.5, 6.5, 2.5, 6.4, 6.4, 5.4, c1);
  m.ball(4, 8, 4, 3.5, 3.5, 3.5, c2);
  m.paint((x, y, z) => {
    const h = hash3(x, y, z, seed);
    if (berry && h < 0.06) return berry;
    return h > 0.75 ? c2 : undefined;
  });
  return m;
}

function mTires(seed) {
  const m = new Vox(12, 12, 12);
  const bands = [P.red, P.white, P.blue];
  for (let z = 0; z < 12; z++) {
    const k = z % 4, round = (k === 0 || k === 3) ? 4.7 : 5.4;
    const col = (k === 1 || k === 2) ? bands[((z / 4 | 0) + seed) % 3] : P.tire;
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      const d = Math.hypot(x - 5.5, y - 5.5);
      if (d <= round && d >= 2.0) m.set(x, y, z, d > round - 1.3 ? col : P.tire);
    }
  }
  return m;
}

function mCone() {
  const m = new Vox(9, 9, 11);
  m.box(0, 0, 0, 8, 8, 0, P.orange);
  for (let z = 1; z <= 10; z++) m.cyl(4, 4, z, z, lerp(3.2, 0.5, (z - 1) / 9), (z === 5 || z === 6) ? P.white : P.orange);
  return m;
}

function mBarrier() {
  const m = new Vox(20, 8, 7);
  for (let x = 0; x < 20; x++) {
    const c = ((x / 5) | 0) % 2 ? P.white : P.red;
    m.box(x, 0, 0, x, 7, 1, c); m.box(x, 1, 2, x, 6, 3, c); m.box(x, 2, 4, x, 5, 6, c);
  }
  return m;
}

function mSign() {
  const m = new Vox(24, 5, 19);
  m.box(3, 2, 0, 3, 2, 9, P.slate); m.box(20, 2, 0, 20, 2, 9, P.slate);
  m.box(0, 1, 9, 23, 3, 18, P.ink);
  m.paint((x, y, z) => {
    if (z < 10 || z > 17 || x < 1 || x > 22) return undefined;
    return (mod(x - Math.abs(z - 13.5) - 0.5, 8) < 4) ? EM(P.yellow) : P.ink;
  });
  return m;
}

function mHay() {
  const m = new Vox(13, 10, 8);
  m.box(0, 0, 0, 12, 9, 7, 0xe6c35a);
  m.paint((x, y, z) => {
    if (x === 3 || x === 9) return P.brown;
    return hash3(x, y >> 1, z, 4) > 0.7 ? 0xcfa544 : undefined;
  });
  return m;
}

function mFence() {
  const m = new Vox(20, 3, 8);
  for (let x = 0; x < 20; x += 4) m.box(x, 1, 0, x + 1, 1, 7, P.white);
  m.box(0, 1, 3, 19, 1, 3, P.silver); m.box(0, 1, 6, 19, 1, 6, P.silver);
  return m;
}

function mGrandstand(seed) {
  const m = new Vox(66, 28, 24), r = new RNG(seed);
  const shirts = [P.red, P.blue, P.yellow, P.green, P.white, P.orange, P.pink, P.cyan, P.purple, P.salmon];
  const skins = [P.peach, P.skin, P.tan, P.dkbrown, P.cream];
  for (let row = 0; row < 6; row++) {
    const y0 = 2 + row * 4, top = 3 + row * 3;
    m.box(1, y0, 0, 64, y0 + 3, top, row % 2 ? P.steel : P.silver);
    for (let x = 2; x <= 63; x += 2) {
      if (r.chance(0.14)) continue;
      const up = r.chance(0.3) ? 1 : 0;
      m.box(x, y0 + 1, top + 1, x, y0 + 1, top + 2 + up, r.pick(shirts));
      m.set(x, y0 + 1, top + 3 + up, r.pick(skins));
    }
  }
  m.box(0, 0, 0, 65, 0, 2, P.white);
  m.box(0, 26, 0, 65, 27, 23, P.slate);
  m.box(0, 14, 0, 0, 14, 21, P.slate); m.box(65, 14, 0, 65, 14, 21, P.slate);
  m.box(0, 14, 22, 65, 27, 23, P.red);
  m.paint((x, y, z) => (z >= 22 && ((x / 6) | 0) % 2) ? P.white : undefined);
  return m;
}

function mGantryPillar() {
  const m = new Vox(8, 8, 26);
  m.box(0, 0, 0, 7, 7, 1, P.slate);
  for (let z = 2; z < 26; z++) m.box(1, 1, z, 6, 6, z, ((z / 4) | 0) % 2 ? P.white : P.red);
  return m;
}

function mGantryBeam(span) {
  const m = new Vox(8, span, 9);
  m.box(1, 0, 0, 6, span - 1, 8, P.ink);
  m.paint((x, y, z) => {
    if (z === 0 || z === 8) return (x === 1 || x === 6) ? P.amber : P.night;
    if (x === 1 || x === 6) return (((y / 2) | 0) + ((z - 1) / 2 | 0)) % 2 ? P.white : P.ink;
    return undefined;
  });
  m.paint((x, y, z) => (z === 8 && x >= 3 && x <= 4 && ((y / 3) | 0) % 2) ? EM(P.amber) : undefined);
  return m;
}

function mCrate() {
  const m = new Vox(13, 13, 13);
  const q = FONT_GLYPHS['?'];
  const hue = z => EM(hslCol(0.86 + z / 13 * 0.32, 0.95, 0.56));
  m.fill((x, y, z) => {
    const ex = (x === 0 || x === 12) ? 1 : 0, ey = (y === 0 || y === 12) ? 1 : 0, ez = (z === 0 || z === 12) ? 1 : 0;
    if (ex + ey + ez >= 2) return EM(P.white);
    return hue(z);
  });
  for (let r = 0; r < 7; r++) for (let j = 0; j < 5; j++) {
    if (q[r][j] !== '#') continue;
    const z = 9 - r;
    m.set(4 + j, 12, z, EM(P.white)); m.set(8 - j, 0, z, EM(P.white));
    m.set(12, 8 - j, z, EM(P.white)); m.set(0, 4 + j, z, EM(P.white));
    m.set(4 + j, 3 + r, 12, EM(P.purple));
  }
  m.paint((x, y, z) => (z === 12 && x > 0 && x < 12 && y > 0 && y < 12 && (m.get(x, y, z) & 0xffffff) !== P.purple) ? EM(P.yellow) : undefined);
  return m;
}

function mRocket() {
  const m = new Vox(14, 7, 7);
  for (let x = 1; x <= 10; x++) {
    const c = (x >= 8) ? P.red : (x === 4 || x === 5 ? P.red : P.white);
    for (let y = 0; y < 7; y++) for (let z = 0; z < 7; z++) if (Math.hypot(y - 3, z - 3) <= 1.7) m.set(x, y, z, c);
  }
  for (let x = 11; x <= 13; x++) for (let y = 0; y < 7; y++) for (let z = 0; z < 7; z++) {
    if (Math.hypot(y - 3, z - 3) <= 1.7 - (x - 10) * 0.55) m.set(x, y, z, P.red);
  }
  m.box(0, 0, 3, 3, 6, 3, P.slate); m.box(0, 3, 0, 3, 3, 6, P.slate);
  m.box(0, 2, 2, 0, 4, 4, EM(P.amber));
  return m;
}

function mBall() {
  const m = new Vox(11, 11, 11);
  m.ball(5, 5, 5, 5.2, 5.2, 5.2, P.steel);
  m.paint((x, y, z) => {
    if (Math.abs(y - 5) <= 1) return P.blue;
    if (x <= 3 && y <= 3 && z >= 7) return P.white;
    return undefined;
  });
  return m;
}

function mBomb(lit) {
  const m = new Vox(11, 11, 14);
  m.ball(5, 5, 4.5, 5, 5, 4.8, lit ? P.maroon : 0x2b2a3a);
  m.paint((x, y, z) => (x <= 3 && y <= 3 && z >= 6) ? (lit ? P.salmon : P.slate) : undefined);
  m.box(4, 4, 9, 6, 6, 10, P.steel);
  m.set(5, 5, 11, P.cream); m.set(6, 5, 12, P.cream);
  m.set(6, 5, 13, EM(lit ? P.white : P.amber));
  return m;
}

function mOil() {
  const m = new Vox(22, 22, 2);
  m.fill((x, y, z) => {
    const a = Math.atan2(y - 10.5, x - 10.5), d = Math.hypot(x - 10.5, y - 10.5);
    const r = 7.2 + Math.sin(a * 3 + 1) * 1.8 + Math.sin(a * 5) * 1.1;
    if (d > r - z * 2.2) return undefined;
    if (z === 1) return hash2(x, y, 3) > 0.6 ? P.purple : 0x2a2140;
    return P.ink;
  });
  m.set(8, 8, 1, EM(P.cyan)); m.set(9, 7, 1, EM(P.pink)); m.set(12, 12, 1, EM(P.lime)); m.set(13, 11, 1, EM(P.cyan));
  return m;
}

function mNitro() {
  const m = new Vox(9, 9, 15);
  m.cyl(4, 4, 0, 10, 3.1, P.blue);
  m.paint((x, y, z) => (z === 4 || z === 5 || z === 6) ? P.white : (z === 5 ? P.hot : undefined));
  m.paint((x, y, z) => (z === 5) ? EM(P.hot) : undefined);
  m.cyl(4, 4, 11, 11, 2.2, P.navy);
  m.cyl(4, 4, 12, 13, 1.2, P.silver);
  m.box(2, 4, 14, 6, 4, 14, P.red);
  return m;
}

function mShieldOrb() {
  const m = new Vox(13, 13, 13);
  m.ball(6, 6, 6, 6.2, 6.2, 6.2, EM(0x47c8ff));
  m.paint((x, y, z) => {
    const d = Math.hypot(x - 6, y - 6, z - 6);
    if (x <= 4 && y <= 4 && z >= 8) return EM(P.white);
    return d < 4.6 ? EM(0x9ae6ff) : undefined;
  });
  return m;
}

function mExtrude(rows, depth, colFn) {
  // rows: strings, top row first. Stands upright in the x-z plane.
  const h = rows.length, w = rows[0].length;
  const m = new Vox(w, depth, h);
  for (let r = 0; r < h; r++) for (let x = 0; x < w; x++) {
    if (rows[r][x] === '.' || rows[r][x] === ' ') continue;
    for (let y = 0; y < depth; y++) m.set(x, y, h - 1 - r, colFn(x, h - 1 - r, y, rows[r][x]));
  }
  return m;
}

function mBolt() {
  return mExtrude([
    '.....####',
    '....####.',
    '...####..',
    '..####...',
    '.#######.',
    '...####..',
    '..####...',
    '.####....',
    '.###.....',
    '###......',
    '##.......',
    '#........',
  ], 3, (x, z, y) => EM(y === 1 ? P.yellow : P.amber));
}

function mStar() {
  return mExtrude([
    '......#......',
    '.....###.....',
    '.....###.....',
    '....#####....',
    '#############',
    '.###########.',
    '..#########..',
    '...#######...',
    '...#######...',
    '..####.####..',
    '..###...###..',
    '.##.......##.',
  ], 3, (x, z, y) => EM(y === 1 ? P.white : hslCol((x + z) / 18, 1, 0.6)));
}

function mMeteor(seed) {
  const m = new Vox(18, 18, 18);
  m.fill((x, y, z) => {
    const d = Math.hypot(x - 8.5, y - 8.5, z - 8.5);
    const n = vnoise(x * 0.4, y * 0.4 + z * 0.3, seed);
    if (d > 6.2 + n * 2.6) return undefined;
    const crack = vnoise(x * 0.55 + 9, y * 0.55 + z * 0.5, seed + 1);
    if (crack > 0.62) return EM(crack > 0.74 ? P.yellow : P.orange);
    return n > 0.5 ? P.dkbrown : P.umber;
  });
  return m;
}

function mTrophy(col, col2) {
  const m = new Vox(15, 15, 20);
  m.box(3, 3, 0, 11, 11, 1, P.dkbrown);
  m.box(4, 4, 2, 10, 10, 3, P.umber);
  m.cyl(7, 7, 4, 7, 1.6, col2);
  for (let z = 8; z <= 17; z++) {
    const r = 2.4 + (z - 8) * 0.42;
    for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
      const d = Math.hypot(x - 7, y - 7);
      if (d <= r && (z < 10 || d >= r - 1.4)) m.set(x, y, z, z === 17 ? col2 : col);
    }
  }
  m.box(0, 7, 11, 1, 7, 15, col2); m.box(13, 7, 11, 14, 7, 15, col2);
  m.set(2, 7, 11, col2); m.set(2, 7, 15, col2); m.set(12, 7, 11, col2); m.set(12, 7, 15, col2);
  return m;
}

function mBuilding(seed, w, d, h, wall, lit) {
  const m = new Vox(w, d, h), r = new RNG(seed);
  m.box(0, 0, 0, w - 1, d - 1, h - 3, wall);
  m.box(0, 0, h - 2, w - 1, d - 1, h - 2, shadeCol(wall, 1.25));
  m.box(1, 1, h - 2, w - 2, d - 2, h - 2, shadeCol(wall, 0.7));
  const win = (a, z) => {
    if (z < 3 || z > h - 5 || z % 5 < 2 || a % 4 < 1 || a % 4 > 2) return undefined;
    const on = hash3((a / 4) | 0, (z / 5) | 0, seed, 11) < 0.55;
    return on ? EM(lit[((a / 4) | 0) % lit.length]) : 0x1b2240;
  };
  m.paint((x, y, z) => {
    if (y === 0 || y === d - 1) return win(x + 1, z);
    if (x === 0 || x === w - 1) return win(y + 1, z);
    return undefined;
  });
  if (r.chance(0.6)) m.box(3, 3, h - 1, 3 + r.int(4, 8), 3 + r.int(3, 6), h - 1, P.slate);
  if (r.chance(0.5)) m.box(w - 9, d - 8, h - 1, w - 5, d - 5, h - 1, P.steel);
  const neon = r.pick([P.hot, P.cyan, P.lime, 0xff6ad5, P.amber]);
  m.paint((x, y, z) => (z === h - 4 && (x === 0 || y === 0 || x === w - 1 || y === d - 1)) ? EM(neon) : undefined);
  return m;
}

function mLamp(col) {
  const m = new Vox(9, 5, 24);
  m.box(1, 2, 0, 1, 2, 21, P.slate);
  m.box(0, 1, 0, 2, 3, 1, P.dkslate);
  m.box(1, 2, 22, 7, 2, 22, P.slate);
  m.box(5, 1, 20, 8, 3, 21, EM(col));
  return m;
}

function mContainer(col) {
  const m = new Vox(34, 14, 14);
  m.box(0, 0, 0, 33, 13, 13, col);
  m.paint((x, y, z) => {
    if (z === 13) return (x % 3 === 0) ? shadeCol(col, 0.85) : undefined;
    if ((y === 0 || y === 13) && x % 3 === 0) return shadeCol(col, 0.72);
    if ((x === 0 || x === 33) && (y === 6 || y === 7) && z > 1 && z < 12) return P.silver;
    return undefined;
  });
  return m;
}

function mSnowman() {
  const m = new Vox(13, 13, 20);
  m.ball(6, 6, 3.5, 5.5, 5.5, 4.5, 0xf2f7ff);
  m.ball(6, 6, 9.5, 4.2, 4.2, 3.6, 0xf2f7ff);
  m.ball(6, 6, 14.2, 3.1, 3.1, 2.9, 0xf2f7ff);
  m.box(9, 6, 14, 11, 6, 14, P.orange);
  m.set(8, 5, 15, P.ink); m.set(8, 7, 15, P.ink);
  m.set(10, 6, 10, P.ink); m.set(10, 6, 8, P.ink);
  m.cyl(6, 6, 17, 17, 3.4, P.ink); m.cyl(6, 6, 18, 19, 2.2, P.ink);
  m.paint((x, y, z) => z === 18 ? P.red : undefined);
  m.box(2, 6, 10, 2, 6, 11, P.dkbrown); m.box(0, 6, 11, 1, 6, 12, P.dkbrown);
  return m;
}

function mHouse(seed, wall, roof, snow) {
  const m = new Vox(32, 26, 24);
  m.box(2, 3, 0, 29, 22, 10, wall);
  m.paint((x, y, z) => (z % 3 === 2) ? shadeCol(wall, 0.82) : undefined);
  for (let z = 11; z <= 22; z++) {
    const half = (23 - z) * 1.05;
    for (let y = 0; y < 26; y++) {
      if (Math.abs(y - 12.5) > half) continue;
      const edge = Math.abs(y - 12.5) > half - 1.3;
      m.box(1, y, z, 30, y, z, edge ? roof : shadeCol(wall, 0.9));
    }
  }
  if (snow) m.paint((x, y, z) => (z >= 11 && m.isTop(x, y, z) && hash3(x, y, z, seed) > 0.12) ? 0xf2f7ff : undefined);
  m.box(30, 11, 0, 30, 14, 6, P.dkbrown);
  m.box(30, 5, 4, 30, 8, 7, EM(P.amber)); m.box(30, 17, 4, 30, 20, 7, EM(P.amber));
  m.box(8, 22, 4, 12, 22, 7, EM(P.amber)); m.box(20, 22, 4, 24, 22, 7, EM(P.amber));
  m.box(8, 3, 4, 12, 3, 7, EM(P.amber)); m.box(20, 3, 4, 24, 3, 7, EM(P.amber));
  m.box(7, 6, 11, 10, 9, 23, P.rust);
  if (snow) m.box(7, 6, 23, 10, 9, 23, 0xf2f7ff);
  return m;
}

function mIgloo() {
  const m = new Vox(26, 26, 13);
  m.ball(12.5, 12.5, 0, 12, 12, 12, 0xeaf3ff);
  m.paint((x, y, z) => {
    if (z % 3 === 2) return 0xbcd6f0;
    return ((x + ((z / 3) | 0) * 2) % 6 === 0) ? 0xcfe2f7 : undefined;
  });
  m.box(21, 10, 0, 25, 15, 5, 0xeaf3ff);
  m.box(24, 11, 0, 25, 14, 3, P.night);
  return m;
}

function mCrystal(seed) {
  const m = new Vox(14, 14, 20), r = new RNG(seed);
  for (let i = 0; i < 5; i++) {
    const cx = 7 + r.range(-3.5, 3.5), cy = 7 + r.range(-3.5, 3.5), h = r.int(8, 19), rad = r.range(1.6, 2.8);
    m.cone(cx, cy, 0, h, rad, 0.3, EM(i % 2 ? 0x9ae6ff : 0x5fc8f5));
  }
  m.paint((x, y, z) => hash3(x, y, z, seed) > 0.86 ? EM(P.white) : undefined);
  return m;
}

function mPyramid() {
  const m = new Vox(48, 48, 26);
  for (let z = 0; z < 26; z++) {
    const inset = Math.floor(z * 0.92);
    if (inset > 23) break;
    m.box(inset, inset, z, 47 - inset, 47 - inset, z, (z % 3 === 2) ? 0xcf9a55 : 0xe2b76a);
  }
  m.paint((x, y, z) => hash3(x >> 1, y >> 1, z, 8) > 0.82 ? 0xd4a35d : undefined);
  return m;
}

function mBarrel(col) {
  const m = new Vox(9, 9, 11);
  m.cyl(4, 4, 0, 10, 3.6, col);
  m.paint((x, y, z) => (z === 2 || z === 7) ? P.silver : (z === 10 && Math.hypot(x - 4, y - 4) < 2.6 ? shadeCol(col, 0.75) : undefined));
  return m;
}

function mBones() {
  const m = new Vox(18, 12, 7);
  for (let x = 2; x <= 14; x += 3) {
    for (let y = 1; y <= 10; y++) {
      const z = Math.round(5.5 - Math.pow((y - 5.5) / 4.5, 2) * 5.5);
      if (z >= 0) m.box(x, y, Math.max(0, z - 1), x, y, z, P.bone);
    }
  }
  m.box(1, 5, 0, 16, 6, 0, P.bone);
  return m;
}

function mTextStack(text, depth, front, side, px = 2) {
  const m = new Vox((text.length * 6 - 1) * px + 2, 7 * px + 2, depth);
  for (let i = 0; i < text.length; i++) {
    const g = FONT_GLYPHS[text[i]];
    if (!g) continue;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      if (g[r][c] !== '#') continue;
      for (let a = 0; a < px; a++) for (let b = 0; b < px; b++) for (let z = 0; z < depth; z++) {
        const t = z / Math.max(1, depth - 1);
        m.set(1 + (i * 6 + c) * px + a, 1 + r * px + b, z, EM(z === depth - 1 ? front(i, r) : mixCol(side[0], side[1], t)));
      }
    }
  }
  return m;
}

// Lettering that stands upright on the ground, so it reads from the front and
// shows real depth when it turns.
function mTextUpright(text, px, depth, frontA, frontB, top, side) {
  const m = new Vox((text.length * 6 - 1) * px, depth, 7 * px);
  for (let i = 0; i < text.length; i++) {
    const g = FONT_GLYPHS[text[i]];
    if (!g) continue;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      if (g[r][c] !== '#') continue;
      for (let a = 0; a < px; a++) for (let b = 0; b < px; b++) for (let y = 0; y < depth; y++) {
        const z = (6 - r) * px + b;
        m.set((i * 6 + c) * px + a, y, z, y >= depth - 3 ? mixCol(frontB, frontA, z / (7 * px - 1)) : side);
      }
    }
  }
  m.paint((x, y, z) => !m.get(x, y, z + 1) ? top : undefined);
  m.paint((x, y, z, c) => EM(c));
  return m;
}

// ---------------------------------------------------------------- registry

const MODELS = {};
const MODEL_BUILDERS = {
  oakA: () => [mOak(11, 0x3f9a4b, 0x318a45, 0x6cc65a), { grain: 0.1 }],
  oakB: () => [mOak(23, 0x58b04a, 0x3f9a4b, 0x8bd764, P.red), { grain: 0.1 }],
  oakC: () => [mOak(37, 0x2f8a52, 0x26734a, 0x52b068), { grain: 0.1 }],
  blossom: () => [mOak(41, 0xf29bb8, 0xe07aa0, 0xffd0de), { grain: 0.08 }],
  autumn: () => [mOak(53, 0xe8843a, 0xcf5a2c, 0xfbbf4a), { grain: 0.1 }],
  pine: () => [mPine(3, false), { grain: 0.12 }],
  pineSnow: () => [mPine(5, true), { grain: 0.08 }],
  palm: () => [mPalm(1, false), { grain: 0.1 }],
  palmNeon: () => [mPalm(2, true), {}],
  cactus: () => [mCactus(1), { grain: 0.06 }],
  rockA: () => [mRock(3, 20, 18, 12, [0x5d6272, 0x767c8e, 0x8f95a6, 0xa8adbb]), { grain: 0.12 }],
  rockB: () => [mRock(8, 12, 12, 8, [0x5d6272, 0x767c8e, 0x9aa0b0]), { grain: 0.12 }],
  rockSand: () => [mRock(5, 22, 20, 14, [0xa8552f, 0xbe6a3a, 0xd98d52, 0xe2a765]), { grain: 0.1 }],
  rockSandS: () => [mRock(13, 12, 12, 8, [0xa8552f, 0xc47445, 0xe2a765]), { grain: 0.1 }],
  rockIce: () => [mRock(21, 20, 18, 13, [0x7aa5d6, 0x9cc4ea, 0xc5e2f8, 0xf2f7ff]), { grain: 0.08 }],
  mesa: () => [mMesa(4), { grain: 0.08 }],
  bush: () => [mBush(1, 0x3f9a4b, 0x58b04a, P.red), { grain: 0.1 }],
  bushSnow: () => [mBush(2, 0xdfeaf7, 0xf7fbff, null), { grain: 0.05 }],
  bushDry: () => [mBush(3, 0xa7903f, 0xc4ad4f, null), { grain: 0.1 }],
  tires: () => [mTires(0), {}],
  tires2: () => [mTires(1), {}],
  cone: () => [mCone(), {}],
  barrier: () => [mBarrier(), {}],
  sign: () => [mSign(), {}],
  hay: () => [mHay(), { grain: 0.06 }],
  fence: () => [mFence(), {}],
  stand: () => [mGrandstand(77), {}],
  pillar: () => [mGantryPillar(), {}],
  crate: () => [mCrate(), {}],
  rocket: () => [mRocket(), {}],
  ball: () => [mBall(), {}],
  bomb: () => [mBomb(false), {}],
  bombLit: () => [mBomb(true), {}],
  oil: () => [mOil(), { ao: false }],
  nitro: () => [mNitro(), {}],
  shield: () => [mShieldOrb(), {}],
  bolt: () => [mBolt(), {}],
  star: () => [mStar(), {}],
  meteor: () => [mMeteor(6), {}],
  trophyGold: () => [mTrophy(P.amber, P.yellow), {}],
  trophySilver: () => [mTrophy(P.steel, P.silver), {}],
  trophyBronze: () => [mTrophy(P.clay, P.tan), {}],
  bldA: () => [mBuilding(1, 38, 38, 44, 0x3b4266, [P.yellow, P.cyan]), {}],
  bldB: () => [mBuilding(2, 46, 32, 58, 0x4a3f6b, [0xff6ad5, P.yellow]), {}],
  bldC: () => [mBuilding(3, 30, 30, 32, 0x2f4a66, [P.cyan, P.lime]), {}],
  bldD: () => [mBuilding(4, 42, 42, 70, 0x33385a, [P.amber, P.white, P.cyan]), {}],
  lamp: () => [mLamp(0xfff2b0), {}],
  lampPink: () => [mLamp(0xff6ad5), {}],
  contRed: () => [mContainer(P.red), {}],
  contBlue: () => [mContainer(P.blue), {}],
  contGreen: () => [mContainer(P.dkgreen), {}],
  snowman: () => [mSnowman(), {}],
  cabin: () => [mHouse(1, 0x8a5a3c, 0x5a3a2e, true), { grain: 0.05 }],
  barn: () => [mHouse(2, 0xc2413b, 0x5a6988, false), { grain: 0.04 }],
  igloo: () => [mIgloo(), {}],
  crystal: () => [mCrystal(4), {}],
  pyramid: () => [mPyramid(), {}],
  barrel: () => [mBarrel(P.red), {}],
  barrelBlue: () => [mBarrel(P.blue), {}],
  bones: () => [mBones(), {}],
};

function getModel(name) {
  let m = MODELS[name];
  if (m) return m;
  const b = MODEL_BUILDERS[name];
  if (b) {
    const [vox, opt] = b();
    m = bakeModel(vox, opt);
  } else if (name.startsWith('kart:')) {
    const r = RACERS.find(q => q.id === name.slice(5));
    m = bakeModel(buildKartVox(r), { px: 15, py: 10 });
  } else if (name.startsWith('beam:')) {
    m = bakeModel(mGantryBeam(parseInt(name.slice(5), 10)), {});
  } else if (name.startsWith('text:')) {
    // text:<style>:<string>
    const parts = name.split(':');
    const style = parts[1], str = parts.slice(2).join(':');
    if (style === 'num') m = bakeModel(mTextUpright(str, 4, 6, 0xfee761, P.orange, 0xfffbe0, P.rust), { ao: false });
    else if (style === 'go') m = bakeModel(mTextUpright(str, 4, 6, 0xa8e85a, P.dkgreen, 0xf0ffd8, P.forest), { ao: false });
    else if (style === 'fin') m = bakeModel(mTextUpright(str, 3, 6, 0x9ff3ff, P.blue, P.white, P.navy), { ao: false });
    else if (style === 'logo') m = bakeModel(mTextStack(str, 7, (i, r) => mixCol(0xfff7b0, P.amber, r / 6), [P.maroon, P.orange], 3), { ao: false });
    else if (style === 'logo2') m = bakeModel(mTextStack(str, 7, (i, r) => mixCol(0xd8fbff, P.blue, r / 6), [P.navy, 0x1f7bd0], 3), { ao: false });
    else m = bakeModel(mTextStack(str, 6, (i, r) => mixCol(P.white, P.amber, r / 6), [P.maroon, P.red], 4), { ao: false });
  } else {
    throw new Error('unknown model ' + name);
  }
  MODELS[name] = m;
  return m;
}
