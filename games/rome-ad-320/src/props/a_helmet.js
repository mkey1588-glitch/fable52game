// Arms 1: helmets of the arena (secutor, murmillo, Thracian) and the soldier's ridge helmet of the fourth century.
// A helmet stands on its rim, face towards +z; at.head is where the centre of the wearer's head sits.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, surf } from './lib.js';
import { turn } from './turn.js';
import { ball, pipe } from './solid.js';
import { plate, ribbon, ngon, arcPts } from './flat.js';

const def = category('arms');
const bronze = (g, p = 0.6) => g.set(M.BRONZE, C.bronze).ao(p);
// bowl: the part of an ellipsoid above latitude v0, centred at height cy
const bowl = (g, L, cy, rx, ry, rz, v0, o = {}) => ball(g, [0, cy, 0], rx, ry, rz, { segs: pk(L, 6, 12, 20), rings: pk(L, 3, 6, 10), v0, ...o });
// a crest plate standing on the crown along z: outline in (z, y)
const fin = (g, L, pts, t) => { g.push().rotY(-Math.PI / 2); plate(g, pts, L ? -t / 2 : 0, L ? t / 2 : 0, L ? {} : { caps: 2, walls: false }); g.pop(); };
const eye = (g, x, y, z, r, L) => { if (L === 0) return; g.set(M.DARK, 0).ao(1).push().translate(x, y, z).rotX(Math.PI / 2); ngon(g, r, pk(L, 5, 8, 12), 0); g.pop(); };

// Secutor: a smooth egg of a helmet with two small eye holes and a low fin, nothing for the net to catch on.
def('helmet_secutor', { grip: [[0, 0.02, 0.1, 1, 0, 0]], carry: 'head', mass: 3.6, at: { head: [0, 0.16, 0] } }, (g, o, L) => {
  bronze(g, 0.75); bowl(g, L, 0.15, 0.108, 0.15, 0.125, 0.08, { ao: (u, v) => 0.6 + 0.3 * v });
  turn(g, [[0.13, 0], [0.105, 0.03], [0.1, 0.06]], { segs: pk(L, 6, 12, 20), sz: 1.12 });                         // flange on the shoulders
  bronze(g, 0.9); fin(g, L, arcPts(0, 0.15, 0.135, 0.25, Math.PI - 0.5, pk(L, 3, 6, 12), 0.168).concat(arcPts(0, 0.15, 0.12, Math.PI - 0.5, 0.25, pk(L, 3, 6, 12), 0.148)), 0.006);
  for (const s of [-1, 1]) eye(g, s * 0.036, 0.165, 0.1225, 0.013, L);
});

// Murmillo: broad brim, a tall angular crest box with a plume, the face shut behind two grilles.
def('helmet_murmillo', { grip: [[0, 0.02, 0.1, 1, 0, 0]], carry: 'head', mass: 4.2, at: { head: [0, 0.15, 0] } }, (g, o, L) => {
  bronze(g, 0.65); bowl(g, L, 0.14, 0.105, 0.125, 0.118, 0.4);
  turn(g, [[0.1, 0.108], [0.162, 0.082]], { segs: pk(L, 6, 12, 20), sz: 1.12 }); if (L > 0) { g.ao(0.35); turn(g, [[0.162, 0.081], [0.1, 0.1]], { segs: pk(L, 6, 12, 20), sz: 1.12 }); }
  bronze(g, 0.6); surf(g, pk(L, 3, 8, 12), pk(L, 1, 2, 3), (u, v) => { const a = (u - 0.5) * 3.6; return [Math.sin(a) * 0.102, 0.1 - v * 0.1, Math.cos(a) * 0.116]; }, { flip: true });   // visor and cheeks
  bronze(g, 0.8); fin(g, L, [[-0.12, 0.2], [0.1, 0.22], [0.13, 0.3], [-0.03, 0.335], [-0.14, 0.3]], 0.03);
  if (L > 0) { g.set(M.PLUMAGE, o.tint ?? 0x8a2a22).ao(1); fin(g, L, [[-0.14, 0.305], [-0.03, 0.34], [0.13, 0.305], [0.12, 0.37], [-0.04, 0.4], [-0.18, 0.36]], 0.02); }
  for (const s of [-1, 1]) eye(g, s * 0.045, 0.058, 0.1065, 0.03, L);
});

