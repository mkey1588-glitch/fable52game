// Broad-leaved trees: trunk, boughs, branches and sprays of leaves on an irregular crown. Pure; runs in workers.
// The crown is laid out from the outside in: points are spread over its envelope, boughs are sent towards
// groups of them, branches towards smaller groups, and a spray of leaves leans out at every point - so the
// canopy is closed seen from above and shows its limbs from underneath.
import { M } from '../core/mats.js';
import { LEAF_SIZE, LEAF_ASPECT } from './leaf_glsl.js';
import { TS, full, fine, limb, card, norm, bez, lerp3 } from './tree_core.js';

const hexMul = (h, k) => (Math.min(255, ((h >> 16) & 255) * k) << 16) | (Math.min(255, ((h >> 8) & 255) * k) << 8) | Math.min(255, (h & 255) * k);

// sp: { pat, size (card length / life size), fork, rh, rv, cy (fractions of h), trunk (radius / h), bark, boughs,
//       leader, core (0 or fraction of the crown filled by a dark mass), lobes, ft (leaf-tip flex), sway }
export function crownTree(g, x, y, z, h, r, sp, tint) {
  const lean = [(r.f() - 0.5) * 0.1 * h, (r.f() - 0.5) * 0.1 * h], rh = sp.rh * h * (0.9 + 0.2 * r.f()), rv = sp.rv * h;
  const C = [x + lean[0], y + sp.cy * h, z + lean[1]], F = [x + lean[0] * 0.5, y + sp.fork * h, z + lean[1] * 0.5], tr = sp.trunk * h;
  const p1 = r.f() * 6.28, p2 = r.f() * 6.28, ph = r.f() * 6.28;
  if (TS.detail === 0) {                                       // far: a low lump on a stick
    g.set(M.BARK, sp.bark).ao(0.8); limb(g, [[x, y - 0.3, z], F], tr * 1.2, tr * 0.8, 4);
    g.set(M.FOLIAGE, hexMul(tint, 0.88)).ao(0.9); g.push().translate(C[0], C[1], C[2]).rotY(ph).scale(rh * 0.97, rv * 0.95, rh * 0.86); g.sphere(0, 0, 0, 1, 6, 4); g.pop();
    return g.ao(1);
  }
  // ---- envelope points ----
  const L0 = LEAF_SIZE[sp.pat] * sp.size, area = 4 * Math.PI * Math.pow((2 * Math.pow(rh * rv, 1.6) + Math.pow(rh * rh, 1.6)) / 3, 1 / 1.6) * 0.8;
  const want = area * (sp.cov || 2) / (L0 * L0 * LEAF_ASPECT[sp.pat] * 0.8), nt = Math.max(24, Math.min(sp.max || 132, Math.round(want)));
  const L = L0 * Math.min(1.6, Math.max(1, Math.sqrt(want / nt))), tips = [];
  for (let i = 0; i < nt; i++) {
    const ct = 1 - (i + 0.5) / nt * (1 + (sp.low ?? 0.6)), st = Math.sqrt(1 - ct * ct), phi = i * 2.39996 + ph;
    const rho = (1 + sp.lobes * Math.sin(2 * phi + p1) * st + sp.lobes * 0.6 * Math.sin(3 * phi + p2 + ct * 3)) * (0.84 + 0.16 * r.f()) * (i % 5 === 4 ? 0.6 : 1);
    const d = [st * Math.cos(phi), ct, st * Math.sin(phi)];
    tips.push({ d, E: [C[0] + d[0] * rh * rho, C[1] + d[1] * rv * rho, C[2] + d[2] * rh * rho], b: 0 });
  }
  // ---- boughs: ends inside the crown, each takes the points nearest to it ----
  const nb = sp.boughs + (r.f() < 0.5 ? 1 : 0), ends = [];
  for (let b = 0; b < nb; b++) { const a = b / nb * 6.283 + ph + (r.f() - 0.5) * 0.7, k = 0.42 + 0.16 * r.f(); ends.push([C[0] + Math.cos(a) * rh * k, C[1] + rv * (-0.3 + 0.4 * r.f()), C[2] + Math.sin(a) * rh * k]); }
  if (sp.leader) ends.push([C[0], C[1] + rv * 0.42, C[2]]);
  for (const t of tips) { let bd = 1e9; ends.forEach((e, i) => { const dd = Math.hypot(t.E[0] - e[0], (t.E[1] - e[1]) * 1.3, t.E[2] - e[2]); if (dd < bd) { bd = dd; t.b = i; } }); }
  const wood = sp.bark, barkAo = 0.8;
  if (full()) {
    g.set(M.BARK, wood).ao(0.85);
    const root = [x, y - 0.3, z], mid = lerp3([x, y, z], F, 0.5); mid[0] += (r.f() - 0.5) * tr * 2; mid[2] += (r.f() - 0.5) * tr * 2;
    limb(g, [root, [x, y + 0.12, z], lerp3([x, y, z], mid, 0.4), mid, F, [F[0], F[1] + tr * 1.6, F[2]]], [tr * 1.7, tr * 1.25, tr * 1.02, tr * 0.95, tr * 0.86, tr * 0.42], 0, TS.detail > 1 ? 10 : sp.lite ? 6 : 8, 0, 0.06);   // the last ring closes the trunk among its boughs
  } else { r.f(); r.f(); }
  // the dark mass inside a dense crown comes first, so that the sprays behind it are not shaded
  if (sp.core && full()) { g.set(M.FOLIAGE, hexMul(tint, 0.5)).ao(0.55).flex(0.2); g.push().translate(C[0], C[1] + rv * (sp.coreY ?? 0.2), C[2]).scale(rh * sp.core * 1.15, rv * (sp.coreV ?? sp.core * 0.8), rh * sp.core * 1.15); g.sphere(0, 0, 0, 1, 6, 4); g.pop(); g.flex(0); }
  // ---- boughs, branches, sprays ----
  const out = [];
  ends.forEach((e, bi) => {
    const mine = tips.filter((t) => t.b === bi); if (!mine.length) return;
    const ctl = [F[0] + (e[0] - F[0]) * 0.25, F[1] + (e[1] - F[1]) * 0.75, F[2] + (e[2] - F[2]) * 0.25], br = tr * 0.86 * Math.max(0.5, Math.sqrt(mine.length / nt) * 1.3);
    const bp = [0, 0.5, 1].map((t) => bez([F[0], F[1] - tr, F[2]], ctl, e, t));
    if (full()) { g.set(M.BARK, wood).ao(barkAo); limb(g, bp, br, br * 0.5, 5, 0.06, 0.24); }
    // groups of neighbouring points round the bough end
    mine.forEach((t) => { t.a = Math.atan2(t.E[2] - e[2], t.E[0] - e[0]); });
    mine.sort((p, q) => p.a - q.a);
    const gs = Math.max(3, Math.round(mine.length / Math.max(1, Math.round(mine.length / 5))));
    for (let i = 0; i < mine.length; i += gs) {
      const grp = mine.slice(i, i + gs), G = [0, 0, 0]; for (const t of grp) { G[0] += t.E[0] / grp.length; G[1] += t.E[1] / grp.length; G[2] += t.E[2] / grp.length; }
      const N = lerp3(e, G, 0.55), from = bp[1 + (r.f() < 0.5 ? 1 : 0)];
      if (full()) { g.set(M.BARK, wood).ao(barkAo); limb(g, [from, N], br * 0.36, br * 0.16, 3, 0.24, 0.42); }
      for (const t of grp) out.push({ t, N });
    }
  });
  sprays(g, out, C, L, sp, tint, r);
  return g.ao(1);
}

