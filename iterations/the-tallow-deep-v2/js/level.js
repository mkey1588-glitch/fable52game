import { CELL, FINAL_FLOOR, TAU, clamp, lerp, smooth, hashStr, RNG, FX, rnd, M4 } from './core.js';
import { TL } from './textures.js';
import { MB, R } from './renderer.js';
import { ENEMY_TABLE, endlessModifier } from './data.js';

/* =====================================================================
   WORLD DATA: zones, floors
   ===================================================================== */
const ZONES = [
  { id: 0, name: 'The Hospice Cellars', wall: 'BRICK', floor: 'FLAG', ceil: 'CEILWOOD', corrFloor: 'FLAG', corrWall: 'BRICK', corrCeil: 'DARKSTONE',
    fog: [0.010, 0.008, 0.007], fogD: 0.072, amb: [0.016, 0.014, 0.013], grade: [1.03, 0.98, 0.9], near: 0.05, candle: 0.55,
    themes: { ward: 5, chapel: 2, store: 4, surgery: 3, library: 2, refectory: 2 }, drone: 0 },
  { id: 1, name: 'The Ossuary', wall: 'BONEWALL', floor: 'DIRT', ceil: 'DARKSTONE', corrFloor: 'DIRT', corrWall: 'DARKSTONE', corrCeil: 'DARKSTONE',
    fog: [0.006, 0.008, 0.011], fogD: 0.08, amb: [0.011, 0.013, 0.018], grade: [0.93, 0.98, 1.06], near: 0.045, candle: 0.4,
    themes: { ossuary: 5, crypt: 4, cistern: 3, niches: 3, chapel: 1 }, drone: 1 },
  { id: 2, name: 'The Rendering Vaults', wall: 'BRICK', floor: 'TALLOW', ceil: 'DARKSTONE', corrFloor: 'TALLOW', corrWall: 'FLESH', corrCeil: 'DARKSTONE',
    fog: [0.014, 0.006, 0.004], fogD: 0.068, amb: [0.02, 0.012, 0.009], grade: [1.08, 0.95, 0.86], near: 0.05, candle: 0.6,
    themes: { rendering: 4, chandlery: 4, furnace: 2, larder: 3, fleshhall: 3 }, drone: 2 },
  { id: 3, name: 'The Mother Candle', wall: 'FLESH', floor: 'TALLOW', ceil: 'DARKSTONE', corrFloor: 'TALLOW', corrWall: 'FLESH', corrCeil: 'DARKSTONE',
    fog: [0.02, 0.008, 0.004], fogD: 0.05, amb: [0.03, 0.016, 0.01], grade: [1.1, 0.94, 0.84], near: 0.05, candle: 1, themes: {}, drone: 3 }
];
const FLOORS = [null,
  { name: 'The Cellar Wards', quote: 'Where the sick were carried down, and seldom carried up.' },
  { name: 'The Laundry of Saint Aldric', quote: 'The sheets were boiled thrice. The stains remained.' },
  { name: "The Sexton's Stair", quote: 'He kept the keys, the ledgers, and the silence.' },
  { name: 'The Upper Ossuary', quote: 'Here the brothers stacked the faithful, femur by femur, skull by skull.' },
  { name: 'The Choir of Bones', quote: 'They sang until they had no throats. They sing still.' },
  { name: 'The Drowned Crypts', quote: 'The water rose in the year of the fever. It never went back down.' },
  { name: 'The Rendering Vaults', quote: 'Nothing was wasted. That was the first rule of the Chandlers.' },
  { name: 'The Chandlery', quote: 'A candle for every soul. A soul for every candle.' },
  { name: 'The Wick Galleries', quote: 'Below the last lamp, the dark learned to listen.' },
  { name: 'The Mother Candle', quote: 'She burns for all of us. She burns because of all of us.' }
];
function zoneOf(floor) {
  if (floor === FINAL_FLOOR) return 3;
  if (floor > FINAL_FLOOR) return (floor - FINAL_FLOOR - 1) % 3;
  return Math.floor((floor - 1) / 3);
}

const C_SOLID = 0, C_ROOM = 1, C_CORR = 2, C_DOOR = 3, C_STAIRS = 4, C_UPSTAIRS = 5;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

class Level {
  constructor(W, H) {
    this.W = W; this.H = H; const n = W * H;
    this.cell = new Uint8Array(n); this.room = new Int16Array(n).fill(-1);
    this.ceil = new Float32Array(n).fill(3); this.fl = new Uint8Array(n); this.wl = new Uint8Array(n); this.cl = new Uint8Array(n);
    this.light = new Uint8Array(n); this.walk = new Uint8Array(n); this.cost = new Uint8Array(n).fill(1); this.occ = new Uint8Array(n);
    this.explored = new Uint8Array(n); this.mapMark = new Uint8Array(n);
    this.boxes = []; this.boxCells = new Array(n);
    this.rooms = []; this.doors = []; this.lights = []; this.spawns = []; this.decor = []; this.niches = [];
    this.chunks = []; this.props = [];
  }
  idx(x, y) { return y * this.W + x; }
  inb(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
  type(x, y) { return this.inb(x, y) ? this.cell[y * this.W + x] : C_SOLID; }
  open(x, y) { return this.type(x, y) !== C_SOLID; }
  cellAt(wx, wz) { return [Math.floor(wx / CELL), Math.floor(wz / CELL)]; }
  roomAt(wx, wz) { const x = Math.floor(wx / CELL), y = Math.floor(wz / CELL); return this.inb(x, y) ? this.room[this.idx(x, y)] : -1; }
  addBox(x0, z0, x1, z1, y1 = 3, kind = 'prop', ref = null) {
    const b = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), y1, kind, ref, on: true };
    const id = this.boxes.length; this.boxes.push(b);
    const cx0 = Math.floor(b.x0 / CELL), cx1 = Math.floor(b.x1 / CELL), cz0 = Math.floor(b.z0 / CELL), cz1 = Math.floor(b.z1 / CELL);
    for (let y = cz0; y <= cz1; y++) for (let x = cx0; x <= cx1; x++) if (this.inb(x, y)) { const i = this.idx(x, y); (this.boxCells[i] || (this.boxCells[i] = [])).push(id); }
    return b;
  }
  floorY(wx, wz) {
    const x = Math.floor(wx / CELL), y = Math.floor(wz / CELL); if (!this.inb(x, y)) return 0;
    const t = this.cell[this.idx(x, y)];
    if (t === C_STAIRS) { const n = this.niches.find(n => n.x === x && n.y === y); if (n) { const d = this.nicheDepth(n, wx, wz); return -2.6 * clamp(d, 0, 1); } }
    return 0;
  }
  nicheDepth(n, wx, wz) {
    // 0 at room edge, 1 at far wall
    const cx = (n.x + 0.5) * CELL, cz = (n.y + 0.5) * CELL;
    const along = -((wx - cx) * n.dx + (wz - cz) * n.dy); // distance from center toward far side
    return along / CELL + 0.5;
  }
  // grid line of sight (for light occlusion / vision)
  los(ax, az, bx, bz, useDoors = true) {
    let x = Math.floor(ax / CELL), y = Math.floor(az / CELL); const ex = Math.floor(bx / CELL), ey = Math.floor(bz / CELL);
    const dx = bx - ax, dz = bz - az; const sx = dx > 0 ? 1 : -1, sy = dz > 0 ? 1 : -1;
    const tdx = Math.abs(CELL / (dx || 1e-9)), tdy = Math.abs(CELL / (dz || 1e-9));
    let tmx = dx > 0 ? ((x + 1) * CELL - ax) / dx : dx < 0 ? (x * CELL - ax) / dx : 1e9;
    let tmy = dz > 0 ? ((y + 1) * CELL - az) / dz : dz < 0 ? (y * CELL - az) / dz : 1e9;
    for (let i = 0; i < 64; i++) {
      if (x === ex && y === ey) return true;
      if (tmx < tmy) { if (tmx > 1) return true; tmx += tdx; x += sx; } else { if (tmy > 1) return true; tmy += tdy; y += sy; }
      if (!this.inb(x, y)) return false;
      const i2 = this.idx(x, y);
      if (this.cell[i2] === C_SOLID) return false;
      if (useDoors && this.light[i2]) return false;
    }
    return true;
  }
}

