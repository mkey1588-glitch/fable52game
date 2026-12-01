// The quadruped skeleton shared by every animal: 28 bones in a row of the figure system (same layout as a human
// row, see rig.js). Model space as for people: +y up, +z forward, +x the animal's LEFT; metres, standing square.
// Legs: A = humerus / femur, B = forearm / gaskin, C = cannon, D = pastern with hoof (or paw). Pure data.
export const Q = { PELVIS: 0, LOIN: 1, CHEST: 2, NECK1: 3, NECK2: 4, HEAD: 5, JAW: 6, EARL: 7, EARR: 8, TAIL1: 9, TAIL2: 10, TAIL3: 11,
  LF: 12, RF: 16, LH: 20, RH: 24 };                          // leg bones: base + 0..3 (A, B, C, D)
export const LEG = [Q.LF, Q.RF, Q.LH, Q.RH];                 // leg order everywhere: left fore, right fore, left hind, right hind
export const NQ = 28;

// def (side view, [y, z] unless noted; x = half the track width):
//   spine: { pelvis, loin, chest, neck1, neck2, head, jaw, tail1, tail2, tail3 }, ear: [x, y, z]
//   fore: { x, sh, el, kn, fe, ft }   shoulder joint, elbow, knee (carpus), fetlock, centre of the hoof on the ground
//   hind: { x, hip, st, hk, fe, ft }  hip joint, stifle, hock, fetlock, hoof
export function makeSpec(def) {
  const S = def.spine, rest = [], put = (b, p, x = 0) => { rest[b] = [x, p[0], p[1]]; };
  put(Q.PELVIS, S.pelvis); put(Q.LOIN, S.loin); put(Q.CHEST, S.chest); put(Q.NECK1, S.neck1); put(Q.NECK2, S.neck2); put(Q.HEAD, S.head); put(Q.JAW, S.jaw);
  rest[Q.EARL] = def.ear.slice(); rest[Q.EARR] = [-def.ear[0], def.ear[1], def.ear[2]];
  put(Q.TAIL1, S.tail1); put(Q.TAIL2, S.tail2); put(Q.TAIL3, S.tail3);
  const legs = [];
  for (let i = 0; i < 4; i++) {
    const hind = i > 1, sg = i & 1 ? -1 : 1, L = hind ? def.hind : def.fore, P = hind ? [L.hip, L.st, L.hk, L.fe, L.ft] : [L.sh, L.el, L.kn, L.fe, L.ft];
    const xs = [L.x, L.x, L.x, L.x, L.x];                      // the joints of a leg share one plane (the meshes give the limb its lateral shape)
    for (let k = 0; k < 4; k++) rest[LEG[i] + k] = [xs[k] * sg, P[k][0], P[k][1]];
    const seg = (k) => { const dy = P[k + 1][0] - P[k][0], dz = P[k + 1][1] - P[k][1], l = Math.hypot(dy, dz); return { l, ang: Math.atan2(dz, -dy) }; };   // angle from straight down, + = forward
    const A = seg(0), B = seg(1), C = seg(2), D = seg(3), o = { hind, sg, a: A.l, b: B.l, c: C.l, root: rest[LEG[i]], foot: [xs[4] * sg, P[4][0], P[4][1]], x: xs[4] * sg,
      ca: [Math.cos(A.ang), Math.cos(B.ang), Math.cos(C.ang), Math.cos(D.ang)], sa: [Math.sin(A.ang), Math.sin(B.ang), Math.sin(C.ang), Math.sin(D.ang)],
      dy: P[3][0] - P[4][0], dz: P[3][1] - P[4][1], reach: 0, df0: P[3][1] - P[0][1] };   // fetlock relative to the hoof's ground point
    if (hind) {                                                // femur and cannon keep their angle to one another (the reciprocal apparatus): one stiff link (a + c) and the gaskin
      const dl = C.ang - A.ang, vy = A.l + C.l * Math.cos(dl), vz = C.l * Math.sin(dl); o.L1 = Math.hypot(vy, vz); o.ce = vy / o.L1; o.se = vz / o.L1; o.cd = Math.cos(dl); o.sd = Math.sin(dl); o.reach = o.L1 + B.l;
    } else { o.k0 = C.ang - B.ang; o.reach = A.l + B.l + C.l; }  // knee angle at rest (0 = straight)
    o.len = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]);  // root to fetlock, standing
    legs.push(o);
  }
  const spec = { name: def.name, def, rest, legs, h: def.h, parent: PARENT };
  // offsets of each joint from its parent's joint (rest), for the chains solved forwards
  spec.off = rest.map((r, b) => { const p = PARENT[b]; return p < 0 ? [0, 0, 0] : [r[0] - rest[p][0], r[1] - rest[p][1], r[2] - rest[p][2]]; });
  spec.hipY = rest[Q.LH][1]; spec.shY = rest[Q.LF][1]; spec.base = (def.fore.sh[1] + def.hind.hip[1]) / 2 - (def.fore.ft[1] + def.hind.ft[1]) / 2;   // wheelbase-ish: joint to joint along the body
  spec.zF = def.fore.ft[1]; spec.zH = def.hind.ft[1]; spec.wheel = spec.zF - spec.zH;
  // how far the neck must be lowered (radians) to bring the lips to the height y above the feet, the head turning back by half of it
  const m = def.mouth, N1 = S.neck1, N2 = S.neck2, H = S.head, rot = (p, c, t) => { const cs = Math.cos(t), sn = Math.sin(t); return [c[0] + (p[0] - c[0]) * cs - (p[1] - c[1]) * sn, c[1] + (p[1] - c[1]) * cs + (p[0] - c[0]) * sn]; };
  spec.lipsAt = (t, hp = -0.3 * t) => { const n2 = rot(N2, N1, t * 0.55), h = [n2[0] + (rot(H, N2, t)[0] - N2[0]), n2[1] + (rot(H, N2, t)[1] - N2[1])], q = rot([m[2], m[3]], H, t + hp); return [h[0] + q[0] - H[0], h[1] + q[1] - H[1]]; };
  spec.neckFor = (y) => { let a = 0, b = 2.3; for (let i = 0; i < 18; i++) { const c = (a + b) / 2; if (spec.lipsAt(c)[0] > y) a = c; else b = c; } return (a + b) / 2; };
  // grazing: the neck as low as it needs to go and no further; what the lips still lack is made up by lowering the forehand
  { const want = 0.04 * def.h; let best = 0, by = 9; for (let t = 0; t <= 1.85; t += 0.05) { const y = spec.lipsAt(t)[0]; if (y < by) { by = y; best = t; } if (y <= want) break; } spec.graze = best; spec.grazeGap = Math.max(0, by - want); }
  // lying and sitting: how high the shoulder and hip joints are when breast and rump rest on the ground
  const under = (z, d) => { let m = 9; for (const r of def.body) if (Math.abs(r[3] - z) < d) m = Math.min(m, r[2]); return m; }, hh = def.h;
  spec.lieF = def.fore.sh[0] - under(def.fore.el[1], 0.16 * hh) + 0.012 * hh; spec.lieH = def.hind.hip[0] - under(def.hind.hip[1], 0.2 * hh) + 0.012 * hh;
  return spec;
}
export const PARENT = [-1, 0, 1, 2, 3, 4, 5, 5, 5, 0, 9, 10, 2, 12, 13, 14, 2, 16, 17, 18, 0, 20, 21, 22, 0, 24, 25, 26];