// One spray of leaves per envelope point: it leans out of the crown, away from the branch end that carries it.
function sprays(g, list, C, L, sp, tint, r) {
  for (const { t, N } of list) {
    const o = norm([t.E[0] - C[0], t.E[1] - C[1], t.E[2] - C[2]]), v = [t.E[0] - N[0], t.E[1] - N[1], t.E[2] - N[2]], k = v[0] * o[0] + v[1] * o[1] + v[2] * o[2];
    let tan = [v[0] - o[0] * k, v[1] - o[1] * k - 0.25, v[2] - o[2] * k]; if (Math.hypot(tan[0], tan[1], tan[2]) < 0.05) tan = [o[2], 0, -o[0]];
    tan = norm(tan);
    // half the sprays lie like shingles on the crown, the others stand out of it turned any way
    const lie = r.f() < 0.5, ko = lie ? 0.6 : 0.9, kt = lie ? 0.8 : 0.45, face = lie ? o : norm([o[0] + (r.f() - 0.5) * 3, o[1] + (r.f() - 0.5) * 3, o[2] + (r.f() - 0.5) * 3]);
    if (lie) { r.f(); r.f(); r.f(); }
    const dir = norm([o[0] * ko + tan[0] * kt, o[1] * ko + tan[1] * kt, o[2] * ko + tan[2] * kt]), len = L * (0.85 + 0.3 * r.f());
    const B = [t.E[0] - dir[0] * len, t.E[1] - dir[1] * len, t.E[2] - dir[2] * len], ao = 0.5 + 0.5 * Math.min(1, 0.55 + 0.6 * t.d[1]), vr = Math.floor(r.f() * 6), flip = r.f() < 0.5;
    if (full()) { g.set(M.LEAF, tint).ao(ao); card(g, B, t.E, face, sp.pat, { v: vr, flip, fb: sp.fb ?? 0.45, ft: sp.ft, c: C }); }
    if (fine()) twigs(g, B, t.E, N, o, C, L, sp, tint, r.fork(vr), ao);
  }
}
// Arm's reach: the twig that carries the spray, and smaller life-size sprays round it.
function twigs(g, B, E, N, o, C, L, sp, tint, r, ao) {
  const mid = lerp3(B, E, 0.45); g.set(M.BARK, sp.bark).ao(0.8); limb(g, [N, B, mid], 0.022, 0.008, 3, 0.42, 0.62);
  const p2 = sp.pat2 ?? sp.pat, s = LEAF_SIZE[p2] * (sp.small || 0.5); g.set(M.LEAF, tint);
  for (let i = 0, n = Math.max(2, Math.round(5 * TS.share)); i < n; i++) {
    const b = lerp3(B, E, 0.1 + 0.8 * r.f()), d = norm([o[0] + (r.f() - 0.5) * 1.6, o[1] + (r.f() - 0.5) * 1.6 + 0.2, o[2] + (r.f() - 0.5) * 1.6]), l = s * (0.8 + 0.4 * r.f());
    b[0] += (r.f() - 0.5) * 0.3 * L; b[1] += (r.f() - 0.5) * 0.3 * L; b[2] += (r.f() - 0.5) * 0.3 * L;
    g.ao(ao * (0.75 + 0.25 * r.f())); card(g, b, [b[0] + d[0] * l, b[1] + d[1] * l, b[2] + d[2] * l], o, p2, { v: (p2 === sp.pat ? 8 : 0) + Math.floor(r.f() * 6), flip: r.f() < 0.5, fb: (sp.fb ?? 0.45) + 0.15, ft: Math.min(1, sp.ft + 0.1), c: C });
  }
}