/* ---------------------------------------------------------------------
   Prop geometry. Each builder writes into a MeshBuilder in local space
   (origin at floor center, "front" facing +z) and returns footprint.
--------------------------------------------------------------------- */
const PropGeo = {
  tips: null,
  candle(mb, x, y, z, h = 0.22, r = 0.035) {
    mb.push().translate(x, y, z); mb.lathe([[r, 0], [r * 1.05, h * 0.6], [r * 0.9, h], [0.004, h + 0.01]], 7, TL.WAX, 1, 3); mb.box(-0.003, h, -0.003, 0.003, h + 0.025, 0.003, TL.BLACKCLOTH, 0.1);
    if (this.tips) { const o = [0, 0, 0]; M4.transformPoint(mb.m, 0, h + 0.02, 0, o); this.tips.push({ x: o[0], y: o[1], z: o[2], s: clamp(r / 0.035, 0.7, 1.3) }); }
    mb.pop();
  },
  book(mb, x, y, z, w, hgt, d, L) { mb.box(x - w / 2, y, z - d / 2, x + w / 2, y + hgt, z + d / 2, L, 0.6); },
  bed(mb, r) {
    const I = TL.IRON;
    for (const [x, z, hh] of [[-0.5, -1.0, 1.0], [0.5, -1.0, 1.0], [-0.5, 1.0, 0.62], [0.5, 1.0, 0.62]]) mb.box(x - 0.03, 0, z - 0.03, x + 0.03, hh, z + 0.03, I, 1);
    mb.box(-0.5, 0.86, -1.02, 0.5, 0.92, -0.98, I, 1); mb.box(-0.5, 0.55, -1.02, 0.5, 0.6, -0.98, I, 1);
    for (let k = -2; k <= 2; k++) mb.box(k * 0.18 - 0.012, 0.6, -1.01, k * 0.18 + 0.012, 0.86, -0.99, I, 1);
    mb.box(-0.5, 0.36, -1.0, 0.5, 0.42, 1.0, I, 1);
    const sheet = r.chance(0.2) ? TL.CLOTHRED : TL.CLOTH;
    mb.box(-0.48, 0.42, -0.98, 0.48, 0.58, 0.98, TL.CLOTH, 1);
    mb.box(-0.34, 0.58, -0.95, 0.34, 0.68, -0.66, TL.CLOTH, 0.7);
    if (r.chance(0.35)) { mb.push().translate(0, 0.6, 0.2); mb.sphere(0.28, 0.16, 0.75, 8, 6, sheet, (x, y, z) => 1 + 0.12 * Math.sin(z * 9 + x * 3)); mb.pop(); }
    return [1.1, 2.1, 1.0];
  },
  table(mb, r, len = 1.6, wid = 0.9) {
    const W = TL.WOOD; mb.box(-len / 2, 0.74, -wid / 2, len / 2, 0.8, wid / 2, W, 1);
    for (const [x, z] of [[-len / 2 + 0.08, -wid / 2 + 0.08], [len / 2 - 0.08, -wid / 2 + 0.08], [-len / 2 + 0.08, wid / 2 - 0.08], [len / 2 - 0.08, wid / 2 - 0.08]]) mb.box(x - 0.04, 0, z - 0.04, x + 0.04, 0.74, z + 0.04, W, 1);
    mb.box(-len / 2 + 0.08, 0.15, -0.02, len / 2 - 0.08, 0.2, 0.02, W, 1);
    return [len, wid, 0.8];
  },
  tableClutter(mb, r, len, lights, wx, wz, rot) {
    const n = r.int(1, 4);
    for (let k = 0; k < n; k++) {
      const x = r.range(-len / 2 + 0.2, len / 2 - 0.2), z = r.range(-0.3, 0.3), t = r.int(0, 3);
      if (t === 0) { mb.push().translate(x, 0.8, z); mb.lathe([[0.06, 0], [0.08, 0.04], [0.09, 0.1], [0.05, 0.16], [0.03, 0.2], [0.035, 0.22]], 8, TL.STONE, 1, 1, true, true); mb.pop(); }
      else if (t === 1) { mb.push().translate(x, 0.8, z).rotY(r.range(0, 3)); mb.box(-0.12, 0, -0.08, 0.12, 0.05, 0.08, r.pick([TL.LEATHER, TL.CLOTHRED, TL.ROBE]), 0.5); mb.pop(); }
      else if (t === 2) { mb.push().translate(x, 0.8, z); mb.lathe([[0.1, 0], [0.12, 0.02], [0.14, 0.06]], 8, TL.BRASS, 1, 1, true, false); mb.pop(); }
      else { mb.push().translate(x, 0.8, z).rotY(r.range(0, 3)); mb.box(-0.1, 0, -0.14, 0.1, 0.01, 0.14, TL.PAPER, 0.3); mb.pop(); }
    }
  },
  chair(mb, r) {
    const W = TL.WOOD; mb.box(-0.22, 0.44, -0.22, 0.22, 0.49, 0.22, W, 1);
    for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) mb.box(x - 0.025, 0, z - 0.025, x + 0.025, 0.44, z + 0.025, W, 1);
    mb.box(-0.22, 0.49, -0.24, 0.22, 1.0, -0.19, W, 1);
    return [0.5, 0.5, 1.0];
  },
  pew(mb, r) {
    const W = TL.WOOD; mb.box(-1.0, 0.42, -0.2, 1.0, 0.47, 0.2, W, 1); mb.box(-1.0, 0.47, -0.24, 1.0, 1.0, -0.19, W, 1);
    for (const x of [-0.95, 0.95]) mb.box(x - 0.04, 0, -0.24, x + 0.04, 1.02, 0.22, W, 1);
    return [2.1, 0.5, 1.0];
  },
  shelf(mb, r, books = true) {
    const W = TL.WOOD; const w = 1.8, d = 0.42, hh = 2.2;
    mb.box(-w / 2, 0, -d / 2, -w / 2 + 0.05, hh, d / 2, W, 1); mb.box(w / 2 - 0.05, 0, -d / 2, w / 2, hh, d / 2, W, 1);
    mb.box(-w / 2, 0, -d / 2, w / 2, hh, -d / 2 + 0.03, W, 1, 16);
    for (let k = 0; k < 5; k++) { const y = 0.08 + k * 0.52; mb.box(-w / 2 + 0.05, y, -d / 2, w / 2 - 0.05, y + 0.04, d / 2, W, 1); }
    mb.box(-w / 2, hh - 0.05, -d / 2, w / 2, hh, d / 2, W, 1);
    if (books) for (let k = 0; k < 4; k++) {
      const y = 0.12 + k * 0.52; let x = -w / 2 + 0.08;
      while (x < w / 2 - 0.12) {
        const bw = r.range(0.04, 0.09);
        if (r.chance(0.8)) { const bh = r.range(0.22, 0.4); this.book(mb, x + bw / 2, y, r.range(-0.02, 0.04), bw, bh, 0.28, r.pick([TL.LEATHER, TL.CLOTHRED, TL.ROBE, TL.BLACKCLOTH, TL.LEATHER])); }
        else if (r.chance(0.3)) { mb.push().translate(x + 0.06, y + 0.09, 0); mb.sphere(0.08, 0.09, 0.1, 7, 5, TL.BONE); mb.pop(); x += 0.08; }
        x += bw + 0.005;
      }
    }
    return [w, d, hh];
  },
  cabinet(mb, r) { mb.box(-0.6, 0, -0.25, 0.6, 1.9, 0.25, TL.COFFIN, 1); mb.box(-0.02, 0.2, 0.25, 0.02, 1.7, 0.27, TL.IRON, 1); return [1.2, 0.5, 1.9]; },
  crate(mb, r) {
    const s = r.range(0.7, 0.9); mb.push().rotY(r.range(-0.2, 0.2)); mb.box(-s / 2, 0, -s / 2, s / 2, s, s / 2, TL.CRATE, s); mb.pop();
    if (r.chance(0.35)) { const s2 = s * r.range(0.6, 0.85); mb.push().translate(r.range(-0.1, 0.1), s, r.range(-0.1, 0.1)).rotY(r.range(0, 1.5)); mb.box(-s2 / 2, 0, -s2 / 2, s2 / 2, s2, s2 / 2, TL.CRATE, s2); mb.pop(); }
    return [s + 0.1, s + 0.1, s];
  },
  barrel(mb, r) {
    const p = [[0.3, 0], [0.35, 0.2], [0.37, 0.45], [0.35, 0.7], [0.3, 0.92]];
    mb.lathe(p, 10, TL.WOOD, 2, 1, false, true);
    for (const y of [0.12, 0.8]) { mb.push().translate(0, y, 0); mb.lathe([[0.345, 0], [0.352, 0.04]], 10, TL.IRON, 2); mb.pop(); }
    return [0.75, 0.75, 0.92];
  },
  coffin(mb, r, open) {
    const pts = [[-0.3, -1.0], [0.3, -1.0], [0.42, -0.45], [0.3, 1.0], [-0.3, 1.0], [-0.42, -0.45]];
    mb.prism(pts, 0, 0.42, TL.COFFIN, 1);
    if (!open) mb.prism(pts.map(([x, z]) => [x * 1.04, z * 1.02]), 0.42, 0.5, TL.COFFIN, 1);
    else { mb.push().translate(0.5, 0, 0.2).rotY(0.3).rotZ(-1.2); mb.prism(pts, 0, 0.06, TL.COFFIN, 1); mb.pop(); mb.push().translate(0, 0.43, -0.7); mb.sphere(0.1, 0.1, 0.12, 7, 5, TL.BONE); mb.pop(); }
    return [0.9, 2.05, 0.5];
  },
  sarcophagus(mb, r) {
    mb.box(-0.55, 0, -1.15, 0.55, 0.8, 1.15, TL.STONE, 1.2); mb.box(-0.62, 0.8, -1.22, 0.62, 0.95, 1.22, TL.STONE, 1.2);
    mb.push().translate(0, 0.95, 0.4); mb.sphere(0.22, 0.1, 0.5, 8, 5, TL.STONE); mb.pop();
    mb.push().translate(0, 1.0, -0.8); mb.sphere(0.13, 0.1, 0.16, 8, 5, TL.STONE); mb.pop();
    return [1.25, 2.45, 1.0];
  },
  altar(mb, r) {
    mb.box(-1.0, 0, -0.5, 1.0, 1.0, 0.5, TL.STONE, 1); mb.box(-1.08, 1.0, -0.56, 1.08, 1.08, 0.56, TL.STONE, 1);
    mb.box(-0.4, 1.08, -0.57, 0.4, 1.09, 0.57, TL.CLOTHRED, 1); mb.box(-0.4, 0.3, 0.56, 0.4, 1.09, 0.575, TL.CLOTHRED, 1);
    return [2.2, 1.15, 1.1];
  },
  optable(mb, r) {
    const S = TL.STEEL; mb.box(-0.42, 0.8, -1.0, 0.42, 0.86, 1.0, S, 1); mb.box(-0.12, 0, -0.12, 0.12, 0.8, 0.12, S, 1); mb.box(-0.3, 0, -0.3, 0.3, 0.06, 0.3, S, 1);
    mb.box(-0.43, 0.85, -0.3, 0.43, 0.88, -0.22, TL.LEATHER, 0.5); mb.box(-0.43, 0.85, 0.4, 0.43, 0.88, 0.48, TL.LEATHER, 0.5);
    mb.box(-0.3, 0.861, -0.5, 0.3, 0.862, 0.6, TL.BLOOD, 1.2);
    // instrument tray
    mb.box(0.6, 0.95, -0.3, 1.0, 0.97, 0.1, S, 0.5); mb.box(0.78, 0, -0.12, 0.82, 0.95, -0.08, S, 1);
    for (let k = 0; k < 3; k++) mb.box(0.65 + k * 0.1, 0.97, -0.25, 0.67 + k * 0.1, 0.98, 0.05, S, 0.3);
    return [0.9, 2.05, 0.9];
  },
  bonepile(mb, r, n = 8) {
    for (let k = 0; k < n; k++) {
      mb.push().translate(r.range(-0.5, 0.5), 0.04, r.range(-0.5, 0.5)).rotY(r.range(0, TAU)).rotZ(Math.PI / 2 + r.range(-0.3, 0.3));
      mb.translate(0, -0.2, 0); mb.limb(0.035, 0.04, r.range(0.3, 0.5), 5, TL.BONE); mb.pop();
    }
    for (let k = 0; k < r.int(1, 3); k++) { mb.push().translate(r.range(-0.4, 0.4), 0.1, r.range(-0.4, 0.4)).rotY(r.range(0, TAU)).rotX(r.range(-0.3, 0.3)); this.skull(mb); mb.pop(); }
    return [1, 1, 0.3];
  },
  skull(mb, s = 1) {
    mb.push().scale(s, s, s); mb.sphere(0.1, 0.095, 0.12, 8, 6, TL.BONE, (x, y, z) => 1 - 0.1 * Math.max(0, z - 0.4) * (Math.abs(x) < 0.5 ? 1 : 0));
    mb.box(-0.055, -0.1, 0.02, 0.055, -0.05, 0.12, TL.BONE, 0.2);
    mb.box(-0.06, -0.02, 0.1, -0.02, 0.02, 0.118, TL.BLACKCLOTH, 0.1); mb.box(0.02, -0.02, 0.1, 0.06, 0.02, 0.118, TL.BLACKCLOTH, 0.1); mb.pop();
  },
  vat(mb, r) {
    mb.lathe([[0.82, 0], [0.86, 0.1], [0.86, 1.0], [0.92, 1.05], [0.92, 1.12], [0.8, 1.12]], 14, TL.IRON, 3, 1, false, false);
    mb.push().translate(0, 1.0, 0); mb._cap(0.81, 0, 14, TL.EMBER, 1); mb.pop();
    for (const a of [0, 2.1, 4.2]) { mb.push().rotY(a); mb.box(-0.06, 0, 0.8, 0.06, 0.25, 0.95, TL.IRON, 1); mb.pop(); }
    return [1.85, 1.85, 1.12];
  },
  hook(mb, r, ceil) {
    const top = ceil - 0.02; mb.box(-0.015, 1.9, -0.015, 0.015, top, 0.015, TL.IRON, 1);
    mb.push().translate(0, 1.2, 0).rotY(r.range(0, 3)).rotZ(r.range(-0.08, 0.08));
    mb.sphere(0.2, 0.55, 0.16, 9, 7, r.chance(0.5) ? TL.FLESH : TL.SKIN, (x, y, z) => 1 + 0.12 * Math.sin(y * 7 + x * 4));
    mb.push().translate(0.12, -0.5, 0); mb.limb(0.05, 0.06, 0.45, 5, TL.SKIN); mb.pop();
    mb.pop();
    return [0.5, 0.5, 2];
  },
  brazier(mb, r) {
    mb.lathe([[0.02, 0.75], [0.3, 0.8], [0.42, 0.95], [0.45, 1.02], [0.4, 1.0]], 10, TL.IRON, 2, 1, false, false);
    mb.push().translate(0, 0.9, 0); mb._cap(0.38, 0, 10, TL.DIRT, 1); mb.pop();
    for (const a of [0, 2.1, 4.2]) { mb.push().rotY(a).translate(0, 0, 0.25).rotX(-0.2); mb.box(-0.03, 0, -0.03, 0.03, 0.9, 0.03, TL.IRON, 1); mb.pop(); }
    return [0.9, 0.9, 1.0];
  },
  pillar(mb, r, h) {
    mb.lathe([[0.48, 0], [0.48, 0.2], [0.4, 0.3], [0.34, 0.45], [0.32, h - 0.45], [0.36, h - 0.3], [0.46, h - 0.2], [0.46, h]], 12, TL.STONE, 2, 1);
    return [0.95, 0.95, h];
  },
  cage(mb, r) {
    const w = 0.6, hh = 2.2;
    mb.plane2([-w, 0, w], [w, 0, w], [w, hh, w], [-w, hh, w], TL.BARS, [0, 0, 1.2, 2.2]);
    mb.plane2([w, 0, -w], [-w, 0, -w], [-w, hh, -w], [w, hh, -w], TL.BARS, [0, 0, 1.2, 2.2]);
    mb.plane2([w, 0, w], [w, 0, -w], [w, hh, -w], [w, hh, w], TL.BARS, [0, 0, 1.2, 2.2]);
    mb.plane2([-w, 0, -w], [-w, 0, w], [-w, hh, w], [-w, hh, -w], TL.BARS, [0, 0, 1.2, 2.2]);
    mb.box(-w - 0.04, hh, -w - 0.04, w + 0.04, hh + 0.08, w + 0.04, TL.IRON, 1); mb.box(-w - 0.04, 0, -w - 0.04, w + 0.04, 0.05, w + 0.04, TL.IRON, 1);
    if (r.chance(0.7)) this.bonepile(mb, r, 5);
    return [1.3, 1.3, 2.3];
  },
  sack(mb, r) {
    for (let k = 0; k < r.int(1, 3); k++) { mb.push().translate(r.range(-0.3, 0.3), 0.25, r.range(-0.3, 0.3)); mb.sphere(0.3, 0.3, 0.28, 8, 6, TL.CLOTH, (x, y, z) => 1 + 0.1 * Math.sin(x * 6 + z * 5) - (y > 0.5 ? 0.25 * (y - 0.5) : 0) - (y < -0.6 ? 0.3 : 0)); mb.pop(); }
    return [0.8, 0.8, 0.6];
  },
  urn(mb, r) { mb.lathe([[0.12, 0], [0.2, 0.08], [0.24, 0.3], [0.16, 0.5], [0.11, 0.56], [0.14, 0.62]], 10, r.chance(0.5) ? TL.STONE : TL.BRASS, 2, 1, true, true); return [0.5, 0.5, 0.62]; },
  candlerack(mb, r, lights, wx, wz, rot) {
    mb.box(-0.8, 0, -0.2, -0.76, 1.5, -0.16, TL.IRON, 1); mb.box(0.76, 0, -0.2, 0.8, 1.5, -0.16, TL.IRON, 1);
    const tiers = [0.6, 1.0, 1.4];
    for (const y of tiers) { mb.box(-0.8, y, -0.2, 0.8, y + 0.04, 0.12, TL.IRON, 1); for (let k = 0; k < 8; k++) if (r.chance(0.8)) this.candle(mb, -0.7 + k * 0.2, y + 0.04, r.range(-0.12, 0.05), r.range(0.1, 0.24), 0.025); }
    return [1.7, 0.5, 1.6];
  },
  tallowblocks(mb, r) {
    for (let k = 0; k < r.int(3, 6); k++) { const s = r.range(0.3, 0.5); mb.push().translate(r.range(-0.4, 0.4), k > 3 ? s : 0, r.range(-0.4, 0.4)).rotY(r.range(0, 2)); mb.box(-s / 2, 0, -s / 2, s / 2, s * 0.8, s / 2, TL.WAX, 0.5); mb.pop(); }
    return [1.1, 1.1, 0.8];
  },
  rubble(mb, r) {
    for (let k = 0; k < r.int(4, 8); k++) { const s = r.range(0.15, 0.45); mb.push().translate(r.range(-0.6, 0.6), 0, r.range(-0.6, 0.6)).rotY(r.range(0, 3)).rotX(r.range(-0.3, 0.3)); mb.box(-s / 2, 0, -s / 2, s / 2, s * 0.7, s / 2, TL.STONE, 0.6); mb.pop(); }
    return [1.3, 1.3, 0.5];
  },
  chandelier(mb, r, ceil) {
    const y = ceil - 1.1; mb.box(-0.015, y, -0.015, 0.015, ceil, 0.015, TL.IRON, 1);
    mb.push().translate(0, y, 0); mb.lathe([[0.7, -0.03], [0.74, 0], [0.7, 0.03], [0.66, 0]], 16, TL.IRON, 4); mb.pop();
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mb.push().translate(0, y, 0).rotY(a); mb.box(-0.01, 0, 0, 0.01, 0.01, 0.7, TL.IRON, 1); mb.pop(); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; this.candle(mb, Math.sin(a) * 0.7, y + 0.03, Math.cos(a) * 0.7, 0.2, 0.03); }
    return y;
  },
  sconce(mb) { mb.box(-0.05, -0.15, -0.02, 0.05, 0.15, 0.02, TL.IRON, 1); mb.box(-0.015, -0.02, 0, 0.015, 0.02, 0.22, TL.IRON, 1); mb.push().translate(0, 0.02, 0.22); mb.lathe([[0.06, 0], [0.07, 0.03]], 8, TL.IRON, 1, 1, true, false); mb.pop(); this.candle(mb, 0, 0.03, 0.22, 0.18, 0.03); },
  webQuad(mb, x, y, z, ax, az, size) { // cobweb spanning a ceiling corner; ax/az = directions away from walls
    const p0 = [x, y - size * 0.9, z], p1 = [x + ax * size, y, z], p2 = [x + ax * size * 0.3, y, z + az * size], p3 = [x, y, z + az * size * 0.9];
    mb.plane2(p0, p1, [x + ax * size * 0.5, y - 0.02, z + az * size * 0.5], p3, TL.COBWEB, [0, 0, 1, 1]);
  }
};

