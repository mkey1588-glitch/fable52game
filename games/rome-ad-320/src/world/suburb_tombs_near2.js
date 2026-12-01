// Roadside tombs at walking distance, part 2: the stone-built kinds - tumulus, tower, altar, exedra. Pure.
// (Local frame, helpers and the brick kinds: suburb_tombs_near.js.)
import { M, C } from '../core/mats.js';
import { column } from '../monuments/kit.js';
import { statue } from '../monuments/kit3.js';
import { cypress } from '../flora/trees.js';
import { lump } from './suburb_trees.js';
import { FD } from './suburb_tombs.js';
import { epitaph, titulus } from './suburb_tombs_near.js';

// 1: tumulus. Ashlar drum on a moulded base under a cornice, the mound planted with cypresses; the name on a slab towards the road.
export function tumulus(g, it, p) {
  const r = p.r, R = it.w / 2, hd = Math.max(2.4, R * 0.5), [sm, sh] = p.stone;
  g.ao(1).set(sm, sh).lathe([[R + 0.3, FD], [R + 0.3, 0.45], [R + 0.18, 0.6], [R, 0.7], [R, hd - 0.3], [R + 0.12, hd - 0.2], [R + 0.3, hd], [R + 0.3, hd + 0.3]], { segs: 24 });
  g.set(M.GRASS, 0xd8d8c0); lump(g, 0, 0, 0, [[R + 0.3, hd + 0.3], [R * 0.82, hd + R * 0.18], [R * 0.5, hd + R * 0.4], [R * 0.2, hd + R * 0.5], [0.05, hd + R * 0.53]], 24, 1, 1);
  titulus(g, 0, hd - 0.5, R + 0.02, Math.min(2.6, R * 0.7), 0.95, epitaph(r, it.w, it.d, 4));
  const n = r.int(2, 4); for (let i = 0; i < n; i++) { const a = r.f() * 6.283, rr = R * r.range(0.25, 0.55); cypress(g, Math.cos(a) * rr, hd + R * (0.5 - rr / R * 0.42), Math.sin(a) * rr, r.range(6, 10), r); }
}
// 2: tower tomb. Square base with the epitaph, then an aedicula of four columns round the statue, or a closed
// storey with a relief; a pyramid of stone slabs on top.
export function tower(g, it, p) {
  const r = p.r, hw = it.w / 2, b = it.w * 0.9, s2 = it.w * 0.36, h2 = it.w * 1.3, [sm, sh] = p.stone, open = p.open;
  g.ao(1).set(sm, sh).box(-hw - 0.15, FD, -hw - 0.15, hw + 0.15, 0.4, hw + 0.15, 'y-'); g.box(-hw, 0.4, -hw, hw, b - 0.3, hw, 'y-y+'); g.box(-hw - 0.14, b - 0.3, -hw - 0.14, hw + 0.14, b, hw + 0.14);
  titulus(g, 0, b * 0.72, hw + 0.01, it.w * 0.62, Math.min(1.0, b * 0.3), epitaph(r, it.w, it.d, 5));
  if (open) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) column(g, sx * (s2 - 0.2), b, sz * (s2 - 0.2), h2 - 0.4, 0.34, { order: 'tus', segs: 8, shaft: [sm, sh], trim: [sm, sh] });
    statue(g, 0, b, 0, 1.9, { mat: [M.MARBLE, C.marble], pose: r.chance(0.5) ? 'toga' : 'orator' });
    g.set(sm, sh).box(-s2, b + h2 - 0.4, -s2, s2, b + h2, s2);
  } else {
    g.set(M.BRICK, 0xf6e6d6).box(-s2, b, -s2, s2, b + h2, s2, 'y-y+');
    g.set(M.RELIEF, C.travertine).box(-s2 * 0.7, b + h2 * 0.25, s2, s2 * 0.7, b + h2 * 0.75, s2 + 0.05, 'z-');
  }
  g.set(sm, sh).box(-s2 * 1.12, b + h2, -s2 * 1.12, s2 * 1.12, b + h2 + 0.22, s2 * 1.12); const y = b + h2 + 0.22, e = s2 * 1.05;
  for (let i = 0; i < 4; i++) { const p = [[-e, -e], [e, -e], [e, e], [-e, e]], a = p[i], c = p[(i + 1) % 4]; g.tri3([c[0], y, c[1]], [a[0], y, a[1]], [0, y + it.w * 0.75, 0]); }
}
// 3: altar tomb. Three steps, the die with its epitaph and garlands, a cornice, and the bolsters of an altar on top.
export function altar(g, it, p) {
  const r = p.r, hw = it.w / 2, hd = it.d / 2, [sm, sh] = p.stone, dh = it.w * 0.75;
  g.ao(1).set(M.TRAVERTINE, C.travertine);
  for (let i = 0; i < 3; i++) g.box(-hw + i * 0.22, i === 0 ? FD : i * 0.2, -hd + i * 0.22, hw - i * 0.22, (i + 1) * 0.2, hd - i * 0.22, 'y-');
  const x0 = hw * 0.74, z0 = hd * 0.74, y0 = 0.6;
  g.set(sm, sh).box(-x0 - 0.06, y0, -z0 - 0.06, x0 + 0.06, y0 + 0.18, z0 + 0.06, 'y-'); g.box(-x0, y0 + 0.18, -z0, x0, y0 + dh, z0, 'y-y+');
  g.box(-x0 - 0.1, y0 + dh, -z0 - 0.1, x0 + 0.1, y0 + dh + 0.14, z0 + 0.1, 'y-'); g.box(-x0 - 0.2, y0 + dh + 0.14, -z0 - 0.2, x0 + 0.2, y0 + dh + 0.3, z0 + 0.2);
  titulus(g, 0, y0 + dh * 0.82, z0 + 0.01, x0 * 1.5, dh * 0.5, epitaph(r, it.w, it.d, 4), [sm, sh]);
  g.set(M.RELIEF, sh); for (const s of [-1, 1]) g.quad([s * (x0 + 0.01), y0 + dh * 0.3, s * z0 * 0.8], [s * (x0 + 0.01), y0 + dh * 0.3, -s * z0 * 0.8], [s * (x0 + 0.01), y0 + dh * 0.8, -s * z0 * 0.8], [s * (x0 + 0.01), y0 + dh * 0.8, s * z0 * 0.8]);
  const yb = y0 + dh + 0.3; g.set(sm, sh);
  for (const s of [-1, 1]) { g.push().translate(s * (x0 - 0.1), yb + 0.24, 0).rotX(Math.PI / 2); g.cyl(0, -z0 - 0.1, 0, 0.26, 2 * z0 + 0.2, 10, true, true); g.pop(); }
  g.box(-x0 + 0.2, yb, -z0, x0 - 0.2, yb + 0.2, z0, 'y-');
}
// 6: exedra. A stone seat in a half circle for those who stop on the road, the dead man's name on its back.
export function exedra(g, it, p) {
  const r = p.r, hw = it.w / 2, cz = it.d / 2 - hw * 0.4, [sm, sh] = p.stone;
  g.ao(1).set(sm, sh).lathe([[hw, FD], [hw, 1.9], [hw - 0.4, 1.9], [hw - 0.4, 0.46], [hw - 0.95, 0.46], [hw - 0.95, 0.38], [hw - 0.9, 0.3], [hw - 0.9, FD]], { segs: 14, a0: Math.PI, a1: Math.PI * 2, cz });
  for (const s of [-1, 1]) g.box(s * (hw - 0.47) - 0.5, FD, cz, s * (hw - 0.47) + 0.5, 0.75, cz + 0.4, 'y-');     // the arm-rests, carved as lions' paws
  g.push().translate(0, 0, cz - hw + 0.41); titulus(g, 0, 1.75, 0, Math.min(1.8, hw), 0.6, epitaph(r, it.w, it.d, 3), [sm, sh]); g.pop();
  column(g, 0, 0, cz - hw * 0.35, 2.4, 0.3, { order: 'tus', segs: 8, shaft: [sm, sh], trim: [sm, sh] });
  g.set(M.MARBLE, C.marble).lathe([[0.1, 0], [0.24, 0.16], [0.28, 0.34], [0.18, 0.5], [0.1, 0.56], [0.14, 0.62]], { segs: 8, cz: cz - hw * 0.35, cy: 2.4 });
}
