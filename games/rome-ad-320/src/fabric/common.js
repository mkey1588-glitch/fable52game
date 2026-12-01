// Shared pieces of the housing generator: palette, facade rhythm, roofs. Pure.
import { M } from '../core/mats.js';
import { hash2i, polyArea, RNG } from '../core/util.js';
import { obb } from '../world/planGraph.js';

// Wall washes: [material, old hex, fresh hex]
export const WALLS = [
  [M.PLASTER, 0xcfc4ab, 0xefe7d3],   // lime white
  [M.PLASTER, 0xc9b68f, 0xe3d0a2],   // cream
  [M.PLASTER, 0xbf9a5a, 0xd9ac5c],   // yellow ochre
  [M.PLASTER, 0xc29a84, 0xdcae96],   // pink
  [M.PLASTER, 0xa9a394, 0xc4bdab],   // grey, sooty
  [M.PLASTER, 0xb07a5e, 0xc98a68],   // red wash
  [M.BRICK, 0xe2d6c8, 0xffffff],     // bare brick
];
export const DADO = 0x8f3b28;
const lerpHex = (a, b, t) => {
  const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, bl = (a & 255) + ((b & 255) - (a & 255)) * t;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
};
export function wallStyle(lot) { const w = WALLS[lot.wall] || WALLS[0]; return [w[0], lerpHex(w[1], w[2], lot.age)]; }
const ROOFS = [0xffffff, 0xf2e6da, 0xd6cdc4, 0xe9dcc0, 0xc4b3a6, 0xfff2e2];
export function roofTint(lot) { return lerpHex(ROOFS[(lot.seed >>> 7) % ROOFS.length], lot.age > 0.8 ? 0xffffff : 0xc9bcb0, ((lot.seed >>> 12) % 100) / 220); }

// Facade rhythm for edge k of a lot: integer bay origin (unique per building) and bay count.
export function bays(lot, k, len) {
  const n = Math.max(1, Math.min(15, Math.round(len / lot.bay)));
  const B = (lot.seed >>> 3) % 2048;
  return { n, u0: B * 64 + k * 16, w: len / n };
}
// The same decisions the FACADE shader makes (uint hash), so painted and built openings agree.
export const cellHash = (bay, st) => hash2i(bay, st, 0) / 4294967296;
export function groundCell(bay) { const h = cellHash(bay, 0); return h <= 0.72 ? 'shop' : 'door'; }
export function upperCell(bay, st) {
  const h = cellHash(bay, st); if (h >= 0.80) return null;
  return { shut: cellHash(bay + 19, st + 3) >= 0.45, h };
}
export const hasDado = (lot) => cellHash((lot.seed >>> 3) % 2048, 5) >= 0.55;