/* ---------------------------------------------------------------------
   Level generator
--------------------------------------------------------------------- */
const Gen = {
  run(floor, seed, runState) {
    const rng = new RNG(seed);
    const zi = zoneOf(floor), Z = ZONES[zi];
    if (floor === FINAL_FLOOR) return this.bossLevel(rng, floor);
    const size = Math.min(34 + Math.min(floor, 10) * 2, 52);
    let L = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      L = this.layout(rng, size, size, 9 + Math.min(floor, 7) + rng.int(0, 2), Z);
      if (L && L.rooms.length >= 6) break;
    }
    L.floor = floor; L.zone = zi; L.Z = Z; L.seed = seed;
    this.roles(rng, L, floor, runState);
    this.themes(rng, L, Z, floor);
    this.stairs(rng, L, true);
    this.decorate(rng, L, Z, floor);
    this.populate(rng, L, Z, floor, runState);
    this.finalize(L);
    return L;
  },
  layout(rng, W, H, nRooms, Z) {
    const L = new Level(W, H);
    for (let tries = 0; tries < 800 && L.rooms.length < nRooms; tries++) {
      let w = rng.int(3, 6), h = rng.int(3, 6);
      if (rng.chance(0.22)) { w = rng.int(6, 9); h = rng.int(5, 8); }
      if (rng.chance(0.5)) [w, h] = [h, w];
      const x = rng.int(2, W - w - 2), y = rng.int(2, H - h - 2);
      let ok = true;
      for (const r of L.rooms) if (x < r.x + r.w + 3 && x + w + 3 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y) { ok = false; break; }
      if (!ok) continue;
      const room = { id: L.rooms.length, x, y, w, h, cx: x + w / 2, cy: y + h / 2, links: [], entrances: [], type: 'normal', theme: 'none', ceil: 3.2 };
      L.rooms.push(room);
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = L.idx(i, j); L.cell[k] = C_ROOM; L.room[k] = room.id; }
    }
    if (L.rooms.length < 4) return null;
    // MST + extra loops
    const R = L.rooms, n = R.length, inTree = [0], edges = [];
    const d = (a, b) => Math.hypot(R[a].cx - R[b].cx, R[a].cy - R[b].cy);
    const used = new Set();
    while (inTree.length < n) {
      let best = null, bd = 1e9;
      for (const a of inTree) for (let b = 0; b < n; b++) if (!inTree.includes(b)) { const dd = d(a, b); if (dd < bd) { bd = dd; best = [a, b]; } }
      inTree.push(best[1]); edges.push(best); used.add(best[0] + ',' + best[1]); used.add(best[1] + ',' + best[0]);
    }
    const extra = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!used.has(a + ',' + b) && d(a, b) < 16) extra.push([a, b, d(a, b)]);
    extra.sort((p, q) => p[2] - q[2]);
    for (const e of extra) if (rng.chance(0.22)) edges.push([e[0], e[1]]);
    for (const [a, b] of edges) { this.corridor(L, R[a], R[b], rng); R[a].links.push(b); R[b].links.push(a); }
    // entrances & doors
    for (const room of R) {
      for (let j = room.y; j < room.y + room.h; j++) for (let i = room.x; i < room.x + room.w; i++) {
        for (const [dx, dy] of DIRS) {
          const nx = i + dx, ny = j + dy; if (!L.inb(nx, ny)) continue;
          const k = L.idx(nx, ny);
          if (L.cell[k] === C_CORR && !room.entrances.some(e => e.x === nx && e.y === ny)) room.entrances.push({ x: nx, y: ny, ix: i, iy: j, dx, dy });
        }
      }
    }
    return L;
  },
  corridor(L, A, B, rng) {
    const W = L.W, H = L.H, N = W * H;
    const start = L.idx(Math.floor(A.cx), Math.floor(A.cy)), goal = L.idx(Math.floor(B.cx), Math.floor(B.cy));
    const g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const heap = new MinHeap(); g[start] = 0; heap.push(start, 0);
    const gx = goal % W, gy = Math.floor(goal / W);
    const nearRoom = (x, y) => { for (const [dx, dy] of DIRS) { const t = L.type(x + dx, y + dy); if (t === C_ROOM) return true; } return false; };
    while (heap.size) {
      const cur = heap.pop(); if (cur === goal) break; if (closed[cur]) continue; closed[cur] = 1;
      const cx = cur % W, cy = Math.floor(cur / W);
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy; if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const k = L.idx(nx, ny); const t = L.cell[k]; let c;
        if (t === C_ROOM) c = (L.room[k] === A.id || L.room[k] === B.id) ? 1 : 25;
        else if (t === C_CORR) c = 1.2;
        else { c = 4 + (nearRoom(nx, ny) ? 7 : 0); }
        c += rng.next() * 0.3;
        const ng = g[cur] + c; if (ng < g[k]) { g[k] = ng; came[k] = cur; heap.push(k, ng + (Math.abs(nx - gx) + Math.abs(ny - gy)) * 1.1); }
      }
    }
    let k = goal; let guard = 0;
    while (k !== -1 && k !== start && guard++ < N) { if (L.cell[k] === C_SOLID) L.cell[k] = C_CORR; k = came[k]; }
  },
  bfs(L, sx, sy, passable) {
    const W = L.W, dist = new Int32Array(W * L.H).fill(-1), q = [L.idx(sx, sy)]; dist[q[0]] = 0;
    for (let h = 0; h < q.length; h++) {
      const c = q[h], x = c % W, y = Math.floor(c / W);
      for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!L.inb(nx, ny)) continue; const k = L.idx(nx, ny); if (dist[k] >= 0 || !passable(k)) continue; dist[k] = dist[c] + 1; q.push(k); }
    }
    return dist;
  },
  roles(rng, L, floor, runState = null) {
    const R = L.rooms;
    const cands = R.filter(r => r.w * r.h <= 30); const start = cands.length ? rng.pick(cands) : R[0];
    const dist = this.bfs(L, Math.floor(start.cx), Math.floor(start.cy), k => L.cell[k] !== C_SOLID);
    for (const r of R) r.dist = dist[L.idx(Math.floor(r.cx), Math.floor(r.cy))];
    const others = R.filter(r => r !== start && r.dist > 0).sort((a, b) => b.dist - a.dist);
    const exit = others[0];
    // exit distance map for key room choice
    const dEx = this.bfs(L, Math.floor(exit.cx), Math.floor(exit.cy), k => L.cell[k] !== C_SOLID);
    for (const r of R) r.distEx = dEx[L.idx(Math.floor(r.cx), Math.floor(r.cy))];
    const keyC = R.filter(r => r !== start && r !== exit).sort((a, b) => (b.dist + b.distEx * 0.8) - (a.dist + a.distEx * 0.8));
    const key = keyC[Math.min(keyC.length - 1, rng.int(0, 1))];
    start.type = 'start'; exit.type = 'exit'; key.type = 'key';
    L.start = start; L.exit = exit; L.keyRoom = key;
    const free = () => R.filter(r => r.type === 'normal');
    // vault: dead-end room
    const dead = free().filter(r => r.entrances.length === 1 && r.dist > 6);
    if (dead.length && rng.chance(0.7)) { const v = rng.pick(dead); v.type = 'vault'; L.vault = v; }
    const gilded = runState && runState.omenId === 'gilded';
    const wantMerchant = gilded ? (floor % 2 === 1 || rng.chance(0.72)) : (floor % 3 === 2 || (floor >= 4 && rng.chance(0.25)));
    if (wantMerchant) { const f = free().filter(r => r.dist > (gilded ? 5 : 8)); if (f.length) { const m = rng.pick(f); m.type = 'merchant'; L.merchant = m; } }
    if (rng.chance(0.75)) { const f = free(); if (f.length) { const s = rng.pick(f); s.type = 'shrine'; } }
    L.objective = floor === 1 ? 'key' : (rng.chance(0.4) ? 'braziers' : 'key');
    if (L.objective === 'braziers') {
      const f = free().filter(r => r.dist > 5).sort((a, b) => b.dist - a.dist);
      const pick = []; for (const r of f) { if (pick.length >= 3) break; if (pick.every(p => Math.hypot(p.cx - r.cx, p.cy - r.cy) > 6)) pick.push(r); }
      if (pick.length < 3) L.objective = 'key'; else { pick.forEach(r => r.ritual = true); key.type = 'normal'; L.keyRoom = null; L.ritualRooms = pick; }
    }
  },
  themes(rng, L, Z, floor) {
    const keys = Object.keys(Z.themes);
    for (const r of L.rooms) {
      let th;
      if (r.type === 'start') th = zoneOf(floor) === 0 ? 'store' : keys[0];
      else if (r.type === 'shrine') th = 'shrine';
      else if (r.type === 'merchant') th = 'merchant';
      else if (r.type === 'vault') th = 'vault';
      else th = rng.weighted(keys, k => Z.themes[k] * ((k === 'chapel' || k === 'refectory' || k === 'rendering') && r.w * r.h > 24 ? 2 : 1));
      r.theme = th;
      const area = r.w * r.h;
      r.ceil = th === 'chapel' ? 5.2 : clamp(3.2 + (area > 30 ? rng.range(0.6, 1.4) : rng.range(0, 0.6)), 3.2, 5);
      const T = THEMES[th] || {};
      const wall = T.wall ? rng.pick(T.wall) : Z.wall, fl = T.floor ? rng.pick(T.floor) : Z.floor, ce = T.ceil || Z.ceil;
      for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) { const k = L.idx(i, j); L.ceil[k] = r.ceil; L.wl[k] = TL[wall]; L.fl[k] = TL[fl]; L.cl[k] = TL[ce]; }
    }
    for (let k = 0; k < L.W * L.H; k++) if (L.cell[k] === C_CORR) { L.ceil[k] = 2.9; L.wl[k] = TL[Z.corrWall]; L.fl[k] = TL[Z.corrFloor]; L.cl[k] = TL[Z.corrCeil]; }
    // doors at entrances that form a proper doorway
    for (const r of L.rooms) for (const e of r.entrances) {
      const k = L.idx(e.x, e.y); if (L.cell[k] !== C_CORR) continue;
      const ns = L.open(e.x, e.y - 1) && L.open(e.x, e.y + 1) && !L.open(e.x - 1, e.y) && !L.open(e.x + 1, e.y);
      const ew = L.open(e.x - 1, e.y) && L.open(e.x + 1, e.y) && !L.open(e.x, e.y - 1) && !L.open(e.x, e.y + 1);
      if (!(ns || ew)) continue;
      if (L.doors.some(d => Math.abs(d.x - e.x) + Math.abs(d.y - e.y) <= 1)) continue;
      const must = r.type === 'vault';
      if (!must && !rng.chance(0.62)) continue;
      L.cell[k] = C_DOOR; L.ceil[k] = 2.9;
      L.doors.push({ x: e.x, y: e.y, axis: ns ? 'ns' : 'ew', room: r.id, locked: must, open: false, wl: r.theme ? L.wl[L.idx(e.ix, e.iy)] : TL[Z.wall] });
    }
  },
  stairs(rng, L, needDown = true) {
    const make = (room, type) => {
      const cands = [];
      for (let j = room.y; j < room.y + room.h; j++) for (let i = room.x; i < room.x + room.w; i++) for (const [dx, dy] of DIRS) {
        const nx = i + dx, ny = j + dy, fx = nx + dx, fy = ny + dy;
        if (L.type(nx, ny) !== C_SOLID || L.type(fx, fy) !== C_SOLID) continue;
        if (!L.inb(fx, fy) || fx <= 0 || fy <= 0 || fx >= L.W - 1 || fy >= L.H - 1) continue;
        // sides of niche must be solid
        const px = dy !== 0 ? 1 : 0, py = dx !== 0 ? 1 : 0;
        if (L.type(nx + px, ny + py) !== C_SOLID || L.type(nx - px, ny - py) !== C_SOLID) continue;
        // not next to an entrance
        if (room.entrances.some(e => Math.abs(e.x - i) + Math.abs(e.y - j) <= 1)) continue;
        cands.push({ x: nx, y: ny, ix: i, iy: j, dx: -dx, dy: -dy, center: Math.abs(i - room.cx + 0.5) + Math.abs(j - room.cy + 0.5) });
      }
      if (!cands.length) return null;
      cands.sort((a, b) => a.center - b.center);
      const c = cands[Math.min(cands.length - 1, rng.int(0, 2))];
      const k = L.idx(c.x, c.y); L.cell[k] = type; L.room[k] = room.id; L.ceil[k] = type === C_UPSTAIRS ? 5.2 : 2.7; L.wl[k] = TL.DARKSTONE; L.fl[k] = TL.STONE; L.cl[k] = TL.DARKSTONE;
      const n = { x: c.x, y: c.y, dx: c.dx, dy: c.dy, ix: c.ix, iy: c.iy, type, room: room.id };
      L.niches.push(n); L.occ[L.idx(c.ix, c.iy)] = 1;
      return n;
    };
    L.up = make(L.start, C_UPSTAIRS);
    if (!needDown) {
      L.down = null;
      L.stairLight = null;
      return;
    }
    L.down = make(L.exit, C_STAIRS);
    if (!L.down) { // fallback: turn a room cell into the stairs
      const r = L.exit; const x = r.x, y = r.y; const k = L.idx(x, y); L.cell[k] = C_STAIRS; L.ceil[k] = 2.7; L.fl[k] = TL.STONE;
      L.down = { x, y, dx: 1, dy: 0, ix: x + 1, iy: y, type: C_STAIRS, room: r.id }; L.niches.push(L.down);
    }
    if (L.down) {
      // V2: subtle cold abyssal light rising from the lower stairs so players aren't lost in pitch darkness
      const sx = (L.down.x + 0.5) * CELL + L.down.dx * 0.55;
      const sz = (L.down.y + 0.5) * CELL + L.down.dy * 0.55;
      const sl = mkLight(sx, 1.35, sz, 'staircold');
      sl.r = L.floor >= 2 ? 8.2 : 6.8;
      sl.base = L.floor >= 2 ? 1.25 : 0.95;
      L.lights.push(sl);
      L.stairLight = sl;
    }
  },
  // ------------------------------------------------------------------
  decorate(rng, L, Z, floor) {
    L.decorMB = []; // list of {mb-op closures} executed at mesh build
    const reserve = (x, y) => { if (L.inb(x, y)) L.occ[L.idx(x, y)] = 1; };
    for (const r of L.rooms) for (const e of r.entrances) { reserve(e.ix, e.iy); }
    for (const d of L.doors) { reserve(d.x, d.y); }
    for (const r of L.rooms) {
      const T = THEMES[r.theme]; if (T && T.decorate) T.decorate(rng, L, r, Z, floor);
      // ambient lights
      const lit = r.type === 'start' || r.type === 'merchant' || r.type === 'shrine' || rng.chance(Z.candle * (T && T.light != null ? T.light : 1));
      if (lit && !r.hasLight) this.roomLights(rng, L, r, Z);
      if (!r.hasLight && r.w * r.h >= 12 && rng.chance(0.55)) this.addBrazier(rng, L, r, false);
      // cobwebs
      if (Z.id < 2 && rng.chance(0.6)) this.cobwebs(rng, L, r);
      // floor blood
      if (rng.chance(0.3 + floor * 0.03)) { const c = this.freeCell(rng, L, r, false); if (c) L.decor.push({ t: 'blood', x: (c[0] + rng.range(0.2, 0.8)) * CELL, z: (c[1] + rng.range(0.2, 0.8)) * CELL, s: rng.range(0.8, 1.8), rot: rng.range(0, TAU) }); }
    }
    // corridor decor: occasional sconce & blood & writing
    for (let y = 1; y < L.H - 1; y++) for (let x = 1; x < L.W - 1; x++) {
      const k = L.idx(x, y); if (L.cell[k] !== C_CORR) continue;
      if (rng.chance(0.035)) this.wallSconce(rng, L, x, y, Z);
      if (rng.chance(0.03)) L.decor.push({ t: 'blood', x: (x + rng.range(0.3, 0.7)) * CELL, z: (y + rng.range(0.3, 0.7)) * CELL, s: rng.range(0.6, 1.2), rot: rng.range(0, TAU) });
      if (rng.chance(0.02)) { const c = this.wallFace(L, x, y, rng); if (c) L.decor.push({ t: 'rubble', x: (x + 0.5) * CELL + c.nx * 0.7, z: (y + 0.5) * CELL + c.nz * 0.7 }); }
    }
    // writings (hints & dread)
    const nW = rng.int(1, 3); const pool = [0, 6, 7, 5];
    if (floor >= 3) pool.push(1, 1); if (floor >= 2) pool.push(2, 2); if (floor >= 2) pool.push(3, 3); pool.push(4);
    for (let k = 0; k < nW; k++) {
      for (let t = 0; t < 30; t++) {
        const r = rng.pick(L.rooms); const x = rng.int(r.x, r.x + r.w - 1), y = rng.int(r.y, r.y + r.h - 1);
        const f = this.wallFace(L, x, y, rng); if (!f) continue;
        L.decor.push({ t: 'writ', x, y, f, layer: TL['WRIT' + rng.pick(pool)] }); break;
      }
    }
  },
  wallFace(L, x, y, rng) {
    const faces = DIRS.filter(([dx, dy]) => L.type(x + dx, y + dy) === C_SOLID);
    if (!faces.length) return null; const [dx, dy] = rng.pick(faces);
    return { dx, dy, nx: -dx, nz: -dy };
  },
  freeCell(rng, L, r, needWall = false, margin = 0) {
    for (let t = 0; t < 40; t++) {
      const x = rng.int(r.x + margin, r.x + r.w - 1 - margin), y = rng.int(r.y + margin, r.y + r.h - 1 - margin); const k = L.idx(x, y);
      if (L.occ[k] || L.cell[k] !== C_ROOM) continue;
      if (needWall) { const f = this.wallFace(L, x, y, rng); if (!f) continue; return [x, y, f]; }
      return [x, y];
    }
    return null;
  },
  wallCells(L, r) {
    const out = [];
    for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) {
      const k = L.idx(i, j); if (L.occ[k]) continue;
      for (const [dx, dy] of DIRS) if (L.type(i + dx, j + dy) === C_SOLID) out.push({ x: i, y: j, dx, dy });
    }
    return out;
  },
  interiorCells(L, r) {
    const out = [];
    for (let j = r.y + 1; j < r.y + r.h - 1; j++) for (let i = r.x + 1; i < r.x + r.w - 1; i++) if (!L.occ[L.idx(i, j)]) out.push({ x: i, y: j });
    return out;
  },
  // place a prop instance (static geometry + collision)
  prop(L, kind, wx, wz, rot, args = {}) {
    const p = { kind, x: wx, z: wz, rot, args, seed: (Math.imul(Math.floor(wx * 97), 73856093) ^ Math.imul(Math.floor(wz * 89), 19349663) ^ hashStr(kind)) >>> 0 };
    L.props.push(p);
    return p;
  },
  propAgainstWall(rng, L, r, kind, depth, args, count = 1) {
    const cells = rng.shuffle(this.wallCells(L, r)); let placed = 0;
    for (const c of cells) {
      if (placed >= count) break; const k = L.idx(c.x, c.y); if (L.occ[k]) continue;
      const cx = (c.x + 0.5) * CELL, cz = (c.y + 0.5) * CELL;
      const off = (CELL - depth) / 2 - 0.02;
      const rot = Math.atan2(-c.dx, -c.dy); // face away from wall
      this.prop(L, kind, cx + c.dx * off, cz + c.dy * off, rot, args); L.occ[k] = 1; placed++;
    }
    return placed;
  },
  roomLights(rng, L, r, Z) {
    r.hasLight = true;
    const big = r.w * r.h > 20;
    if (big && rng.chance(0.6)) {
      const cx = (r.x + r.w / 2) * CELL, cz = (r.y + r.h / 2) * CELL;
      this.prop(L, 'chandelier', cx, cz, 0, { ceil: r.ceil });
      L.lights.push(mkLight(cx, r.ceil - 1.0, cz, 'chandelier'));
    }
    const n = big ? rng.int(1, 3) : rng.int(1, 2);
    for (let k = 0; k < n; k++) {
      const cells = this.wallCells(L, r); if (!cells.length) break; const c = rng.pick(cells);
      this.wallSconce(rng, L, c.x, c.y, Z, c);
    }
  },
  wallSconce(rng, L, x, y, Z, face) {
    const f = face ? { dx: face.dx, dy: face.dy } : this.wallFace(L, x, y, rng); if (!f) return;
    const wx = (x + 0.5) * CELL + f.dx * (CELL / 2), wz = (y + 0.5) * CELL + f.dy * (CELL / 2);
    const rot = Math.atan2(-f.dx, -f.dy);
    this.prop(L, 'sconce', wx, wz, rot, {});
    L.lights.push(mkLight(wx - f.dx * 0.22, 2.24, wz - f.dy * 0.22, 'candle'));
  },
  addBrazier(rng, L, r, ritual) {
    const c = ritual ? (this.interiorCells(L, r).length ? rng.pick(this.interiorCells(L, r)) : null) || this.freeCell(rng, L, r) : this.freeCell(rng, L, r, false, r.w > 3 && r.h > 3 ? 1 : 0);
    if (!c) return null;
    const x = Array.isArray(c) ? c[0] : c.x, y = Array.isArray(c) ? c[1] : c.y;
    L.occ[L.idx(x, y)] = 1;
    const wx = (x + 0.5) * CELL + rng.range(-0.3, 0.3), wz = (y + 0.5) * CELL + rng.range(-0.3, 0.3);
    this.prop(L, 'brazier', wx, wz, 0, {});
    const light = mkLight(wx, 1.3, wz, 'brazier'); light.on = false; L.lights.push(light);
    L.spawns.push({ kind: 'brazier', x: wx, z: wz, light, ritual, room: r.id });
    return light;
  },
  cobwebs(rng, L, r) {
    const corners = [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]];
    for (const [cx, cy, ax, az] of corners) if (rng.chance(0.5)) L.decor.push({ t: 'web', x: cx * CELL + ax * 0.01, z: cy * CELL + az * 0.01, y: r.ceil - 0.01, ax, az, s: rng.range(0.7, 1.3) });
  },
  // ------------------------------------------------------------------
  populate(rng, L, Z, floor, run) {
    const R = L.rooms;
    const diff = run && run.diff ? run.diff.spawn : 1;
    const startDist = this.bfs(L, Math.floor(L.start.cx), Math.floor(L.start.cy), k => L.cell[k] !== C_SOLID);
    L.distStart = startDist;
    const px = (L.start.cx) * CELL, pz = (L.start.cy) * CELL;
    // player spawn in front of up-stairs
    if (L.up) { L.spawn = { x: (L.up.ix + 0.5) * CELL, z: (L.up.iy + 0.5) * CELL, yaw: Math.atan2(-L.up.dx, -L.up.dy) }; }
    else L.spawn = { x: px, z: pz, yaw: 0 };
    // objective
    if (L.objective === 'key') {
      const c = this.freeCell(rng, L, L.keyRoom) || [Math.floor(L.keyRoom.cx), Math.floor(L.keyRoom.cy)];
      L.spawns.push({ kind: 'item', item: 'sextonKey', x: (c[0] + 0.5) * CELL, z: (c[1] + 0.5) * CELL });
      L.occ[L.idx(c[0], c[1])] = 1;
    } else if (L.objective === 'braziers') {
      for (const r of L.ritualRooms) this.addBrazier(rng, L, r, true);
    }
    // vault key
    if (L.vault) {
      const cand = R.filter(r => r !== L.vault && r.type !== 'start' && r.dist > 3);
      const r = rng.pick(cand); const c = this.freeCell(rng, L, r);
      if (c) { L.spawns.push({ kind: 'item', item: 'ironKey', x: (c[0] + 0.5) * CELL, z: (c[1] + 0.5) * CELL }); L.occ[L.idx(c[0], c[1])] = 1; }
      else { for (const d of L.doors) if (d.room === L.vault.id) d.locked = false; }
      const vc = this.freeCell(rng, L, L.vault) || [Math.floor(L.vault.cx), Math.floor(L.vault.cy)];
      L.spawns.push({ kind: 'chest', x: (vc[0] + 0.5) * CELL, z: (vc[1] + 0.5) * CELL, rot: rng.range(0, TAU), tier: 2, mimic: false });
      L.occ[L.idx(vc[0], vc[1])] = 1;
    }
    // merchant & shrine
    for (const r of R) {
      if (r.type === 'merchant') { const c = this.freeCell(rng, L, r, true) ; if (c) { L.spawns.push({ kind: 'merchant', x: (c[0] + 0.5) * CELL + c[2].dx * 0.6, z: (c[1] + 0.5) * CELL + c[2].dy * 0.6, rot: Math.atan2(-c[2].dx, -c[2].dy) }); L.occ[L.idx(c[0], c[1])] = 1; } }
      if (r.type === 'shrine') { const c = this.freeCell(rng, L, r, true); if (c) { L.spawns.push({ kind: 'shrine', x: (c[0] + 0.5) * CELL + c[2].dx * 0.5, z: (c[1] + 0.5) * CELL + c[2].dy * 0.5, rot: Math.atan2(-c[2].dx, -c[2].dy) }); L.occ[L.idx(c[0], c[1])] = 1; L.lights.push(mkLight((c[0] + 0.5) * CELL + c[2].dx * 0.2, 1.3, (c[1] + 0.5) * CELL + c[2].dy * 0.2, 'shrine')); } }
    }
    // chests
    const nChests = rng.int(2, 3) + (floor > 5 ? 1 : 0);
    for (let k = 0; k < nChests; k++) {
      const r = rng.pick(R.filter(r => r.type !== 'start' && r.type !== 'merchant')); const c = this.freeCell(rng, L, r, true); if (!c) continue;
      const k2 = L.idx(c[0], c[1]); L.occ[k2] = 1;
      L.spawns.push({ kind: 'chest', x: (c[0] + 0.5) * CELL + c[2].dx * 0.75, z: (c[1] + 0.5) * CELL + c[2].dy * 0.75, rot: Math.atan2(-c[2].dx, -c[2].dy), tier: rng.chance(0.2) ? 1 : 0, mimic: floor >= 2 && rng.chance(0.1 + floor * 0.01) });
    }
    // corpses
    const nCorpse = rng.int(2, 4);
    for (let k = 0; k < nCorpse; k++) {
      const r = rng.pick(R.filter(r => r.type !== 'start')); const c = this.freeCell(rng, L, r); if (!c) continue;
      L.occ[L.idx(c[0], c[1])] = 1;
      L.spawns.push({ kind: 'corpse', x: (c[0] + 0.5) * CELL + rng.range(-0.4, 0.4), z: (c[1] + 0.5) * CELL + rng.range(-0.4, 0.4), rot: rng.range(0, TAU) });
    }
    // loose items: oil is lifeblood
    const loose = ['oil', 'oil', 'coins', 'coins', 'tonic'];
    if (floor >= 2) loose.push('oil'); if (floor >= 4) loose.push('shot', 'laudanum'); if (rng.chance(0.5)) loose.push('bandage');
    for (const it of loose) {
      const r = rng.pick(R.filter(r => r.type !== 'vault')); const c = this.freeCell(rng, L, r); if (!c) continue;
      L.spawns.push({ kind: 'item', item: it, x: (c[0] + rng.range(0.25, 0.75)) * CELL, z: (c[1] + rng.range(0.25, 0.75)) * CELL });
    }
    // notes
    const nNotes = floor === 1 ? 2 : rng.int(1, 2);
    for (let k = 0; k < nNotes; k++) {
      const r = rng.pick(R.filter(r => r.type !== 'vault')); const c = this.freeCell(rng, L, r); if (!c) continue;
      L.spawns.push({ kind: 'note', x: (c[0] + rng.range(0.3, 0.7)) * CELL, z: (c[1] + rng.range(0.3, 0.7)) * CELL, rot: rng.range(0, TAU) });
    }
    // traps in corridors
    if (floor >= 2) {
      const corr = []; for (let k = 0; k < L.W * L.H; k++) if (L.cell[k] === C_CORR && startDist[k] > 6) corr.push(k);
      const nT = Math.min(corr.length, rng.int(1, 2) + Math.floor(floor / 3));
      for (let k = 0; k < nT; k++) { const c = rng.pick(corr); L.spawns.push({ kind: 'trap', x: (c % L.W + 0.5) * CELL + rng.range(-0.3, 0.3), z: (Math.floor(c / L.W) + 0.5) * CELL + rng.range(-0.3, 0.3) }); }
    }
    // enemies
    const table = ENEMY_TABLE[L.zone] || ENEMY_TABLE[0];
    const em = endlessModifier(floor);
    let budget = (3.2 + Math.min(floor, FINAL_FLOOR) * 1.35 + em.budgetAdd) * diff;
    const eligibleRooms = R.filter(r => r.type !== 'start' && r.dist > 7 && r.type !== 'merchant');
    let mourners = 0, guard = 0;
    if (L.keyRoom) {
      const c = this.freeCell(rng, L, L.keyRoom) || [Math.floor(L.keyRoom.cx), Math.floor(L.keyRoom.cy)];
      const t = rng.weighted(table.filter(e => e.guard), e => e.w);
      L.spawns.push({ kind: 'enemy', type: t.type, x: (c[0] + 0.5) * CELL, z: (c[1] + 0.5) * CELL, elite: true, room: L.keyRoom.id }); budget -= t.cost * 2;
    }
    while (budget > 0 && guard++ < 60) {
      const opts = table.filter(e => floor >= (e.min || 1) && (e.type !== 'mourner' || mourners < 1));
      const e = rng.weighted(opts, e => e.w); if (e.type === 'mourner') mourners++;
      let x, z, room = -1;
      if (rng.chance(0.78) && eligibleRooms.length) {
        const r = rng.weighted(eligibleRooms, r => r.w * r.h); const c = this.freeCell(rng, L, r); if (!c) continue;
        x = (c[0] + rng.range(0.3, 0.7)) * CELL; z = (c[1] + rng.range(0.3, 0.7)) * CELL; room = r.id;
      } else {
        const corr = []; for (let k = 0; k < L.W * L.H; k++) if (L.cell[k] === C_CORR && startDist[k] > 10) corr.push(k);
        if (!corr.length) continue; const c = rng.pick(corr); x = (c % L.W + 0.5) * CELL; z = (Math.floor(c / L.W) + 0.5) * CELL;
      }
      const elite = rng.chance(Math.min(0.65, 0.05 + Math.min(floor, FINAL_FLOOR) * 0.02 + em.eliteBonus));
      L.spawns.push({ kind: 'enemy', type: e.type, x, z, elite, room });
      budget -= e.cost * (elite ? 2 : 1);
    }
  },
  finalize(L) {
    const W = L.W, H = L.H;
    for (let k = 0; k < W * H; k++) {
      const t = L.cell[k];
      L.light[k] = t === C_SOLID ? 1 : 0;
      L.walk[k] = (t === C_ROOM || t === C_CORR || t === C_DOOR) ? 1 : 0;
    }
    for (const d of L.doors) { L.light[L.idx(d.x, d.y)] = 1; }
    // up-stairs is sealed by rubble; niches are not walkable for AI
  },
  // ------------------------------------------------------------------
  bossLevel(rng, floor) {
    const W = 30, H = 34; const L = new Level(W, H); const Z = ZONES[3];
    L.floor = floor; L.zone = 3; L.Z = Z; L.boss = true;
    const room = (x, y, w, h, type, ceil) => { const r = { id: L.rooms.length, x, y, w, h, cx: x + w / 2, cy: y + h / 2, links: [], entrances: [], type, theme: type === 'arena' ? 'arena' : 'rendering', ceil }; L.rooms.push(r); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = L.idx(i, j); L.cell[k] = C_ROOM; L.room[k] = r.id; L.ceil[k] = ceil; L.wl[k] = TL.FLESH; L.fl[k] = TL.TALLOW; L.cl[k] = TL.DARKSTONE; } return r; };
    const start = room(12, 27, 5, 4, 'start', 3.6);
    // corridor north
    for (let y = 21; y < 27; y++) { const k = L.idx(14, y); L.cell[k] = C_CORR; L.ceil[k] = 3; L.wl[k] = TL.FLESH; L.fl[k] = TL.TALLOW; L.cl[k] = TL.DARKSTONE; }
    const arena = room(6, 4, 17, 17, 'arena', 7.5);
    // round the arena corners
    for (let j = 0; j < 17; j++) for (let i = 0; i < 17; i++) { const dx = i - 8, dy = j - 8; if (Math.abs(dx) + Math.abs(dy) > 12) { const k = L.idx(6 + i, 4 + j); L.cell[k] = C_SOLID; L.room[k] = -1; } }
    L.start = start; L.exit = arena; L.arena = arena;
    start.entrances.push({ x: 14, y: 26, ix: 14, iy: 27, dx: 0, dy: -1 });
    arena.entrances.push({ x: 14, y: 21, ix: 14, iy: 20, dx: 0, dy: 1 });
    L.doors.push({ x: 14, y: 21, axis: 'ns', room: arena.id, locked: false, open: false, wl: TL.FLESH, bossDoor: true });
    L.cell[L.idx(14, 21)] = C_DOOR;
    this.stairs(rng, L, false);
    L.objective = 'boss';
    // decorate
    L.decorMB = [];
    for (const [x, y] of [[9, 7], [19, 7], [9, 17], [19, 17]]) { L.occ[L.idx(x, y)] = 1; this.prop(L, 'pillar', (x + 0.5) * CELL, (y + 0.5) * CELL, 0, { h: 7.5 }); }
    const bz = [[14, 6], [8, 12], [20, 12], [14, 18]];
    for (const [x, y] of bz) { const wx = (x + 0.5) * CELL, wz = (y + 0.5) * CELL; this.prop(L, 'brazier', wx, wz, 0, {}); const l = mkLight(wx, 1.3, wz, 'brazier'); l.on = false; L.lights.push(l); L.spawns.push({ kind: 'brazier', x: wx, z: wz, light: l, ritual: true, boss: true, room: arena.id }); L.occ[L.idx(x, y)] = 1; }
    for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; const x = 14.5 + Math.cos(a) * 7.2, y = 12.5 + Math.sin(a) * 7.2; if (L.type(Math.floor(x), Math.floor(y)) !== C_ROOM) continue; this.prop(L, 'candlecluster', x * CELL, y * CELL, a, {}); if (k % 3 === 0) L.lights.push(mkLight(x * CELL, 0.6, y * CELL, 'candle')); }
    this.wallSconce(rng, L, 12, 28, Z); this.wallSconce(rng, L, 16, 28, Z);
    L.lights.push(mkLight(14.5 * CELL, 5.5, 12.5 * CELL, 'bossglow'));
    L.spawn = { x: 14.5 * CELL, z: 29.5 * CELL, yaw: 0 };
    L.spawns.push({ kind: 'boss', x: 14.5 * CELL, z: 11 * CELL });
    L.spawns.push({ kind: 'item', item: 'tonic', x: 13 * CELL, z: 28.5 * CELL }, { kind: 'item', item: 'oil', x: 16 * CELL, z: 28.5 * CELL });
    for (const r of L.rooms) r.dist = 0;
    this.finalize(L);
    return L;
  },
  // small fixed hall for the title screen
  titleLevel() {
    const W = 12, H = 30; const L = new Level(W, H); L.floor = 1; L.zone = 0; L.Z = ZONES[0];
    const r = { id: 0, x: 5, y: 2, w: 2, h: 25, cx: 6, cy: 14.5, links: [], entrances: [], type: 'title', theme: 'chapel', ceil: 4.2 }; L.rooms.push(r);
    for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) { const k = L.idx(i, j); L.cell[k] = C_ROOM; L.room[k] = 0; L.ceil[k] = 4.2; L.wl[k] = TL.BRICK; L.fl[k] = TL.FLAG; L.cl[k] = TL.CEILWOOD; }
    for (let j = 4; j < 26; j += 4) { this.prop(L, 'sconce', 5 * CELL, (j + 0.5) * CELL, Math.PI / 2, {}); L.lights.push(mkLight(5 * CELL + 0.22, 2.24, (j + 0.5) * CELL, 'candle')); }
    for (let j = 6; j < 26; j += 4) { this.prop(L, 'sconce', 7 * CELL, (j + 0.5) * CELL, -Math.PI / 2, {}); L.lights.push(mkLight(7 * CELL - 0.22, 2.24, (j + 0.5) * CELL, 'candle')); }
    for (let j = 4; j < 25; j += 2) { this.prop(L, 'pew', 5.45 * CELL, (j + 0.5) * CELL, Math.PI, {}); this.prop(L, 'pew', 6.55 * CELL, (j + 0.5) * CELL, Math.PI, {}); }
    this.prop(L, 'altar', 6 * CELL, 2.6 * CELL, 0, {}); this.prop(L, 'candlecluster', 6 * CELL, 2.6 * CELL, 0, { y: 1.08 }); L.lights.push(mkLight(6 * CELL, 1.4, 2.6 * CELL, 'candle'));
    L.decor.push({ t: 'writ', x: 6, y: 2, f: { dx: 0, dy: -1, nx: 0, nz: 1 }, layer: TL.WRIT0 });
    L.decor.push({ t: 'web', x: 5 * CELL + 0.01, z: 2 * CELL + 0.01, y: 4.19, ax: 1, az: 1, s: 1.2 });
    L.decor.push({ t: 'web', x: 7 * CELL - 0.01, z: 2 * CELL + 0.01, y: 4.19, ax: -1, az: 1, s: 1 });
    for (let k = 0; k < 4; k++) L.decor.push({ t: 'blood', x: (5.3 + Math.random() * 1.4) * CELL, z: (5 + k * 5 + Math.random() * 2) * CELL, s: 1 + Math.random(), rot: Math.random() * 6 });
    this.finalize(L);
    L.spawn = { x: 6 * CELL, z: 26 * CELL, yaw: 0 };
    return L;
  }
};

