// Architectural kit, part 3: statues, trees, vessels, cloth, street furniture.
import { M, C } from '../core/mats.js';

// A statue standing on (x, y, z), h tall, facing local +z turned by o.rot (as Geo.rotY).
// o: { mat: [material, hex] (marble by default; BRONZE and GOLD for metal), pose: 'toga' | 'hero' | 'orator' |
//      'goddess' | 'ease' | 'victory' (see people/statue.js), lod: true for a distant massing only }
// The statue is not drawn here: it is recorded on the Geo (g.statues) and the monuments manager has it made
// from the figure model at the level of detail the visitor's distance deserves. With o.lod a plain massing
// is drawn at once (for far levels of detail).
export function statue(g, x, y, z, h, o = {}) {
  const m = o.mat || [M.MARBLE, C.marble];
  g.push().translate(x, y, z).rotY(o.rot || 0);
  if (o.lod) { const s = h / 1.8; g.scale(s); g.set(m[0], m[1]).ao(m[0] === M.BRONZE || m[0] === M.GOLD ? 0.7 : 1); g.cyl(0, 0, 0, 0.22, 1.5, 6, false, false, 0.2); g.sphere(0, 1.64, 0, 0.13, 6, 4); g.ao(1); }
  else if (Array.isArray(g.M)) (g.statues || (g.statues = [])).push({ m: g.M.slice(), h, pose: o.pose || 'toga', mat: [m[0], m[1]] });   // (stand-in builders used only to measure have no matrix)
  g.pop(); return g;
}
// Horse standing or prancing; length ~2.4 m at scale 1. Faces +x.
export function horse(g, x, y, z, s = 1, o = {}) {
  const m = o.mat || [M.BRONZE, C.bronze];
  g.push().translate(x, y, z).rotY(o.rot || 0).scale(s);
  g.set(m[0], m[1]).ao(m[0] === M.BRONZE || m[0] === M.GOLD ? 0.6 : 1);
  g.push().translate(0, 1.25, 0).rotZ(Math.PI / 2); g.lathe([[0.02, -1.0], [0.3, -0.85], [0.36, -0.4], [0.33, 0.2], [0.37, 0.65], [0.26, 0.95], [0.02, 1.05]], { segs: 10 }); g.pop();
  g.tube([[0.75, 1.4, 0], [1.05, 1.85, 0], [1.2, 2.05, 0]], 0.2, 7, 0.13);
  g.tube([[1.15, 2.1, 0], [1.5, 1.95, 0]], 0.13, 6, 0.08);
  const lift = o.prance ? 0.35 : 0;
  for (const [lx, lz, f] of [[0.7, 0.2, 1], [0.7, -0.2, 0], [-0.75, 0.2, 0], [-0.75, -0.2, 0]]) {
    const up = f && lift;
    g.tube([[lx, 1.1, lz], [lx + (up ? 0.3 : 0.03), 0.62 + (up ? 0.25 : 0), lz], [lx + (up ? 0.2 : 0), up ? 0.45 : 0, lz]], 0.085, 6, 0.05);
  }
  g.tube([[-1.0, 1.45, 0], [-1.25, 1.2, 0], [-1.3, 0.6, 0]], 0.07, 5, 0.02);
  g.pop(); g.ao(1); return g;
}
export function equestrian(g, x, y, z, s = 1, o = {}) {
  horse(g, x, y, z, s, o);
  g.push().translate(x, y, z).rotY(o.rot || 0).scale(s); statue(g, 0, 0.95, 0, 1.7, { mat: o.mat || [M.BRONZE, C.bronze], pose: 'orator', rot: Math.PI / 2 }); g.pop();   // rider faces the horse's head (+x)
  return g;
}

// ---- trees: built by the vegetation module (same signatures as before) ----------
export { pine, cypress, broadleaf, shrub } from '../flora/trees.js';