// Roof over a positive-area footprint at wall-top height y. Returns the highest point.
// o: { ov: eave overhang on street edges, gables: [mat, hex] for gable ends, edge: lot.edge (street classes) }
export function roof(g, lot, poly, y, o = {}) {
  const n = poly.length, kind = lot.roof, ov = o.ov || 0, gm = o.gables || [M.PLASTER, 0xd8ceb6];
  const P = (i, yy) => [poly[i][0], yy, poly[i][1]];
  const tint = roofTint(lot);
  if (kind === 'flat') {
    g.set(M.TERRACOTTA, 0xcbb7a0); g.cap(poly, y, true);        // cocciopesto terrace
    g.set(gm[0], gm[1]); g.walls(poly, y - 0.05, y + 0.85);
    return y + 0.85;
  }
  if (n === 4 && (kind === 'gable' || kind === 'hip' || kind === 'shed')) {
    const L = (i) => Math.hypot(poly[(i + 1) % 4][0] - poly[i][0], poly[(i + 1) % 4][1] - poly[i][1]);
    const s = L(0) + L(2) >= L(1) + L(3) ? 0 : 1;                 // index of the first long edge
    const a = s, b = (s + 1) % 4, c = (s + 2) % 4, d = (s + 3) % 4; // long edges a->b and c->d; short edges b->c and d->a
    const short = (L(b) + L(d)) / 2, long = (L(a) + L(c)) / 2;
    const pitch = 0.30 + ((lot.seed >>> 11) % 100) / 100 * 0.14, rise = short * 0.5 * pitch;
    const mid = (i, j) => [(poly[i][0] + poly[j][0]) / 2, (poly[i][1] + poly[j][1]) / 2];
    if (kind === 'shed') {
      const r2 = short * pitch * 0.55, hi = (lot.edge && lot.edge[a] >= 0) || !(lot.edge && lot.edge[c] >= 0) ? [c, d] : [a, b];
      const lo = hi[0] === c ? [a, b] : [c, d];
      const H0 = P(hi[0], y + r2), H1 = P(hi[1], y + r2), L0 = P(lo[0], y), L1 = P(lo[1], y);
      if (ov) { for (const [Lp, Hp] of [[L0, H1], [L1, H0]]) { const k = ov / short; Lp[0] += (Lp[0] - Hp[0]) * k; Lp[2] += (Lp[2] - Hp[2]) * k; Lp[1] -= r2 * k; } }
      g.set(M.TILE, tint); g.quad(L1, L0, H1, H0);
      g.set(gm[0], gm[1]);
      g.tri3(P(hi[0], y), P(lo[1], y), P(hi[0], y + r2)); g.tri3(P(lo[0], y), P(hi[1], y), P(hi[1], y + r2));
      g.quad(P(hi[1], y), P(hi[0], y), P(hi[0], y + r2), P(hi[1], y + r2));
      return y + r2;
    }
    let m1 = mid(b, c), m3 = mid(d, a);
    if (kind === 'hip') {
      const k = Math.min(0.5, (short * 0.5) / Math.max(long, 1e-3));
      const q1 = [m1[0] + (m3[0] - m1[0]) * k, m1[1] + (m3[1] - m1[1]) * k], q3 = [m3[0] + (m1[0] - m3[0]) * k, m3[1] + (m1[1] - m3[1]) * k];
      m1 = q1; m3 = q3;
    }
    const R1 = [m1[0], y + rise, m1[1]], R3 = [m3[0], y + rise, m3[1]];
    const eave = (i, toward) => { const p = P(i, y); if (ov) { const k = ov / (short * 0.5); p[0] += (p[0] - toward[0]) * k; p[2] += (p[2] - toward[2]) * k; p[1] -= rise * k; } return p; };
    g.set(M.TILE, tint);
    g.quad(eave(b, R1), eave(a, R3), R3, R1);
    g.quad(eave(d, R3), eave(c, R1), R1, R3);
    if (kind === 'hip') { g.tri3(eave(c, R1), eave(b, R1), R1); g.tri3(eave(a, R3), eave(d, R3), R3); }
    else { g.set(gm[0], gm[1]); g.tri3(P(c, y), P(b, y), R1); g.tri3(P(a, y), P(d, y), R3); }
    return y + rise;
  }
  // general polygon: single plane tilted across the short axis
  const bx = obb(poly), vx = -bx.uz, vz = bx.ux; let v0 = Infinity, v1 = -Infinity;
  for (const p of poly) { const v = p[0] * vx + p[1] * vz; if (v < v0) v0 = v; if (v > v1) v1 = v; }
  const r2 = Math.min(3.2, (v1 - v0) * 0.24), ys = poly.map((p) => y + r2 * ((p[0] * vx + p[1] * vz) - v0) / Math.max(1e-3, v1 - v0));
  g.set(M.TILE, tint);
  const base = g.nv;                                             // cap with tile uvs: u along the long axis, v up the slope
  for (let i = 0; i < n; i++) g.v(poly[i][0], ys[i], poly[i][1], -vx * r2, v1 - v0, -vz * r2, poly[i][0] * bx.ux + poly[i][1] * bx.uz, (poly[i][0] * vx + poly[i][1] * vz) * 1.03);
  for (let i = 1; i < n - 1; i++) g.tri(base, base + i + 1, base + i);
  g.set(gm[0], gm[1]); g.walls(poly, y, ys);
  return y + r2;
}
export { polyArea };