function mkLight(x, y, z, kind) {
  const K = {
    candle: { c: [1.0, 0.6, 0.3], r: 6.5, i: 1.6, k: 0.55, fl: 0.18 },
    chandelier: { c: [1.0, 0.62, 0.32], r: 10, i: 3.2, k: 0.18, fl: 0.12 },
    brazier: { c: [1.0, 0.48, 0.18], r: 10, i: 3.6, k: 0.16, fl: 0.25 },
    shrine: { c: [0.9, 0.55, 0.35], r: 6, i: 1.8, k: 0.4, fl: 0.15 },
    vat: { c: [1.0, 0.4, 0.12], r: 7, i: 2.2, k: 0.3, fl: 0.1 },
    fungus: { c: [0.3, 0.9, 0.8], r: 4.5, i: 0.9, k: 0.6, fl: 0.03 },
    merchant: { c: [0.85, 0.75, 0.5], r: 7, i: 2.2, k: 0.3, fl: 0.08 },
    bossglow: { c: [1.0, 0.45, 0.15], r: 26, i: 3.0, k: 0.02, fl: 0.15 },
    fire: { c: [1.0, 0.5, 0.15], r: 7, i: 3.0, k: 0.25, fl: 0.35 },
    staircold: { c: [0.38, 0.68, 0.96], r: 7.4, i: 1.15, k: 0.32, fl: 0.06 }
  }[kind];
  return { x, y, z, kind, cr: K.c[0], cg: K.c[1], cb: K.c[2], r: K.r, base: K.i, k: K.k, fl: K.fl, on: true, phase: Math.random() * 100, dim: 1, snuffT: 0 };
}

