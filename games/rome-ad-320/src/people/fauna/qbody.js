// The body of an animal as skinned geometry: trunk, neck and head as one surface from buttock to lips,
// four legs as stacks of level slices, hooves (single, cloven) or paws. Pure.
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { Q, LEG } from './qskel.js';
import { tube, mirrorQ, bodyRing, ringPoint, bodyTs, legSlices, trunkX } from './qmesh.js';

const SEGS = [34, 12, 5], LSEG = [18, 7, 4];
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const coatCls = (def) => (def.fleece ? CLS.FUR : CLS.LEATHER);
// class and colour slot of the bare skin of head and legs (a fleeced animal has them in its second colour)
export const bare = (g, def) => (def.fleece ? g.mat(CLS.LEATHER, SLOT.THIRD) : g.mat(CLS.LEATHER, SLOT.SKIN));
// Weights of a leg by height: the trunk above the root joint, then each bone below its joint.
export function legSkin(spec, i) {
  const L = spec.legs[i], B = LEG[i], R = spec.rest, k = spec.h / 1.4, top = L.hind ? Q.PELVIS : Q.CHEST;
  const y = [R[B][1] + (L.hind ? 0 : 0.04 * k), R[B + 1][1], R[B + 2][1], R[B + 3][1]], band = L.hind ? [0.14 * k, 0.07 * k, 0.04 * k, 0.026 * k] : [0.13 * k, 0.05 * k, 0.036 * k, 0.026 * k];
  return (px, py) => {
    const s0 = sm(y[0] + band[0], y[0] - band[0], py), s1 = sm(y[1] + band[1], y[1] - band[1], py), s2 = sm(y[2] + band[2], y[2] - band[2], py), s3 = sm(y[3] + band[3], y[3] - band[3], py), o = [];
    const w = [1 - s0, s0 * (1 - s1), s0 * s1 * (1 - s2), s0 * s1 * s2 * (1 - s3), s0 * s1 * s2 * s3];
    if (w[0] > 0.004) o.push(top, w[0]); for (let j = 0; j < 4; j++) if (w[j + 1] > 0.004) o.push(B + j, w[j + 1]); return o;
  };
}
function slice(r, sk, v, box = 0.9, side = 1) {
  const cz = (r[1] + r[2]) / 2, hz = (r[1] - r[2]) / 2, cx = r[4] ?? 0, w = r[3];
  return { c: [cx, r[0], cz], sk, v, p: (a, o) => { const s = Math.sin(a), c = Math.cos(a); o[0] = cx + side * w * Math.pow(Math.abs(s), box) * (s < 0 ? -1 : 1); o[1] = r[0]; o[2] = cz + hz * c; return o; } };
}
export function buildBody(def, spec, lod) {
  const g = new SkinGeo(), cls = coatCls(def), co = def.coat || {}, ts = bodyTs(def, lod), n = def.body.length, hf = def.headFrom;
  g.mat(cls, SLOT.SKIN);
  // ---- trunk, neck, head ----
  const mz = co.muzzleFrom ?? n - 4, jawOn = lod < 2, m = def.mouth;
  const rings = ts.map((t) => { const r = bodyRing(def, t); return { c: [0, r.cy, r.cz], v: (r.cz * 0.8 + r.cy * 0.5) * 2.5,
    p: (a, o) => ringPoint(r, a, o),
    sk: (x, y, z, a) => { if (!jawOn || t < hf + 0.5) return r.sk; const c = Math.cos(a), k = sm(-0.15, -0.55, c) * sm(m[1] - 0.06 * spec.h / 1.4, m[1] + 0.03, z); return k > 0.01 ? [Q.HEAD, 1 - k, Q.JAW, k] : r.sk; } }; });
  const paint = (x, y, z, a, i) => { const t = ts[i], c = Math.cos(a);
    if (t >= mz) return SLOT.LIPS; if (co.belly && t < hf - 3 && c < -0.55) return SLOT.THIRD; if (co.stripe && t < hf - 1 && c > 0.985) return SLOT.HAIR;
    if (co.face && t >= hf + 1 && c > 0.8) return SLOT.THIRD; return undefined; };
  if (def.fleece) {                                                // the fleece ends at the neck: wool behind, bare skin before (two surfaces, so the two materials do not blend)
    const cut = ts.findIndex((t) => t >= def.fleece.to); for (let i = 0; i <= cut; i++) rings[i].v *= 3.6;
    tube(g, rings.slice(0, cut + 1), SEGS[lod], { cap0: true, uk: 0.4 }); bare(g, def); tube(g, rings.slice(cut), SEGS[lod], { cap1: true, slot: (x, y, z, a, i) => (ts[i + cut] >= mz ? SLOT.LIPS : undefined), uk: 3.2 });
  } else tube(g, rings, SEGS[lod], { cap0: true, cap1: true, slot: paint, uk: 3.2 });
  // ---- legs: left side, then mirrored ----
  const from = g.nv; bare(g, def);
  for (const i of [0, 2]) {
    const hind = i > 1, S = legSlices(hind ? def.legH : def.legF, lod), sk = legSkin(spec, i), R = spec.rest, yk = R[LEG[i] + 2][1];
    const lp = (x, y) => { if (co.points && y < yk * 1.25) return SLOT.HAIR; if (co.socks && y < yk * 0.7) return SLOT.THIRD; return undefined; };
    const v0 = g.nv; tube(g, S.map((r) => slice(r, (x, y) => sk(x, y), -r[0] * 2.5)), LSEG[lod], { cap0: true, slot: lp, uk: 0.9 });
    // where the limb lies against the trunk its outer face grows out of the trunk's own surface: no step where shoulder and haunch begin
    const yTop = S[0][0], yFree = R[LEG[i] + 1][1] + (hind ? 0.03 : 0.01) * spec.h;
    for (let v = v0; v < g.nv; v++) { const x = g.pos[v * 3], y = g.pos[v * 3 + 1], z = g.pos[v * 3 + 2]; if (y <= yFree) continue; const tx = trunkX(def, y, z); if (tx <= 0 || x < tx - 0.02 * spec.h) continue;
      const b = sm(yTop, yFree, y); g.pos[v * 3] = tx - 0.004 + (x - tx + 0.004) * b * b; }
    hoof(g, def, hind ? def.hoofH : def.hoofF, (hind ? def.legH : def.legF).at(-1)[4], LEG[i] + 3, lod);
  }
  mirrorQ(g, from);
  return g;
}
// Hoof wall from the coronet to the ground with a sole; cloven for cattle, sheep, goats and pigs; a paw for dogs.
function hoof(g, def, H, cx, bone, lod) {
  const top = H[0], bot = H[1], sk = [bone, 1], cleft = def.cloven && lod < 2, seg = lod === 0 ? 12 : lod === 1 ? 6 : 4;
  const c0 = g.cls, s0 = g.slot; if (!def.paw) g.mat(CLS.WOOD, SLOT.TRIM);
  const claws = cleft ? [-1, 1] : [0];
  for (const sd of claws) {
    const rings = (lod === 2 ? [0, 1] : [0, 0.45, 1]).map((f) => {
      const y = top[0] + (bot[0] - top[0]) * f, zf = top[1] + (bot[1] - top[1]) * f, zb = top[2] + (bot[2] - top[2]) * f, w0 = (top[3] + (bot[3] - top[3]) * f) * (def.paw ? 1 + 0.25 * Math.sin(f * 3) : 1);
      const w = cleft ? w0 * 0.5 : w0, x0 = cx + sd * w0 * 0.52, cz = (zf + zb) / 2, hz = (zf - zb) / 2;
      return { c: [x0, y, cz], sk, v: y, p: (a, o) => { const s = Math.sin(a), c = Math.cos(a), taper = cleft ? 1 - 0.4 * Math.max(0, c) : 1 - 0.12 * Math.max(0, -c);
        o[0] = x0 + w * s * taper + (cleft ? sd * w * 0.12 * Math.max(0, c) : 0); o[1] = y; o[2] = cz + hz * c * (cleft ? 1.06 : 1); return o; } };
    });
    tube(g, rings, seg, { cap1: true, uk: 0.3 });
  }
  g.mat(c0, s0);
}
export { sm };
