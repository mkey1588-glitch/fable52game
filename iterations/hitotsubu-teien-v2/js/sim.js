'use strict';
// ひとつぶ庭園 V3 — Cellular Automata Simulation Core (independent of DOM/Canvas)
const W = 168, H = 112, CH = 4, MC = 42, MR = 28;
const EMPTY = 0, WALL = 1, ROCK = 2, SAND = 3, WATER = 4, SEED = 5, PLANT = 6, FLAME = 7,
  STEAM = 8, EMBER = 9, ASH = 10, BRAMBLE = 11, BURN = 12, ICE = 13, BUD = 14, LANTERN = 15,
  DEW = 16, PSEED = 17, PETAL = 18;
const N4 = [-W, 1, W, -1];
const N8 = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
const MAX_FIREFLIES = 60;
const MAX_NECTAR = 28;
const TOOLS = {
  sand: { type: SAND, bw: 2, dens: 0.75, every: 1 },
  water: { type: WATER, bw: 2, dens: 0.6, every: 1 },
  seed: { type: SEED, bw: 1, dens: 0.5, every: 5 },
  ember: { type: EMBER, bw: 1, dens: 0.5, every: 4 },
  dew: { type: DEW, bw: 2, dens: 0.55, every: 1 },
  firefly: { type: -1, bw: 0, dens: 1, every: 8 },
  petal: { type: PSEED, bw: 1, dens: 0.55, every: 4 },
};
const ATTRACT_R2 = 20 * 20;

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const NOISE = new Uint8Array(W * H);
(function () { const r = mulberry32(777); for (let i = 0; i < W * H; i++) NOISE[i] = (r() * 256) | 0; })();

class Sim {
  constructor() {
    const n = W * H;
    this.g = new Uint8Array(n);   // cell type
    this.a = new Uint8Array(n);   // life, liquid direction, vine flags, petal season
    this.d = new Int16Array(n);   // vine depth / steam dir / entity index
    this.st = new Uint8Array(n);  // moved-this-tick stamp
    this.rock = new Uint32Array(n);
    this.buds = []; this.lanterns = []; this.events = [];
    this.fireflies = []; this.nectar = [];
    this._blossomPts = []; this._dewPts = []; this._blossomScanTick = -99;
    this.cnt = { grow: 0, hiss: 0, burn: 0, drip: 0, melt: 0, sink: 0, growDepth: 0, dewGlow: 0, fireflyOrbit: 0 };
    this.found = {};
    this.tick = 0; this.won = false; this.budget = {}; this.budget0 = {};
    this.rnd = Math.random;
    this.petalSeason = -1; // -1: auto cycle 0..3; 0..3: spring/summer/autumn/winter
    this.seasonSeq = 0;
    this.moonPhase = 2; // 0: New Moon, 1: Half Moon, 2: Full Moon
  }