/* Room themes: decoration recipes */
const THEMES = {
  ward: { wall: ['PLASTER'], floor: ['WOOD', 'TILE'], decorate(rng, L, r) { Gen.propAgainstWall(rng, L, r, 'bed', 2.1, {}, Math.max(2, Math.floor((r.w + r.h) / 2))); if (rng.chance(0.5)) Gen.propAgainstWall(rng, L, r, 'cabinet', 0.5, {}, 1); } },
  chapel: { wall: ['BRICK', 'STONE'], floor: ['FLAG'], light: 1.4, decorate(rng, L, r) {
    const wc = Gen.wallCells(L, r); const top = wc.filter(c => c.dy === -1);
    const a = top.length ? rng.pick(top) : wc.length ? rng.pick(wc) : null;
    if (a) { const cx = (a.x + 0.5) * CELL + a.dx * 0.6, cz = (a.y + 0.5) * CELL + a.dy * 0.6; const rot = Math.atan2(-a.dx, -a.dy); Gen.prop(L, 'altar', cx, cz, rot, {}); L.occ[L.idx(a.x, a.y)] = 1; L.lights.push(mkLight(cx - a.dx * 0.1, 1.5, cz - a.dy * 0.1, 'candle')); r.hasLight = true; Gen.prop(L, 'candlecluster', cx, cz, rot, { y: 1.08 }); }
    const pewRot = a ? Math.atan2(a.dx, a.dy) : 0;
    for (const c of Gen.interiorCells(L, r)) if (rng.chance(0.75)) { const k = L.idx(c.x, c.y); L.occ[k] = 1; Gen.prop(L, 'pew', (c.x + 0.5) * CELL, (c.y + 0.5) * CELL, pewRot, {}); }
    L.decor.push({ t: 'rug', x: (r.x + r.w / 2) * CELL, z: (r.y + r.h / 2) * CELL, w: Math.min(2.4, r.w * CELL * 0.4), h: r.h * CELL * 0.8, rot: 0 });
  } },
  store: { wall: ['BRICK'], floor: ['WOOD', 'FLAG'], decorate(rng, L, r) {
    const n = rng.int(2, 5); for (let k = 0; k < n; k++) { const kind = rng.pick(['crate', 'barrel', 'crate', 'sack']); Gen.propAgainstWall(rng, L, r, kind, 0.9, {}, 1); }
    if (rng.chance(0.5)) Gen.propAgainstWall(rng, L, r, 'shelf', 0.45, { books: false }, 1);
  } },
  surgery: { wall: ['PLASTER'], floor: ['TILE'], decorate(rng, L, r) {
    const c = Gen.interiorCells(L, r); const t = c.length ? rng.pick(c) : Gen.freeCell(rng, L, r);
    if (t) { const x = t.x !== undefined ? t.x : t[0], y = t.y !== undefined ? t.y : t[1]; L.occ[L.idx(x, y)] = 1; Gen.prop(L, 'optable', (x + 0.5) * CELL, (y + 0.5) * CELL, rng.chance(0.5) ? 0 : Math.PI / 2, {}); L.decor.push({ t: 'blood', x: (x + 0.5) * CELL, z: (y + 0.5) * CELL, s: 2.2, rot: rng.range(0, 6) }); }
    Gen.propAgainstWall(rng, L, r, 'cabinet', 0.5, {}, 2); Gen.propAgainstWall(rng, L, r, 'shelf', 0.45, { books: false }, 1);
  } },
  library: { wall: ['BRICK'], floor: ['WOOD'], decorate(rng, L, r) { Gen.propAgainstWall(rng, L, r, 'shelf', 0.45, { books: true }, rng.int(3, 6)); const c = Gen.interiorCells(L, r); if (c.length) { const t = rng.pick(c); L.occ[L.idx(t.x, t.y)] = 1; Gen.prop(L, 'table', (t.x + 0.5) * CELL, (t.y + 0.5) * CELL, rng.range(-0.2, 0.2), { clutter: true, candle: true }); L.lights.push(mkLight((t.x + 0.5) * CELL, 1.05, (t.y + 0.5) * CELL, 'candle')); r.hasLight = true; } } },
  refectory: { wall: ['BRICK', 'PLASTER'], floor: ['WOOD'], decorate(rng, L, r) {
    const horiz = r.w >= r.h;
    for (const c of Gen.interiorCells(L, r)) { const k = L.idx(c.x, c.y); if (rng.chance(0.55)) { L.occ[k] = 1; Gen.prop(L, 'table', (c.x + 0.5) * CELL, (c.y + 0.5) * CELL, horiz ? 0 : Math.PI / 2, { len: 2.3, clutter: true }); if (rng.chance(0.5)) Gen.prop(L, 'chair', (c.x + 0.5) * CELL + (horiz ? 0 : 0.8), (c.y + 0.5) * CELL + (horiz ? 0.8 : 0), horiz ? Math.PI : -Math.PI / 2, {}); } }
    Gen.propAgainstWall(rng, L, r, 'barrel', 0.8, {}, 2);
  } },
  ossuary: { wall: ['BONEWALL'], floor: ['DIRT'], decorate(rng, L, r) {
    for (let k = 0; k < rng.int(2, 5); k++) { const c = Gen.freeCell(rng, L, r); if (c) { Gen.prop(L, 'bonepile', (c[0] + rng.range(0.3, 0.7)) * CELL, (c[1] + rng.range(0.3, 0.7)) * CELL, rng.range(0, 6), {}); } }
    if (rng.chance(0.4)) { const c = Gen.interiorCells(L, r); if (c.length) { const t = rng.pick(c); L.occ[L.idx(t.x, t.y)] = 1; Gen.prop(L, 'cage', (t.x + 0.5) * CELL, (t.y + 0.5) * CELL, 0, {}); } }
    if (rng.chance(0.5)) { const c = Gen.freeCell(rng, L, r, true); if (c) { const [x, y, f] = c; L.lights.push(mkLight((x + 0.5) * CELL + f.dx * 1.0, 0.25, (y + 0.5) * CELL + f.dy * 1.0, 'fungus')); L.decor.push({ t: 'fungus', x: (x + 0.5) * CELL + f.dx * 1.2, z: (y + 0.5) * CELL + f.dy * 1.2, f }); } }
  } },
  crypt: { wall: ['DARKSTONE'], floor: ['FLAG'], decorate(rng, L, r) {
    const c = Gen.interiorCells(L, r); rng.shuffle(c);
    for (let k = 0; k < Math.min(c.length, rng.int(1, 3)); k++) { const t = c[k]; L.occ[L.idx(t.x, t.y)] = 1; Gen.prop(L, rng.chance(0.5) ? 'sarcophagus' : 'coffin', (t.x + 0.5) * CELL, (t.y + 0.5) * CELL, rng.chance(0.5) ? 0 : Math.PI / 2, { open: rng.chance(0.4) }); }
    Gen.propAgainstWall(rng, L, r, 'coffin', 2.05, { open: false }, rng.int(1, 3));
    Gen.propAgainstWall(rng, L, r, 'urn', 0.5, {}, 2);
  } },
  cistern: { wall: ['DARKSTONE'], floor: ['MOSS'], light: 0.6, decorate(rng, L, r) {
    for (let k = 0; k < rng.int(1, 3); k++) { const c = Gen.freeCell(rng, L, r, true); if (c) { const [x, y, f] = c; L.lights.push(mkLight((x + 0.5) * CELL + f.dx * 1.0, 0.3, (y + 0.5) * CELL + f.dy * 1.0, 'fungus')); L.decor.push({ t: 'fungus', x: (x + 0.5) * CELL + f.dx * 1.2, z: (y + 0.5) * CELL + f.dy * 1.2, f }); } }
    Gen.propAgainstWall(rng, L, r, 'rubble', 1.2, {}, 2);
  } },
  niches: { wall: ['BONEWALL', 'DARKSTONE'], floor: ['FLAG', 'DIRT'], decorate(rng, L, r) { Gen.propAgainstWall(rng, L, r, 'skullshelf', 0.45, {}, rng.int(2, 4)); Gen.propAgainstWall(rng, L, r, 'urn', 0.5, {}, 1); } },
  rendering: { wall: ['BRICK', 'FLESH'], floor: ['TALLOW'], decorate(rng, L, r) {
    const c = Gen.interiorCells(L, r); rng.shuffle(c);
    for (let k = 0; k < Math.min(c.length, rng.int(1, 3)); k++) { const t = c[k]; L.occ[L.idx(t.x, t.y)] = 1; const wx = (t.x + 0.5) * CELL, wz = (t.y + 0.5) * CELL; Gen.prop(L, 'vat', wx, wz, 0, {}); L.lights.push(mkLight(wx, 1.6, wz, 'vat')); r.hasLight = true; }
    for (let k = 0; k < rng.int(1, 4); k++) { const cc = Gen.freeCell(rng, L, r); if (cc) Gen.prop(L, 'hook', (cc[0] + rng.range(0.3, 0.7)) * CELL, (cc[1] + rng.range(0.3, 0.7)) * CELL, 0, { ceil: r.ceil }); }
  } },
  chandlery: { wall: ['BRICK'], floor: ['WOOD', 'TALLOW'], light: 1.5, decorate(rng, L, r) {
    const n = Gen.propAgainstWall(rng, L, r, 'candlerack', 0.5, {}, rng.int(1, 3));
    const wc = L.props.slice(-n); for (const p of wc) L.lights.push(mkLight(p.x, 1.3, p.z, 'candle'));
    if (n) r.hasLight = true;
    Gen.propAgainstWall(rng, L, r, 'tallowblocks', 1.1, {}, 2);
    const c = Gen.interiorCells(L, r); if (c.length) { const t = rng.pick(c); L.occ[L.idx(t.x, t.y)] = 1; Gen.prop(L, 'table', (t.x + 0.5) * CELL, (t.y + 0.5) * CELL, 0, { clutter: true }); }
  } },
  furnace: { wall: ['BRICK', 'DARKSTONE'], floor: ['FLAG'], decorate(rng, L, r) { Gen.addBrazier(rng, L, r, false); if (rng.chance(0.6)) Gen.addBrazier(rng, L, r, false); Gen.propAgainstWall(rng, L, r, 'barrel', 0.8, {}, 2); Gen.propAgainstWall(rng, L, r, 'rubble', 1.2, {}, 1); } },
  larder: { wall: ['BRICK'], floor: ['TALLOW', 'FLAG'], decorate(rng, L, r) { for (let k = 0; k < rng.int(3, 6); k++) { const c = Gen.freeCell(rng, L, r); if (c) Gen.prop(L, 'hook', (c[0] + rng.range(0.25, 0.75)) * CELL, (c[1] + rng.range(0.25, 0.75)) * CELL, 0, { ceil: r.ceil }); } Gen.propAgainstWall(rng, L, r, 'sack', 0.8, {}, 2); Gen.propAgainstWall(rng, L, r, 'barrel', 0.8, {}, 1); } },
  fleshhall: { wall: ['FLESH'], floor: ['TALLOW'], decorate(rng, L, r) { for (let k = 0; k < rng.int(1, 3); k++) { const c = Gen.freeCell(rng, L, r); if (c) Gen.prop(L, 'fleshgrowth', (c[0] + 0.5) * CELL, (c[1] + 0.5) * CELL, rng.range(0, 6), {}); } } },
  shrine: { wall: ['STONE', 'BRICK'], floor: ['FLAG'], decorate(rng, L, r) { L.decor.push({ t: 'rug', x: (r.x + r.w / 2) * CELL, z: (r.y + r.h / 2) * CELL, w: 2.2, h: 2.2, rot: 0 }); r.hasLight = true; } },
  merchant: { wall: ['BRICK'], floor: ['WOOD'], decorate(rng, L, r) { Gen.propAgainstWall(rng, L, r, 'crate', 0.9, {}, 2); Gen.propAgainstWall(rng, L, r, 'barrel', 0.8, {}, 1); r.hasLight = true; } },
  vault: { wall: ['DARKSTONE'], floor: ['FLAG'], light: 0.3, decorate(rng, L, r) { Gen.propAgainstWall(rng, L, r, 'urn', 0.5, {}, 2); } },
  arena: {}
};

