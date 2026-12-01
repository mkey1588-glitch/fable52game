/* =====================================================================
   THE TALLOW DEEP V2 — WORLD SIMULATION MODULE
   Shared world state G, 4-pass collision, A* & fine pathfinding, noise,
   particles, decals, localized interactable entities, projectiles,
   deterministic daily loot, and light selection (including stair cold glow).
   ===================================================================== */
import { CELL, TAU, clamp, lerp, damp, angDiff, escapeHTML, hashStr, RNG, FX, rnd, M4, SETTINGS } from './core.js';
import { G, Svc } from './bus.js';
import { TL, SPR } from './textures.js';
import { MB, R } from './renderer.js';
import { C_SOLID, C_STAIRS, C_UPSTAIRS, MinHeap, mkLight } from './level.js';
import { Models, RIGS } from './models.js';
import { ITEMS, WEAPONS, RELICS, RELIC_BY_ID, ATTRS, NOTES, makeWeapon, weaponLine, weaponDesc } from './data.js';
import { t, locItem, locWeaponName, locRelic, locNote, locAttr } from './i18n.js';
import { Sfx } from './audio.js';
import { Meta } from './meta.js';

export { G };

export function runRng() {
  return (G.run && G.run.lootRng) ? G.run.lootRng : FX;
}

export function rollBoons(pool, count, drawIdx = null) {
  let rng = FX;
  if (G.run && (G.run.daily || G.run.customSeed)) {
    const idx = drawIdx != null ? drawIdx : (G.run.boonDraws || 0);
    if (drawIdx == null) G.run.boonDraws = idx + 1;
    rng = new RNG(hashStr(`boon:${G.run.seed}:${idx}`));
  }
  return rng.shuffle(pool.slice()).slice(0, count);
}

/* ---------------------------------------------------------------------
   Collision (4-pass iterative push-out, paired with 60Hz fixed timestep)
--------------------------------------------------------------------- */
export function resolveBox(pos, r, x0, z0, x1, z1) {
  const qx = clamp(pos.x, x0, x1), qz = clamp(pos.z, z0, z1);
  const dx = pos.x - qx, dz = pos.z - qz, d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 > 1e-9) { const d = Math.sqrt(d2); pos.x = qx + dx / d * r; pos.z = qz + dz / d * r; }
  else {
    const l = pos.x - x0, rr = x1 - pos.x, top = pos.z - z0, b = z1 - pos.z; const m = Math.min(l, rr, top, b);
    if (m === l) pos.x = x0 - r; else if (m === rr) pos.x = x1 + r; else if (m === top) pos.z = z0 - r; else pos.z = z1 + r;
  }
  return true;
}

export function collide(pos, r, who = 'player', onBox = null) {
  const L = G.L; if (!L) return false; let hit = false;
  for (let it = 0; it < 4; it++) {
    const st = ++G.stamp; let any = false;
    const cx0 = Math.floor((pos.x - r) / CELL), cx1 = Math.floor((pos.x + r) / CELL);
    const cz0 = Math.floor((pos.z - r) / CELL), cz1 = Math.floor((pos.z + r) / CELL);
    for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) {
      const ct = L.type(cx, cz);
      if (ct === C_SOLID || (who !== 'player' && (ct === C_STAIRS || ct === C_UPSTAIRS)) || (ct === C_UPSTAIRS)) {
        if (resolveBox(pos, r, cx * CELL, cz * CELL, (cx + 1) * CELL, (cz + 1) * CELL)) any = hit = true;
        continue;
      }
      const list = L.inb(cx, cz) ? L.boxCells[L.idx(cx, cz)] : null; if (!list) continue;
      for (const bi of list) {
        const b = L.boxes[bi]; if (!b.on || b._st === st) continue; b._st = st;
        if (who === 'proj' && b.y1 < 0.6) continue;
        if (resolveBox(pos, r, b.x0, b.z0, b.x1, b.z1)) { any = hit = true; if (onBox) onBox(b); }
      }
    }
    if (!any) break;
  }
  return hit;
}

export function pointBlocked(x, z) {
  const L = G.L; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); if (L.type(cx, cz) === C_SOLID) return true;
  const list = L.inb(cx, cz) ? L.boxCells[L.idx(cx, cz)] : null; if (!list) return false;
  for (const bi of list) { const b = L.boxes[bi]; if (b.on && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 > 0.5) return true; }
  return false;
}

export function rayWall(x, z, dx, dz, maxD) {
  const step = 0.1; for (let d = 0; d < maxD; d += step) { const px = x + dx * d, pz = z + dz * d; if (pointBlocked(px, pz)) return d; } return maxD;
}

/* ---------------------------------------------------------------------
   Pathfinding (A*, 8-dir, doors passable)
--------------------------------------------------------------------- */
export const NAVR = 5, NAVS = CELL / NAVR;
export const Path = {
  g: null, came: null, closed: null, n: 0,
  find(sx, sz, tx, tz, maxIter = 2500) {
    const L = G.L, W = L.W, N = W * L.H;
    if (this.n !== N) { this.g = new Float32Array(N); this.came = new Int32Array(N); this.closed = new Uint16Array(N); this.gen = 0; this.n = N; }
    this.gen = (this.gen + 1) & 0xffff || 1;
    const gen = this.gen, g = this.g, came = this.came, closed = this.closed;
    const s = L.idx(clamp(Math.floor(sx / CELL), 0, W - 1), clamp(Math.floor(sz / CELL), 0, L.H - 1));
    let tgt = L.idx(clamp(Math.floor(tx / CELL), 0, W - 1), clamp(Math.floor(tz / CELL), 0, L.H - 1));
    let t2 = tgt;
    if (!L.walk[t2]) {
      const tx0 = tgt % W, ty0 = (tgt / W) | 0; let bd = 1e9;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = tx0 + dx, y = ty0 + dy; if (x < 0 || y < 0 || x >= W || y >= L.H) continue;
        const k = y * W + x; if (!L.walk[k]) continue;
        const d = Math.hypot((x + 0.5) * CELL - tx, (y + 0.5) * CELL - tz); if (d < bd) { bd = d; t2 = k; }
      }
      if (t2 === tgt) return null;
    }
    tgt = t2;
    const heap = new MinHeap(); const open = new Map();
    g[s] = 0; came[s] = -1; heap.push(s, 0); open.set(s, gen);
    const txc = tgt % W, tyc = (tgt / W) | 0; let it = 0, found = false;
    while (heap.size && it++ < maxIter) {
      const c = heap.pop(); if (c === tgt) { found = true; break; }
      if (closed[c] === gen) continue; closed[c] = gen;
      const cx = c % W, cy = (c / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= L.H) continue;
        const k = ny * W + nx; if (!L.walk[k] || closed[k] === gen) continue;
        if (dx && dy && (!L.walk[cy * W + nx] || !L.walk[ny * W + cx])) continue;
        const ng = g[c] + (dx && dy ? 1.414 : 1) * L.cost[k];
        if (open.get(k) !== gen || ng < g[k]) { g[k] = ng; came[k] = c; open.set(k, gen); const hx = Math.abs(nx - txc), hy = Math.abs(ny - tyc); heap.push(k, ng + Math.max(hx, hy) + 0.414 * Math.min(hx, hy)); }
      }
    }
    if (!found) return null;
    const pts = []; let k = tgt; let guard = 0; const nav = L.nav;
    while (k !== -1 && k !== s && guard++ < 5000) { pts.push(nav ? [nav[k * 2], nav[k * 2 + 1]] : [(k % W + 0.5) * CELL, (((k / W) | 0) + 0.5) * CELL]); k = came[k]; }
    pts.reverse();
    if (pts.length) pts[pts.length - 1] = [tx, tz];
    return pts;
  },
  fine(sx, sz, tx, tz, maxIter = 6000) {
    const F = G.L.fine; if (!F) return null;
    const FW = F.FW, FH = F.FH, walk = F.walk;
    const cellOf = (x, z) => clamp(Math.floor(z / NAVS), 0, FH - 1) * FW + clamp(Math.floor(x / NAVS), 0, FW - 1);
    const snap = i => {
      if (walk[i]) return i; const x0 = i % FW, y0 = (i / FW) | 0;
      for (let rr = 1; rr <= 3; rr++) {
        let best = -1, bd = 1e9;
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue; const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= FW || y >= FH) continue;
          const k = y * FW + x; if (walk[k] && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = k; }
        }
        if (best >= 0) return best;
      }
      return -1;
    };
    const t0 = cellOf(tx, tz), s = snap(cellOf(sx, sz)), tgt = snap(t0); if (s < 0 || tgt < 0) return null;
    F.gen = (F.gen + 1) & 0xffff || 1; const gen = F.gen, g = F.g, came = F.came, closed = F.closed, open = F.open;
    const heap = new MinHeap(); g[s] = 0; came[s] = -1; open[s] = gen; heap.push(s, 0);
    const txc = tgt % FW, tyc = (tgt / FW) | 0; let it = 0, found = s === tgt;
    while (!found && heap.size && it++ < maxIter) {
      const c = heap.pop(); if (c === tgt) { found = true; break; }
      if (closed[c] === gen) continue; closed[c] = gen;
      const cx = c % FW, cy = (c / FW) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
        const k = ny * FW + nx; if (!walk[k] || closed[k] === gen) continue;
        if (dx && dy && (!walk[cy * FW + nx] || !walk[ny * FW + cx])) continue;
        const ng = g[c] + (dx && dy ? 1.414 : 1);
        if (open[k] !== gen || ng < g[k]) { g[k] = ng; came[k] = c; open[k] = gen; const hx = Math.abs(nx - txc), hy = Math.abs(ny - tyc); heap.push(k, ng + Math.max(hx, hy) + 0.414 * Math.min(hx, hy)); }
      }
    }
    if (!found) return null;
    const pts = []; let k = tgt, pdx = 9, pdy = 9, guard = 0;
    while (k !== s && k >= 0 && guard++ < 40000) {
      const p = came[k]; const dx = (k % FW) - (p % FW), dy = ((k / FW) | 0) - ((p / FW) | 0);
      if (dx !== pdx || dy !== pdy) pts.push([(k % FW + 0.5) * NAVS, ((k / FW | 0) + 0.5) * NAVS]);
      pdx = dx; pdy = dy; k = p;
    }
    pts.reverse();
    if (tgt === t0) { if (pts.length) pts[pts.length - 1] = [tx, tz]; else pts.push([tx, tz]); }
    return pts;
  }
};