// ---- vessels and goods ------------------------------------------------------------
// Amphora standing (or tilted with o.tilt). type: 'oil' (globular Dressel 20) | 'wine' (slender)
export function amphora(g, x, y, z, s = 1, o = {}) {
  g.push().translate(x, y, z); if (o.tilt) g.rotZ(o.tilt); if (o.rot) g.rotY(o.rot); g.scale(s);
  g.set(M.TERRACOTTA, o.hex ?? C.amphora);
  const prof = o.type === 'oil'
    ? [[0.03, 0], [0.2, 0.12], [0.3, 0.32], [0.29, 0.5], [0.16, 0.68], [0.08, 0.74], [0.08, 0.8], [0.1, 0.82]]
    : [[0.02, 0], [0.06, 0.14], [0.15, 0.36], [0.17, 0.62], [0.13, 0.82], [0.06, 0.92], [0.055, 1.04], [0.075, 1.07]];
  g.lathe(prof, { segs: 9 });
  const top = prof[prof.length - 2][1], sh = prof[prof.length - 4];
  for (const sx of [-1, 1]) g.tube([[sx * 0.06, top, 0], [sx * (sh[0] + 0.05), top - 0.03, 0], [sx * sh[0], sh[1] + 0.03, 0]], 0.018, 4);
  g.pop(); return g;
}
export function dolium(g, x, y, z, s = 1) {
  g.set(M.TERRACOTTA, 0xb0744a); g.lathe([[0.2, 0], [0.5, 0.25], [0.62, 0.6], [0.5, 0.95], [0.34, 1.05], [0.38, 1.1], [0.3, 1.1]], { segs: 10, cx: x, cz: z, cy: y });
  return g;
}
export function basket(g, x, y, z, r = 0.25, h = 0.22, fill = null) {
  g.set(M.ROPE, 0xa58a5a); g.lathe([[r * 0.75, 0], [r, h], [r * 0.96, h], [r * 0.7, 0.02]], { segs: 9, cx: x, cz: z, cy: y }); g.disc(x, y + 0.02, z, 0, r * 0.75, 9, true);
  if (fill) { g.set(M.FOOD, fill); g.sphere(x, y + h * 0.75, z, r * 0.86, 8, 3, 0.45); }
  return g;
}
export function sack(g, x, y, z, s = 1, rot = 0) {
  g.push().translate(x, y, z).rotY(rot).scale(s); g.set(M.CLOTH, 0xb9a57c);
  g.lathe([[0.02, 0], [0.26, 0.06], [0.3, 0.3], [0.24, 0.55], [0.1, 0.66], [0.13, 0.74]], { segs: 8 }); g.pop(); return g;
}
export function crate(g, x, y, z, w = 0.7, h = 0.5, d = 0.5, rot = 0) {
  g.push().translate(x, y, z).rotY(rot); g.set(M.WOOD, C.woodPale); g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 'y-');
  g.set(M.WOOD, C.woodDark); for (const sx of [-1, 1]) g.box(sx * w / 2 - 0.02, 0, -d / 2 - 0.02, sx * w / 2 + 0.02, h + 0.01, d / 2 + 0.02, 'y-');
  g.pop(); return g;
}
export function barrel(g, x, y, z, s = 1, lying = false) {
  g.push().translate(x, y + (lying ? 0.36 * s : 0), z); if (lying) g.rotZ(Math.PI / 2); g.scale(s);
  g.set(M.WOOD, C.wood); g.lathe([[0.28, 0], [0.36, 0.25], [0.37, 0.5], [0.36, 0.75], [0.28, 1.0]], { segs: 10 }); g.disc(0, 0.99, 0, 0, 0.28, 10, true); g.disc(0, 0.01, 0, 0, 0.28, 10, false);
  g.set(M.IRON, C.iron).ao(0.4); for (const hy of [0.12, 0.88]) g.lathe([[0.325 + (hy < 0.5 ? 0 : 0), hy - 0.03], [0.335, hy + 0.03]], { segs: 10 });
  g.ao(1).pop(); return g;
}
// Scored round loaf (panis quadratus)
export function loaf(g, x, y, z, r = 0.11) {
  g.set(M.FOOD, C.bread); g.sphere(x, y + r * 0.42, z, r, 8, 4, 0.5);
  g.set(M.FOOD, 0x9a6a30); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.tube([[x - Math.cos(a) * r * 0.9, y + r * 0.62, z - Math.sin(a) * r * 0.9], [x, y + r * 0.93, z], [x + Math.cos(a) * r * 0.9, y + r * 0.62, z + Math.sin(a) * r * 0.9]], r * 0.05, 3); }
  return g;
}