/* Extra prop geometry referenced by themes */
PropGeo.candlecluster = function (mb, r, y0 = 0) { for (let k = 0; k < r.int(3, 6); k++) this.candle(mb, r.range(-0.35, 0.35), y0, r.range(-0.2, 0.2), r.range(0.12, 0.34), r.range(0.025, 0.045)); return [0.8, 0.5, 0.4]; };
PropGeo.skullshelf = function (mb, r) {
  mb.box(-0.9, 0, -0.2, 0.9, 1.8, -0.17, TL.STONE, 1);
  for (let k = 0; k < 3; k++) { const y = 0.3 + k * 0.55; mb.box(-0.9, y, -0.2, 0.9, y + 0.05, 0.2, TL.STONE, 1); for (let s = 0; s < 5; s++) if (r.chance(0.8)) { mb.push().translate(-0.72 + s * 0.36, y + 0.15, 0.02).rotY(r.range(-0.4, 0.4)); this.skull(mb, 1.1); mb.pop(); } }
  return [1.8, 0.45, 1.8];
};
PropGeo.fleshgrowth = function (mb, r) {
  for (let k = 0; k < r.int(3, 5); k++) { const s = r.range(0.2, 0.5); mb.push().translate(r.range(-0.5, 0.5), s * 0.5, r.range(-0.5, 0.5)); mb.sphere(s, s * r.range(0.8, 1.6), s, 9, 7, TL.FLESH, (x, y, z) => 1 + 0.15 * Math.sin(x * 8 + y * 6 + z * 5)); mb.pop(); }
  return [1.2, 1.2, 0.8];
};