export function buildNav(L) {
  const W = L.W, H = L.H, FW = W * NAVR, FH = H * NAVR, n = FW * FH, r = 0.3;
  const blocked = (x, z) => {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); if (!L.inb(cx, cz)) return true;
    const k = L.idx(cx, cz); if (!L.walk[k]) return true;
    const list = L.boxCells[k]; if (!list) return false;
    for (const bi of list) { const b = L.boxes[bi]; if (!b.on || b.kind === 'door' || b.kind === 'gate' || b.y1 <= 0.5) continue; if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true; }
    return false;
  };
  const walk = new Uint8Array(n);
  for (let fy = 0; fy < FH; fy++) for (let fx = 0; fx < FW; fx++) {
    const x = (fx + 0.5) * NAVS, z = (fy + 0.5) * NAVS;
    if (!blocked(x, z) && !blocked(x + r, z) && !blocked(x - r, z) && !blocked(x, z + r) && !blocked(x, z - r)) walk[fy * FW + fx] = 1;
  }
  L.nav = new Float32Array(W * H * 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x; L.nav[k * 2] = (x + 0.5) * CELL; L.nav[k * 2 + 1] = (y + 0.5) * CELL;
    if (!L.walk[k]) continue;
    let best = -1, bd = 1e9;
    for (let j = 0; j < NAVR; j++) for (let i = 0; i < NAVR; i++) { const f = (y * NAVR + j) * FW + x * NAVR + i; if (!walk[f]) continue; const d = (i - 2) * (i - 2) + (j - 2) * (j - 2); if (d < bd) { bd = d; best = f; } }
    if (best < 0) { L.walk[k] = 0; continue; }
    if (bd > 0) { L.nav[k * 2] = (best % FW + 0.5) * NAVS; L.nav[k * 2 + 1] = ((best / FW | 0) + 0.5) * NAVS; L.cost[k] = 2; }
  }
  L.fine = { FW, FH, walk, base: walk.slice(), g: new Float32Array(n), came: new Int32Array(n), closed: new Uint16Array(n), open: new Uint16Array(n), gen: 0 };
}

export function navLock(L, x, y, locked) {
  const k = L.idx(x, y); L.walk[k] = locked ? 0 : 1; const F = L.fine; if (!F) return;
  for (let j = 0; j < NAVR; j++) for (let i = 0; i < NAVR; i++) { const f = (y * NAVR + j) * F.FW + x * NAVR + i; F.walk[f] = locked ? 0 : F.base[f]; }
}

/* ---------------------------------------------------------------------
   Noise → AI hearing
--------------------------------------------------------------------- */
export function makeNoise(x, z, radius, src = 'player') {
  if (src === 'player' && G.P) radius *= G.P.noiseMul;
  for (const e of G.enemies) if (!e.dead && e.hear) e.hear(x, z, radius, src);
}

/* ---------------------------------------------------------------------
   Particles & Decals
--------------------------------------------------------------------- */
export const Parts = {
  list: [], max: 1400,
  add(o) {
    if (this.list.length >= this.max) this.list.shift();
    const p = Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, t: 0, size: 0.1, size2: null, r: 1, g: 1, b: 1, a: 1, a2: 0, spr: SPR.GLOW, rot: 0, vr: 0, grav: 0, drag: 0, lit: 0, add: 1, floor: false }, o);
    if (p.size2 === null) p.size2 = p.size; this.list.push(p); return p;
  },
  update(dt) {
    const L = this.list; let w = 0;
    for (let i = 0; i < L.length; i++) {
      const p = L[i]; p.t += dt; if (p.t >= p.life) continue;
      p.vy -= p.grav * dt; const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
      if (p.y < 0.02 && p.grav > 0) { p.y = 0.02; if (p.floor === 'stick') { p.vx = p.vy = p.vz = 0; p.grav = 0; } else { p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; } }
      L[w++] = p;
    }
    L.length = w;
  },
  emit() {
    for (const p of this.list) {
      const k = p.t / p.life; const s = lerp(p.size, p.size2, k), a = p.pulse ? p.a2 * Math.sin(k * Math.PI) : lerp(p.a, p.a2, k);
      R.sprite(p.x, p.y, p.z, s, p.r, p.g, p.b, a, p.spr, p.rot, p.lit, p.add);
    }
  },
  blood(x, y, z, dx, dz, n = 10, spread = 1) {
    for (let i = 0; i < n; i++) this.add({ x, y, z, vx: dx * rnd(1, 3) + rnd(-1.5, 1.5) * spread, vy: rnd(0.5, 3.2), vz: dz * rnd(1, 3) + rnd(-1.5, 1.5) * spread, life: rnd(0.5, 1.1), size: rnd(0.025, 0.06), size2: 0.02, r: 0.45, g: 0.02, b: 0.02, a: 1, a2: 1, spr: SPR.DROP, grav: 9.8, drag: 0.8, lit: 1, add: 0, floor: 'stick' });
  },
  sparks(x, y, z, n = 8, col = [1, 0.7, 0.3], sp = 3) {
    for (let i = 0; i < n; i++) this.add({ x, y, z, vx: rnd(-sp, sp), vy: rnd(0, sp), vz: rnd(-sp, sp), life: rnd(0.2, 0.5), size: rnd(0.03, 0.06), size2: 0.005, r: col[0] * 2, g: col[1] * 2, b: col[2] * 2, a: 1, a2: 0, spr: SPR.SPARK, grav: 6, drag: 1.5, add: 1 });
  },
  smoke(x, y, z, n = 3, col = 0.25, size = 0.4) {
    for (let i = 0; i < n; i++) this.add({ x: x + rnd(-0.1, 0.1), y, z: z + rnd(-0.1, 0.1), vx: rnd(-0.2, 0.2), vy: rnd(0.4, 1.0), vz: rnd(-0.2, 0.2), life: rnd(1.2, 2.2), size: size * 0.5, size2: size * 1.6, r: col, g: col, b: col, a: 0.35, a2: 0, spr: SPR.SMOKE, rot: rnd(0, 6), vr: rnd(-0.5, 0.5), lit: 1, add: 0 });
  },
  fire(x, y, z, s = 1) {
    this.add({ x: x + rnd(-0.2, 0.2) * s, y: y + rnd(0, 0.1), z: z + rnd(-0.2, 0.2) * s, vx: rnd(-0.2, 0.2), vy: rnd(0.8, 1.6) * s, vz: rnd(-0.2, 0.2), life: rnd(0.35, 0.7), size: 0.28 * s, size2: 0.06, r: 1.6, g: 0.8, b: 0.35, a: 1, a2: 0, spr: Math.random() < 0.5 ? SPR.FLAME : SPR.FIRE, rot: rnd(-0.3, 0.3), add: 1 });
  },
  ring(x, y, z, size, col = [1, 0.8, 0.5], life = 0.5, flat = false) { this.add({ x, y, z, life, size: size * 0.2, size2: size, r: col[0], g: col[1], b: col[2], a: 1, a2: 0, spr: SPR.RING, add: 1, lit: flat ? 2 : 0 }); },
};

