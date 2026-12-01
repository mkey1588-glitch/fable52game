'use strict';
// Track geometry. Pure data (no DOM) so the simulation can run headless.
//
// A track is a closed spline resampled every ~6px. From it we derive a racing
// line for the CPUs, a distance field (how far every ground cell is from the
// road edge), the surface grid used by kart physics, and the scenery layout.

const SURF = { ROAD: 0, CURB: 1, SHOULDER: 2, ROUGH: 3, WATER: 4, ICE: 5 };
const TRACK_DS = 6;
const TRACK_MARGIN = 460;
const CELL = 128;

// r: collision radius (0 = drive through), sp: spacing radius, h: height in layers
const PROP_INFO = {
  oakA: { r: 3.5, sp: 15, h: 30 }, oakB: { r: 3.5, sp: 15, h: 30 }, oakC: { r: 3.5, sp: 15, h: 30 },
  blossom: { r: 3.5, sp: 15, h: 30 }, autumn: { r: 3.5, sp: 15, h: 30 },
  pine: { r: 3, sp: 12, h: 36 }, pineSnow: { r: 3, sp: 12, h: 36 },
  palm: { r: 2.5, sp: 15, h: 28 }, palmNeon: { r: 2.5, sp: 15, h: 28 },
  cactus: { r: 3.5, sp: 9, h: 22 },
  rockA: { r: 8, sp: 13, h: 12 }, rockSand: { r: 8.5, sp: 14, h: 14 }, rockIce: { r: 8, sp: 13, h: 13 },
  rockB: { r: 5, sp: 8, h: 8 }, rockSandS: { r: 5, sp: 8, h: 8 },
  mesa: { r: 17, sp: 30, h: 30 },
  bush: { r: 0, sp: 9, h: 9 }, bushSnow: { r: 0, sp: 9, h: 9 }, bushDry: { r: 0, sp: 9, h: 9 },
  tires: { r: 5.5, sp: 6, h: 12 }, tires2: { r: 5.5, sp: 6, h: 12 },
  barrier: { r: 6, sp: 10, h: 7 }, sign: { r: 0, sp: 12, h: 19 }, hay: { r: 6, sp: 9, h: 8 }, fence: { r: 0, sp: 10, h: 8 },
  stand: { r: 0, sp: 40, h: 24 }, pillar: { r: 5, sp: 6, h: 26 },
  bldA: { r: 21, sp: 30, h: 44 }, bldB: { r: 20, sp: 32, h: 58 }, bldC: { r: 17, sp: 24, h: 32 }, bldD: { r: 23, sp: 33, h: 70 },
  lamp: { r: 2, sp: 6, h: 24 }, lampPink: { r: 2, sp: 6, h: 24 },
  contRed: { r: 0, sp: 22, h: 14 }, contBlue: { r: 0, sp: 22, h: 14 }, contGreen: { r: 0, sp: 22, h: 14 },
  snowman: { r: 5, sp: 9, h: 20 }, cabin: { r: 13, sp: 24, h: 24 }, barn: { r: 13, sp: 24, h: 24 },
  igloo: { r: 11, sp: 17, h: 13 }, crystal: { r: 5, sp: 9, h: 20 }, pyramid: { r: 22, sp: 34, h: 26 },
  barrel: { r: 4, sp: 6, h: 11 }, barrelBlue: { r: 4, sp: 6, h: 11 }, bones: { r: 0, sp: 10, h: 7 },
};

function crPoint(p0, p1, p2, p3, u, key) {
  // centripetal Catmull-Rom
  const d = (a, b) => Math.max(1e-3, Math.pow(Math.hypot(b.x - a.x, b.y - a.y), 0.5));
  const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
  const t = lerp(t1, t2, u);
  const a1 = lerp(p0[key], p1[key], (t - t0) / (t1 - t0));
  const a2 = lerp(p1[key], p2[key], (t - t1) / (t2 - t1));
  const a3 = lerp(p2[key], p3[key], (t - t2) / (t3 - t2));
  const b1 = lerp(a1, a2, (t - t0) / (t2 - t0));
  const b2 = lerp(a2, a3, (t - t1) / (t3 - t1));
  return lerp(b1, b2, (t - t1) / (t2 - t1));
}

