// Piles and rows of one prop. The item is built once and copied, hidden items in the middle of a solid pile are
// left out, and big piles default to the cheapest level of detail - so a stack stays cheap.
//
//   stack(g, name, { n: [nx, ny, nz], mode, lod, gap, jitter, seed, item: { variant, tint, fill ... }, ... }) -> g
//
// The pile stands on y = 0, centred on the origin in x and z. Modes:
//   'grid'    rows, files and layers (bricks, blocks, crates, bales). cross: alternate layers turned a quarter;
//             bond: alternate layers shifted half a length; solid: false keeps the hidden items too
//   'rack'    nx by nz items leaning back by `lean` radians (amphorae against a wall at -z), rows nested
//   'heap'    layers shrinking towards the top, items turned and slumped at random (sacks, baskets, loaves)
//   'pyramid' round things lying along z, each layer one fewer and nestled in the gaps (barrels, logs, amphorae);
//             lie: true lays an upright item on its side first
// lod defaults to 0 for more than 12 items, else 1. jitter: 0..1 disorder. Returns g; stackCount() tells how many.
import { Geo } from '../core/geo.js';
import { RNG } from '../core/util.js';
import { PROPS } from './reg.js';

function places(o, w, h, d) {
  const [nx, ny = 1, nz = 1] = Array.isArray(o.n) ? o.n : [o.n || 1], mode = o.mode || 'grid', gap = o.gap ?? 0.004, out = [];
  if (mode === 'rack') {
    const lean = o.lean ?? 0.22, px = w * 0.92 + gap, pz = d * 0.8;
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx - (k % 2); i++) out.push({ x: (i - (nx - 1 - (k % 2)) / 2) * px, y: 0, z: k * pz, rx: -lean });
  } else if (mode === 'heap') {
    for (let j = 0; j < ny; j++) for (let k = 0; k < Math.max(1, nz - j); k++) for (let i = 0; i < Math.max(1, nx - j); i++)
      out.push({ x: (i - (Math.max(1, nx - j) - 1) / 2) * (w * 0.9), y: j * h * 0.72, z: (k - (Math.max(1, nz - j) - 1) / 2) * (d * 0.9), ry: 'rnd', slump: 1 });
  } else if (mode === 'pyramid') {
    const lie = !!o.lie, r = lie ? Math.max(w, d) : w, len = lie ? h : d, pitch = r + gap;
    for (let k = 0; k < nz; k++) for (let j = 0; j < Math.min(ny, nx); j++) for (let i = 0; i < nx - j; i++)
      out.push({ x: (i - (nx - j - 1) / 2) * pitch, y: j * pitch * 0.866, z: (k - (nz - 1) / 2) * (len + gap), lie });
  } else {
    const solid = o.solid !== false;
    for (let j = 0; j < ny; j++) {
      const turn = o.cross && j % 2, sw = turn ? d : w, sd = turn ? w : d, cx = turn ? Math.max(1, Math.round(nx * w / d)) : nx, cz = turn ? Math.max(1, Math.round(nz * d / w)) : nz, sh = o.bond && j % 2 ? sw / 2 : 0;
      for (let k = 0; k < cz; k++) for (let i = 0; i < cx; i++) {
        if (solid && j < ny - 1 && i > 0 && i < cx - 1 && k > 0 && k < cz - 1) continue;                 // hidden inside
        out.push({ x: (i - (cx - 1) / 2) * (sw + gap) + sh, y: j * h, z: (k - (cz - 1) / 2) * (sd + gap), ry: turn ? Math.PI / 2 : 0 });
      }
    }
  }
  return out;
}

export function stack(g, name, o = {}) {
  const dims = Array.isArray(o.n) ? o.n : [o.n || 1], total = dims.reduce((a, b) => a * b, 1), lod = o.lod ?? (total > 12 ? 0 : 1);
  const t = new Geo(256); PROPS[name](t, { ...o.item, lod });
  const b = t.bounds(), w = b[3] - b[0], h = b[4] - b[1], d = b[5] - b[2], cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2;
  const rnd = new RNG(((o.seed | 0) + 1) * 2654435761 >>> 0), jit = o.jitter ?? (o.mode === 'heap' ? 0.6 : 0.15);
  for (const p of places(o, w, h, d)) {
    g.push().translate(p.x + (rnd.f() - 0.5) * jit * w * 0.12, p.y, p.z + (rnd.f() - 0.5) * jit * d * 0.12);
    g.rotY((p.ry === 'rnd' ? rnd.f() * 6.283 : p.ry || 0) + (rnd.f() - 0.5) * jit * 0.25);
    if (p.rx) g.rotX(p.rx + (rnd.f() - 0.5) * jit * 0.1);
    if (p.slump) g.rotZ((rnd.f() - 0.5) * jit * 0.5);
    if (p.lie) g.translate(0, Math.max(w, d) / 2, -h / 2).rotX(Math.PI / 2);
    g.translate(-cx, 0, -cz).add(t).pop();
  }
  return g;
}
export const stackCount = (name, o = {}) => places(o, 1, 1, 1).length;