export function addDecal(x, z, s, layer = TL.BLOOD) {
  G.decals.push({ x, z, s, rot: rnd(0, TAU), layer, y: 0.014 + G.decals.length % 7 * 0.001 });
  if (G.decals.length > 48) G.decals.shift();
  G.decalDirty = true;
}

export function rebuildDecals() {
  if (G.decalMesh) { G.decalMesh.dispose(); G.decalMesh = null; }
  if (!G.decals.length) return;
  const mb = new MB();
  for (const d of G.decals) { mb.push().translate(d.x, d.y, d.z).rotY(d.rot); const s = d.s / 2; mb.quad([-s, 0, s], [s, 0, s], [s, 0, -s], [-s, 0, -s], d.layer, [0, 0, 1, 1]); mb.pop(); }
  G.decalMesh = mb.build(R.gl); G.decalDirty = false;
}

/* ---------------------------------------------------------------------
   Entities
--------------------------------------------------------------------- */
export const tmpM = M4.create();
export function modelAt(x, y, z, rot = 0, s = 1) { M4.identity(tmpM); M4.translate(tmpM, x, y, z); if (rot) M4.rotateY(tmpM, rot); if (s !== 1) M4.scale(tmpM, s, s, s); return tmpM; }

export class Door {
  constructor(d) {
    this.d = d; this.kind = 'door'; const L = G.L;
    this.cx = (d.x + 0.5) * CELL; this.cz = (d.y + 0.5) * CELL; this.x = this.cx; this.z = this.cz; this.y = 1.2;
    this.axis = d.axis; this.locked = d.locked; this.boss = d.bossDoor;
    this.ang = 0; this.target = 0; this.idx = L.idx(d.x, d.y);
    if (this.axis === 'ns') { this.hx = this.cx - 0.72; this.hz = this.cz; this.base = 0; this.box = L.addBox(this.cx - 0.72, this.cz - 0.07, this.cx + 0.72, this.cz + 0.07, 2.4, 'door', this); }
    else { this.hx = this.cx; this.hz = this.cz - 0.72; this.base = -Math.PI / 2; this.box = L.addBox(this.cx - 0.07, this.cz - 0.72, this.cx + 0.07, this.cz + 0.72, 2.4, 'door', this); }
    this.opening = 0; this.slamT = 0;
  }
  get open() { return Math.abs(this.target) > 0.1; }
  label() {
    if (this.locked) return G.P.hasItem('ironKey') ? [t('actUnlock'), t('actUseIronKey')] : [t('actLocked'), t('actNeedIronKey')];
    return [this.open ? t('actClose') : t('actOpen'), null];
  }
  interact(by = G.P) {
    if (this.locked) {
      if (by === G.P && G.P.hasItem('ironKey')) { G.P.takeItem('ironKey', 1); this.locked = false; Sfx.play('unlock', { pos: this }); Svc.UI?.notify(t('notVaultOpen')); this.swing(by); return; }
      Sfx.play('locked', { pos: this }); if (by === G.P) Svc.UI?.notify(t('notLocked'), 'bad'); return;
    }
    if (this.open) { this.target = 0; Sfx.play('doorClose', { pos: this }); makeNoise(this.x, this.z, 6, by === G.P ? 'player' : 'other'); }
    else this.swing(by);
  }
  swing(by) {
    if (this.axis === 'ew') this.target = (by.x < this.cx ? 1 : -1) * Math.PI * 0.52;
    else this.target = (by.z < this.cz ? -1 : 1) * Math.PI * 0.52;
    Sfx.play('doorOpen', { pos: this, slow: by !== G.P }); makeNoise(this.x, this.z, by === G.P ? 5 : 3, by === G.P ? 'player' : 'other');
  }
  openBy(e) { if (this.open || this.locked || this.opening > 0) return; this.opening = e.type === 'eater' ? 1.0 : 0.55; this.opener = e; }
  slam() { if (!this.open) return; this.target = 0; this.slamT = 1; Sfx.play('slam', { pos: this }); }
  update(dt) {
    if (this.opening > 0) { this.opening -= dt; if (this.opening <= 0 && this.opener) { this.swing(this.opener); this.opener = null; } }
    const sp = this.slamT > 0 ? 9 : 3.2; this.slamT = Math.max(0, this.slamT - dt);
    this.ang = damp(this.ang, this.target, sp, dt);
    const closed = Math.abs(this.ang) < 0.25;
    this.box.on = closed;
    if (this.navLocked !== this.locked) { this.navLocked = this.locked; navLock(G.L, this.d.x, this.d.y, this.locked); }
    const L = G.L; const want = closed ? 1 : 0;
    if (L.light[this.idx] !== want) { L.light[this.idx] = want; R.setGridCell(this.d.x, this.d.y, want * 255); }
  }
  draw() { M4.identity(tmpM); M4.translate(tmpM, this.hx, 0, this.hz); M4.rotateY(tmpM, this.base + this.ang); R.draw(Models.doorPanel, tmpM); }
}

export class StairGate {
  constructor(n) {
    this.n = n; this.kind = 'gate';
    const cx = (n.x + 0.5) * CELL, cz = (n.y + 0.5) * CELL;
    this.x = cx + n.dx * CELL / 2; this.z = cz + n.dy * CELL / 2; this.y = 1.3;
    this.rot = n.dx !== 0 ? Math.PI / 2 : 0; this.lift = 0; this.opened = false;
    this.box = n.dx !== 0 ? G.L.addBox(this.x - 0.08, this.z - 1.25, this.x + 0.08, this.z + 1.25, 3, 'gate', this) : G.L.addBox(this.x - 1.25, this.z - 0.08, this.x + 1.25, this.z + 0.08, 3, 'gate', this);
  }
  label() {
    if (this.opened) return null;
    const ok = Svc.Game?.objectiveDone();
    return ok ? [t('actOpenGate'), t('actStairDescends')] : [t('actSealedGate'), Svc.Game?.objectiveHint()];
  }
  interact() {
    if (this.opened) return;
    if (!Svc.Game?.objectiveDone()) { Sfx.play('locked', { pos: this }); Svc.UI?.notify(Svc.Game?.objectiveHint(), 'bad'); return; }
    if (G.L.objective === 'key') G.P.takeItem('sextonKey', 1);
    this.opened = true; this.box.on = false; Sfx.play('gate', { pos: this }); makeNoise(this.x, this.z, 10);
    if (G.L.stairLight) { G.L.stairLight.dim = 1.45; G.L.stairLight.r = 9.5; }
    Svc.UI?.objective(); Svc.UI?.notify(t('notGateOpen'));
  }
  update(dt) { if (this.opened) this.lift = Math.min(2.45, this.lift + dt * 1.4); }
  draw() { R.draw(Models.gate, modelAt(this.x, this.lift, this.z, this.rot)); }
}