function smoothRing(arr, radius, passes) {
  const n = arr.length;
  let a = arr, b = new Float32Array(n);
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let k = -radius; k <= radius; k++) s += a[mod(i + k, n)];
      b[i] = s / (radius * 2 + 1);
    }
    const t = a; a = b; b = t;
  }
  if (a !== arr) arr.set(a);
  return arr;
}

function buildTrack(def) {
  const t = { def, id: def.id, name: def.name, theme: def.theme, seed: def.seed || 1 };
  const sc = def.scale || 1, defW = def.width || 64;
  const pts = def.points.map(p => ({ x: p[0] * sc, y: p[1] * sc, w: p[2] || defW }));
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  for (const p of pts) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  const offX = TRACK_MARGIN - minX, offY = TRACK_MARGIN - minY;
  for (const p of pts) { p.x += offX; p.y += offY; }
  t.W = (Math.ceil((maxX - minX + TRACK_MARGIN * 2) / 2)) * 2;
  t.H = (Math.ceil((maxY - minY + TRACK_MARGIN * 2) / 2)) * 2;
  t.toWorld = (x, y) => [x * sc + offX, y * sc + offY];

  // ---- dense spline, then uniform arc-length resample
  const dense = [];
  const np = pts.length;
  for (let i = 0; i < np; i++) {
    const p0 = pts[mod(i - 1, np)], p1 = pts[i], p2 = pts[(i + 1) % np], p3 = pts[(i + 2) % np];
    for (let k = 0; k < 40; k++) {
      const u = k / 40;
      dense.push({ x: crPoint(p0, p1, p2, p3, u, 'x'), y: crPoint(p0, p1, p2, p3, u, 'y'), w: lerp(p1.w, p2.w, smoothstep(0, 1, u)) });
    }
  }
  const cum = [0];
  for (let i = 0; i < dense.length; i++) {
    const a = dense[i], b = dense[(i + 1) % dense.length];
    cum.push(cum[i] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const L = cum[dense.length];
  const N = Math.round(L / TRACK_DS), ds = L / N;
  t.n = N; t.ds = ds; t.length = L;
  const x = t.x = new Float32Array(N), y = t.y = new Float32Array(N), hw = t.hw = new Float32Array(N);
  let di = 0;
  for (let i = 0; i < N; i++) {
    const s = i * ds;
    while (cum[di + 1] < s) di++;
    const u = (s - cum[di]) / Math.max(1e-6, cum[di + 1] - cum[di]);
    const a = dense[di], b = dense[(di + 1) % dense.length];
    x[i] = lerp(a.x, b.x, u); y[i] = lerp(a.y, b.y, u); hw[i] = lerp(a.w, b.w, u);
  }
  smoothRing(hw, 6, 2);
  const tx = t.tx = new Float32Array(N), ty = t.ty = new Float32Array(N);
  const nx = t.nx = new Float32Array(N), ny = t.ny = new Float32Array(N);
  const ang = t.ang = new Float32Array(N), k = t.k = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = mod(i - 1, N), b = (i + 1) % N;
    const dx = x[b] - x[a], dy = y[b] - y[a], l = Math.hypot(dx, dy) || 1;
    tx[i] = dx / l; ty[i] = dy / l; nx[i] = -ty[i]; ny[i] = tx[i];
    ang[i] = Math.atan2(dy, dx);
  }
  for (let i = 0; i < N; i++) k[i] = angDiff(ang[(i + 1) % N], ang[mod(i - 1, N)]) / (2 * ds);
  smoothRing(k, 3, 2);

  // ---- racing line: an elastic band pulled tight inside the road
  const off = t.lineOff = new Float32Array(N);
  const K = 5;
  for (let it = 0; it < 320; it++) {
    for (let i = 0; i < N; i++) {
      const a = mod(i - K, N), b = (i + K) % N;
      const mx = (x[a] + nx[a] * off[a] + x[b] + nx[b] * off[b]) / 2;
      const my = (y[a] + ny[a] * off[a] + y[b] + ny[b] * off[b]) / 2;
      const want = (mx - x[i]) * nx[i] + (my - y[i]) * ny[i];
      const lim = hw[i] - 22;
      off[i] = clamp(lerp(off[i], want, 0.6), -lim, lim);
    }
  }
  smoothRing(off, 4, 2);
  const lx = t.lx = new Float32Array(N), ly = t.ly = new Float32Array(N), lk = t.lk = new Float32Array(N);
  for (let i = 0; i < N; i++) { lx[i] = x[i] + nx[i] * off[i]; ly[i] = y[i] + ny[i] * off[i]; }
  {
    const la = new Float32Array(N);
    for (let i = 0; i < N; i++) la[i] = Math.atan2(ly[(i + 1) % N] - ly[mod(i - 1, N)], lx[(i + 1) % N] - lx[mod(i - 1, N)]);
    for (let i = 0; i < N; i++) {
      const a = mod(i - 1, N), b = (i + 1) % N;
      lk[i] = angDiff(la[b], la[a]) / Math.max(1, Math.hypot(lx[b] - lx[a], ly[b] - ly[a]));
    }
    smoothRing(lk, 3, 2);
  }
  // cumulative heading of the racing line, so "how much does the road turn ahead" is O(1)
  const lcum = t.lcum = new Float32Array(N + 1);
  for (let i = 0; i < N; i++) lcum[i + 1] = lcum[i] + lk[i] * ds;
  t.turnAhead = (i, count) => {
    i = mod(i, N);
    const j = i + count;
    return j <= N ? lcum[j] - lcum[i] : (lcum[N] - lcum[i]) + lcum[j - N];
  };

  // ---- curbs on bends, ice zones
  const curb = t.curb = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (Math.abs(k[i]) > 1 / 420) for (let j = -8; j <= 8; j++) curb[mod(i + j, N)] = 1;
  const ice = t.ice = new Uint8Array(N);
  for (const z of (def.ice || [])) for (let i = Math.round(z[0] * N); i < Math.round(z[1] * N); i++) ice[mod(i, N)] = 1;

  // ---- water blobs
  t.water = (def.water || []).map(w => {
    const [wx, wy] = t.toWorld(w.x, w.y);
    return { x: wx, y: wy, rx: w.rx * sc, ry: w.ry * sc };
  });
  t.waterVal = (px, py) => {
    let best = 9;
    for (const w of t.water) {
      const dx = (px - w.x) / w.rx, dy = (py - w.y) / w.ry;
      if (dx > 1.4 || dx < -1.4 || dy > 1.4 || dy < -1.4) continue;
      const q = (dx * dx + dy * dy) * (0.82 + 0.36 * vnoise(px / 46, py / 46, t.seed + 77));
      if (q < best) best = q;
    }
    return best;
  };

  // ---- fine field (2px cells): distance to road edge, distance along track, signed lateral offset
  const gw = t.gw = t.W >> 1, gh = t.gh = t.H >> 1;
  const fe = t.fe = new Float32Array(gw * gh).fill(1e12);
  const fs = t.fs = new Float32Array(gw * gh);
  const fo = t.fo = new Float32Array(gw * gh);
  const fsg = new Int8Array(gw * gh);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    const ax = x[i], ay = y[i], dx = x[j] - ax, dy = y[j] - ay, len2 = dx * dx + dy * dy;
    const R = Math.max(hw[i], hw[j]) + 74;
    const gx0 = Math.max(0, Math.floor((Math.min(ax, x[j]) - R) / 2)), gx1 = Math.min(gw - 1, Math.ceil((Math.max(ax, x[j]) + R) / 2));
    const gy0 = Math.max(0, Math.floor((Math.min(ay, y[j]) - R) / 2)), gy1 = Math.min(gh - 1, Math.ceil((Math.max(ay, y[j]) + R) / 2));
    for (let gy = gy0; gy <= gy1; gy++) {
      const py = gy * 2 + 1;
      for (let gx = gx0; gx <= gx1; gx++) {
        const px = gx * 2 + 1;
        let u = ((px - ax) * dx + (py - ay) * dy) / len2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = ax + dx * u - px, qy = ay + dy * u - py, d2 = qx * qx + qy * qy;
        const c = gy * gw + gx;
        if (d2 < fe[c]) {
          fe[c] = d2; fs[c] = (i + u) * ds; fo[c] = hw[i] + (hw[j] - hw[i]) * u;
          fsg[c] = (dx * (py - ay) - dy * (px - ax)) >= 0 ? 1 : -1;
        }
      }
    }
  }
  for (let c = 0; c < gw * gh; c++) {
    if (fe[c] > 1e11) { fe[c] = 999; fo[c] = 0; continue; }
    const d = Math.sqrt(fe[c]), half = fo[c];
    if (d - half > 72) { fe[c] = 999; fo[c] = 0; continue; }
    fe[c] = d - half; fo[c] = d * fsg[c];
  }

  // ---- coarse field (16px nodes) for anything far from the road
  const cw = t.cw = Math.ceil(t.W / 16) + 1, chh = t.chh = Math.ceil(t.H / 16) + 1;
  const ce = t.ce = new Float32Array(cw * chh).fill(1e9);
  for (let i = 0; i < N; i += 2) {
    const R = 660;
    const cx0 = Math.max(0, Math.floor((x[i] - R) / 16)), cx1 = Math.min(cw - 1, Math.ceil((x[i] + R) / 16));
    const cy0 = Math.max(0, Math.floor((y[i] - R) / 16)), cy1 = Math.min(chh - 1, Math.ceil((y[i] + R) / 16));
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const d = Math.hypot(cx * 16 - x[i], cy * 16 - y[i]) - hw[i];
      const c = cy * cw + cx;
      if (d < ce[c]) ce[c] = d;
    }
  }
  t.edgeDist = (px, py) => {
    if (px < 0 || py < 0 || px >= t.W - 1 || py >= t.H - 1) return 999;
    const v = fe[(py >> 1) * gw + (px >> 1)];
    if (v < 900) return v;
    const fx = px / 16, fy = py / 16, ix = fx | 0, iy = fy | 0, ux = fx - ix, uy = fy - iy;
    const c = iy * cw + ix;
    return Math.max(60, lerp(lerp(ce[c], ce[c + 1], ux), lerp(ce[c + cw], ce[c + cw + 1], ux), uy));
  };

  // ---- surface grid
  const surf = t.surf = new Uint8Array(gw * gh);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const c = gy * gw + gx, e = fe[c];
    let sv = SURF.ROUGH;
    if (e < 900) {
      const si = Math.min(N - 1, (fs[c] / ds) | 0);
      if (e < 0) sv = ice[si] ? SURF.ICE : SURF.ROAD;
      else if (e < 8 && curb[si]) sv = SURF.CURB;
      else if (e < 14) sv = SURF.SHOULDER;
    }
    if (sv === SURF.ROUGH && t.water.length && (e > 900 || e > 16) && t.waterVal(gx * 2 + 1, gy * 2 + 1) < 1) sv = SURF.WATER;
    surf[c] = sv;
  }
  t.surfAt = (px, py) => {
    if (px < 0 || py < 0 || px >= t.W || py >= t.H) return SURF.ROUGH;
    return surf[(py >> 1) * gw + (px >> 1)];
  };

  // ---- sample lookups
  t.pos = (i, lat) => { i = mod(i, N); return [x[i] + nx[i] * lat, y[i] + ny[i] * lat]; };
  // nearest sample to a point, searching a window around a hint
  t.locate = (px, py, hint, back, fwd) => {
    let best = hint, bd = 1e18;
    for (let j = hint - back; j <= hint + fwd; j++) {
      const i = mod(j, N), dx = px - x[i], dy = py - y[i], d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  };
  t.locateGlobal = (px, py) => {
    let best = 0, bd = 1e18;
    for (let i = 0; i < N; i++) { const dx = px - x[i], dy = py - y[i], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
    return best;
  };
  t.lateral = (px, py, i) => (px - x[i]) * nx[i] + (py - y[i]) * ny[i];

  // ---- gameplay features
  t.boxes = [];
  t.boxRows = [];
  for (const u of (def.items || [])) {
    const i = mod(Math.round(u * N), N), span = hw[i] - 14;
    const row = { idx: i, boxes: [] };
    for (const f of [-0.84, -0.42, 0, 0.42, 0.84]) {
      const [bx, by] = t.pos(i, f * span);
      row.boxes.push(t.boxes.length);
      t.boxes.push({ x: bx, y: by, idx: i, lat: f * span });
    }
    t.boxRows.push(row);
  }
  t.pads = (def.boosts || []).map(b => {
    const i = mod(Math.round(b[0] * N), N);
    const [px, py] = t.pos(i, b[1] * (hw[i] - 20));
    return { x: px, y: py, ang: ang[i], idx: i, hl: 17, hwid: 14 };
  });
  t.ramps = (def.ramps || []).map(b => {
    const i = mod(Math.round(b[0] * N), N);
    const [px, py] = t.pos(i, b[1] * (hw[i] - 26));
    return { x: px, y: py, ang: ang[i], idx: i, hl: 9, hwid: 22 };
  });
  t.slots = [];
  for (let s = 0; s < 8; s++) {
    const i = mod(N - 5 - s * 3, N);
    const [px, py] = t.pos(i, (s % 2 ? 1 : -1) * 22);
    t.slots.push({ x: px, y: py, ang: ang[i], idx: i });
  }

  // ---- scenery
  t.props = [];
  t.dyn = [];
  t.overheads = [];
  t.cols = Math.ceil(t.W / CELL); t.rows = Math.ceil(t.H / CELL);
  t.cells = [];
  for (let i = 0; i < t.cols * t.rows; i++) t.cells.push([]);
  decorateTrack(t);
  for (let i = 0; i < t.props.length; i++) {
    const p = t.props[i];
    const cx = clamp((p.x / CELL) | 0, 0, t.cols - 1), cy = clamp((p.y / CELL) | 0, 0, t.rows - 1);
    t.cells[cy * t.cols + cx].push(p);
  }
  return t;
}

// ---------------------------------------------------------------- scenery placement

function addProp(t, m, px, py, a, opts) {
  const info = PROP_INFO[m] || { r: 0, sp: 8, h: 8 };
  const p = { m, x: px, y: py, a: a || 0, r: info.r, sp: info.sp, h: info.h };
  if (opts) Object.assign(p, opts);
  t.props.push(p);
  return p;
}

function propFree(t, px, py, sp) {
  for (const p of t.props) {
    const d = sp + p.sp;
    const dx = p.x - px, dy = p.y - py;
    if (dx > -d && dx < d && dy > -d && dy < d && dx * dx + dy * dy < d * d) return false;
  }
  return true;
}

function scatter(t, rng, attempts, pick) {
  for (let n = 0; n < attempts; n++) {
    const px = rng.range(30, t.W - 30), py = rng.range(30, t.H - 30);
    const e = t.edgeDist(px | 0, py | 0);
    if (e < 20 || e > 440) continue;
    const wv = t.water.length ? t.waterVal(px, py) : 9;
    if (wv < 1.08) continue;
    const cluster = vnoise(px / 190, py / 190, t.seed + 5);
    const name = pick(rng, e, cluster, wv, px, py);
    if (!name) continue;
    const info = PROP_INFO[name];
    if (e < info.h * 0.72 + 12) continue;
    if (!propFree(t, px, py, info.sp)) continue;
    addProp(t, name, px, py, 0);
  }
}

const THEME_SCATTER = {
  meadow(rng, e, cl) {
    if (cl < 0.34 && !rng.chance(0.12)) return null;
    const r = rng.next();
    if (e > 110 && r < 0.012) return 'barn';
    if (r < 0.26) return 'oakA';
    if (r < 0.46) return 'oakB';
    if (r < 0.62) return 'oakC';
    if (r < 0.72) return 'blossom';
    if (r < 0.86) return 'bush';
    if (r < 0.92) return 'rockB';
    if (r < 0.96) return 'rockA';
    return 'hay';
  },
  desert(rng, e, cl, wv) {
    if (wv < 1.9) return rng.chance(0.75) ? 'palm' : 'bushDry';
    if (cl < 0.4 && !rng.chance(0.2)) return null;
    const r = rng.next();
    if (e > 230 && r < 0.012) return 'pyramid';
    if (e > 120 && r < 0.07) return 'mesa';
    if (r < 0.38) return 'cactus';
    if (r < 0.55) return 'rockSand';
    if (r < 0.72) return 'rockSandS';
    if (r < 0.9) return 'bushDry';
    return 'bones';
  },
  snow(rng, e, cl) {
    if (cl < 0.36 && !rng.chance(0.14)) return null;
    const r = rng.next();
    if (e > 100 && r < 0.015) return 'cabin';
    if (e > 70 && r < 0.03) return 'igloo';
    if (r < 0.58) return 'pineSnow';
    if (r < 0.7) return 'rockIce';
    if (r < 0.82) return 'bushSnow';
    if (r < 0.9) return 'crystal';
    return 'snowman';
  },
  city(rng, e, cl, wv) {
    if (wv < 1.7) return rng.pick(['contRed', 'contBlue', 'contGreen', 'barrel', 'barrelBlue']);
    const r = rng.next();
    if (e > 60 && r < 0.5) return rng.pick(['bldA', 'bldB', 'bldC', 'bldD', 'bldA', 'bldC']);
    if (r < 0.62) return 'palmNeon';
    if (r < 0.7) return rng.pick(['contRed', 'contBlue', 'contGreen']);
    if (r < 0.76) return rng.pick(['barrel', 'barrelBlue']);
    return null;
  },
};

function decorateTrack(t) {
  const rng = new RNG(t.seed * 7919 + 13);
  const N = t.n, { x, y, nx, ny, hw, ang, k } = t;
  const ok = (px, py, minE) => px > 20 && py > 20 && px < t.W - 20 && py < t.H - 20 &&
    t.edgeDist(px | 0, py | 0) >= minE && (!t.water.length || t.waterVal(px, py) > 1.05);

  // start gantry
  const span = Math.round(hw[0] * 2 + 34);
  t.overheads.push({ m: 'beam:' + span, x: x[0], y: y[0], a: ang[0], z: 26 });
  for (const s of [-1, 1]) addProp(t, 'pillar', x[0] + nx[0] * s * (hw[0] + 13), y[0] + ny[0] * s * (hw[0] + 13), ang[0]);

  // grandstands by the start straight
  for (const s of [-1, 1]) {
    for (const back of [10, 24]) {
      const i = mod(N - back, N), dist = hw[i] + 46;
      const px = x[i] + nx[i] * s * dist, py = y[i] + ny[i] * s * dist;
      if (!ok(px, py, 38)) continue;
      const a = ang[i] + (s > 0 ? 0 : Math.PI);
      if (!propFree(t, px, py, 34)) continue;
      addProp(t, 'stand', px, py, a);
      for (let c = -2; c <= 2; c++) addProp(t, null, px + Math.cos(a) * c * 13, py + Math.sin(a) * c * 13, 0, { r: 13, sp: 0 });
    }
  }

  // corners: arrow boards and tyre walls outside, cones at the apex
  let i = 0;
  while (i < N && Math.abs(k[i]) > 1 / 240) i++;
  const startScan = i;
  for (let c = 0; c < N;) {
    const a = mod(startScan + c, N);
    if (Math.abs(k[a]) <= 1 / 240) { c++; continue; }
    let len = 0, sum = 0, peak = 0, apex = a;
    while (len < N && Math.abs(k[mod(a + len, N)]) > 1 / 240) {
      const kv = k[mod(a + len, N)];
      sum += kv; if (Math.abs(kv) > peak) { peak = Math.abs(kv); apex = mod(a + len, N); }
      len++;
    }
    c += len;
    if (len < 10) continue;
    const sg = sum > 0 ? 1 : -1;
    for (const f of [0.12, 0.38, 0.64]) {
      const j = mod(a + Math.round(len * f), N), dist = hw[j] + 27;
      const px = x[j] - nx[j] * sg * dist, py = y[j] - ny[j] * sg * dist;
      if (ok(px, py, 20) && propFree(t, px, py, 10)) addProp(t, 'sign', px, py, ang[j]);
    }
    if (peak > 1 / 175) {
      for (let q = Math.round(len * 0.2); q < len * 0.95; q += 2) {
        const j = mod(a + q, N), dist = hw[j] + 16;
        const px = x[j] - nx[j] * sg * dist, py = y[j] - ny[j] * sg * dist;
        if (ok(px, py, 11) && propFree(t, px, py, 5)) addProp(t, (q >> 1) % 2 ? 'tires' : 'tires2', px, py, 0);
      }
    }
    for (const q of [-3, 0, 3]) {
      const j = mod(apex + q, N), dist = hw[j] + 5;
      const px = x[j] + nx[j] * sg * dist, py = y[j] + ny[j] * sg * dist;
      if (ok(px, py, 2)) t.dyn.push({ m: 'cone', x: px, y: py });
    }
  }

  // theme extras along the road
  if (t.theme === 'city') {
    for (let j = 10; j < N; j += 22) {
      const s = (j / 22) % 2 ? 1 : -1, dist = hw[j] + 20;
      const px = x[j] + nx[j] * s * dist, py = y[j] + ny[j] * s * dist;
      if (ok(px, py, 14) && propFree(t, px, py, 8)) addProp(t, (j / 22) % 3 < 1 ? 'lampPink' : 'lamp', px, py, ang[j] + (s > 0 ? Math.PI * 1.5 : Math.PI * 0.5));
    }
  }
  if (t.theme === 'meadow') {
    for (let j = 40; j < N; j += 9) {
      if (Math.abs(k[j]) > 1 / 500 || rng.chance(0.55)) continue;
      const s = rng.sign(), dist = hw[j] + 24;
      const px = x[j] + nx[j] * s * dist, py = y[j] + ny[j] * s * dist;
      if (ok(px, py, 18) && propFree(t, px, py, 10)) addProp(t, 'fence', px, py, ang[j]);
    }
  }
  if (t.theme === 'desert' || t.theme === 'city') {
    for (let n = 0; n < 26; n++) {
      const j = rng.int(0, N - 1), s = rng.sign(), dist = hw[j] + rng.range(22, 34);
      const px = x[j] + nx[j] * s * dist, py = y[j] + ny[j] * s * dist;
      if (ok(px, py, 18) && propFree(t, px, py, 7)) addProp(t, rng.chance(0.5) ? 'barrel' : 'barrelBlue', px, py, 0);
    }
  }

  scatter(t, rng, def_attempts(t), THEME_SCATTER[t.theme] || THEME_SCATTER.meadow);

  // long props get extra colliders
  for (const p of t.props.slice()) {
    if (p.m && p.m.startsWith('cont')) {
      p.a = rng.pick([0, Math.PI / 2, 0.3, -0.4]);
      for (const c of [-9, 9]) addProp(t, null, p.x + Math.cos(p.a) * c, p.y + Math.sin(p.a) * c, 0, { r: 8, sp: 0 });
    }
  }
}

function def_attempts(t) {
  return Math.round((t.W * t.H) / 2600 * (t.def.density || 1));
}
