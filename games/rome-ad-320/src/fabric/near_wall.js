// Street-level housing: one street front of an insula or workshop - the wall as built, cell by cell, with its
// string courses, plinth, pilaster strips, timber-framed upper storeys and repairs. Pure.
// Called in the facade frame of the edge (origin at poly[k+1], x towards poly[k], +z out of the wall).
import { M } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { bays, groundCell, upperCell, frontage } from './common.js';
import { CANYON_K, CANYON_H } from './far.js';
import { rect, poly, sbox, slab, bar, shade, setCanyon } from './near_kit.js';
import { TRAV, dim, mixHex } from './near_style.js';
import { windowCell } from './near_open.js';
import { shopCell, doorCell } from './near_door.js';

const CRAT = 0xd8cdb6;                                   // lime-plastered panels of timber-framed work
// Edge context shared by everything drawn on one street front.
export function edgeCtx(lot, S, k, len, heightAt) {
  const base = lot.base, gH = lot.groundH, sH = lot.storeyH, st = lot.storeys, cls = lot.edge[k], B = bays(lot, k, len), F = frontage(lot, k, len);
  const covered = (S.F.balcony || S.F.pentice) && cls <= 2 && len > 4 && st > 1;
  return { lot, S, k, len, cls, base, gH, sH, st, g1: base + gH, top: base + lot.h, y0: lot.y0 - 0.6, B, w: B.w, uo: (lot.seed % 97) * 3.1 + k * 17,
    arcade: F.arcade, sw: F.sidewalk, heightAt, shopAt: (i) => groundCell(B.u0 + i) === 'shop',
    p0: lot.edge[(k + 1) % lot.poly.length] < 0, p1: lot.edge[(k + lot.poly.length - 1) % lot.poly.length] < 0,   // a neighbour adjoins at x = 0 / at x = len
    perchFrom: covered || F.arcade ? 2 : 1,                             // lowest storey whose windows may have a balcony of their own
    gmat: S.ground, gao: F.arcade ? 0.62 : covered ? 0.82 : 1, jetty: 0, r: new RNG((S.seed ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0) };
}
// Wall finish of upper storey s: [material, tint].
export function storeyMat(E, s) {
  const S = E.S;
  if (S.crat && s >= S.crat) return [M.PLASTER, CRAT];
  const hex = S.addedFrom && s >= S.addedFrom ? S.addedHex : S.wh;
  return [S.wm, dim(hex, 0.97 + 0.05 * (((E.lot.seed >>> (s * 3)) & 7) / 7))];
}

// plugs: panels behind the openings of the ground storey; plugsUp: behind the windows above (by default the same Geo).
export function streetWall(g, plugs, E, plugsUp = plugs) {
  const { lot, S, len, base, g1, top, st, sH, w, B, uo } = E, arc = E.arcade;
  setCanyon({ base, k: CANYON_K[E.cls] ?? 0.3, H: CANYON_H[E.cls] ?? 5 });
  // ---- ground storey (set back under the upper storeys where the front is arcaded) ----
  if (arc) { g.push().translate(0, 0, -arc); plugs.push().translate(0, 0, -arc); }
  for (let i = 0; i < B.n; i++) {
    const x0 = len - (i + 1) * w, x1 = len - i * w, bay = B.u0 + i;
    if (groundCell(bay) === 'shop') shopCell(g, plugs, E, x0, x1, bay); else doorCell(g, plugs, E, x0, x1, bay);
  }
  if (arc) { g.pop(); plugs.pop(); }
  // ---- upper storeys ----
  for (let s = 1; s < st; s++) {
    const jz = S.crat && s >= S.crat ? E.jetty : 0, ys = g1 + (s - 1) * sH, ye = s === st - 1 ? top - jz * 0.5 : ys + sH, [mat, hex] = storeyMat(E, s);
    if (jz && s === S.crat) jettyParts(g, E, ys, top - jz * 0.5, jz);
    if (jz) { g.push().translate(0, 0, jz); plugsUp.push().translate(0, 0, jz); }
    for (let i = 0; i < B.n; i++) {
      const x0 = len - (i + 1) * w, x1 = len - i * w, bay = B.u0 + i, c = upperCell(bay, s);
      if (c) windowCell(g, plugsUp, E, x0, x1, ys, ye, bay, s, c, mat, hex); else { g.set(mat, hex).ao(1); rect(g, x0, ys, x1, ye, 0, uo, base); }
    }
    if (S.crat && s >= S.crat) timberFrame(g, E, ys, ye);
    if (jz) { g.pop(); plugsUp.pop(); }
  }
  if (st === 1) { g.set(S.wm, S.wh).ao(1); rect(g, 0, g1, len, top, 0, uo, base); }
  dress(g, E);
}

// Under and beside a jettied storey: the ends of the joists that carry it, the boards between them, its two cheeks.
function jettyParts(g, E, ys, yt, jz) {
  const { len, S, uo, base } = E, n = Math.max(2, Math.round(len / 0.7));
  g.set(M.WOOD, dim(S.wood, 0.8)); shade(g, 0.6, ys);
  for (let i = 0; i <= n; i++) { const x = 0.07 + (len - 0.14) * i / n; sbox(g, x - 0.055, ys - 0.2, 0, x + 0.055, ys - 0.03, jz + 0.05, 45); }
  g.quad([0, ys - 0.03, 0], [len, ys - 0.03, 0], [len, ys - 0.03, jz], [0, ys - 0.03, jz], 0, 0);
  g.set(M.PLASTER, CRAT); shade(g, 0.9, ys + 1);
  g.quad([0, ys, 0], [0, ys, jz], [0, yt, jz], [0, yt, 0], uo, ys - base); g.quad([len, ys, jz], [len, ys, 0], [len, yt, 0], [len, yt, jz], uo, ys - base);
}

// Posts, plates and rails of a timber-framed storey, standing a finger proud of its plastered panels.
function timberFrame(g, E, ys, ye) {
  const { len, w, B, sH, S } = E, z = 0.018, hy0 = ys + 0.30 * sH, hy1 = ys + 0.74 * sH;
  g.set(M.WOOD, dim(S.wood, 0.8)).ao(0.9);
  rect(g, 0, ys, len, ys + 0.15, z); rect(g, 0, ye - 0.15, len, ye, z); rect(g, 0, hy0 - 0.11, len, hy0, z); rect(g, 0, hy1, len, hy1 + 0.1, z);
  for (let i = 0; i <= B.n; i++) { const x = Math.min(len - 0.07, Math.max(0.07, len - i * w)); rect(g, x - 0.07, ys + 0.15, x + 0.07, ye - 0.15, z + 0.004); }
  for (let i = 0; i < B.n; i++) {
    const x0 = len - (i + 1) * w, c = upperCell(B.u0 + i, Math.round((ys - E.g1) / sH) + 1);
    for (const x of c ? [x0 + 0.35 * w - 0.05, x0 + 0.65 * w + 0.05] : [x0 + 0.5 * w]) rect(g, x - 0.05, ys + 0.15, x + 0.05, ye - 0.15, z + 0.004);
  }
}

// Running elements of the front: footing, string courses, cornice, pilaster strips or quoins, repairs.
function dress(g, E) {
  const { S, len, base, g1, top, st, sH, uo, y0, r } = E, balc = S.F.balcony && E.cls <= 2 && len > 4 && st > 1;
  const P = S.plinth, thin = !S.bare && S.q <= 0.42;      // poorer fronts: a course of tiles instead of a moulded band
  const bm = S.bare ? [M.BRICK, dim(S.wh, 0.9)] : S.q > 0.6 ? [M.TRAVERTINE, TRAV] : thin ? [M.TERRACOTTA, 0x9a6c56] : [M.STUCCO, mixHex(S.wh, 0xe9e1cf, 0.6)];
  if (!E.arcade) { g.set(P ? P[0] : S.ground[0], P ? P[1] : dim(S.ground[1], 0.85)); g.ao(1); slab(g, 0, y0, len, base, P ? P[2] : 0.03, 16, uo, base); }
  for (const [on, xa] of [[E.p0, -0.03], [E.p1, len - 0.03]]) {       // a strip behind the joint with the neighbour's front, so no light shows through it
    if (!on) continue;
    if (!E.arcade) { g.set(S.ground[0], S.ground[1]).ao(E.gao); rect(g, xa, y0, xa + 0.06, g1, -0.004, uo, base); }
    g.set(S.wm, S.wh).ao(1); rect(g, xa, g1, xa + 0.06, top, -0.004, uo, base);
  }
  const jl = S.crat ? S.crat : 99;                                    // string courses stop below timber-framed storeys
  for (let s = 1; s < st && s <= (S.string === 2 ? st : 1) && S.string; s++) {
    const y = g1 + (s - 1) * sH; if (s === 1 && (balc || S.F.pentice && E.cls <= 2 && len > 4) || s >= jl) continue;
    g.set(bm[0], bm[1]); shade(g, 1, y); sbox(g, 0, y - (thin ? 0.03 : 0.06), 0, len, y + (thin ? 0.04 : 0.09), S.bare || thin ? 0.05 : 0.08, 49);
  }
  if (S.bare) {                                                        // putlog holes left from the scaffolding, a row to each storey
    g.set(M.DARK, 0).ao(1);
    for (let s = 1; s < st; s++) { const y = g1 + (s - 1) * sH + 0.86 * sH; if (y > top - 0.4) break; for (let i = 1; i < E.B.n; i++) rect(g, i * E.w - 0.05, y, i * E.w + 0.05, y + 0.12, 0.006); }
  }
  if (S.cornice && !(S.crat)) { g.set(bm[0], bm[1]); shade(g, 0.9, top); sbox(g, 0, top - 0.3, 0, len, top - 0.16, 0.07, 49); sbox(g, 0, top - 0.16, 0, len, top - 0.04, 0.15, 49); }
  if ((S.pilasters || S.quoins) && st > 1) {                          // strips framing the front above the shops
    const pw = S.pilasters ? 0.46 : 0.36, pz = S.pilasters ? 0.05 : 0.03, yt = top - (S.cornice ? 0.3 : 0), n = S.pilasters ? Math.max(1, Math.round(len / 6.5)) : 1;
    g.set(S.pilasters ? bm[0] : M.TRAVERTINE, S.pilasters ? bm[1] : TRAV);
    for (let i = 0; i <= n; i++) {
      const xc = i === 0 ? pw / 2 : i === n ? len - pw / 2 : Math.round(i * E.B.n / n) * E.w;
      g.ao(1); slab(g, xc - pw / 2, g1 + 0.09, xc + pw / 2, yt, pz, 12, uo, base);
      if (S.pilasters) sbox(g, xc - pw / 2 - 0.05, yt - 0.2, 0, xc + pw / 2 + 0.05, yt, pz + 0.05, 45);
    }
  }
  for (let p = 0; p < S.patch && st > 2; p++) {                        // repairs: a stretch of new render (or newer brick) between the windows
    const s = 1 + (r.f() * (Math.min(st, jl) - 1) | 0), i = 1 + (r.f() * Math.max(1, E.B.n - 1) | 0), xc = len - i * E.w;
    if (s >= jl || xc < 0.4 || xc > len - 0.4 || S.pilasters) continue;
    const hw = E.w * (0.16 + 0.12 * r.f()), ya = g1 + (s - 1) * sH + r.f() * sH * 0.5, yb = Math.min(top - 0.5, ya + 1.2 + r.f() * 2.6), j = () => (r.f() - 0.5) * 0.16;
    g.set(S.bare ? M.BRICK : M.PLASTER, S.bare ? dim(S.wh, 1.08) : mixHex(S.wh, r.chance(0.5) ? 0xf0e8d4 : 0xb9b0a2, 0.4)).ao(1);
    poly(g, [xc - hw + j(), ya + j(), xc + hw + j(), ya + j(), xc + hw * (1 + 0.1 * r.f()), (ya + yb) / 2 + j() * 3, xc + hw + j(), yb + j(), xc - hw + j(), yb + j(), xc - hw * (1 + 0.1 * r.f()), (ya + yb) / 2 + j() * 3], 0.012, uo + 31, base - 7);
  }
}

// Raking shores against an old front that leans: timbers from the kerb up to a plank on the wall. W: walkPlan.
export function shores(g, E, W) {
  const { S, len, base, g1, sH, w, B } = E; if (!S.shored || !W.sw || W.raised || E.arcade || B.n < 3) return;
  g.set(M.WOOD, dim(S.wood, 0.9));
  for (const i of [1, B.n - 1]) {
    const x = len - i * w, yf = W.at(W.P, x), yt = g1 + sH * (0.9 + 0.5 * ((E.lot.seed >>> (i + 3)) & 3) / 3), zf = W.sw - 0.14;
    shade(g, 0.9, (yf + yt) / 2); bar(g, x, yf - 0.03, zf, x, yt, 0.13, 0.17);
    sbox(g, x - 0.13, yt - 0.55, 0, x + 0.13, yt + 0.5, 0.055, 61); sbox(g, x - 0.2, yf - 0.02, zf - 0.02, x + 0.2, yf + 0.1, zf + 0.2, 61);
  }
  g.ao(1);
}