export class Pickup {
  constructor(item, x, z, opts = {}) {
    this.kind = 'pickup'; this.item = item; this.x = x; this.z = z; this.y = 0.05; this.n = opts.n || 1; this.weapon = opts.weapon || null; this.relic = opts.relic || null;
    this.t = rnd(0, 6); this.rot = rnd(0, TAU); this.vy = opts.pop ? rnd(2.5, 4) : 0; this.vx = opts.pop ? rnd(-1.2, 1.2) : 0; this.vz = opts.pop ? rnd(-1.2, 1.2) : 0; this.air = !!opts.pop;
    if (item === 'coins' && !opts.n) this.n = Math.round(runRng().range(4, 10) * (1 + (G.run ? G.run.floor : 1) * 0.18));
  }
  get mesh() { if (this.weapon) return Models.weapons[this.weapon.base]; if (this.relic) return Models.items.relic; return Models.items[this.item] || Models.items.relic; }
  label() {
    if (this.weapon) {
      const cur = this.weapon.ranged ? G.P.ranged : G.P.melee;
      const cmp = cur ? `<span class="cmp">${compareWeapons(this.weapon, cur)}</span>` : '';
      const wn = locWeaponName(this.weapon);
      return [t('actTake', { name: escapeHTML(wn) }), `<span class="rar-${this.weapon.rarity} in">${weaponLine(this.weapon)}</span>${weaponDesc(this.weapon) ? '<br>' + escapeHTML(weaponDesc(this.weapon)) : ''}${cmp}`];
    }
    if (this.relic) {
      const r = locRelic(RELIC_BY_ID[this.relic]);
      return [t('actTake', { name: escapeHTML(r.name) }), escapeHTML(r.desc) + (r.curse ? ` <span class="blood">${t('actCursedTag')}</span>` : '')];
    }
    if (this.item === 'coins') return [t('actTakeShillings', { n: this.n }), null];
    const it = locItem(this.item, ITEMS[this.item]);
    return [t('actTake', { name: `${it ? it.name : this.item}${this.n > 1 ? ' ×' + this.n : ''}` }), null];
  }
  interact() {
    const P = G.P;
    if (this.weapon) { const old = P.equipWeapon(this.weapon); if (old) G.ents.push(new Pickup('weapon', P.x + Math.sin(P.yaw) * -0.6, P.z - Math.cos(P.yaw) * 0.6, { weapon: old, pop: true })); Sfx.play('equip'); this.dead = true; return; }
    if (this.relic) { P.addRelic(this.relic); this.dead = true; return; }
    if (this.item === 'coins') {
      const bonus = 1 + P.fx.coins + (P.cls === 'scavenger' ? 0.35 : 0) + (G.run && G.run.omenId === 'gilded' ? 0.35 : 0);
      const n = Math.round(this.n * bonus);
      P.coins += n; G.run.stats.coins += n; Sfx.play('coin'); Svc.UI?.notify(`+${t('hudShillings', { n })}`); this.dead = true; return;
    }
    const left = P.addItem(this.item, this.n);
    if (left < this.n) {
      Sfx.play(this.item === 'sextonKey' || this.item === 'ironKey' ? 'key' : 'pickup');
      const it = locItem(this.item, ITEMS[this.item]);
      Svc.UI?.notify(`${it.name}${this.n - left > 1 ? ' ×' + (this.n - left) : ''}`);
      if (this.item === 'sextonKey') { Svc.UI?.objective(); Svc.UI?.notify(t('notKeyWarm'), 'san'); }
    }
    if (left <= 0) this.dead = true; else { this.n = left; Svc.UI?.notify(t('notSatchelFull'), 'bad'); }
  }
  update(dt) {
    this.t += dt;
    if (this.air) { this.vy -= 12 * dt; this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; const p = { x: this.x, z: this.z }; collide(p, 0.15, 'proj'); this.x = p.x; this.z = p.z; if (this.y <= 0.05) { this.y = 0.05; this.air = false; } }
  }
  draw() {
    const bob = this.air ? 0 : Math.sin(this.t * 2) * 0.03 + 0.06;
    const m = modelAt(this.x, this.y + bob + (this.weapon ? 0.12 : 0), this.z, this.rot + this.t * 0.5);
    if (this.weapon) M4.rotateZ(m, Math.PI / 2);
    R.draw(this.mesh, m, null, this.relic ? [0.4, 0.3, 0.1, 0] : null);
    const pulse = 0.5 + 0.5 * Math.sin(this.t * 3);
    const c = this.relic ? [1, 0.8, 0.4] : this.weapon ? [0.9, 0.85, 0.8] : this.item === 'sextonKey' ? [1, 0.75, 0.3] : [0.9, 0.7, 0.4];
    R.sprite(this.x, this.y + bob + 0.12, this.z, 0.35 + pulse * 0.1, c[0] * 0.35, c[1] * 0.35, c[2] * 0.35, 0.6, SPR.GLOW, 0, 0, 1);
    if (Math.random() < 0.02) Parts.add({ x: this.x + rnd(-0.15, 0.15), y: this.y + 0.1, z: this.z + rnd(-0.15, 0.15), vy: 0.3, life: 0.8, size: 0.03, size2: 0, r: 2, g: 1.6, b: 1, a: 1, a2: 0, spr: SPR.SPARK, add: 1 });
  }
}

export function compareWeapons(a, b) {
  const da = a.ranged ? a.dmg * a.pellets / a.reload : a.dmg / a.time;
  const db = b.ranged ? b.dmg * b.pellets / b.reload : b.dmg / b.time;
  const pct = Math.round((da / db - 1) * 100);
  return `${t('wpnVs', { name: escapeHTML(locWeaponName(b)) })}<span class="${pct >= 0 ? 'up' : 'down'}">${pct >= 0 ? '+' : ''}${pct}% ${t('wpnDps')}</span>`;
}

export class Chest {
  constructor(s) { this.kind = 'chest'; this.x = s.x; this.z = s.z; this.y = 0.5; this.rot = s.rot; this.tier = s.tier; this.opened = false; this.lid = 0; this.box = G.L.addBox(s.x - 0.5, s.z - 0.5, s.x + 0.5, s.z + 0.5, 0.6, 'chest', this); }
  label() { return this.opened ? null : [this.tier === 2 ? t('actOpenReliquary') : t('actOpenChest'), null]; }
  interact() {
    if (this.opened) return; this.opened = true; Sfx.play('chest', { pos: this }); makeNoise(this.x, this.z, 4);
    const loot = rollLoot(this.tier === 2 ? 'vault' : this.tier === 1 ? 'chest1' : 'chest', G.P);
    Svc.Game?.grantLoot(loot, this.x + Math.sin(this.rot) * 0.6, this.z + Math.cos(this.rot) * 0.6);
    G.P.gainXP(3);
  }
  update(dt) { if (this.opened) this.lid = Math.min(1, this.lid + dt * 2.5); }
  draw() {
    const base = this.tier === 2 ? Models.vaultBase : Models.chestBase, lid = this.tier === 2 ? Models.vaultLid : Models.chestLid;
    R.draw(base, modelAt(this.x, 0, this.z, this.rot));
    M4.identity(tmpM); M4.translate(tmpM, this.x, 0, this.z); M4.rotateY(tmpM, this.rot); M4.translate(tmpM, 0, 0.55, -0.3); M4.rotateX(tmpM, -this.lid * 1.9);
    R.draw(lid, tmpM);
    if (!this.opened && this.tier === 2) R.sprite(this.x, 0.8, this.z, 0.9, 0.25, 0.18, 0.05, 0.5, SPR.GLOW, 0, 0, 1);
  }
}

export class Corpse {
  constructor(s) { this.kind = 'corpse'; this.x = s.x; this.z = s.z; this.y = 0.3; this.rot = s.rot; this.v = Math.floor(rnd(0, 3)); this.searched = false; }
  label() { return this.searched ? null : [t('actSearchBody'), null]; }
  interact() { if (this.searched) return; this.searched = true; Sfx.play('search', { pos: this }); const loot = rollLoot('corpse', G.P); if (!loot.length) Svc.UI?.notify(t('notCorpseEmpty')); Svc.Game?.grantLoot(loot, this.x, this.z); }
  update() { }
  draw() { R.draw(Models.corpse[this.v], modelAt(this.x, 0, this.z, this.rot)); }
}