/* Build the static level mesh (chunked) and collision boxes */
const PROP_COLLIDE = { bed: 1, table: 1, pew: 1, shelf: 1, cabinet: 1, crate: 1, barrel: 1, coffin: 1, sarcophagus: 1, altar: 1, optable: 1, vat: 1, brazier: 1, pillar: 1, cage: 1, candlerack: 1, tallowblocks: 1, sack: 0, urn: 1, skullshelf: 1, fleshgrowth: 1, chair: 1, rubble: 0 };
function buildLevelMesh(L) {
  const gl = R.gl, CH = 8, cw = Math.ceil(L.W / CH), chh = Math.ceil(L.H / CH);
  const mbs = []; for (let i = 0; i < cw * chh; i++) mbs.push(new MB());
  const mbAt = (wx, wz) => { const cx = clamp(Math.floor(wx / CELL / CH), 0, cw - 1), cz = clamp(Math.floor(wz / CELL / CH), 0, chh - 1); return mbs[cz * cw + cx]; };
  const S = CELL;
  const solidAt = (x, y) => L.type(x, y) === C_SOLID;
  const aoFloor = (px, pz, x, y) => {
    let m = 1;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue; if (!solidAt(x + i, y + j)) continue;
      const bx0 = (x + i) * S, bz0 = (y + j) * S; const qx = clamp(px, bx0, bx0 + S), qz = clamp(pz, bz0, bz0 + S);
      const d = Math.hypot(px - qx, pz - qz); m = Math.min(m, 0.5 + 0.5 * smooth(0, 1.1, d));
    }
    return m;
  };
  for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
    const k = L.idx(x, y), t = L.cell[k]; if (t === C_SOLID) continue;
    const mb = mbs[Math.floor(y / CH) * cw + Math.floor(x / CH)];
    const x0 = x * S, z0 = y * S, h = L.ceil[k];
    const niche = (t === C_STAIRS || t === C_UPSTAIRS) ? L.niches.find(n => n.x === x && n.y === y) : null;
    // floor (2x2 subdivided) or stairs
    if (!niche) {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const ax = x0 + i * S / 2, az = z0 + j * S / 2, bx = ax + S / 2, bz = az + S / 2;
        const ao = [aoFloor(ax, bz, x, y), aoFloor(bx, bz, x, y), aoFloor(bx, az, x, y), aoFloor(ax, az, x, y)];
        mb.quad([ax, 0, bz], [bx, 0, bz], [bx, 0, az], [ax, 0, az], L.fl[k], [ax / S, az / S, bx / S, bz / S], ao);
        const cao = ao.map(a => 0.55 + a * 0.45);
        mb.quad([ax, h, az], [bx, h, az], [bx, h, bz], [ax, h, bz], L.cl[k], [ax / S, az / S, bx / S, bz / S], cao);
      }
    } else buildNiche(mb, L, niche, k);
    // walls
    const bottom = niche ? (niche.type === C_STAIRS ? -2.8 : 0) : 0;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy; const nt = L.type(nx, ny);
      let ylo = bottom, yhi = h;
      if (nt !== C_SOLID) { const nh = L.ceil[L.idx(nx, ny)]; if (nh >= h - 0.001) continue; ylo = nh; }
      if (niche && nt !== C_SOLID) { /* opening toward room handled by ceiling step */ }
      // wall orientation (BL->BR along the wall seen from inside the cell)
      let p0, p1, u0, u1;
      if (dy === -1) { p0 = [x0, z0]; p1 = [x0 + S, z0]; u0 = x0 / S; u1 = (x0 + S) / S; }
      else if (dy === 1) { p0 = [x0 + S, z0 + S]; p1 = [x0, z0 + S]; u0 = -(x0 + S) / S; u1 = -x0 / S; }
      else if (dx === 1) { p0 = [x0 + S, z0]; p1 = [x0 + S, z0 + S]; u0 = z0 / S; u1 = (z0 + S) / S; }
      else { p0 = [x0, z0 + S]; p1 = [x0, z0]; u0 = -(z0 + S) / S; u1 = -z0 / S; }
      const L0 = (nt === C_SOLID) ? L.wl[k] || TL.BRICK : L.wl[k] || TL.BRICK;
      // concave corner darkening at the ends
      const leftSolid = (() => { // cell to the left of p0 end along the wall
        const ldx = Math.sign(p0[0] - (x0 + S / 2)), ldz = Math.sign(p0[1] - (z0 + S / 2));
        const cx = dx === 0 ? x + ldx : x, cz = dy === 0 ? y + ldz : y; return solidAt(cx, cz);
      })();
      const rightSolid = (() => {
        const ldx = Math.sign(p1[0] - (x0 + S / 2)), ldz = Math.sign(p1[1] - (z0 + S / 2));
        const cx = dx === 0 ? x + ldx : x, cz = dy === 0 ? y + ldz : y; return solidAt(cx, cz);
      })();
      const cA = leftSolid ? 0.72 : 1, cB = rightSolid ? 0.72 : 1;
      const bands = ylo < 0.01 && yhi - ylo > 1.2 ? [ylo, ylo + 0.45, yhi - 0.35, yhi] : [ylo, yhi];
      const bao = ylo < 0.01 && bands.length === 4 ? [0.52, 0.92, 0.95, 0.78] : [0.85, 0.85];
      if (bottom < 0 && ylo < 0) { bands[0] = bottom; }
      for (let b = 0; b < bands.length - 1; b++) {
        const ya = bands[b], yb = bands[b + 1];
        const aoA = bao[b], aoB = bao[b + 1];
        mb.quad([p0[0], ya, p0[1]], [p1[0], ya, p1[1]], [p1[0], yb, p1[1]], [p0[0], yb, p0[1]], L0, [u0, -yb / S, u1, -ya / S], [aoA * cA, aoA * cB, aoB * cB, aoB * cA]);
      }
      // baseboard in wards/hospice rooms
      if (nt === C_SOLID && (L0 === TL.PLASTER) && !niche) {
        const ox = -dx * 0.03, oz = -dy * 0.03;
        mb.push(); mb.translate(ox, 0, oz);
        mb.quad([p0[0], 0, p0[1]], [p1[0], 0, p1[1]], [p1[0], 0.22, p1[1]], [p0[0], 0.22, p0[1]], TL.WOOD, [u0 * 2, 0, u1 * 2, 0.2], [0.6, 0.6, 0.9, 0.9]);
        mb.pop();
      }
    }
    // door frames
    if (t === C_DOOR) {
      const d = L.doors.find(d => d.x === x && d.y === y); const Lw = d ? d.wl : TL.BRICK;
      const cx = x0 + S / 2, cz = z0 + S / 2, ow = 0.72, dh = 2.35, th = 0.3;
      if (d && d.axis === 'ns') {
        mb.box(x0, 0, cz - th, cx - ow, h, cz + th, Lw, 1.25); mb.box(cx + ow, 0, cz - th, x0 + S, h, cz + th, Lw, 1.25); mb.box(cx - ow, dh, cz - th, cx + ow, h, cz + th, Lw, 1.25);
        mb.box(cx - ow - 0.06, 0, cz - th - 0.02, cx - ow, dh, cz + th + 0.02, TL.WOOD, 1); mb.box(cx + ow, 0, cz - th - 0.02, cx + ow + 0.06, dh, cz + th + 0.02, TL.WOOD, 1); mb.box(cx - ow - 0.06, dh, cz - th - 0.02, cx + ow + 0.06, dh + 0.08, cz + th + 0.02, TL.WOOD, 1);
        L.addBox(x0, cz - th, cx - ow, cz + th, h, 'wall'); L.addBox(cx + ow, cz - th, x0 + S, cz + th, h, 'wall');
      } else if (d) {
        mb.box(cx - th, 0, z0, cx + th, h, cz - ow, Lw, 1.25); mb.box(cx - th, 0, cz + ow, cx + th, h, z0 + S, Lw, 1.25); mb.box(cx - th, dh, cz - ow, cx + th, h, cz + ow, Lw, 1.25);
        mb.box(cx - th - 0.02, 0, cz - ow - 0.06, cx + th + 0.02, dh, cz - ow, TL.WOOD, 1); mb.box(cx - th - 0.02, 0, cz + ow, cx + th + 0.02, dh, cz + ow + 0.06, TL.WOOD, 1); mb.box(cx - th - 0.02, dh, cz - ow - 0.06, cx + th + 0.02, dh + 0.08, cz + ow + 0.06, TL.WOOD, 1);
        L.addBox(cx - th, z0, cx + th, cz - ow, h, 'wall'); L.addBox(cx - th, cz + ow, cx + th, z0 + S, h, 'wall');
      }
    }
  }
  // props
  PropGeo.tips = [];
  for (const p of L.props) {
    const mb = mbAt(p.x, p.z); const r = new RNG(p.seed);
    mb.push(); mb.translate(p.x, 0, p.z); mb.rotY(p.rot);
    let fp = null;
    switch (p.kind) {
      case 'table': fp = PropGeo.table(mb, r, p.args.len || 1.6); if (p.args.clutter) PropGeo.tableClutter(mb, r, p.args.len || 1.6); if (p.args.candle) PropGeo.candle(mb, 0, 0.8, 0, 0.2, 0.035); break;
      case 'shelf': fp = PropGeo.shelf(mb, r, p.args.books !== false); break;
      case 'coffin': fp = PropGeo.coffin(mb, r, p.args.open); break;
      case 'pillar': fp = PropGeo.pillar(mb, r, p.args.h || 4); break;
      case 'hook': fp = PropGeo.hook(mb, r, p.args.ceil || 3.5); fp = null; break;
      case 'chandelier': PropGeo.chandelier(mb, r, p.args.ceil || 4); break;
      case 'sconce': mb.translate(0, 2.0, 0); PropGeo.sconce(mb); break;
      case 'candlecluster': PropGeo.candlecluster(mb, r, p.args.y || 0); break;
      default: if (PropGeo[p.kind]) fp = PropGeo[p.kind](mb, r); break;
    }
    mb.pop();
    if (fp && PROP_COLLIDE[p.kind]) {
      const c = Math.abs(Math.cos(p.rot)), s = Math.abs(Math.sin(p.rot));
      const hw = (fp[0] * c + fp[1] * s) / 2 * 0.92, hd = (fp[0] * s + fp[1] * c) / 2 * 0.92;
      L.addBox(p.x - hw, p.z - hd, p.x + hw, p.z + hd, fp[2], 'prop');
    }
  }
  // decor
  for (const d of L.decor) {
    if (d.t === 'blood') { const mb = mbAt(d.x, d.z); mb.push().translate(d.x, 0.012 + Math.random() * 0.004, d.z).rotY(d.rot); const s = d.s / 2; mb.quad([-s, 0, s], [s, 0, s], [s, 0, -s], [-s, 0, -s], TL.BLOOD, [0, 0, 1, 1]); mb.pop(); }
    else if (d.t === 'rug') { const mb = mbAt(d.x, d.z); mb.push().translate(d.x, 0.008, d.z).rotY(d.rot); const w = d.w / 2, hh = d.h / 2; mb.quad([-w, 0, hh], [w, 0, hh], [w, 0, -hh], [-w, 0, -hh], TL.RUG, [0, 0, 1, 1]); mb.pop(); }
    else if (d.t === 'writ') {
      const { x, y, f } = d; const cx = (x + 0.5) * S + f.dx * (S / 2 - 0.015), cz = (y + 0.5) * S + f.dy * (S / 2 - 0.015);
      const mb = mbAt(cx, cz); mb.push().translate(cx, 1.55, cz).rotY(Math.atan2(-f.dx, -f.dy));
      mb.quad([-1.1, -0.55, 0], [1.1, -0.55, 0], [1.1, 0.55, 0], [-1.1, 0.55, 0], d.layer, [0, 0, 1, 1]); mb.pop();
    }
    else if (d.t === 'web') { const mb = mbAt(d.x, d.z); PropGeo.webQuad(mb, d.x, d.y, d.z, d.ax, d.az, d.s); }
    else if (d.t === 'rubble') { const mb = mbAt(d.x, d.z); mb.push().translate(d.x, 0, d.z); PropGeo.rubble(mb, new RNG((d.x * 100 + d.z) | 0)); mb.pop(); }
    else if (d.t === 'fungus') { const mb = mbAt(d.x, d.z); const r = new RNG((d.x * 31 + d.z * 7) | 0); for (let k = 0; k < 6; k++) { mb.push().translate(d.x + r.range(-0.5, 0.5), 0, d.z + r.range(-0.5, 0.5)); const hh = r.range(0.08, 0.25); mb.limb(0.015, 0.02, hh, 5, TL.BONE, false); mb.translate(0, hh, 0); mb.sphere(r.range(0.05, 0.11), 0.04, r.range(0.05, 0.11), 7, 4, TL.FUNGUS); mb.pop(); } }
  }
  // attach every candle tip to the nearest light so flames follow that light's state
  L.flames = [];
  for (const t of PropGeo.tips) {
    let best = null, bd = 1.7;
    for (const l of L.lights) { if (l.kind !== 'candle' && l.kind !== 'chandelier' && l.kind !== 'shrine') continue; const d = Math.hypot(l.x - t.x, (l.y - t.y) * 0.7, l.z - t.z); if (d < bd) { bd = d; best = l; } }
    if (best) L.flames.push({ x: t.x, y: t.y, z: t.z, s: t.s, light: best });
  }
  PropGeo.tips = null;
  L.chunks = [];
  for (let i = 0; i < mbs.length; i++) { const m = mbs[i].build(gl); if (m) L.chunks.push(m); }
}
function buildNiche(mb, L, n, k) {
  const S = CELL, x0 = n.x * S, z0 = n.y * S, h = L.ceil[k];
  const down = n.type === C_STAIRS; const steps = 6; const rise = (down ? -2.6 : 2.4) / steps;
  // local frame: 'in' = direction from room into the niche = (-dx,-dy)
  const ix = -n.dx, iz = -n.dy; const sx = -iz, sz = ix; // side axis
  const cx = x0 + S / 2, cz = z0 + S / 2; const ex = cx - ix * S / 2, ez = cz - iz * S / 2; // entrance edge center
  for (let s = 0; s < steps; s++) {
    const a = s / steps * S, b = (s + 1) / steps * S; const y = rise * (s + (down ? 1 : 1)) ;
    const yTop = down ? rise * (s + 1) : rise * (s + 1);
    const px = (d, side) => [ex + ix * d + sx * side, ez + iz * d + sz * side];
    const hw = S / 2;
    const A = px(a, -hw), B = px(a, hw), C = px(b, hw), D = px(b, -hw);
    // tread
    const ty = down ? rise * (s + 1) : rise * (s + 1);
    mb.quad([A[0], ty, A[1]], [B[0], ty, B[1]], [C[0], ty, C[1]], [D[0], ty, D[1]].map((v, i) => v), TL.STONE, [0, 0, 1, 1 / steps]);
    // riser
    const y0 = down ? rise * s : rise * s, y1 = ty;
    if (down) mb.quad([B[0], y1, B[1]], [A[0], y1, A[1]], [A[0], y0, A[1]], [B[0], y0, B[1]], TL.STONE, [0, 0, 1, 0.2]);
    else mb.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], TL.STONE, [0, 0, 1, 0.2]);
  }
  // ceiling
  mb.quad([x0, h, z0], [x0 + S, h, z0], [x0 + S, h, z0 + S], [x0, h, z0 + S], L.cl[k], [0, 0, 1, 1], 0.6);
  if (!down) { // rubble blocking the ascent
    const r = new RNG(n.x * 7 + n.y * 13);
    for (let q = 0; q < 26; q++) { const d = r.range(0.7, 2.4), side = r.range(-1.1, 1.1); const s = r.range(0.18, 0.5); const px = ex + ix * d + sx * side, pz = ez + iz * d + sz * side; mb.push().translate(px, 2.4 * Math.min(d, 2.1) / S - 0.15 + r.range(0, 0.5) * (d > 1.4 ? 1 : 0), pz).rotY(r.range(0, 3)).rotX(r.range(-0.5, 0.5)).rotZ(r.range(-0.4, 0.4)); mb.box(-s / 2, 0, -s / 2, s / 2, s * 0.7, s / 2, q % 3 ? TL.DARKSTONE : TL.BRICK, 0.8); mb.pop(); }
    for (let q = 0; q < 3; q++) { const d = r.range(1.2, 2.2); mb.push().translate(ex + ix * d + sx * r.range(-0.8, 0.8), 1.2 + q * 0.3, ez + iz * d + sz * r.range(-0.8, 0.8)).rotY(r.range(0, 3)).rotZ(r.range(-0.8, 0.8)); mb.box(-0.07, 0, -0.9, 0.07, 0.12, 0.9, TL.WOOD, 1); mb.pop(); }
    L.addBox(Math.min(x0, x0 + S), Math.min(z0, z0 + S), x0 + S, z0 + S, 3, 'wall');
  }
}

/* Binary min-heap for A* */
class MinHeap {
  constructor() { this.k = []; this.p = []; }
  get size() { return this.k.length; }
  push(key, pri) { const k = this.k, p = this.p; k.push(key); p.push(pri); let i = k.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (p[j] <= p[i]) break;[k[i], k[j]] = [k[j], k[i]];[p[i], p[j]] = [p[j], p[i]]; i = j; } }
  pop() {
    const k = this.k, p = this.p; const top = k[0]; const lk = k.pop(), lp = p.pop();
    if (k.length) { k[0] = lk; p[0] = lp; let i = 0; for (; ;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < k.length && p[l] < p[m]) m = l; if (r < k.length && p[r] < p[m]) m = r; if (m === i) break;[k[i], k[m]] = [k[m], k[i]];[p[i], p[m]] = [p[m], p[i]]; i = m; } }
    return top;
  }
}


export { ZONES, FLOORS, zoneOf, C_SOLID, C_ROOM, C_CORR, C_DOOR, C_STAIRS, C_UPSTAIRS, DIRS, Level, PropGeo, Gen, mkLight, THEMES, PROP_COLLIDE, buildLevelMesh, MinHeap };