// ---- cloth -----------------------------------------------------------------------
// Awning between four points (a,b on the wall high; c,d outer low). It sags between its ties.
export function awning(g, a, b, c, d, o = {}) {
  const nx = o.nx || 6, nz = o.nz || 4, sag = o.sag ?? 0.22, m = o.mat || [M.CLOTH, C.linen];
  g.set(m[0], m[1]);
  const P = (u, v) => {
    const top = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    const bot = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u, d[2] + (c[2] - d[2]) * u];
    const ties = o.ties || 2, uu = (u * ties) % 1, belly = 4 * uu * (1 - uu);       // sag between tie points
    const dy = -sag * (0.35 + 0.65 * belly) * Math.sin(Math.PI * Math.min(1, v * 1.1)) - sag * 0.5 * belly * v * v;
    return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v + dy, top[2] + (bot[2] - top[2]) * v];
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const u0 = i / nx, u1 = (i + 1) / nx, v0 = j / nz, v1 = (j + 1) / nz;
    g.quad(P(u0, v1), P(u1, v1), P(u1, v0), P(u0, v0), u0 * 3, v0 * 2);
  }
  if (o.poles !== false) { g.set(M.WOOD, C.wood); for (const p of [c, d]) g.tube([[p[0], o.groundY ?? 0, p[2]], [p[0], p[1] + 0.05, p[2]]], 0.04, 5); }
  return g;
}

// ---- street furniture ----------------------------------------------------------------
// Street fountain (lacus): stone trough of upright slabs, spout pillar, standing water.
export function lacus(g, x, y, z, rot = 0, o = {}) {
  const w = o.w || 1.9, d = o.d || 1.3, h = 0.72;
  g.push().translate(x, y, z).rotY(rot);
  g.set(M.TRAVERTINE, C.travertine); g.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 'y+');
  g.ao(0.6); g.box(-w / 2 + 0.14, h - 0.5, -d / 2 + 0.14, w / 2 - 0.14, h, d / 2 - 0.14, 'y+y-'); // inner faces drawn as an inset box (double-sided)
  for (const [x0, z0, x1, z1] of [[-w / 2, -d / 2, w / 2, -d / 2 + 0.14], [-w / 2, d / 2 - 0.14, w / 2, d / 2], [-w / 2, -d / 2, -w / 2 + 0.14, d / 2], [w / 2 - 0.14, -d / 2, w / 2, d / 2]]) g.ao(1).quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0]);
  g.set(M.WATER, C.water).ao(1); g.quad([-w / 2 + 0.14, h - 0.12, d / 2 - 0.14], [w / 2 - 0.14, h - 0.12, d / 2 - 0.14], [w / 2 - 0.14, h - 0.12, -d / 2 + 0.14], [-w / 2 + 0.14, h - 0.12, -d / 2 + 0.14]);
  g.set(M.TRAVERTINE, C.travertine); g.box(-0.2, 0, -d / 2 - 0.3, 0.2, 1.25, -d / 2, 'y-');
  g.set(M.BRONZE, C.bronze).ao(0.5); g.tube([[0, 1.0, -d / 2], [0, 1.0, -d / 2 + 0.22]], 0.03, 5);
  g.ao(1).pop(); return { spout: [0, 1.0, -d / 2 + 0.22], rim: h };
}
// Hanging or standing oil lamp flame (emissive) with a small bronze body.
export function lamp(g, x, y, z) {
  g.set(M.BRONZE, C.bronze).ao(0.6).sphere(x, y, z, 0.06, 6, 3, 0.6);
  g.set(M.GLOW, 0xffa040).ao(1).sphere(x + 0.07, y + 0.05, z, 0.022, 4, 3, 1.8);
  return g;
}
export function bench(g, x, y, z, len = 1.8, rot = 0, mat = [M.TRAVERTINE, C.travertine]) {
  g.push().translate(x, y, z).rotY(rot).set(mat[0], mat[1]);
  g.box(-len / 2, 0.38, -0.2, len / 2, 0.46, 0.2); for (const sx of [-1, 1]) g.box(sx * (len / 2 - 0.2) - 0.07, 0, -0.17, sx * (len / 2 - 0.2) + 0.07, 0.38, 0.17, 'y-y+');
  g.pop(); return g;
}