export class Brazier {
  constructor(s) { this.kind = 'brazier'; this.x = s.x; this.z = s.z; this.y = 1.0; this.light = s.light; this.ritual = s.ritual; this.bossB = s.boss; this.cool = 0; this.burn = 0; }
  get lit() { return this.light.on; }
  label() {
    if (this.lit) return null;
    if (this.cool > 0) return [t('actSmouldering'), t('actTooHot')];
    return [this.ritual ? t('actLightRitualBrazier') : t('actLightBrazier'), G.P.oil >= 5 ? t('actCostOil') : `<span class="blood">${t('actNotEnoughOil')}</span>`];
  }
  interact() {
    if (this.lit || this.cool > 0) return;
    if (G.P.oil < 5) { Svc.UI?.notify(t('actNotEnoughOil'), 'bad'); return; }
    G.P.oil -= 5; this.light.on = true; this.light.dim = 1; this.light.snuffT = 0; Sfx.play('ignite', { pos: this }); G.run.stats.braziers++;
    for (let i = 0; i < 12; i++) Parts.fire(this.x, 1.0, this.z, 1.2);
    G.P.gainXP(this.ritual ? 10 : 5); G.P.sanity = Math.min(G.P.maxSan, G.P.sanity + 6);
    if (this.bossB) { this.burn = 32; if (G.boss) G.boss.sear(this); }
    else if (this.ritual) {
      const n = G.ents.filter(e => e.kind === 'brazier' && e.ritual && e.lit).length;
      Svc.UI?.notify(t('notRitualLit', { n })); Svc.UI?.objective();
      if (n >= 3) { Svc.UI?.notify(t('notRitualDone')); Sfx.play('gate', { vol: 0.4 }); }
    }
    if (G.run.stats.braziers >= 10) Meta.achieve('keeper');
  }
  update(dt) {
    if (this.cool > 0) this.cool -= dt;
    if (this.bossB && this.lit) { this.burn -= dt; if (this.burn <= 0) { this.light.on = false; this.cool = 8; Sfx.play('snuff', { pos: this }); } }
    if (this.lit && Math.random() < dt * 22) Parts.fire(this.x, 1.0, this.z, 0.9);
    if (this.lit && Math.random() < dt * 3) Parts.smoke(this.x, 1.5, this.z, 1, 0.12, 0.6);
    if (this.lit && Math.random() < dt * 4) Parts.add({ x: this.x + rnd(-0.2, 0.2), y: 1.1, z: this.z + rnd(-0.2, 0.2), vx: rnd(-0.3, 0.3), vy: rnd(1, 2), vz: rnd(-0.3, 0.3), life: rnd(1, 2), size: 0.025, size2: 0, r: 2, g: 0.9, b: 0.3, a: 1, a2: 0, spr: SPR.EMBER, add: 1 });
  }
  draw() { if (this.lit) R.sprite(this.x, 1.25, this.z, 1.2, 0.5, 0.25, 0.08, 0.7, SPR.GLOW, 0, 0, 1); else if (this.ritual) R.sprite(this.x, 1.05, this.z, 0.5, 0.25, 0.1, 0.03, 0.5, SPR.GLOW, 0, 0, 1); }
}

export class Shrine {
  constructor(s) { this.kind = 'shrine'; this.x = s.x; this.z = s.z; this.y = 1.1; this.rot = s.rot; this.used = false; this.offers = rollShrineOffers(); this.box = G.L.addBox(s.x - 0.55, s.z - 0.55, s.x + 0.55, s.z + 0.55, 1.2, 'prop', this); }
  label() { return this.used ? [t('actShrineQuiet'), null] : [t('actKneelShrine'), t('actOfferingPrompt')]; }
  interact() { if (this.used) return; Svc.UI?.openShrine(this); }
  update() { }
  draw() {
    R.draw(Models.shrine, modelAt(this.x, 0, this.z, this.rot));
    const c = Math.cos(this.rot), s = Math.sin(this.rot);
    for (const lx of [-0.4, 0.4]) flameSprite(this.x + lx * c + 0.2 * s, 1.27, this.z - lx * s + 0.2 * c, 1, 1);
    if (!this.used) { M4.identity(tmpM); M4.translate(tmpM, this.x, 0, this.z); M4.rotateY(tmpM, this.rot); R.draw(Models.bowlGlow, tmpM, null, [2.2, 1.2, 0.5, 1]); }
  }
}

export class Merchant {
  constructor(s) {
    this.kind = 'merchant'; this.x = s.x; this.z = s.z; this.y = 1.3; this.rot = s.rot; this.t = 0; this.pose = RIGS.merchant.pose(); this.stock = rollShop(); this.greeted = false;
    this.light = mkLight(s.x, 1.0, s.z, 'merchant'); G.L.lights.push(this.light);
    this.box = G.L.addBox(s.x - 0.45, s.z - 0.45, s.x + 0.45, s.z + 0.45, 1.6, 'prop', this);
  }
  label() { return [t('actTradeMerchant'), t('actCarryShillings', { n: G.P.coins })]; }
  interact() { Sfx.play('merchant', { pos: this }); Svc.UI?.openShop(this); if (!Meta.data.flags.merchant) { Meta.data.flags.merchant = 1; Meta.save(); } }
  update(dt) {
    this.t += dt; const P = G.P; const want = Math.atan2(P.x - this.x, P.z - this.z);
    this.rot += angDiff(this.rot, want) * Math.min(1, dt * 2);
    const j = RIGS.merchant.j; this.pose[j.head][0] = 0.25 + Math.sin(this.t * 0.7) * 0.05; this.pose[j.head][2] = 0.18 + Math.sin(this.t * 0.4) * 0.05; this.pose[j.arm][0] = -0.35 + Math.sin(this.t * 1.3) * 0.04; this.pose[j.arm][2] = Math.sin(this.t * 0.9) * 0.05;
    const lp = RIGS.merchant.worldPos(3, 0, 0.05, 0); this.light.x = lp[0]; this.light.y = lp[1]; this.light.z = lp[2];
    if (!this.greeted && Math.hypot(P.x - this.x, P.z - this.z) < 6 && G.L.los(P.x, P.z, this.x, this.z)) { this.greeted = true; Sfx.play('merchant', { pos: this }); Svc.UI?.sub(t('merchantGreetSub')); }
  }
  draw() { M4.identity(tmpM); M4.translate(tmpM, this.x, 0, this.z); M4.rotateY(tmpM, this.rot); RIGS.merchant.draw(tmpM, this.pose); }
}

export class Trap {
  constructor(s) { this.kind = 'trap'; this.x = s.x; this.z = s.z; this.y = 0.1; this.armed = true; this.t = 0; this.rot = rnd(0, 6); }
  label() { return this.armed && Math.hypot(G.P.x - this.x, G.P.z - this.z) < 1.8 ? [t('actDisarmTrap'), t('actCarefully')] : null; }
  interact() { if (!this.armed) return; this.armed = false; Sfx.play('trap', { pos: this, vol: 0.4 }); Svc.UI?.notify(t('notTrapDisarm')); G.P.gainXP(2); }
  update(dt) {
    if (!this.armed) return;
    const P = G.P; if (Math.hypot(P.x - this.x, P.z - this.z) < 0.45 && !P.dead) { this.snap(); P.hurt(18 * G.run.diff.dmg, { x: this.x, z: this.z, type: 'trap', bleed: true, noEvade: true }); P.rootT = 1.4; Svc.UI?.notify(t('notTrapBite'), 'bad'); }
    for (const e of G.enemies) if (!e.dead && !e.flying && e.type !== 'eater' && e.type !== 'mourner' && Math.hypot(e.x - this.x, e.z - this.z) < 0.5) { this.snap(); e.damage(30, { dirx: 0, dirz: 0, stagger: 1.2, src: 'trap' }); e.rootT = 2.5; }
  }
  snap() { this.armed = false; Sfx.play('trap', { pos: this }); makeNoise(this.x, this.z, 9, 'other'); Parts.sparks(this.x, 0.15, this.z, 6); }
  draw() {
    R.draw(this.armed ? Models.trapOpen : Models.trapShut, modelAt(this.x, 0, this.z, this.rot));
    if (this.armed && G.P.fx.trapSight && Math.sin(G.t * 4 + this.x) > 0.6) R.sprite(this.x, 0.12, this.z, 0.25, 1, 0.9, 0.6, 0.6, SPR.SPARK, G.t, 0, 1);
  }
}

export class NotePickup {
  constructor(s) { this.kind = 'note'; this.x = s.x; this.z = s.z; this.y = 0.1; this.rot = s.rot; this.note = pickNote(); this.t = 0; }
  label() { return [t('actReadPage'), this.note ? escapeHTML(locNote(this.note, G.P && G.P.nameIdx, G.P && G.P.name).title) : null]; }
  interact() {
    const n = this.note; this.dead = true; Sfx.play('page');
    if (!n) { Svc.UI?.notify(t('notPageRuined')); return; }
    G.run.notes.push(n.id); G.run.stats.notes++; Meta.addNote(n.id); G.P.gainXP(6);
    Svc.UI?.showNote(n);
  }
  update(dt) { this.t += dt; }
  draw() { R.draw(Models.items.note, modelAt(this.x, 0.01, this.z, this.rot)); R.sprite(this.x, 0.1, this.z, 0.4 + Math.sin(this.t * 2) * 0.05, 0.22, 0.2, 0.15, 0.5, SPR.GLOW, 0, 0, 1); }
}