// ---- close-detail cells ---------------------------------------------------------------------------------
// Arm's-reach detail is built per cell of 40 m (a tile is 4 x 4 cells) so that it can follow the visitor closely.
export const CELL = 40;
export const cellIJ = (x, z) => [Math.floor(x / CELL), Math.floor(z / CELL)];
export const cellKey = (i, j) => (i + 2048) * 4096 + (j + 2048);

// ---- trades -----------------------------------------------------------------------------------------------
// What is sold or made behind each shop opening. One decision shared by the room, the sign over it, the
// people who work and buy there and the sounds that come out of it. late: still open after dusk.
export const TRADE = {
  bread: { latin: 'pistor', late: false }, bar: { latin: 'popina', late: true }, wine: { latin: 'taberna vinaria', late: true },
  greens: { latin: 'holitor' }, oil: { latin: 'olearius' }, pots: { latin: 'vasa fictilia' }, cloth: { latin: 'vestiarius' },
  smith: { latin: 'faber ferrarius' }, bronze: { latin: 'aerarius' }, butcher: { latin: 'lanius' }, fish: { latin: 'piscatrix' },
  fuller: { latin: 'fullo' }, dyer: { latin: 'offector' }, cobbler: { latin: 'sutor' }, barber: { latin: 'tonsor' },
  carpenter: { latin: 'faber tignarius' }, lamps: { latin: 'lucernarius' }, glass: { latin: 'vitrearius' }, perfume: { latin: 'unguentarius' },
  books: { latin: 'librarius' }, money: { latin: 'nummularius' }, jewel: { latin: 'aurifex' }, mason: { latin: 'marmorarius' },
  grain: { latin: 'frumentarius' }, cheese: { latin: 'casearius' }, poultry: { latin: 'gallinarius' }, rope: { latin: 'restio' },
  leather: { latin: 'coriarius' }, potter: { latin: 'figulus' }, store: { latin: 'cella' }, home: { latin: 'cenaculum' },
};
const TRADE_KEYS = Object.keys(TRADE);
//                 bread bar wine greens oil pots cloth smith bronze butcher fish fuller dyer cobbler barber carp lamps glass perf books money jewel mason grain cheese poultry rope leather potter store home
const TRADE_W = {
  insula: [9, 12, 7, 8, 4, 4, 5, 4, 2, 5, 3, 3, 1, 5, 4, 4, 2, 1, 2, 1, 1, 1, 1, 3, 2, 2, 2, 1, 1, 8, 7],
  campus: [6, 9, 6, 5, 3, 3, 8, 2, 4, 3, 2, 2, 1, 4, 4, 2, 2, 3, 5, 4, 4, 4, 3, 2, 2, 1, 1, 1, 0, 6, 4],
  trans: [9, 10, 6, 6, 4, 4, 3, 4, 2, 4, 6, 6, 3, 4, 2, 4, 2, 2, 1, 0, 1, 0, 1, 4, 2, 2, 3, 6, 6, 8, 7],
  horrea: [5, 9, 9, 3, 9, 5, 1, 3, 1, 2, 3, 1, 0, 2, 1, 5, 1, 0, 0, 0, 2, 0, 5, 12, 1, 1, 5, 1, 1, 18, 3],
  domus: [5, 6, 5, 5, 3, 2, 5, 1, 2, 3, 2, 1, 0, 3, 4, 2, 2, 2, 5, 3, 3, 4, 1, 1, 2, 2, 0, 0, 0, 7, 6],
};
const TRADE_CUM = {}; for (const d in TRADE_W) { let t = 0; TRADE_CUM[d] = TRADE_W[d].map((w) => (t += w)); }
// The trade of a ground-floor shop cell (bay: the integer bay id from bays()).
export function tradeOf(lot, bay) {
  const cum = TRADE_CUM[lot.district] || TRADE_CUM.insula, tot = cum[cum.length - 1];
  let h = cellHash(bay, 9) * tot;
  if (lot.kind === 'workshop') { const k = [7, 8, 11, 12, 15, 22, 27, 28][Math.floor(cellHash(bay, 13) * 8)]; if (cellHash(bay, 14) < 0.7) return TRADE_KEYS[k]; }
  for (let i = 0; i < cum.length; i++) if (h < cum[i]) return TRADE_KEYS[i];
  return 'store';
}