  load(stage) {
    const g = this.g;
    this.stage = stage;
    this.rnd = mulberry32(stage.seed || 4242);
    g.fill(0); this.a.fill(0); this.d.fill(0); this.st.fill(0);
    this.buds = []; this.lanterns = []; this.events = []; this.found = {};
    this.fireflies = []; this.nectar = [];
    this._blossomPts = []; this._dewPts = []; this._blossomScanTick = -99;
    this.tick = 0; this.won = false; this.sinks = 0; this.seasonSeq = 0;
    this.moonPhase = 2;
    this.cnt = { grow: 0, hiss: 0, burn: 0, drip: 0, melt: 0, sink: 0, growDepth: 0, dewGlow: 0, fireflyOrbit: 0 };
    this.budget = Object.assign({}, stage.tools);
    this.budget0 = Object.assign({}, stage.tools);
    const ents = [];
    for (let r = 0; r < MR; r++) {
      const row = stage.map[r] || '';
      for (let c = 0; c < MC; c++) {
        const ch = row[c] || '.';
        let t = EMPTY;
        if (ch === '#') t = ROCK; else if (ch === 'x') t = BRAMBLE; else if (ch === 'I') t = ICE;
        else if (ch === '~') t = WATER; else if (ch === 's') t = SAND;
        else if (ch === 'B') ents.push(['bud', c * CH + 2, r * CH + 2]);
        else if (ch === 'L') ents.push(['lantern', c * CH + 1, r * CH + 2]);
        if (t) for (let y = 0; y < CH; y++) for (let x = 0; x < CH; x++) g[(r * CH + y) * W + c * CH + x] = t;
      }
    }
    this.smooth();
    const api = {
      rect(x0, y0, x1, y1, t) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = t; },
      poly(pts, t) {
        let x0 = W, x1 = 0, y0 = H, y1 = 0;
        for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        for (let y = Math.max(0, y0 | 0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0 | 0); x <= Math.min(W - 1, x1); x++) {
          let inside = false; const px = x + 0.5, py = y + 0.5;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
            if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
          }
          if (inside) g[y * W + x] = t;
        }
      },
      bud(x, y) { ents.push(['bud', x, y]); },
      lantern(x, y) { ents.push(['lantern', x, y]); },
    };
    if (stage.shape) stage.shape(api);
    // Bottle walls
    for (let y = 0; y < H; y++) { g[y * W] = WALL; g[y * W + W - 1] = WALL; }
    for (let x = 0; x < W; x++) g[(H - 1) * W + x] = WALL;
    const R = 9;
    for (let y = H - 1 - R; y < H; y++) for (let x = 0; x < R; x++) {
      const dx = R - x, dy = y - (H - 1 - R);
      if (dx * dx + dy * dy > R * R) { g[y * W + x] = WALL; g[y * W + W - 1 - x] = WALL; }
    }
    for (const [k, x, y] of ents) k === 'bud' ? this.addBud(x, y) : this.addLantern(x, y);
    this.computeRock();
    return this;
  }

  smooth() {
    const g = this.g, rnd = this.rnd, n = W * H;
    const solid = (x, y) => { if (x < 0 || x >= W || y >= H) return 1; if (y < 0) return 0; const t = g[y * W + x]; return (t === ROCK || t === BRAMBLE || t === ICE) ? 1 : 0; };
    const tmp = new Uint8Array(n);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x, t = g[p];
      if (t !== ROCK && t !== EMPTY) continue;
      const c = solid(x - 1, y) + solid(x + 1, y) + solid(x, y - 1) + solid(x, y + 1);
      if (c > 0 && c < 4 && rnd() < 0.22) tmp[p] = 1;
    }
    for (let p = 0; p < n; p++) if (tmp[p]) g[p] = g[p] === ROCK ? EMPTY : ROCK;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const p = y * W + x, t = g[p];
        if (t !== ROCK && t !== EMPTY) { tmp[p] = t; continue; }
        let c = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += solid(x + dx, y + dy);
        tmp[p] = c >= 5 ? ROCK : EMPTY;
      }
      g.set(tmp);
    }
  }

  computeRock() {
    const g = this.g, rock = this.rock;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (g[p] !== ROCK) continue;
      let dep = 0, q = p;
      while (dep < 9 && q >= W && g[q - W] === ROCK) { q -= W; dep++; }
      const open = q >= W ? (g[q - W] === EMPTY || g[q - W] === WATER || g[q - W] === DEW) : true;
      const nz = NOISE[p] / 255, band = Math.sin(y * 0.55 + NOISE[(y * 7) % (W * H)] * 0.02 + x * 0.05) * 0.5 + 0.5;
      let r, gg, b;
      if (open && dep < 2) { r = 78 + nz * 30; gg = 140 + nz * 40; b = 96 + nz * 20; if (dep === 1) { r -= 18; gg -= 26; b -= 12; } }
      else {
        const k = 1 - Math.min(dep, 9) * 0.035;
        r = (66 + band * 16 + nz * 10) * k; gg = (62 + band * 12 + nz * 10) * k; b = (98 + band * 18 + nz * 12) * k;
        let edge = 0;
        if (x > 0 && g[p - 1] !== ROCK && g[p - 1] !== WALL) edge = 1;
        if (x < W - 1 && g[p + 1] !== ROCK && g[p + 1] !== WALL) edge = 1;
        if (y < H - 1 && g[p + W] !== ROCK && g[p + W] !== WALL) edge = -1;
        if (edge > 0) { r += 16; gg += 16; b += 22; } else if (edge < 0) { r -= 14; gg -= 14; b -= 14; }
      }
      rock[p] = (255 << 24 | (b & 255) << 16 | (gg & 255) << 8 | (r & 255)) >>> 0;
    }
  }

  addBud(x, y) {
    x = Math.max(4, Math.min(W - 5, x | 0));
    y = Math.max(4, Math.min(H - 5, y | 0));
    const g = this.g, n = W * H, idx = this.buds.length, cells = [], per = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4) {
      const p = (y + dy) * W + x + dx;
      if (p >= 0 && p < n) { g[p] = BUD; this.d[p] = idx; cells.push(p); }
    }
    for (const p of cells) for (const d of N8) {
      const q = p + d;
      if (q >= 0 && q < n && g[q] !== BUD && per.indexOf(q) < 0) per.push(q);
    }
    const solidAt = (q) => { if (q < 0 || q >= n) return false; const t = g[q]; return t === ROCK || t === WALL; };
    let dir = 'up';
    if (solidAt((y + 3) * W + x)) dir = 'up'; else if (solidAt((y - 3) * W + x)) dir = 'down';
    else if (solidAt(y * W + x - 3)) dir = 'right'; else if (solidAt(y * W + x + 3)) dir = 'left';
    this.buds.push({ x, y, water: 0, need: 10, done: false, moonlit: false, per, dir, t: 0 });
  }

  addLantern(x, y) {
    x = Math.max(4, Math.min(W - 5, x | 0));
    y = Math.max(4, Math.min(H - 5, y | 0));
    const g = this.g, n = W * H, idx = this.lanterns.length, cells = [], per = [];
    for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const p = (y + dy) * W + x + dx;
      if (p >= 0 && p < n) { g[p] = LANTERN; this.d[p] = idx; cells.push(p); }
    }
    for (const p of cells) for (const d of N8) {
      const q = p + d;
      if (q >= 0 && q < n && g[q] !== LANTERN && per.indexOf(q) < 0) per.push(q);
    }
    const up = (y - 3) * W + x, dn = (y + 2) * W + x;
    const hang = up >= 0 && g[up] === ROCK && (dn >= n || g[dn] !== ROCK);
    this.lanterns.push({ x, y, lit: false, per, hang, vine: false, t: 0 });
  }

  disc(id) { if (!this.found[id]) { this.found[id] = 1; this.events.push(['disc', id]); } }

  pour(tool, cx) {
    const T = TOOLS[tool]; let b = this.budget[tool];
    if (!T || !(b > 0)) return 0;
    if (T.every > 1 && this.tick % T.every) return 0;

    if (tool === 'firefly') {
      const fx = Math.max(3, Math.min(W - 4, cx + (this.rnd() - 0.5) * 4));
      const fy = 3;
      if (this.fireflies.length >= MAX_FIREFLIES) this.fireflies.shift();
      this.fireflies.push({
        x: fx, y: fy,
        vx: (this.rnd() - 0.5) * 0.4,
        vy: 0.35 + this.rnd() * 0.25,
        phase: this.rnd() * 6.283,
        hue: this.rnd(),
        boost: 0,
        linger: 0,
        orbiting: false,
      });
      this.events.push(['firefly_spawn', fx, fy]);
      if (b !== Infinity) b--;
      this.budget[tool] = b;
      return 1;
    }

    const g = this.g; let n = 0;
    for (let dx = -T.bw; dx <= T.bw; dx++) {
      const x = cx + dx; if (x < 1 || x >= W - 1) continue;
      if (this.rnd() > T.dens) continue;
      const p = W + x; if (g[p] !== EMPTY) continue;
      g[p] = T.type; this.d[p] = 0;
      if (T.type === EMBER) this.a[p] = 200 + (this.rnd() * 55 | 0);
      else if (T.type === SEED) this.a[p] = 0;
      else if (T.type === PSEED) {
        const ssn = this.petalSeason >= 0 ? this.petalSeason : ((this.seasonSeq++) & 3);
        this.a[p] = (ssn & 3) << 4;
      } else {
        this.a[p] = this.rnd() < 0.5 ? 1 : 0;
      }
      n++; if (b !== Infinity && --b <= 0) { b = 0; break; }
    }
    this.budget[tool] = b; return n;
  }

  mv(p, q, s) { const g = this.g, a = this.a, d = this.d; g[q] = g[p]; a[q] = a[p]; d[q] = d[p]; g[p] = EMPTY; a[p] = 0; d[p] = 0; this.st[q] = s; }
  sw(p, q, s) {
    const g = this.g, a = this.a, d = this.d; let t;
    t = g[p]; g[p] = g[q]; g[q] = t; t = a[p]; a[p] = a[q]; a[q] = t; t = d[p]; d[p] = d[q]; d[q] = t;
    this.st[q] = s; this.st[p] = s;
  }
  powder(p, sink, s) {
    const g = this.g, b = p + W, tb = g[b];
    if (tb === EMPTY) { this.mv(p, b, s); return b; }
    if (tb === WATER || tb === DEW) { if (this.rnd() < sink) { this.sw(p, b, s); this.sinks++; return b; } return p; }
    if (tb === STEAM || tb === FLAME) { this.sw(p, b, s); return b; }
    const k = this.rnd() < 0.5 ? -1 : 1;
    for (let j = 0; j < 2; j++) {
      const kk = j ? -k : k, side = g[p + kk], q = b + kk, tq = g[q];
      if (side !== EMPTY && side !== WATER && side !== DEW && side !== STEAM && side !== FLAME) continue;
      if (tq === EMPTY) { this.mv(p, q, s); return q; }
      if ((tq === WATER || tq === DEW) && this.rnd() < sink) { this.sw(p, q, s); return q; }
    }
    return p;
  }
  liquid(p, s) {
    const g = this.g, a = this.a, rnd = this.rnd;
    const b = p + W, tb = g[b], selfT = g[p];
    if (tb === EMPTY) { this.mv(p, b, s); return b; }
    if (tb === STEAM || tb === FLAME) { this.sw(p, b, s); return b; }
    if (selfT === DEW && tb === WATER && rnd() < 0.2) { this.sw(p, b, s); return b; }
    const k = rnd() < 0.5 ? -1 : 1;
    if (g[b + k] === EMPTY && g[p + k] === EMPTY) { this.mv(p, b + k, s); return b + k; }
    if (g[b - k] === EMPTY && g[p - k] === EMPTY) { this.mv(p, b - k, s); return b - k; }
    const dir = (a[p] & 1) ? 1 : -1; let q = p, n = 0;
    while (n < 6 && g[q + dir] === EMPTY) { q += dir; n++; if (g[q + W] === EMPTY) break; }
    if (n > 0) { this.mv(p, q, s); return q; }
    a[p] ^= 1; return p;
  }
  ignite(q, s) {
    const t = this.g[q];
    if (t === PLANT || t === BRAMBLE || t === PETAL) this.disc('burn');
    this.g[q] = BURN; this.a[q] = 26 + (this.rnd() * 30 | 0); this.d[q] = 0; this.st[q] = s;
  }
  melt(q, s) { this.g[q] = WATER; this.a[q] = 0; this.d[q] = 0; this.st[q] = s; this.cnt.melt++; this.disc('melt'); }
  feed(b, src, amt = 1) {
    b.water += amt; b.src = src;
    this.events.push(['feed', b]);
    if (src === 1) this.disc('wick');
    else if (src === 2) this.disc('steambloom');
    else if (src === 3) { b.moonlit = true; this.disc('dew_bloom'); }
    if (b.water >= b.need) {
      b.done = true; b.t = this.tick;
      if (src === 0) this.disc('pool');
      this.events.push([b.moonlit ? 'dew_bloom' : 'bloom', b]);
    }
  }

  bloomPetalCluster(p, x, y, season, moonlit, rich, s) {
    const g = this.g, a = this.a, d = this.d, st = this.st, rnd = this.rnd;
    const baseFlags = (season & 3) | (moonlit ? 8 : 0);
    g[p] = PETAL; a[p] = baseFlags | 4; d[p] = 0; st[p] = s;
    const offsets = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let i = 0; i < offsets.length; i++) {
      if (i >= 4 && !rich && !moonlit && rnd() > 0.55) continue;
      const nx = x + offsets[i][0], ny = y + offsets[i][1];
      if (nx < 1 || nx >= W - 1 || ny < 1 || ny >= H - 1) continue;
      const q = ny * W + nx, tq = g[q];
      if (tq === EMPTY || tq === WATER || tq === DEW || tq === STEAM) {
        g[q] = PETAL; a[q] = baseFlags; d[q] = 0; st[q] = s;
      }
    }
    this.disc('petal_season');
    if (moonlit) this.disc('dew_bloom');
    this.events.push(['petal_bloom', x, y, season, moonlit]);
  }

  grow(p, x, y, av, dp, s) {
    if (dp >= 140 || y < 8) return false;
    const g = this.g, rnd = this.rnd;
    let tx = -1, ty = 0, best = ATTRACT_R2, tl = null;
    for (const b of this.buds) if (!b.done) { const dd = (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y); if (dd < best) { best = dd; tx = b.x; ty = b.y; tl = null; } }
    for (const l of this.lanterns) if (!l.lit && !l.vine) { const dd = (l.x - x) * (l.x - x) + (l.y - y) * (l.y - y); if (dd < best) { best = dd; tx = l.x; ty = l.y; tl = l; } }
    let q = -1;
    if (tx >= 0) {
      let bd = best;
      for (let i = 0; i < 8; i++) {
        const c = p + N8[i], t = g[c];
        if (t !== EMPTY && t !== WATER && t !== DEW && t !== STEAM) continue;
        const cx = c % W, cy = (c / W) | 0, dd = (tx - cx) * (tx - cx) + (ty - cy) * (ty - cy);
        if (dd < bd) { bd = dd; q = c; }
      }
    }
    if (q < 0) {
      const up = p - W, k = rnd() < 0.5 ? -1 : 1;
      const order = rnd() < 0.1 ? [up + k, up, up - k, p + k, p - k] : [up, up + k, up - k, p + k, p - k];
      for (const c of order) { const t = g[c]; if (t === EMPTY || t === WATER || t === DEW || t === STEAM) { q = c; break; } }
    }
    if (q < 0) return false;
    const keep = av & 122; // bits 1(rich),3(moonlit),4-5(season),6(seasonal)
    const wasDew = g[q] === DEW, wasLiquid = g[q] === WATER || wasDew;
    const rich = av & 2, moon = (av & 8) || wasDew;
    g[q] = PLANT; this.d[q] = dp + 1;
    this.a[q] = keep | (wasDew ? 8 : 0) | ((wasLiquid || (rich && rnd() < 0.6) || (moon && rnd() < 0.45)) ? 1 : 0);
    this.st[q] = s;
    this.cnt.grow++; if (dp > this.cnt.growDepth) this.cnt.growDepth = dp;
    if (tl) { for (const n of N8) if (g[q + n] === LANTERN) { tl.vine = true; break; } }
    if (dp > 8 && rnd() < 0.04) { const c = p + (rnd() < 0.5 ? -1 : 1); if (g[c] === EMPTY) { g[c] = PLANT; this.d[c] = dp + 1; this.a[c] = keep; this.st[c] = s; } }
    return true;
  }

  isSolidForFly(cx, cy) {
    if (cx < 1 || cx >= W - 1 || cy < 1 || cy >= H - 1) return true;
    const t = this.g[cy * W + cx];
    return t === ROCK || t === WALL || t === SAND || t === ICE || t === WATER;
  }

  stepNectar() {
    const rnd = this.rnd;
    // Update existing nectar light dust motes
    for (let i = this.nectar.length - 1; i >= 0; i--) {
      const m = this.nectar[i];
      m.life--;
      m.phase += 0.09;
      if (m.life <= 0) { this.nectar.splice(i, 1); continue; }
      m.vx = m.vx * 0.96 + Math.sin(m.phase) * 0.008;
      m.vy = m.vy * 0.96 - 0.003 + Math.cos(m.phase * 0.7) * 0.005;
      const nx = Math.max(2, Math.min(W - 3, m.x + m.vx));
      const ny = Math.max(2, Math.min(H - 3, m.y + m.vy));
      if (!this.isSolidForFly(nx | 0, ny | 0)) {
        m.x = nx; m.y = ny;
      } else {
        m.vx *= -0.5; m.vy *= -0.5;
      }
    }

    if (!this.stage || !this.stage.free) return;
    const spawnChance = this.moonPhase === 2 ? 0.14 : (this.moonPhase === 1 ? 0.08 : 0.04);
    if (this.nectar.length >= MAX_NECTAR || rnd() > spawnChance) return;

    const sources = [];
    for (const b of this.buds) if (b.done) sources.push([b.x, b.y, b.moonlit ? 4 : 0]);
    for (const pt of this._blossomPts) sources.push([pt[0], pt[1], this.a[pt[1] * W + pt[0]] & 3]);
    if (!sources.length) return;

    const src = sources[(rnd() * sources.length) | 0];
    const sx = Math.max(2, Math.min(W - 3, src[0] + (rnd() - 0.5) * 4));
    const sy = Math.max(2, Math.min(H - 3, src[1] - 1 - rnd() * 2));
    if (this.isSolidForFly(sx | 0, sy | 0)) return;
    this.nectar.push({
      x: sx, y: sy,
      vx: (rnd() - 0.5) * 0.16,
      vy: -0.05 - rnd() * 0.08,
      life: 320,
      phase: rnd() * 6.283,
      tone: src[2],
    });
  }

  stepFireflies() {
    if (!this.fireflies.length) return;
    const g = this.g, a = this.a, rnd = this.rnd;

    // 8-tick throttled full 1x1 scan (zero missed odd/even blossom centers, never bypasses throttle)
    if (this.tick - this._blossomScanTick >= 8) {
      this._blossomScanTick = this.tick;
      const pts = [];
      const dewPts = [];
      for (let y = 2; y < H - 2; y++) {
        const row = y * W;
        for (let x = 2; x < W - 2; x++) {
          const p = row + x, t = g[p];
          if ((t === PETAL || t === PLANT) && (a[p] & 4)) {
            if (pts.length < 64) pts.push([x, y]);
          } else if (t === DEW && g[p - W] === EMPTY && dewPts.length < 12) {
            dewPts.push([x, y]);
          }
        }
      }
      this._blossomPts = pts;
      this._dewPts = dewPts;
    }

    const attractors = [];
    for (const m of this.nectar) attractors.push({ x: m.x, y: m.y, bloomed: true, nectar: m, prio: 3 });
    for (const b of this.buds) if (b.done) attractors.push({ x: b.x, y: b.y, bloomed: true, prio: 2 });
    for (const pt of this._blossomPts) attractors.push({ x: pt[0], y: pt[1], bloomed: true, prio: 2 });
    for (const l of this.lanterns) if (l.lit) attractors.push({ x: l.x, y: l.y, bloomed: false, prio: 2 });
    for (const dp of this._dewPts) attractors.push({ x: dp[0], y: dp[1], bloomed: false, dew: true, prio: 1 });

    const maxDist = this.moonPhase === 2 ? 145 : (this.moonPhase === 1 ? 125 : 95);
    const maxDist2 = maxDist * maxDist;

    for (const f of this.fireflies) {
      f.phase += this.moonPhase === 2 ? 0.095 : 0.075;
      if (f.boost > 0) f.boost--;
      if (f.linger > 0) f.linger--;

      let best = null, bestScore = maxDist2, bestD2 = maxDist2;
      for (const att of attractors) {
        const dx = att.x - f.x, dy = att.y - f.y, d2 = dx * dx + dy * dy;
        if (d2 >= maxDist2) continue;
        const score = att.prio === 3 ? d2 * 0.65 : (att.prio === 1 ? d2 * 2.2 : d2);
        if (score < bestScore) { bestScore = score; bestD2 = d2; best = att; }
      }

      let maxSp = f.linger > 0 ? 0.48 : 0.72;
      if (best) {
        const dx = best.x - f.x, dy = best.y - f.y, dist = Math.sqrt(bestD2) || 1;
        if (best.nectar && dist < 4.5) {
          const idx = this.nectar.indexOf(best.nectar);
          if (idx >= 0) this.nectar.splice(idx, 1);
          f.linger = 150;
          f.boost = Math.max(f.boost, 120);
          f.orbiting = true;
          this.disc('firefly_orbit');
          this.cnt.fireflyOrbit++;
          this.events.push(['nectar_sip', f.x, f.y]);
        } else {
          const targetR = best.nectar ? 2 : (7 + f.hue * 3.5);
          const radial = Math.min(0.14, (dist - targetR) * 0.015);
          const tx = -dy / dist, ty = dx / dist;
          const tang = dist < 24 ? (f.linger > 0 ? 0.07 : 0.055) : 0.018;
          const pull = this.moonPhase === 2 ? 1.15 : (this.moonPhase === 0 ? 0.85 : 1);
          f.vx = f.vx * 0.94 + ((dx / dist) * radial + tx * tang) * pull + (rnd() - 0.5) * 0.035;
          f.vy = f.vy * 0.94 + ((dy / dist) * radial + ty * tang) * pull + (rnd() - 0.5) * 0.035;
          if (dist > 22) maxSp = 0.98;
          if (dist < 16 && best.bloomed) {
            f.orbiting = true;
            this.disc('firefly_orbit');
            if (rnd() < 0.025) this.cnt.fireflyOrbit++;
          } else {
            f.orbiting = false;
          }
        }
      } else {
        f.orbiting = false;
        f.vx = f.vx * 0.96 + (rnd() - 0.5) * 0.08;
        f.vy = f.vy * 0.96 + (rnd() - 0.5) * 0.07 + (f.y < 46 ? 0.012 : Math.sin(f.phase * 0.5) * 0.008);
      }

      const sp = Math.hypot(f.vx, f.vy);
      if (sp > maxSp) { f.vx = (f.vx / sp) * maxSp; f.vy = (f.vy / sp) * maxSp; }

      // Axis-separated collision with true normal reflection (zero vertical rock tunneling)
      let nx = f.x + f.vx;
      if (nx < 2) { nx = 2; f.vx = Math.abs(f.vx) * 0.8; }
      else if (nx > W - 3) { nx = W - 3; f.vx = -Math.abs(f.vx) * 0.8; }
      if (this.isSolidForFly(nx | 0, f.y | 0)) {
        f.vx = -f.vx * 0.75;
        nx = f.x;
      }

      let ny = f.y + f.vy;
      if (ny < 2) { ny = 2; f.vy = Math.abs(f.vy) * 0.8; }
      else if (ny > H - 3) { ny = H - 3; f.vy = -Math.abs(f.vy) * 0.8; }

      const tY = g[((ny | 0) * W) + (nx | 0)];
      if (tY === DEW) {
        f.boost = 180;
        f.vy = -Math.abs(f.vy) * 0.65 - 0.12;
        ny = f.y;
        this.disc('dew_bloom');
      } else if (tY === FLAME || tY === BURN) {
        f.vy = -Math.abs(f.vy) - 0.35;
        ny = f.y;
      } else if (this.isSolidForFly(nx | 0, ny | 0)) {
        f.vy = f.vy < 0 ? (Math.abs(f.vy) * 0.75 + 0.08) : (-Math.abs(f.vy) * 0.75 - 0.08);
        ny = f.y;
      }

      f.x = nx; f.y = ny;
    }
  }

  step() {
    const g = this.g, a = this.a, d = this.d, st = this.st, rnd = this.rnd, cnt = this.cnt;
    const s = (++this.tick) & 255, ltr = this.tick & 1;
    let burning = 0;
    for (let y = H - 2; y >= 0; y--) {
      const row = y * W;
      for (let i = 1; i < W - 1; i++) {
        const x = ltr ? i : W - 1 - i; let p = row + x; const t = g[p];
        if (t < 3 || st[p] === s) continue;
        switch (t) {
          case SAND: this.powder(p, 0.6, s); break;
          case WATER: this.liquid(p, s); break;
          case DEW: {
            p = this.liquid(p, s);
            const ny = (p / W) | 0;
            if (ny <= 0 || ny >= H - 1) break;
            for (let j = 0; j < 4; j++) {
              const q = p + N4[j], tq = g[q];
              if (tq === PLANT) {
                if (!(a[q] & 8) || !(a[q] & 1)) {
                  g[p] = EMPTY; a[p] = 0; d[p] = 0;
                  a[q] |= 9; cnt.dewGlow++; this.disc('dew_bloom');
                  break;
                }
              } else if (tq === PETAL) {
                if (!(a[q] & 8)) {
                  a[q] |= 8; cnt.dewGlow++; this.disc('dew_bloom');
                  if (rnd() < 0.15) { g[p] = EMPTY; a[p] = 0; d[p] = 0; break; }
                }
              }
            }
            break;
          }
          case STEAM: {
            if (y === 0) { g[p] = EMPTY; a[p] = 0; d[p] = 0; break; }
            const u = p - W, tu = g[u];
            if (tu === EMPTY) { if (rnd() < 0.85) this.mv(p, u, s); break; }
            if (tu === WATER || tu === DEW) { this.sw(p, u, s); break; }
            const k = d[p] > 0 ? 1 : -1; let moved = false;
            for (let j = 0; j < 2 && !moved; j++) {
              const kk = j ? -k : k, side = g[p + kk], q = u + kk, tq = g[q];
              if (side !== EMPTY && side !== WATER && side !== DEW) continue;
              if (tq === EMPTY) { this.mv(p, q, s); d[q] = kk; moved = true; }
              else if (tq === WATER || tq === DEW) { this.sw(p, q, s); d[q] = kk; moved = true; }
            }
            if (moved) break;
            let q = p, n = 0;
            while (n < 3 && g[q + k] === EMPTY) { q += k; n++; if (g[q - W] === EMPTY) break; }
            if (n > 0) { if ((a[p] & 127) < 127 && rnd() < 0.125) a[p]++; this.mv(p, q, s); d[q] = k; }
            else if (g[p + k] === WATER || g[p + k] === DEW) { this.sw(p, p + k, s); d[p + k] = k; }
            else { d[p] = -k; if ((a[p] & 127) < 127) a[p]++; }
            const condRate = this.stage && this.stage.free
              ? (this.moonPhase === 2 ? 0.065 : (this.moonPhase === 1 ? 0.03 : 0.015))
              : 0.03;
            if ((a[q] & 127) > 90 && rnd() < condRate && g[q] === STEAM) {
              const wasDewMist = a[q] & 128;
              g[q] = wasDewMist ? DEW : WATER; a[q] = 0; d[q] = 0; cnt.drip++; this.disc('rain');
            }
            break;
          }
          case FLAME: {
            const life = a[p];
            if (life <= 1 || y === 0) { g[p] = EMPTY; a[p] = 0; break; }
            a[p] = life - 1; let dead = false;
            for (let j = 0; j < 4; j++) {
              const q = p + N4[j], tq = g[q];
              if (tq === PLANT || tq === BRAMBLE || tq === SEED || tq === PSEED || tq === PETAL) { if (rnd() < 0.2) this.ignite(q, s); }
              else if (tq === ICE) { if (rnd() < 0.1) this.melt(q, s); }
              else if (tq === WATER || tq === DEW) { if (rnd() < 0.5) dead = true; }
            }
            if (dead) { g[p] = EMPTY; a[p] = 0; break; }
            if (rnd() < 0.7) { const q = p - W + (rnd() < 0.6 ? 0 : (rnd() < 0.5 ? -1 : 1)); if (g[q] === EMPTY) this.mv(p, q, s); }
            break;
          }
          case BURN: {
            burning++;
            const life = a[p];
            for (let j = 0; j < 8; j++) {
              const q = p + N8[j], tq = g[q];
              if (tq === PLANT || tq === BRAMBLE || tq === SEED || tq === PSEED || tq === PETAL) { if (rnd() < 0.16) this.ignite(q, s); }
              else if (tq === ICE) { if (rnd() < 0.1) this.melt(q, s); }
            }
            if (y > 0 && g[p - W] === EMPTY && rnd() < 0.35) { g[p - W] = FLAME; a[p - W] = 6 + (rnd() * 10 | 0); st[p - W] = s; }
            if (life <= 1) { if (rnd() < 0.3) { g[p] = ASH; this.disc('ash'); } else g[p] = EMPTY; a[p] = 0; d[p] = 0; }
            else a[p] = life - 1;
            break;
          }
          case EMBER: {
            p = this.powder(p, 0.5, s);
            let life = a[p];
            const onIce = g[p + W] === ICE || g[p + 1] === ICE || g[p - 1] === ICE;
            for (let j = 0; j < 4; j++) {
              const q = p + N4[j], tq = g[q];
              if (tq === WATER || tq === DEW) {
                if (!onIce && rnd() < 0.07) {
                  g[q] = STEAM; a[q] = tq === DEW ? 128 : 0; d[q] = rnd() < 0.5 ? 1 : -1; st[q] = s;
                  life -= 60; cnt.hiss++; this.disc('steam');
                }
              }
              else if (tq === PLANT || tq === BRAMBLE || tq === SEED || tq === PSEED || tq === PETAL) { if (rnd() < 0.3) this.ignite(q, s); }
              else if (tq === ICE) { if (rnd() < 0.12) this.melt(q, s); }
            }
            if (p >= W && g[p - W] === EMPTY && rnd() < 0.15) { g[p - W] = FLAME; a[p - W] = 6 + (rnd() * 9 | 0); st[p - W] = s; }
            life--; burning++;
            if (life <= 0) { g[p] = EMPTY; a[p] = 0; d[p] = 0; } else a[p] = life;
            break;
          }
          case ASH: {
            p = this.powder(p, 0.25, s);
            if (rnd() < 0.012 && (g[p + 1] === WATER || g[p - 1] === WATER || g[p - W] === WATER)) { g[p] = EMPTY; a[p] = 0; }
            break;
          }
          case ICE: {
            if (g[p + W] === EMPTY) { this.mv(p, p + W, s); break; }
            if (rnd() < 0.05 && (g[p - 1] === WATER || g[p + 1] === WATER || (y > 0 && g[p - W] === WATER) || g[p - 1] === DEW || g[p + 1] === DEW)) this.melt(p, s);
            break;
          }
          case SEED: {
            const q0 = this.powder(p, 0.35, s);
            if (q0 !== p) break;
            const tb = g[p + W];
            if (tb !== ROCK && tb !== SAND && tb !== ASH && tb !== WALL && tb !== ICE && tb !== PLANT && tb !== BRAMBLE) break;
            let wq = -1;
            for (let j = 0; j < 4; j++) { const tq = g[p + N4[j]]; if (tq === WATER || tq === DEW) { wq = p + N4[j]; break; } }
            if (wq < 0 || rnd() > 0.08) break;
            let near = false;
            for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3; dx++) {
              const xx = x + dx, yy = y + dy; if (xx < 0 || xx >= W || yy < 0 || yy >= H) continue;
              if (g[yy * W + xx] === PLANT) { near = true; break; }
            }
            if (near) { g[p] = EMPTY; a[p] = 0; break; }
            let rich = 0;
            for (let j = 0; j < 8; j++) if (g[p + N8[j]] === ASH) rich = 2;
            const isDew = g[wq] === DEW ? 8 : 0;
            g[wq] = EMPTY; a[wq] = 0;
            g[p] = PLANT; d[p] = 1; a[p] = 1 | rich | isDew; st[p] = s;
            this.disc('sprout'); if (rich) this.disc('rich'); if (isDew) this.disc('dew_bloom');
            this.events.push(['sprout', x, y]);
            break;
          }
          case PSEED: {
            const q0 = this.powder(p, 0.32, s);
            if (q0 !== p) break;
            const tb = g[p + W];
            if (tb !== ROCK && tb !== SAND && tb !== ASH && tb !== WALL && tb !== ICE && tb !== PLANT && tb !== BRAMBLE && tb !== PETAL) break;
            let wq = -1;
            for (let j = 0; j < 4; j++) { const tq = g[p + N4[j]]; if (tq === WATER || tq === DEW) { wq = p + N4[j]; break; } }
            if (wq < 0 || rnd() > 0.1) break;
            let near = false;
            for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) {
              const xx = x + dx, yy = y + dy; if (xx < 0 || xx >= W || yy < 0 || yy >= H) continue;
              if (g[yy * W + xx] === PLANT) { near = true; break; }
            }
            if (near) { g[p] = EMPTY; a[p] = 0; break; }
            const season = (a[p] >> 4) & 3;
            const isDew = g[wq] === DEW ? 8 : 0;
            let rich = 0;
            for (let j = 0; j < 8; j++) if (g[p + N8[j]] === ASH) rich = 2;
            g[wq] = EMPTY; a[wq] = 0;
            g[p] = PLANT; d[p] = 1; a[p] = 1 | rich | isDew | 64 | (season << 4); st[p] = s;
            this.disc('sprout'); if (rich) this.disc('rich'); if (isDew) this.disc('dew_bloom');
            this.events.push(['sprout', x, y]);
            break;
          }
          case PLANT: {
            let av = a[p]; const dp = d[p];
            if (!(av & 1)) {
              const rate = (av & 8) ? 0.28 : 0.14;
              if (rnd() < rate) for (let j = 0; j < 4; j++) {
                const q = p + N4[j], tq = g[q];
                if (tq === WATER || tq === STEAM || tq === DEW) {
                  g[q] = EMPTY; a[q] = 0; d[q] = 0;
                  a[p] = av | 1 | (tq === DEW ? 8 : 0);
                  if (tq === DEW) { cnt.dewGlow++; this.disc('dew_bloom'); }
                  break;
                }
              }
              break;
            }
            if (av & 64) {
              const bloomDepth = ((av & 2) ? 14 : 9) + (NOISE[p] % 9);
              if (dp >= bloomDepth && !(av & 4)) {
                this.bloomPetalCluster(p, x, y, (av >> 4) & 3, !!(av & 8), !!(av & 2), s);
                break;
              }
            }
            let fed = false;
            if (!(av & 64)) {
              for (let j = 0; j < 8; j++) {
                const q = p + N8[j];
                if (g[q] === BUD) {
                  const b = this.buds[d[q]];
                  if (!b.done) {
                    if (av & 8) b.moonlit = true;
                    this.feed(b, (av & 8) ? 3 : 1, (av & 8) ? 2 : 1);
                    a[p] = av & ~1; fed = true; break;
                  }
                }
              }
            }
            if (fed) break;
            let has = false, moved = false; const o = (rnd() * 8) | 0;
            for (let j = 0; j < 8; j++) {
              const q = p + N8[(j + o) & 7];
              if (g[q] === PLANT && d[q] === dp + 1) {
                has = true;
                if (!(a[q] & 1)) {
                  a[q] = (a[q] & ~1) | 1 | (av & 8);
                  st[q] = s; a[p] = av & ~1; moved = true; break;
                }
              }
            }
            if (moved) break;
            if (has) {
              if (rnd() < 0.03 && this.grow(p, x, y, av, dp, s)) a[p] = av & ~1;
              break;
            }
            if (this.grow(p, x, y, av, dp, s)) a[p] = av & ~5;
            else if (!(av & 4)) {
              if (av & 64) {
                this.bloomPetalCluster(p, x, y, (av >> 4) & 3, !!(av & 8), !!(av & 2), s);
              } else {
                a[p] = av | 4; this.disc('blossom');
                if (av & 8) this.disc('dew_bloom');
              }
            }
            break;
          }
        }
      }
    }
    // Second liquid smoothing pass
    const s2 = s ^ 128;
    for (let y = H - 2; y >= 0; y--) {
      const row = y * W;
      for (let i = 1; i < W - 1; i++) {
        const p = row + (ltr ? W - 1 - i : i);
        if ((g[p] === WATER || g[p] === DEW) && st[p] !== s2) this.liquid(p, s2);
      }
    }
    cnt.burn = burning;
    if (this.sinks > 150) { this.disc('sink'); }
    // Buds & lanterns
    let all = this.buds.length + this.lanterns.length > 0;
    for (const b of this.buds) {
      if (!b.done) for (const q of b.per) {
        const tq = g[q];
        if ((tq === WATER || tq === STEAM || tq === DEW) && rnd() < (tq === DEW ? 0.42 : 0.25)) {
          g[q] = EMPTY; a[q] = 0; d[q] = 0;
          if (tq === DEW) this.feed(b, 3, 3);
          else this.feed(b, tq === STEAM ? 2 : 0, 1);
          if (b.done) break;
        }
      }
      if (!b.done) all = false;
    }
    for (const l of this.lanterns) {
      if (!l.lit) for (const q of l.per) {
        const tq = g[q];
        if (tq === FLAME || tq === BURN || tq === EMBER) {
          l.lit = true; l.t = this.tick; this.disc('lit');
          let fuse = tq === BURN;
          for (const q2 of l.per) if (g[q2] === BURN) fuse = true;
          if (fuse) this.disc('fuse');
          this.events.push(['lit', l]); break;
        }
      }
      if (!l.lit) all = false;
    }
    this.stepNectar();
    this.stepFireflies();
    if (!this.stage.free && all && !this.won) { this.won = true; this.events.push(['win']); }
  }
}