export function pickNote() {
  const z = G.L.zone >= 3 ? 2 : G.L.zone;
  const seen = new Set([...G.run.notes, ...G.ents.filter(e => e.kind === 'note' && e.note).map(e => e.note.id)]);
  const metaSeen = new Set(Meta.data.notes);
  let pool = NOTES.filter(n => n.z === z && !seen.has(n.id) && !metaSeen.has(n.id));
  if (!pool.length) pool = NOTES.filter(n => n.z <= z && !seen.has(n.id) && !metaSeen.has(n.id));
  if (!pool.length) pool = NOTES.filter(n => n.z === z && !seen.has(n.id));
  if (!pool.length) return null;
  pool.sort((a, b) => (a.maren || 0) - (b.maren || 0) || a.id - b.id);
  const marenNext = pool.find(n => n.maren);
  const rng = runRng();
  return marenNext && rng.chance(0.55) ? marenNext : rng.pick(pool);
}

export class Votive {
  constructor(x, z) { this.kind = 'votive'; this.x = x; this.z = z; this.y = 0.2; this.t = 90; this.light = mkLight(x, 0.4, z, 'candle'); this.light.r = 7; this.light.base = 2.0; G.dynLights.push(this.light); }
  update(dt) { this.t -= dt; if (this.t <= 0) { this.dead = true; this.light.on = false; const i = G.dynLights.indexOf(this.light); if (i >= 0) G.dynLights.splice(i, 1); Sfx.play('snuff', { pos: this }); } else if (this.t < 10) this.light.dim = this.t / 10; }
  draw() { R.draw(Models.votive, modelAt(this.x, 0, this.z)); flameSprite(this.x, 0.265, this.z, 1, 0.9); }
}

export function flameSprite(x, y, z, s = 1, a = 1) {
  const f = 0.85 + Math.sin(G.t * 17 + x * 3) * 0.08 + Math.sin(G.t * 29 + z * 5) * 0.06;
  R.sprite(x, y + 0.045 * s * f, z, 0.055 * s * f, 1.7, 1.25, 0.7, a, SPR.FLAME, Math.sin(G.t * 7 + x) * 0.08, 0, 1);
  R.sprite(x, y + 0.04 * s, z, 0.3 * s * f, 0.45, 0.25, 0.09, 0.6 * a, SPR.GLOW, 0, 0, 1);
}

/* ---------------------------------------------------------------------
   Area effects & projectiles
--------------------------------------------------------------------- */
export function addFire(x, z, r = 1.6, dur = 6, dps = 12, owner = 'player') {
  const light = mkLight(x, 0.8, z, 'fire'); light.hostile = true; G.dynLights.push(light);
  G.areas.push({ kind: 'fire', x, z, r, t: dur, max: dur, dps, owner, light });
  addDecal(x, z, r * 1.6, TL.DIRT);
  Sfx.play('ignite', { pos: { x, z }, vol: 0.9 });
}

export function addWard(x, z) {
  G.areas.push({ kind: 'ward', x, z, r: 2.4 * (1 + G.P.fx.throwPow), t: 12 * (1 + G.P.fx.throwPow), max: 12 });
  Sfx.play('ward', { pos: { x, z } });
}

export function updateAreas(dt) {
  for (const a of G.areas) {
    a.t -= dt;
    if (a.kind === 'fire') {
      if (a.light) a.light.dim = clamp(a.t / 1.5, 0, 1);
      if (Math.random() < dt * 40 * a.r) { const an = rnd(0, TAU), d = Math.sqrt(Math.random()) * a.r; Parts.fire(a.x + Math.cos(an) * d, 0.05, a.z + Math.sin(an) * d, 0.8); }
      if (Math.random() < dt * 4) Parts.smoke(a.x + rnd(-a.r, a.r) * 0.5, 0.6, a.z + rnd(-a.r, a.r) * 0.5, 1, 0.1, 0.8);
      const P = G.P;
      if (!P.dead && Math.hypot(P.x - a.x, P.z - a.z) < a.r && !P.boons.pyro) { P.burnT = Math.max(P.burnT, 1.2); }
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - a.x, e.z - a.z) < a.r + e.radius * 0.5 && !e.flying && e.type !== 'wretch') { e.burnT = Math.max(e.burnT, 2.5); e.burnSrc = a.owner; }
    } else if (a.kind === 'ward') {
      for (let i = 0; i < 2; i++) { const an = rnd(0, TAU); Parts.add({ x: a.x + Math.cos(an) * a.r, y: 0.05, z: a.z + Math.sin(an) * a.r, vy: rnd(0.2, 0.6), life: 0.9, size: 0.06, size2: 0, r: 1.3, g: 1.3, b: 1.6, a: 1, a2: 0, spr: SPR.SPARK, add: 1 }); }
      if (Math.random() < 0.15) Parts.add({ x: a.x, y: 0.06, z: a.z, life: 0.9, size: a.r, size2: a.r * 1.02, r: 0.7, g: 0.75, b: 1.0, a: 0.5, a2: 0, spr: SPR.RUNE, add: 1, lit: 2, pulse: true });
      for (const e of G.enemies) if (!e.dead && e.type !== 'eater' && e.type !== 'boss') { const dx = e.x - a.x, dz = e.z - a.z, d = Math.hypot(dx, dz); if (d < a.r + e.radius && d > 0.01) { e.x = a.x + dx / d * (a.r + e.radius); e.z = a.z + dz / d * (a.r + e.radius); if (e.state === 'hunt' && Math.random() < dt) e.flinch(); } }
    }
  }
  G.areas = G.areas.filter(a => { if (a.t <= 0 && a.light) { const i = G.dynLights.indexOf(a.light); if (i >= 0) G.dynLights.splice(i, 1); } return a.t > 0; });
}