// ---- street frontage --------------------------------------------------------------------------------------
// Decisions about a street front that several builders must agree on.
//   arcade: depth in metres of an arcaded ground floor (0 = none): the ground-floor wall with its shops and
//           doors stands this far back behind piers at the bay lines, the upper storeys above keep the street line.
// ARCADES stays false until the near-level builder draws arcades; then both levels switch together.
export const ARCADES = true;
export function frontage(lot, k, len) {
  const cls = lot.edge[k]; let arcade = 0;
  if (ARCADES && lot.kind === 'insula' && cls >= 0 && cls <= 1 && lot.storeys >= 3 && len >= 9
    && cellHash(((lot.seed >>> 3) % 2048) * 64 + k * 16, 77) < (cls === 0 ? 0.42 : 0.2)) arcade = 2.8;
  return { arcade, sidewalk: cls === 0 ? 1.7 : cls === 1 ? 1.3 : cls === 2 ? 0.9 : 0 };
}

// ---- decisions shared by the near and close builders of one building ---------------------------------------
// Facade features of an insula. FROZEN GEOMETRY that everything else is fitted to (frame: x along the wall,
// y up, z out of the wall; w = bay width, base = floor level, gH = ground storey height, g1 = base + gH):
//   shop opening   x 0.14w..0.86w, y base..base+0.70gH, reveal 0.45 deep; mezzanine light x 0.38w..0.62w, y base+0.80gH..0.92gH
//   street door    x 0.34w..0.66w, y base..base+0.56gH, leaf 0.30 behind the wall face
//   upper window   x 0.35w..0.65w, y ys+0.30sH..ys+0.74sH (ys = floor of that storey), reveal 0.30
//   balcony        slab top at g1+0.02, 0.95 deep, parapet or rail 0.95 high, from x 0.25 to len-0.25
//   pentice        tiled lean-to from (y base+0.76gH+0.5 at the wall) to (base+0.76gH at 1.35 out on wide streets, 0.95 otherwise)
//   sidewalk       0.18 above the roadway; 1.7 / 1.3 / 0.9 wide on streets of class 0 / 1 / 2, none in alleys (class 3)
export function facadeStyle(lot) {
  const r = new RNG(lot.seed ^ 0x1234), feat = r.f(), st = lot.storeys;
  const balcony = st >= 3 && feat < 0.34, pentice = !balcony && feat < 0.62 && lot.kind === 'insula';
  const masonryBalc = r.chance(0.4), woodHex = r.pick([0x4c3626, 0x7b5a3a, 0x5a4634]), shutHex = r.pick([0x54402c, 0x6a5238, 0x3f4a3a, 0x70402c, 0x4a4238]);
  return { feat, balcony, pentice, plain: feat >= 0.62, masonryBalc, woodHex, shutHex, dado: hasDado(lot) };
}
// Street entrance of a courtyard house or warehouse: on its longest street edge k, from x0 to x1 along the
// facade frame of that edge (origin at poly[k+1], x towards poly[k]), sill at the floor, dh high.
export function courtEntrance(lot) {
  const poly = lot.poly, n = poly.length, r = new RNG(lot.seed ^ 0x4321), horreum = lot.kind === 'horreum';
  let k = -1, len = 0;
  for (let i = 0; i < n; i++) { if (lot.edge[i] < 0) continue; const l = Math.hypot(poly[(i + 1) % n][0] - poly[i][0], poly[(i + 1) % n][1] - poly[i][1]); if (l > len) { len = l; k = i; } }
  const dw = horreum ? 3.0 : 1.7, dh = horreum ? 3.7 : 2.7, cx = len * (0.35 + 0.3 * r.f());
  return { k, len, x0: cx - dw / 2, x1: cx + dw / 2, dh, dw, r };
}
