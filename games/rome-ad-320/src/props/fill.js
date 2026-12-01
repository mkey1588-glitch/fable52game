// Props library: what containers hold, and heaps. Liquids are a level surface, fine goods a mound, larger goods
// a mound with single pieces lying on it.
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { pk, mixHex } from './lib.js';
import { ball } from './solid.js';
import { ngon } from './flat.js';

// name: [material, colour] for liquids; [material, colour, piece radius (0 = fine stuff), piece height ratio, second colour]
export const FILLS = {
  water: [M.WATER, 0x2f5560], wine: [M.WATER, 0x4a1020], oil: [M.WATER, 0x9a8420], garum: [M.WATER, 0x5a3a18], milk: [M.STUCCO, 0xf2eee2],
  grain: [M.FOOD, 0xc9a55c, 0], flour: [M.FOOD, 0xe9e2cf, 0], lentils: [M.FOOD, 0x8a5a3a, 0], beans: [M.FOOD, 0xd8cdb2, 0], salt: [M.FOOD, 0xeeeae2, 0],
  olives: [M.PRODUCE, 0x3f4326, 0.011, 1.2, 0x2a2420], grapes: [M.PRODUCE, 0x4a2a4a, 0.04, 0.8, 0x6a7a3a], figs: [M.PRODUCE, 0x4f3148, 0.024, 1.1, 0x6a7a3a],
  apples: [M.PRODUCE, 0xa8402a, 0.034, 0.9, 0xb9a23a], pears: [M.PRODUCE, 0xa9a04a, 0.03, 1.25, 0x8a8a3a], pomegranates: [M.PRODUCE, 0x9a3028, 0.042, 0.95, 0xb0603a],
  peaches: [M.PRODUCE, 0xd08a4a, 0.032, 0.95, 0xc0503a], plums: [M.PRODUCE, 0x4a2a5a, 0.022, 1.15, 0x6a3a5a], cherries: [M.PRODUCE, 0x8a1a22, 0.011, 1, 0x5a1018],
  dates: [M.PRODUCE, 0x6a3a1c, 0.013, 1.7, 0x8a5a2a], nuts: [M.PRODUCE, 0x8a6238, 0.016, 1, 0x6a4a2a], citrons: [M.PRODUCE, 0xcfb53a, 0.045, 1.3, 0xb9a83a],
  onions: [M.PRODUCE, 0xb98a4a, 0.03, 0.95, 0x9a5a3a], garlic: [M.PRODUCE, 0xe6dfcf, 0.022, 0.9, 0xcfc0b0], turnips: [M.PRODUCE, 0xd9cdb8, 0.035, 0.9, 0x9a6a8a],
  cabbages: [M.PRODUCE, 0x7a9a4a, 0.08, 0.85, 0x5f8038], gourds: [M.PRODUCE, 0x8aa04a, 0.06, 1.5, 0xb9b05a], greens: [M.PRODUCE, 0x5f7f34, 0],
  eggs: [M.PRODUCE, 0xe9dfca, 0.021, 1.3, 0xd9c8a8], bread: [M.FOOD, C.bread, 0.075, 0.5, 0x9a6a30], fish: [M.MEAT, 0x8f9aa0, 0.05, 0.35, 0xa8a090],
  shellfish: [M.MEAT, 0x6a6258, 0.028, 0.5, 0x8a8478], snails: [M.PRODUCE, 0x9a8a68, 0.014, 1, 0x7a6a50], cheese: [M.FOOD, 0xe6d9a8, 0.05, 0.5, 0xd8c890],
  wool: [M.FLEECE, 0xe6dfcf, 0], charcoal: [M.ASH, 0x2b2927, 0.03, 0.8, 0x1c1b1a], embers: [M.EMBER, 0xff6a20, 0.022, 0.8, 0xffa040], ash: [M.ASH, 0x8a8680, 0],
  lime: [M.PLASTER, 0xf0ece2, 0], mortar: [M.MUD, 0xb9b0a0, 0], sand: [M.SAND, 0xd8c08c, 0], clay: [M.MUD, 0x9a6a4a, 0], dung: [M.MUD, 0x4a3a28, 0],
  coins: [M.BRONZE, C.bronze, 0.012, 0.12, C.bronze], tesserae: [M.PRODUCE, 0xcfc8b8, 0], nails: [M.IRON, C.iron, 0], rubble: [M.TUFA, 0x8f8266, 0.05, 0.7, 0xb5673f],
};
export const fillOf = (fill, dflt) => (typeof fill === 'number' ? [M.PRODUCE, fill, 0.03, 1, fill] : FILLS[fill] || FILLS[dflt || 'grain']);

// The visible top of what a round container holds, radius r, at height y of the current frame. fill: a FILLS
// name, a colour (drawn as produce) or true (then o.def). o: { def, rz (elliptical), heap (height / radius), seed, max (pieces) }
// With y = 0 it is a free-standing heap on the ground.
export function fillTop(g, fill, r, y, L, o = {}) {
  const f = fillOf(fill === true ? o.def : fill, o.def), rz = o.rz ?? r, ao0 = g.aoV;
  g.set(f[0], f[1]).ao(f[0] === M.BRONZE || f[0] === M.IRON ? 0.75 : 0.9);
  const h = (o.heap ?? 0.32) * Math.min(r, rz);
  if (f.length === 2 || L === 0) { ngon(g, r, pk(L, 6, 10, 20), y + (f.length === 2 ? 0 : h * 0.5), { rz }); g.aoV = ao0; return g; }
  ball(g, [0, y, 0], r, h, rz, { v0: 0.5, segs: pk(L, 6, 10, 16), rings: pk(L, 1, 2, 4) });
  const rho = f[2];
  if (L > 0 && rho && rho >= Math.min(r, rz) / 9) {
    const n = Math.max(3, Math.min(o.max ?? pk(L, 0, 8, 34), Math.round(0.85 * r * rz / (rho * rho)))), rnd = new RNG(((o.seed | 0) + 11) * 97 + n);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + rnd.f() * 0.5, d = Math.sqrt((i + 0.35) / n) * 0.9, x = Math.cos(a) * d * (r - rho * 0.7), z = Math.sin(a) * d * (rz - rho * 0.7);
      const yy = y + h * Math.sqrt(Math.max(0, 1 - d * d)) + rho * f[3] * 0.45, k = 0.85 + rnd.f() * 0.3;
      g.hex(mixHex(f[1], f[4] ?? f[1], rnd.f() * rnd.f())).push().translate(x, yy, z).rotY(rnd.f() * 6.283);
      if (f[3] > 1.05) g.rotZ(1.2 + rnd.f() * 0.7);                       // long things lie down
      ball(g, [0, 0, 0], rho * k, rho * k * f[3], rho * k, { segs: pk(L, 4, 4, 7), rings: pk(L, 2, 2, 4) });
      g.pop();
    }
  }
  g.aoV = ao0; return g;
}