export class Proj {
  constructor(o) {
    Object.assign(this, { vx: 0, vy: 0, vz: 0, grav: 12, r: 0.12, t: 0, life: 6, spin: 0 }, o);
    this.prevX = this.x; this.prevY = this.y; this.prevZ = this.z;
  }
  update(dt) {
    this.prevX = this.x; this.prevY = this.y; this.prevZ = this.z;
    this.t += dt; if (this.t > this.life) { this.dead = true; return; }
    this.vy -= this.grav * dt;
    const steps = 3; for (let s = 0; s < steps; s++) {
      this.x += this.vx * dt / steps; this.y += this.vy * dt / steps; this.z += this.vz * dt / steps;
      if (this.y <= 0.05) { this.y = 0.05; this.impact(); return; }
      const ceil = G.L.inb(Math.floor(this.x / CELL), Math.floor(this.z / CELL)) ? G.L.ceil[G.L.idx(Math.floor(this.x / CELL), Math.floor(this.z / CELL))] : 3;
      if (this.y > ceil - 0.05) { this.vy = -Math.abs(this.vy) * 0.3; }
      const p = { x: this.x, z: this.z }; if (collide(p, this.r, 'proj')) { this.x = p.x; this.z = p.z; this.impact(); return; }
      if (this.hostile) { const P = G.P; if (!P.dead && Math.hypot(P.x - this.x, P.z - this.z) < 0.45 && this.y > P.y && this.y < P.y + 1.8) { this.hitPlayer(); return; } }
      else if (this.kind !== 'rattle') for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - this.x, e.z - this.z) < e.radius + this.r && this.y < e.height * e.scale + 0.3) { this.impact(e); return; }
    }
    if (this.trail) this.trail(this);
  }
  impact() {
    this.dead = true; const pow = 1 + (G.P ? G.P.fx.throwPow : 0);
    switch (this.kind) {
      case 'firebomb': Sfx.play('glass', { pos: this }); addFire(this.x, this.z, 1.9 * Math.sqrt(pow), 7 * pow, 14 * pow); makeNoise(this.x, this.z, 9); for (let i = 0; i < 16; i++) Parts.fire(this.x, 0.2, this.z, 1.3); break;
      case 'salt': Sfx.play('glass', { pos: this, vol: 0.4 }); addWard(this.x, this.z); break;
      case 'rattle': Sfx.play('rattle', { pos: this }); makeNoise(this.x, this.z, 16 * pow, 'lure'); for (const en of G.enemies) if (!en.dead && en.lure) en.lure(this.x, this.z, 16 * pow); break;
      case 'glob': Sfx.play('splat', { pos: this }); addFire(this.x, this.z, 1.4, 5, 10, 'enemy'); break;
      case 'shard': Parts.sparks(this.x, this.y, this.z, 4, [0.9, 0.85, 0.7], 1.5); break;
    }
  }
  hitPlayer() { this.dead = true; const P = G.P; P.hurt(this.dmg, { x: this.x - this.vx, z: this.z - this.vz, type: this.kind }); if (this.kind === 'glob') addFire(P.x, P.z, 1.2, 4, 8, 'enemy'); }
  draw(alpha = 1) {
    const a = clamp(alpha, 0, 1);
    const rx = lerp(this.prevX, this.x, a), ry = lerp(this.prevY, this.y, a), rz = lerp(this.prevZ, this.z, a);
    if (this.kind === 'shard') R.sprite(rx, ry, rz, 0.12, 0.9, 0.85, 0.7, 1, SPR.SHARD, Math.atan2(this.vy, Math.hypot(this.vx, this.vz)), 1, 0);
    else if (this.kind === 'glob') { R.sprite(rx, ry, rz, 0.35, 1.6, 0.7, 0.25, 1, SPR.FIRE, G.t * 5, 0, 1); R.sprite(rx, ry, rz, 0.9, 0.5, 0.2, 0.05, 0.6, SPR.GLOW, 0, 0, 1); }
    else { const m = Models.items[this.kind]; const M = modelAt(rx, ry, rz, this.t * 7); M4.rotateX(M, this.t * 9); R.draw(m, M); if (this.kind === 'firebomb') R.sprite(rx, ry + 0.2, rz, 0.15, 1.5, 0.8, 0.3, 1, SPR.FLAME, 0, 0, 1); }
  }
}

/* ---------------------------------------------------------------------
   Loot & Shrines (seeded for Daily Descent)
--------------------------------------------------------------------- */
export const CONSUMABLE_W = { oil: 30, tonic: 17, laudanum: 12, bandage: 11, shot: 7, firebomb: 7, salt: 4, rattle: 6, votive: 5, smelling: 5 };
export function rollConsumable(P) {
  const rng = runRng();
  const keys = Object.keys(CONSUMABLE_W), dl = G.run && G.run.diff ? G.run.diff.loot : 1;
  return rng.weighted(keys, k => CONSUMABLE_W[k] * (k === 'shot' ? (P.ranged ? 3 : 0.3) : 1) * (k === 'oil' ? (P.oil < 40 ? 1.6 : 1) * dl : 1));
}
export function rollWeaponBase() {
  const rng = runRng();
  const z = G.L ? Math.min(2, G.L.zone) : 0;
  const opts = Object.keys(WEAPONS).filter(k => WEAPONS[k].tier <= z + 1);
  return rng.pick(opts);
}
export function rollRarity(bonus = 0) { const r = runRng().next() + bonus; return r < 0.55 ? 0 : r < 0.86 ? 1 : r < 0.96 ? 2 : 3; }
export function rollRelic(P) {
  const own = new Set(P ? P.relics : []);
  const pool = RELICS.filter(r => !own.has(r.id) && Meta.relicUnlocked(r.id));
  return pool.length ? runRng().pick(pool).id : null;
}

export function rollLoot(kind, P) {
  const rng = runRng();
  const out = []; const D = G.run.diff;
  const omenBonus = G.run && G.run.omenId === 'thinOil' ? 0.5 : 0;
  const more = (P.fx.loot ? 1 : 0) + (P.boons.scav ? 0.5 * P.boons.scav : 0) + (P.cls === 'scavenger' ? 0.5 : 0) + omenBonus;
  const cons = (n) => { for (let i = 0; i < n; i++) { const it = rollConsumable(P); out.push({ item: it, n: it === 'shot' ? rng.int(3, 6) : 1 }); } };
  if (kind === 'chest') { cons(rng.int(1, 2) + (rng.chance(more * 0.5) ? 1 : 0)); out.push({ item: 'coins', n: Math.round(rng.int(8, 18) * (1 + G.run.floor * 0.15) * D.loot) }); if (rng.chance(0.2)) out.push({ weapon: makeWeapon(rollWeaponBase(), rollRarity(), rng) }); if (rng.chance(0.1 + more * 0.05)) { const r = rollRelic(P); if (r) out.push({ relic: r }); } }
  else if (kind === 'chest1') { cons(rng.int(2, 3) + (rng.chance(more * 0.5) ? 1 : 0)); out.push({ item: 'coins', n: Math.round(rng.int(15, 30) * (1 + G.run.floor * 0.15) * D.loot) }); if (rng.chance(0.4)) out.push({ weapon: makeWeapon(rollWeaponBase(), Math.max(1, rollRarity(0.2)), rng) }); if (rng.chance(0.3)) { const r = rollRelic(P); if (r) out.push({ relic: r }); } }
  else if (kind === 'vault') { cons(2); out.push({ item: 'coins', n: Math.round(rng.int(25, 45) * (1 + G.run.floor * 0.15)) }); const r = rollRelic(P); if (r) out.push({ relic: r }); if (rng.chance(0.5)) out.push({ weapon: makeWeapon(rollWeaponBase(), 2, rng) }); }
  else if (kind === 'corpse') { if (rng.chance(0.8 + more * 0.1)) cons(1); if (rng.chance(0.35 + more * 0.2)) cons(1); if (rng.chance(0.4)) out.push({ item: 'coins', n: rng.int(3, 9) }); }
  else if (kind === 'enemy') { if (rng.chance(0.3 + more * 0.1)) out.push({ item: 'coins', n: Math.round(rng.int(3, 8) * (1 + G.run.floor * 0.12)) }); if (rng.chance((0.14 + (P.boons.scav || 0) * 0.06 + (P.cls === 'scavenger' ? 0.05 : 0)) * D.loot)) out.push({ item: 'oil', n: 1 }); if (rng.chance(0.06)) out.push({ item: 'tonic', n: 1 }); if (P.ranged && rng.chance(0.18)) out.push({ item: 'shot', n: rng.int(2, 4) }); }
  else if (kind === 'elite') { cons(2); out.push({ item: 'coins', n: Math.round(rng.int(12, 24) * (1 + G.run.floor * 0.15)) }); if (rng.chance(0.35)) out.push({ weapon: makeWeapon(rollWeaponBase(), Math.max(1, rollRarity(0.15)), rng) }); if (rng.chance(0.2)) { const r = rollRelic(P); if (r) out.push({ relic: r }); } }
  else if (kind === 'mimic') { const r = rollRelic(P); if (r) out.push({ relic: r }); cons(2); out.push({ item: 'coins', n: rng.int(20, 40) }); }
  return out;
}

export function rollShop() {
  const rng = runRng();
  const P = G.P; const items = [];
  const f = G.run.floor;
  const isDaily = !!(G.run && G.run.daily);
  const gilded = !!(G.run && G.run.omenId === 'gilded');
  const mul = (1 + f * 0.07) * (!isDaily && Meta.up('credit') ? 0.85 : 1);
  const cons = ['oil', 'tonic', 'laudanum', 'bandage', 'firebomb', 'salt', 'votive', 'shot', 'smelling'];
  rng.shuffle(cons);
  for (const c of ['oil', 'tonic', ...cons.filter(c => c !== 'oil' && c !== 'tonic').slice(0, 3)]) {
    items.push({ item: c, n: c === 'shot' ? 6 : 1, price: Math.round(ITEMS[c].price * (c === 'shot' ? 5 : 1) * mul), qty: c === 'oil' ? 3 : 2 });
  }
  const wRarity = gilded ? Math.max(2, rollRarity(0.35)) : Math.max(1, rollRarity(0.2));
  const w = makeWeapon(rollWeaponBase(), wRarity, rng);
  items.push({ weapon: w, price: Math.round((55 + w.rarity * 35 + WEAPONS[w.base].tier * 20) * mul), qty: 1 });
  const r = rollRelic(P);
  if (r) items.push({ relic: r, price: Math.round(120 * mul + f * 6), qty: 1 });
  if (gilded) {
    const own = new Set([...(P ? P.relics : []), ...(r ? [r] : [])]);
    const pool = RELICS.filter(x => !own.has(x.id) && Meta.relicUnlocked(x.id));
    if (pool.length) {
      const r2 = rng.pick(pool).id;
      items.push({ relic: r2, price: Math.round(115 * mul + f * 6), qty: 1 });
    }
  }
  return items;
}