// Thracian: brim and visor like the murmillo's, but the crest sweeps forward into a griffin's head.
def('helmet_thraex', { grip: [[0, 0.02, 0.1, 1, 0, 0]], carry: 'head', mass: 4, at: { head: [0, 0.15, 0] } }, (g, o, L) => {
  bronze(g, 0.65); bowl(g, L, 0.14, 0.105, 0.125, 0.118, 0.4);
  turn(g, [[0.1, 0.108], [0.15, 0.086]], { segs: pk(L, 6, 12, 20), sz: 1.12 });
  surf(g, pk(L, 3, 8, 12), pk(L, 1, 2, 3), (u, v) => { const a = (u - 0.5) * 3.6; return [Math.sin(a) * 0.102, 0.1 - v * 0.1, Math.cos(a) * 0.116]; }, { flip: true });
  bronze(g, 0.85); fin(g, L, [[-0.11, 0.2], [0.02, 0.255], [0.09, 0.3], [0.13, 0.365], [0.19, 0.35], [0.165, 0.39], [0.1, 0.4], [0.03, 0.345], [-0.05, 0.3], [-0.14, 0.27]], 0.018);
  for (const s of [-1, 1]) eye(g, s * 0.045, 0.058, 0.1065, 0.03, L);
});

// Ridge helmet of the army of Constantine: an iron bowl in two halves joined along a ridge, with separate cheek
// pieces and neck guard laced on. variant: 'crest' (a standing crest: officers and guards), 'silver' (sheathed)
def('helmet_ridge', { grip: [[0, 0.1, 0.1, 1, 0, 0]], carry: 'head', mass: 1.6, at: { head: [0, 0.13, 0] } }, (g, o, L) => {
  const set = (p) => (o.variant === 'silver' ? g.set(M.SILVER, C.silver).ao(p + 0.2) : g.set(M.IRON, C.iron).ao(p));
  set(0.6); bowl(g, L, 0.13, 0.1, 0.11, 0.115, 0.44);
  set(0.85); const n = pk(L, 3, 8, 14), ridge = arcPts(0, 0.13, 0.117, 0.12, Math.PI - 0.12, n, 0.113).map((p) => [0, p[1], p[0]]);
  if (L === 0) ribbon(g, ridge, 0.02, { side: [1, 0, 0] }); else pipe(g, ridge, 0.007, { segs: pk(L, 3, 4, 6), ell: [1.6, 1], up: [1, 0, 0], cap: 0 });
  set(0.5);
  for (const s of [-1, 1]) surf(g, pk(L, 1, 3, 5), pk(L, 1, 2, 4), (u, v) => { const a = s * (0.55 + u * 1.0), k = 1 - 0.25 * v * v; return [Math.sin(a) * 0.1 * k, 0.118 - v * 0.118, Math.cos(a) * 0.112 * k + 0.012 * v]; }, { flip: s > 0 });   // cheek pieces
  surf(g, pk(L, 2, 5, 8), pk(L, 1, 2, 3), (u, v) => { const a = Math.PI + (u - 0.5) * 1.7; return [Math.sin(a) * (0.1 + 0.03 * v), 0.115 - v * 0.085, Math.cos(a) * (0.112 + 0.04 * v)]; }, { flip: true });                                             // neck guard
  if (L > 0) { g.set(M.HIDE, 0x4a3424).ao(1); turn(g, [[0.101, 0.112], [0.101, 0.122]], { segs: pk(L, 6, 12, 20), sz: 1.15 }); }
  if (o.variant === 'crest') { set(0.9); fin(g, L, arcPts(0, 0.13, 0.118, 0.3, Math.PI - 0.3, pk(L, 3, 6, 10), 0.165).concat(arcPts(0, 0.13, 0.115, Math.PI - 0.3, 0.3, pk(L, 3, 6, 10), 0.112)), 0.005); }
});