export const SHRINE_OFFERS = [
  { id: 'blood', name: 'Bleed upon the stone', desc: 'Lose 25% of your maximum vitality (for this floor). Receive a relic.', can: P => P.hp > 10, apply: P => { P.hpPenalty = (P.hpPenalty || 0) + 0.25; P.recalc(); P.hp = Math.min(P.hp, P.maxHp); const r = rollRelic(P); if (r) P.addRelic(r); } },
  { id: 'mind', name: 'Open your mind', desc: 'Lose 35 sanity. Gain enough insight to reach your next level.', can: P => P.sanity > 36, apply: P => { P.sanity -= 35; P.gainXP(P.xpNext - P.xp); } },
  { id: 'oil', name: 'Feed the flame', desc: 'Pour out 30 oil. Your sanity is fully restored and +10 maximum sanity.', can: P => P.oil >= 30, apply: P => { P.oil -= 30; P.sanBonus += 10; P.recalc(); P.sanity = P.maxSan; } },
  { id: 'coin', name: 'Tithe', desc: 'Pay 45 shillings. Receive a tonic, laudanum and lamp oil.', can: P => P.coins >= 45, apply: P => { P.coins -= 45; for (const i of ['tonic', 'laudanum', 'oil']) { if (P.addItem(i, 1) > 0) G.ents.push(new Pickup(i, P.x, P.z, { pop: true })); } } },
  { id: 'pray', name: 'Pray', desc: 'The saint may answer (+1 to a random attribute) — or something else may.', can: () => true, apply: P => { const rng = runRng(); if (rng.chance(0.55)) { const a = rng.pick(Object.keys(ATTRS)); P.attrs[a]++; P.recalc(); Svc.UI?.notify(t('notAttrGrow', { name: locAttr(a, ATTRS[a]).name })); } else { if (Svc.Game) Svc.Game.hunterAt -= 60; Svc.UI?.notify(t('notPrayerBell'), 'bad'); Sfx.play('bell'); } } },
  { id: 'relic', name: 'Surrender a relic', desc: 'Give up your most recent relic. Gain 2 attribute points.', can: P => P.relics.length > 0, apply: P => { const r = P.relics.pop(); P.recalc(); Svc.UI?.notify(t('notRelicAsh', { name: locRelic(RELIC_BY_ID[r]).name })); P.attrPoints += 2; } },
];
export function rollShrineOffers() { return runRng().shuffle(SHRINE_OFFERS.slice()).slice(0, 3); }

/* ---------------------------------------------------------------------
   Lights: flicker, snuffing, selection (staircold immune to Wick-Eater)
--------------------------------------------------------------------- */
const LightSel = { cand: [] };
export function gatherLights(lantern) {
  const L = G.L, cx = R.cam[0], cz = R.cam[2], out = LightSel.cand; out.length = 0;
  const q = SETTINGS.quality === 'low' ? 7 : SETTINGS.quality === 'medium' ? 11 : 16;
  const consider = (l) => {
    if (!l.on && l.snuffT <= 0) return;
    const d = Math.hypot(l.x - cx, l.z - cz); if (d - l.r > 30) return;
    let f = 1 - l.fl + l.fl * (0.55 + 0.45 * Math.sin(G.t * 9.1 + l.phase) * Math.sin(G.t * 5.3 + l.phase * 2.1) + 0.2 * Math.sin(G.t * 23 + l.phase));
    let inten = l.base * f * l.dim; if (l.snuffT > 0) inten *= clamp(l.snuffT, 0, 1);
    if (inten <= 0.01) return;
    l._i = inten;
    l._score = d - l.r * 0.5 - (l.kind === 'bossglow' ? 100 : l.kind === 'staircold' ? 8 : 0);
    out.push(l);
  };
  for (const l of L.lights) consider(l);
  for (const l of G.dynLights) consider(l);
  out.sort((a, b) => a._score - b._score);
  const list = [];
  if (lantern) list.push(lantern);
  for (const l of out) { if (list.length >= q) break; list.push({ x: l.x, y: l.y, z: l.z, r: l.r, cr: l.cr * l._i, cg: l.cg * l._i, cb: l.cb * l._i, k: l.k }); }
  R.setLights(list);
  return list;
}

export function lightLevelAt(x, z) {
  let best = 0; const L = G.L;
  for (const set of [L.lights, G.dynLights]) for (const l of set) {
    if (!l.on || l.hostile || l.kind === 'staircold') continue;
    const d = Math.hypot(l.x - x, l.z - z); if (d > l.r * 0.75) continue;
    if (!L.los(x, z, l.x, l.z)) continue;
    best = Math.max(best, (1 - d / (l.r * 0.75)) * Math.min(1, l.base * l.dim / 1.6));
  }
  return best;
}

export function drawStaticFlames() {
  const L = G.L, cx = R.cam[0], cz = R.cam[2];
  if (L.flames) for (const f of L.flames) {
    const l = f.light; if (!l.on && l.snuffT <= 0) continue; if (Math.abs(f.x - cx) > 30 || Math.abs(f.z - cz) > 30) continue;
    const a = (l.snuffT > 0 && !l.on ? l.snuffT : 1) * Math.min(1, l.dim * (l.base > 0.5 ? 1 : l.base * 2));
    flameSprite(f.x, f.y, f.z, f.s, a);
  }
  for (const l of L.lights) {
    if (!l.on && l.snuffT <= 0) continue; const d = Math.hypot(l.x - cx, l.z - cz); if (d > 34) continue;
    if (l.kind === 'vat') {
      R.sprite(l.x, l.y - 0.4, l.z, 2.2, 0.35, 0.12, 0.03, 0.5 * l.dim, SPR.GLOW, 0, 0, 1);
      if (Math.random() < 0.05) Parts.smoke(l.x + rnd(-0.5, 0.5), 1.2, l.z + rnd(-0.5, 0.5), 1, 0.3, 0.7);
    } else if (l.kind === 'fungus') {
      R.sprite(l.x, l.y, l.z, 1.2, 0.05, 0.2, 0.18, 0.6, SPR.GLOW, 0, 0, 1);
    } else if (l.kind === 'staircold') {
      // V2: very subtle pale-blue cold draft halo & rising wisps at the descent stair
      const pulse = 0.75 + 0.25 * Math.sin(G.t * 1.9);
      R.sprite(l.x, l.y - 0.2, l.z, 1.65 * pulse, 0.12, 0.26, 0.42, 0.42 * l.dim, SPR.GLOW, 0, 0, 1);
      if (Math.random() < 0.08) {
        Parts.add({
          x: l.x + rnd(-0.55, 0.55), y: rnd(0.15, 0.75), z: l.z + rnd(-0.55, 0.55),
          vx: rnd(-0.08, 0.08), vy: rnd(0.25, 0.55), vz: rnd(-0.08, 0.08),
          life: rnd(1.8, 3.2), size: rnd(0.08, 0.16), size2: 0.02,
          r: 0.35, g: 0.68, b: 1.0, a: 0, a2: 0.48 * Math.min(1.2, l.dim), spr: SPR.WISP, add: 1, pulse: true
        });
      }
    }
  }
}

export function snuffLightsNear(x, z, r) {
  for (const l of G.L.lights) if (l.on && l.kind !== 'bossglow' && l.kind !== 'staircold' && Math.hypot(l.x - x, l.z - z) < r) {
    const b = G.ents.find(e => e.kind === 'brazier' && e.light === l); if (b && b.ritual) continue;
    l.on = false; l.snuffT = 1; Sfx.play('snuff', { pos: l, vol: 0.7 }); Parts.smoke(l.x, l.y, l.z, 2, 0.15, 0.3);
  }
}

export function updateLights(dt) {
  for (const l of G.L.lights) if (l.snuffT > 0 && !l.on) l.snuffT -= dt * 1.5;
}
