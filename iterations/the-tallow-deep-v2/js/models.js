import { TAU, M4, RNG } from './core.js';
import { TL } from './textures.js';
import { MB, R } from './renderer.js';
import { PropGeo } from './level.js';

/* =====================================================================
   MODELS — creatures (hierarchical rigs), viewmodels, interactables
   ===================================================================== */
const Models = {};
function buildMesh(fn) { const mb = new MB(); fn(mb); return mb.build(R.gl); }

/* A rig is a list of parts; each part has a mesh, a parent, and a pivot
   offset. Poses are arrays of [rx, ry, rz] per part (+ optional scale). */
class Rig {
  constructor(parts) { this.parts = parts; this.n = parts.length; this.mats = parts.map(() => M4.create()); }
  pose() { return this.parts.map(() => [0, 0, 0]); }
  draw(root, pose, tint, emisFn, self) {
    for (let i = 0; i < this.n; i++) {
      const p = this.parts[i], m = this.mats[i];
      if (p.parent < 0) M4.copy(m, root); else M4.copy(m, this.mats[p.parent]);
      M4.translate(m, p.off[0], p.off[1], p.off[2]);
      const r = pose[i]; if (r.length > 3) M4.translate(m, r[3], r[4], r[5]); if (r[1]) M4.rotateY(m, r[1]); if (r[0]) M4.rotateX(m, r[0]); if (r[2]) M4.rotateZ(m, r[2]);
      if (p.hide) continue;
      if (p.mesh) R.draw(p.mesh, m, tint, p.emis ? (emisFn ? emisFn(p) : p.emis) : null, self);
      if (p.extra) R.draw(p.extra, m, tint, null, self);
    }
  }
  add(parent, off, mesh, extra) { this.parts.push(Object.assign({ parent, off, mesh }, extra || {})); this.mats.push(M4.create()); this.n = this.parts.length; return this.n - 1; }
  worldPos(i, lx = 0, ly = 0, lz = 0) { const o = [0, 0, 0]; M4.transformPoint(this.mats[i], lx, ly, lz, o); return o; }
}

/* ---- humanoid factory ---- */
function makeHumanoid(o) {
  const H = Object.assign({ hip: 0.95, torso: 0.62, shoulder: 0.2, hipW: 0.1, uArm: 0.34, fArm: 0.36, thigh: 0.46, shin: 0.48, limbR: 0.05, torsoR: 0.17, headR: 0.12, skin: TL.SKIN, cloth: TL.CLOTH, gown: true, eyes: null, jaw: true, fingers: 0.12, headShape: null,
    ribs: false, spine: false, tatters: 0, strands: 0, sockets: false, gape: false, lumps: 0, drips: 0, neck: 0.1, seed: 1 }, o);
  const rng = new RNG(H.seed);
  const parts = [];
  const add = (parent, off, fn, extra) => { const mesh = fn ? buildMesh(fn) : null; parts.push(Object.assign({ parent, off, mesh }, extra || {})); return parts.length - 1; };
  const hips = add(-1, [0, H.hip, 0], mb => { mb.sphere(H.torsoR * 0.95, 0.12, H.torsoR * 0.75, 8, 5, H.gown ? H.cloth : H.skin); });
  const torso = add(hips, [0, 0.02, 0], mb => {
    const R0 = H.torsoR;
    mb.lathe([[R0 * 0.78, 0], [R0 * 0.92, H.torso * 0.3], [R0 * 1.05, H.torso * 0.72], [R0 * 0.65, H.torso * 0.96], [0.05, H.torso + 0.05]], 10, H.gown ? H.cloth : H.skin, 1, 1);
    if (H.ribs) for (let k = 0; k < 5; k++) { const y = H.torso * (0.36 + k * 0.11), rr = R0 * (0.96 + k * 0.02); mb.push().translate(0, y, 0); mb.lathe([[rr, -0.012], [rr + 0.018, 0], [rr, 0.012]], 12, H.skin, 1, 1, false, false, -1.25, 1.25); mb.pop(); }
    if (H.spine) for (let k = 0; k < 7; k++) { mb.push().translate(0, 0.06 + k * H.torso * 0.13, -R0 * 0.86); mb.sphere(0.022, 0.018, 0.02, 5, 3, H.skin); mb.pop(); }
    if (H.gown && H.skirt !== false) {
      mb.push().translate(0, -0.05, 0); mb.lathe([[R0 * 1.45, -0.55], [R0 * 1.22, -0.25], [R0 * 1.0, 0.05]], 12, H.cloth, 2, 1); mb.pop();
      for (let k = 0; k < H.tatters; k++) {
        const ang = k / H.tatters * TAU + rng.range(-0.2, 0.2), len = rng.range(0.12, 0.42), w = rng.range(0.06, 0.13), r = R0 * 1.42;
        mb.push().translate(Math.sin(ang) * r, -0.58, Math.cos(ang) * r).rotY(ang).rotX(-0.12 - rng.range(0, 0.15));
        mb.plane2([-w / 2, -len, 0], [w / 2, -len * rng.range(0.7, 1), 0], [w / 2, 0.02, 0], [-w / 2, 0.02, 0], H.cloth, [0, 0, 0.5, len]); mb.pop();
      }
    }
    for (let k = 0; k < H.lumps; k++) { const ang = rng.range(0, TAU), y = rng.range(0.05, H.torso * 0.95), rr = R0 * (y < H.torso * 0.7 ? 1.0 : 0.8); mb.push().translate(Math.sin(ang) * rr, y, Math.cos(ang) * rr); const q = rng.range(0.05, 0.11); mb.sphere(q, q * rng.range(1, 1.8), q, 7, 5, H.skin); mb.pop(); }
    for (let k = 0; k < H.drips; k++) { const ang = rng.range(0, TAU), y = rng.range(0.1, H.torso * 0.9), rr = R0 * 0.98; mb.push().translate(Math.sin(ang) * rr, y, Math.cos(ang) * rr); mb.sphere(0.025, rng.range(0.08, 0.16), 0.025, 5, 4, H.skin, (x, yy) => yy < 0 ? 1.3 : 0.8); mb.pop(); }
  });
  const head = add(torso, [0, H.torso + 0.02, 0.02], mb => {
    const r = H.headR;
    mb.push().translate(0, 0.02, 0); mb.limb(0.04, 0.045, H.neck, 6, H.skin); mb.pop();
    mb.push().translate(0, 0.02 + H.neck + r, 0.01);
    mb.sphere(r * 0.92, r * 1.1, r, 12, 9, H.skin, H.headShape || ((x, y, z) => 1 - (z > 0.5 && Math.abs(x) < 0.45 && y > -0.1 && y < 0.35 ? 0.12 : 0) + (y < -0.5 ? -0.1 : 0)));
    if (H.sockets) for (const sx of [-1, 1]) { mb.push().translate(sx * r * 0.34, r * 0.12, r * 0.72); mb.sphere(r * 0.2, r * 0.17, r * 0.14, 7, 5, TL.BLACKCLOTH); mb.pop(); }
    if (H.gape) { mb.push().translate(0, -r * 0.45, r * 0.74); mb.sphere(r * 0.28, r * 0.34, r * 0.16, 7, 5, TL.BLACKCLOTH); mb.pop(); }
    if (H.hair) { mb.push().translate(0, 0.03, -0.02); mb.sphere(r * 1.0, r * 1.05, r * 1.05, 9, 6, TL.HAIR, (x, y, z) => (z > 0.3 && y < 0.4) ? 0.5 : 1 + (y < -0.2 ? 0.3 : 0)); mb.pop(); }
    for (let k = 0; k < H.strands; k++) {
      const ang = rng.range(-1.3, 1.3) + (k % 3 === 0 ? Math.PI : 0), len = rng.range(0.25, 0.6), w = rng.range(0.015, 0.03);
      mb.push().translate(Math.sin(ang) * r * 0.85, r * 0.55, Math.cos(ang) * r * 0.85).rotY(ang).rotX(rng.range(0.05, 0.25));
      mb.box(-w / 2, -len, -0.004, w / 2, 0, 0.004, TL.HAIR, 0.5); mb.pop();
    }
    mb.pop();
  });
  let jaw = -1;
  if (H.jaw) jaw = add(head, [0, 0.02 + H.neck + H.headR * 0.55, 0.02], mb => {
    const r = H.headR;
    mb.box(-r * 0.55, -r * 0.72, 0, r * 0.55, -r * 0.36, r * 0.95, H.skin, 0.3);
    mb.box(-r * 0.42, -r * 0.4, r * 0.05, r * 0.42, -r * 0.36, r * 0.9, TL.BLACKCLOTH, 0.3);
    for (let k = 0; k < 7; k++) { mb.push().translate(-r * 0.36 + k * r * 0.12, -r * 0.37, r * 0.86); mb.lathe([[r * 0.045, 0], [0.001, r * 0.14]], 4, TL.BONE, 1); mb.pop(); }
  });
  const eyeParts = [];
  if (H.eyes) for (const s of [-1, 1]) eyeParts.push(add(head, [s * H.headR * 0.34, 0.02 + H.neck + H.headR * 1.12, H.headR * 0.8], mb => mb.sphere(H.headR * 0.07, H.headR * 0.07, H.headR * 0.05, 6, 4, TL.EYE), { emis: H.eyes }));
  const limbDown = (mb, r0, r1, len, L) => { mb.push().rotZ(Math.PI); mb.limb(r0, r1, len, 7, L); mb.pop(); };
  const armMesh = (mb, r0, r1, len, L, drips) => { limbDown(mb, r0, r1, len, L); for (let k = 0; k < drips; k++) { mb.push().translate(rng.range(-0.02, 0.02), -rng.range(0.05, len * 0.9), rng.range(-0.02, 0.02)); mb.sphere(0.022, rng.range(0.05, 0.1), 0.022, 5, 4, L); mb.pop(); } };
  const armL = add(torso, [-H.shoulder, H.torso - 0.06, 0], mb => armMesh(mb, H.limbR * 1.1, H.limbR * 0.9, H.uArm * (H.armAsym || 1), H.sleeve || H.skin, H.drips ? 2 : 0));
  const farmL = add(armL, [0, -H.uArm * (H.armAsym || 1), 0], mb => { armMesh(mb, H.limbR * 0.9, H.limbR * 0.7, H.fArm * (H.armAsym || 1), H.skin, H.drips ? 2 : 0); hand(mb, -H.fArm * (H.armAsym || 1), H); });
  const armR = add(torso, [H.shoulder, H.torso - 0.06, 0], mb => armMesh(mb, H.limbR * 1.1, H.limbR * 0.9, H.uArm, H.sleeve || H.skin, H.drips ? 2 : 0));
  const farmR = add(armR, [0, -H.uArm, 0], mb => { armMesh(mb, H.limbR * 0.9, H.limbR * 0.7, H.fArm, H.skin, H.drips ? 1 : 0); hand(mb, -H.fArm, H); });
  const legMesh = (mb, r0, r1, len) => limbDown(mb, r0, r1, len, H.legs || H.skin);
  const thL = add(hips, [-H.hipW, 0, 0], mb => legMesh(mb, H.limbR * 1.35, H.limbR * 1.05, H.thigh));
  const shL = add(thL, [0, -H.thigh, 0], mb => { legMesh(mb, H.limbR * 1.05, H.limbR * 0.75, H.shin); mb.box(-0.045, -H.shin - 0.02, -0.04, 0.045, -H.shin + 0.04, 0.14, H.skin, 0.3); });
  const thR = add(hips, [H.hipW, 0, 0], mb => legMesh(mb, H.limbR * 1.35, H.limbR * 1.05, H.thigh));
  const shR = add(thR, [0, -H.thigh, 0], mb => { legMesh(mb, H.limbR * 1.05, H.limbR * 0.75, H.shin); mb.box(-0.045, -H.shin - 0.02, -0.04, 0.045, -H.shin + 0.04, 0.14, H.skin, 0.3); });
  const rig = new Rig(parts);
  rig.j = { hips, torso, head, jaw, armL, farmL, armR, farmR, thL, shL, thR, shR, eyes: eyeParts };
  rig.H = H;
  return rig;
}
function hand(mb, y, H) {
  mb.push().translate(0, y, 0);
  mb.box(-0.035, -0.07, -0.02, 0.035, 0, 0.025, H.skin, 0.2);
  for (let f = 0; f < 4; f++) { mb.push().translate(-0.026 + f * 0.017, -0.07, 0.005).rotX(0.25); mb.push().rotZ(Math.PI); mb.limb(0.007, 0.005, H.fingers * (f === 1 || f === 2 ? 1 : 0.85), 4, H.skin); mb.pop(); mb.pop(); }
  mb.pop();
}

/* ---- per-type builders ---- */
const RIGS = {};
function buildRigs() {
  RIGS.hollow = makeHumanoid({ hip: 0.92, torso: 0.6, headR: 0.125, limbR: 0.045, skin: TL.SKIN, cloth: TL.CLOTH, gown: true, fArm: 0.42, fingers: 0.15, eyes: [0.9, 0.8, 0.6, 1], sockets: true, gape: true, tatters: 12, strands: 5, seed: 11 });
  RIGS.crawler = makeHumanoid({ hip: 0.62, torso: 0.58, headR: 0.115, limbR: 0.036, skin: TL.SKIN, gown: false, uArm: 0.54, fArm: 0.58, thigh: 0.52, shin: 0.58, fingers: 0.18, eyes: [1.6, 1.3, 0.5, 1], sockets: true, gape: true, ribs: true, spine: true, strands: 16, seed: 22 });
  RIGS.wretch = makeHumanoid({ hip: 1.0, torso: 0.72, headR: 0.15, limbR: 0.08, torsoR: 0.28, skin: TL.WAXSKIN, cloth: TL.WAXSKIN, gown: false, shoulder: 0.32, hipW: 0.15, uArm: 0.36, fArm: 0.42, armAsym: 1.25, fingers: 0.1, eyes: null, neck: 0.02, gape: true, sockets: true, lumps: 16, drips: 14, seed: 33,
    headShape: (x, y, z) => 1 + 0.2 * Math.sin(x * 7 + y * 5) * (y < 0.2 ? 1 : 0.3) - (y > 0.5 ? 0.3 : 0) + (y < -0.4 ? 0.25 : 0) });
  RIGS.eater = makeHumanoid({ hip: 1.55, torso: 0.95, headR: 0.15, limbR: 0.045, torsoR: 0.16, skin: TL.CHAR, gown: false, shoulder: 0.24, hipW: 0.1, uArm: 0.8, fArm: 0.92, thigh: 0.78, shin: 0.8, fingers: 0.34, eyes: null, jaw: true, ribs: true, spine: true, neck: 0.18, seed: 44,
    headShape: (x, y, z) => 1 + (y > 0 ? y * 0.9 : 0) - (z > 0.6 && Math.abs(x) < 0.35 ? 0.2 : 0) });
  // Eater's mouth: a dark vertical gash with a faint ember glow deep inside
  { const E = RIGS.eater, H = E.H; E.j.mouth = E.add(E.j.head, [0, 0.12 + H.headR * 0.9, H.headR * 0.9], buildMesh(mb => { mb.box(-0.03, -0.12, 0, 0.03, 0.16, 0.03, TL.BLACKCLOTH, 0.3); }));
    E.j.maw = E.add(E.j.head, [0, 0.12 + H.headR * 0.9, H.headR * 0.88], buildMesh(mb => { mb.box(-0.012, -0.08, 0, 0.012, 0.1, 0.035, TL.EMBER, 0.3); }), { emis: [1.2, 0.3, 0.1, 1] }); }
  // Wretch's head wick
  { const Wr = RIGS.wretch, H = Wr.H; Wr.j.wick = Wr.add(Wr.j.head, [0, 0.04 + H.headR * 1.55, 0], buildMesh(mb => { mb.lathe([[0.012, 0], [0.01, 0.12]], 5, TL.BLACKCLOTH, 1); })); }
  // mourner: veiled, gliding
  RIGS.mourner = (() => {
    const parts = [];
    parts.push({ parent: -1, off: [0, 0, 0], mesh: buildMesh(mb => { mb.lathe([[0.5, 0], [0.42, 0.3], [0.3, 1.0], [0.22, 1.6], [0.2, 1.95], [0.08, 2.05], [0.001, 2.08]], 12, TL.BLACKCLOTH, 3, 1); }) });
    parts.push({ parent: 0, off: [0, 2.06, 0.02], mesh: buildMesh(mb => { mb.sphere(0.15, 0.2, 0.16, 10, 8, TL.BLACKCLOTH); mb.push().translate(0, -0.02, 0.1); mb.sphere(0.1, 0.13, 0.07, 8, 6, TL.WAX, (x, y, z) => 1 - (Math.abs(x) > 0.2 && Math.abs(x) < 0.6 && y > 0.1 && y < 0.45 ? 0.3 : 0)); mb.pop(); mb.push().translate(0, 0.12, -0.02); mb.lathe([[0.22, -0.4], [0.2, -0.1], [0.16, 0.1], [0.001, 0.15]], 10, TL.BLACKCLOTH, 2, 1); mb.pop(); }) });
    parts.push({ parent: 0, off: [-0.22, 1.5, 0.12], mesh: buildMesh(mb => { mb.push().rotZ(Math.PI); mb.limb(0.03, 0.022, 0.55, 5, TL.SKIN); mb.pop(); hand(mb, -0.55, { skin: TL.SKIN, fingers: 0.2 }); }) });
    parts.push({ parent: 0, off: [0.22, 1.5, 0.12], mesh: buildMesh(mb => { mb.push().rotZ(Math.PI); mb.limb(0.03, 0.022, 0.55, 5, TL.SKIN); mb.pop(); hand(mb, -0.55, { skin: TL.SKIN, fingers: 0.2 }); }) });
    const r = new Rig(parts); r.j = { body: 0, head: 1, armL: 2, armR: 3 }; return r;
  })();
  // bone choir: floating skull cluster
  RIGS.choir = (() => {
    const parts = [];
    parts.push({ parent: -1, off: [0, 1.5, 0], mesh: buildMesh(mb => { mb.sphere(0.22, 0.26, 0.22, 9, 7, TL.BLACKCLOTH, (x, y, z) => 1 + 0.2 * Math.sin(x * 9 + y * 7 + z * 5)); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mb.push().rotY(a).translate(0, -0.2, 0.12).rotX(0.4); mb.limb(0.012, 0.004, 0.6, 4, TL.BONE); mb.pop(); } }) });
    for (let k = 0; k < 5; k++) parts.push({ parent: 0, off: [0, 0, 0], mesh: buildMesh(mb => { PropGeo.skull(mb, 1.5); }) });
    for (let k = 0; k < 5; k++) parts.push({ parent: 1 + k, off: [0, 0, 0], mesh: buildMesh(mb => { for (const s of [-1, 1]) { mb.push().translate(s * 0.06, 0, 0.17); mb.sphere(0.018, 0.018, 0.01, 5, 3, TL.BLUEGLOW); mb.pop(); } }), emis: [0.6, 0.85, 1.6, 1] });
    const r = new Rig(parts); r.j = { core: 0 }; return r;
  })();
  // mimic reliquary
  RIGS.mimic = (() => {
    const parts = [];
    parts.push({ parent: -1, off: [0, 0, 0], mesh: Models.chestBase });
    parts.push({ parent: 0, off: [0, 0.55, -0.3], mesh: buildMesh(mb => { chestLid(mb, 0); for (let k = 0; k < 9; k++) { mb.push().translate(-0.4 + k * 0.1, 0.0, 0.58); mb.rotX(Math.PI); mb.lathe([[0.022, 0], [0.001, 0.09]], 5, TL.BONE, 1); mb.pop(); } }) });
    parts.push({ parent: 0, off: [0, 0.5, 0.1], mesh: buildMesh(mb => { for (let k = 0; k < 9; k++) { mb.push().translate(-0.4 + k * 0.1, 0.02, 0.18); mb.lathe([[0.022, 0], [0.001, 0.08]], 5, TL.BONE, 1); mb.pop(); } mb.push().translate(0, 0, -0.05).rotX(-1.2); mb.limb(0.08, 0.05, 0.55, 7, TL.FLESH); mb.pop(); }) });
    for (const s of [-1, 1]) parts.push({ parent: 1, off: [s * 0.2, 0.12, 0.42], mesh: buildMesh(mb => mb.sphere(0.035, 0.035, 0.02, 6, 4, TL.EYE)), emis: [1.5, 1.2, 0.5, 1], hide: true });
    const r = new Rig(parts); r.j = { base: 0, lid: 1, tongue: 2, eyeL: 3, eyeR: 4 }; return r;
  })();
  // merchant: a tall, hunched figure in a tattered robe with a pale mask for a face
  RIGS.merchant = (() => {
    const parts = [];
    const folds = (x, y, z) => 1 + 0.07 * Math.sin(Math.atan2(x, z) * 9) * (y < 0.3 ? 1 : 0.4) + (y < -0.85 ? 0.12 : 0);
    parts.push({ parent: -1, off: [0, 0, 0], mesh: buildMesh(mb => {
      mb.lathe([[0.44, 0], [0.4, 0.2], [0.33, 0.7], [0.29, 1.2], [0.31, 1.5], [0.25, 1.68], [0.1, 1.78], [0.001, 1.8]], 18, TL.BLACKCLOTH, 3, 1, false, false, 0, TAU, (a, y) => 1 + 0.09 * Math.sin(a * 9 + y * 2) * Math.max(0, 1 - y / 1.6) + (y < 0.05 ? 0.06 * Math.sin(a * 23) : 0));
      const r = new RNG(9); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + r.range(-0.15, 0.15), len = r.range(0.15, 0.35), w = r.range(0.07, 0.12); mb.push().translate(Math.sin(a) * 0.4, 0.12, Math.cos(a) * 0.35).rotY(a).rotX(-0.1); mb.plane2([-w / 2, -len, 0], [w / 2, -len * 0.8, 0], [w / 2, 0.05, 0], [-w / 2, 0.05, 0], TL.BLACKCLOTH, [0, 0, 0.5, len]); mb.pop(); }
      mb.push().translate(0, 1.72, -0.02); mb.sphere(0.3, 0.16, 0.24, 10, 6, TL.BLACKCLOTH); mb.pop();
      mb.push().translate(-0.38, 0.1, -0.12); PropGeo.sack(mb, new RNG(4)); mb.pop();
      mb.push().translate(-0.2, 1.1, 0.26).rotX(-0.9); mb.limb(0.045, 0.035, 0.35, 6, TL.BLACKCLOTH); mb.pop();
      mb.push().translate(-0.2, 1.1, 0.26).rotX(-0.9).translate(0, 0.35, 0); mb.sphere(0.035, 0.05, 0.03, 6, 4, TL.WAX); for (let f = 0; f < 4; f++) { mb.push().translate(-0.02 + f * 0.013, 0.04, 0.01).rotX(0.4); mb.limb(0.006, 0.004, 0.09, 4, TL.WAX); mb.pop(); } mb.pop();
    }) });
    parts.push({ parent: 0, off: [0, 1.8, 0.08], mesh: buildMesh(mb => {
      mb.sphere(0.2, 0.26, 0.22, 12, 9, TL.BLACKCLOTH, (x, y, z) => (z > 0.45 && Math.abs(x) < 0.62 && y < 0.55 && y > -0.75) ? 0.55 : 1 + (y > 0.6 ? 0.18 : 0));
      mb.push().translate(0, 0.02, 0.07); mb.sphere(0.1, 0.15, 0.07, 10, 8, TL.WAX, (x, y, z) => 1 - (Math.abs(x) > 0.25 && Math.abs(x) < 0.65 && y > 0.1 && y < 0.4 && z > 0.3 ? 0.35 : 0) - (Math.abs(x) < 0.3 && y > -0.55 && y < -0.35 && z > 0.3 ? 0.2 : 0)); mb.pop();
      for (const sx of [-1, 1]) { mb.push().translate(sx * 0.035, 0.04, 0.13); mb.sphere(0.015, 0.012, 0.01, 5, 3, TL.BLACKCLOTH); mb.pop(); }
    }) });
    parts.push({ parent: 0, off: [0.3, 1.25, 0.22], mesh: buildMesh(mb => { mb.push().rotZ(Math.PI); mb.limb(0.045, 0.035, 0.28, 6, TL.BLACKCLOTH); mb.pop(); mb.box(-0.004, -0.62, -0.004, 0.004, -0.28, 0.004, TL.IRON, 1); mb.push().translate(0, -0.84, 0); lanternModel(mb); mb.pop(); mb.push().translate(0, -0.3, 0); mb.sphere(0.035, 0.045, 0.03, 6, 4, TL.WAX); mb.pop(); }) });
    parts.push({ parent: 2, off: [0, -0.75, 0], mesh: buildMesh(mb => mb.lathe([[0.02, 0], [0.028, 0.06], [0.001, 0.13]], 6, TL.GLOW, 1)), emis: [2.2, 1.6, 0.8, 1] });
    const r = new Rig(parts); r.j = { body: 0, head: 1, arm: 2 }; return r;
  })();
  // the boss: Mother Tallow
  RIGS.boss = (() => {
    const parts = [];
    parts.push({ parent: -1, off: [0, 0, 0], mesh: buildMesh(mb => {
      mb.lathe([[2.2, 0], [2.1, 0.6], [1.7, 1.4], [1.3, 2.2], [1.0, 2.9], [0.8, 3.3]], 16, TL.WAXSKIN, 4, 0.5);
      const r = new RNG(77); for (let k = 0; k < 26; k++) { const a = r.range(0, TAU), y = r.range(0.2, 2.9), rr = 2.1 - y * 0.42; mb.push().translate(Math.sin(a) * rr, y, Math.cos(a) * rr); mb.sphere(r.range(0.18, 0.4), r.range(0.3, 0.7), r.range(0.18, 0.4), 7, 5, r.chance(0.3) ? TL.FLESH : TL.WAXSKIN); mb.pop(); }
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.3; mb.push().translate(Math.sin(a) * 1.9, 0.5 + (k % 2) * 0.4, Math.cos(a) * 1.9); mb.rotZ(r.range(-0.3, 0.3)); mb.lathe([[0.12, 0], [0.11, 0.8], [0.004, 0.84]], 7, TL.WAX, 1); mb.pop(); }
      // faces pressed into the wax
      for (let k = 0; k < 6; k++) { const a = r.range(0, TAU), y = r.range(0.6, 2.4), rr = 2.2 - y * 0.42; mb.push().translate(Math.sin(a) * rr, y, Math.cos(a) * rr).rotY(a); mb.sphere(0.16, 0.2, 0.08, 8, 6, TL.WAXSKIN); mb.push().translate(-0.05, 0.04, 0.07); mb.sphere(0.03, 0.03, 0.02, 5, 3, TL.BLACKCLOTH); mb.pop(); mb.push().translate(0.05, 0.04, 0.07); mb.sphere(0.03, 0.03, 0.02, 5, 3, TL.BLACKCLOTH); mb.pop(); mb.push().translate(0, -0.08, 0.07); mb.sphere(0.035, 0.05, 0.02, 5, 3, TL.BLACKCLOTH); mb.pop(); mb.pop(); }
    }) });
    parts.push({ parent: 0, off: [0, 3.2, 0], mesh: buildMesh(mb => { mb.lathe([[0.8, 0], [0.9, 0.6], [0.85, 1.3], [0.5, 1.8], [0.2, 2.0]], 12, TL.WAXSKIN, 3, 1); for (let k = 0; k < 8; k++) { mb.push().translate(Math.sin(k) * 0.7, 0.3 + k * 0.18, Math.cos(k) * 0.7); mb.sphere(0.12, 0.3, 0.12, 6, 5, TL.WAXSKIN); mb.pop(); } }) });
    parts.push({ parent: 1, off: [0, 2.0, 0.1], mesh: buildMesh(mb => {
      mb.sphere(0.55, 0.7, 0.5, 12, 10, TL.WAXSKIN, (x, y, z) => 1 + 0.1 * Math.sin(y * 9) - (z > 0.5 && Math.abs(x) < 0.3 && y < 0 && y > -0.6 ? 0.25 : 0));
      mb.push().translate(0, -0.25, 0.42); mb.sphere(0.2, 0.28, 0.1, 8, 6, TL.BLACKCLOTH); mb.pop();
      for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.22; mb.push().translate(Math.sin(a) * 0.45, 0.45 + Math.cos(a * 2) * 0.1, Math.cos(a) * 0.3); mb.lathe([[0.05, 0], [0.045, 0.4 + (k % 3) * 0.12], [0.003, 0.45 + (k % 3) * 0.12]], 6, TL.WAX, 1); mb.pop(); }
    }) });
    for (const s of [-1, 1]) {
      parts.push({ parent: 1, off: [s * 0.95, 1.5, 0], mesh: buildMesh(mb => { mb.push().rotZ(Math.PI); mb.limb(0.28, 0.22, 2.0, 9, TL.WAXSKIN); mb.pop(); }) });
      parts.push({ parent: parts.length - 1, off: [0, -2.0, 0], mesh: buildMesh(mb => { mb.push().rotZ(Math.PI); mb.limb(0.22, 0.2, 2.1, 9, TL.WAXSKIN); mb.pop(); mb.push().translate(0, -2.2, 0); mb.sphere(0.4, 0.3, 0.45, 8, 6, TL.WAXSKIN); for (let f = 0; f < 4; f++) { mb.push().translate(-0.25 + f * 0.17, -0.1, 0.3).rotX(-0.6); mb.push().rotZ(Math.PI); mb.limb(0.06, 0.04, 0.6, 5, TL.WAXSKIN); mb.pop(); mb.pop(); } mb.pop(); }) });
    }
    // glowing eyes (many)
    parts.push({ parent: 2, off: [0, 0, 0], mesh: buildMesh(mb => { const r = new RNG(5); for (let k = 0; k < 7; k++) { mb.push().translate(r.range(-0.35, 0.35), r.range(0.0, 0.4), 0.46); mb.sphere(0.05, 0.035, 0.02, 6, 4, TL.EYE); mb.pop(); } }), emis: [2.0, 1.3, 0.5, 1] });
    const r = new Rig(parts); r.j = { base: 0, torso: 1, head: 2, armL: 3, farmL: 4, armR: 5, farmR: 6, eyes: 7 }; return r;
  })();
}

/* ---- interactables ---- */
function chestLid(mb, tier) {
  mb.push().translate(0, 0, 0.3);
  mb.push().rotZ(Math.PI / 2); mb.lathe([[0.3, -0.5], [0.3, 0.5]], 8, tier === 2 ? TL.COFFIN : TL.CRATE, 1, 1, true, true, 0, Math.PI); mb.pop();
  mb.pop();
}
function lanternModel(mb, glass = true) {
  mb.lathe([[0.07, 0], [0.075, 0.02], [0.06, 0.03]], 8, TL.BRASS, 1, 1, true, false);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + Math.PI / 4; mb.box(Math.sin(a) * 0.055 - 0.006, 0.02, Math.cos(a) * 0.055 - 0.006, Math.sin(a) * 0.055 + 0.006, 0.19, Math.cos(a) * 0.055 + 0.006, TL.IRON, 1); }
  mb.push().translate(0, 0.19, 0); mb.lathe([[0.075, 0], [0.06, 0.04], [0.02, 0.08], [0.012, 0.1]], 8, TL.BRASS, 1, 1, true, false); mb.pop();
  mb.push().translate(0, 0.3, 0).rotX(Math.PI / 2); mb.lathe([[0.05, -0.006], [0.056, 0], [0.05, 0.006], [0.044, 0]], 10, TL.IRON, 2, 1, false, false, 0, Math.PI); mb.pop();
  mb.push().translate(0, 0.03, 0); mb.lathe([[0.02, 0], [0.02, 0.06]], 6, TL.WAX, 1, 1, false, true); mb.pop();
}
function buildInteractModels() {
  Models.doorPanel = buildMesh(mb => { mb.box(0, 0, -0.045, 1.44, 2.33, 0.045, TL.DOOR, 1.44); mb.push().translate(1.2, 1.05, 0.06).rotX(Math.PI / 2); mb.lathe([[0.05, -0.008], [0.058, 0], [0.05, 0.008], [0.042, 0]], 10, TL.IRON, 2); mb.pop(); mb.push().translate(1.2, 1.05, -0.06).rotX(Math.PI / 2); mb.lathe([[0.05, -0.008], [0.058, 0], [0.05, 0.008], [0.042, 0]], 10, TL.IRON, 2); mb.pop(); });
  Models.gate = buildMesh(mb => { mb.plane2([-1.25, 0, 0], [1.25, 0, 0], [1.25, 2.7, 0], [-1.25, 2.7, 0], TL.BARS, [0, 0, 2.5, 2.7]); mb.box(-1.25, 2.6, -0.05, 1.25, 2.72, 0.05, TL.IRON, 1); mb.box(-1.25, 0, -0.05, 1.25, 0.08, 0.05, TL.IRON, 1); mb.box(-0.12, 1.1, 0.03, 0.12, 1.4, 0.08, TL.IRON, 1); });
  Models.chestBase = buildMesh(mb => { mb.box(-0.5, 0, -0.3, 0.5, 0.55, 0.3, TL.CRATE, 0.6); for (const x of [-0.35, 0.35]) mb.box(x - 0.04, 0, -0.31, x + 0.04, 0.56, 0.31, TL.IRON, 0.5); mb.box(-0.06, 0.38, 0.3, 0.06, 0.52, 0.33, TL.BRASS, 0.3); });
  Models.chestLid = buildMesh(mb => { chestLid(mb, 0); for (const x of [-0.35, 0.35]) { mb.push().translate(x, 0, 0.3).rotZ(Math.PI / 2); mb.lathe([[0.31, -0.04], [0.31, 0.04]], 8, TL.IRON, 1, 1, true, true, 0, Math.PI); mb.pop(); } });
  Models.vaultBase = buildMesh(mb => { mb.box(-0.55, 0, -0.33, 0.55, 0.6, 0.33, TL.COFFIN, 0.6); for (const x of [-0.42, 0, 0.42]) mb.box(x - 0.04, 0, -0.34, x + 0.04, 0.61, 0.34, TL.BRASS, 0.5); mb.box(-0.08, 0.4, 0.33, 0.08, 0.56, 0.36, TL.BRASS, 0.3); });
  Models.vaultLid = buildMesh(mb => { chestLid(mb, 2); });
  Models.corpse = [0, 1, 2].map(v => buildMesh(mb => {
    const r = new RNG(v * 31 + 7); const L = r.pick([TL.ROBE, TL.CLOTH, TL.BLACKCLOTH]);
    mb.push().translate(0, 0.12, 0).rotX(Math.PI / 2); mb.lathe([[0.16, 0], [0.19, 0.25], [0.18, 0.5], [0.1, 0.62]], 8, L, 1, 1, true, true); mb.pop();
    mb.push().translate(0, 0.12, -0.72).rotY(r.range(-0.4, 0.4)); mb.sphere(0.11, 0.11, 0.13, 8, 6, TL.SKIN); mb.pop();
    for (const s of [-1, 1]) { mb.push().translate(s * 0.2, 0.08, -0.45).rotY(s * r.range(0.2, 1.2)).rotX(Math.PI / 2); mb.limb(0.045, 0.035, 0.6, 5, TL.SKIN); mb.pop(); }
    for (const s of [-1, 1]) { mb.push().translate(s * 0.1, 0.09, 0.05).rotY(s * r.range(0, 0.3)).rotX(-Math.PI / 2); mb.limb(0.055, 0.045, 0.85, 5, L); mb.pop(); }
    mb.box(-0.5, 0.005, -0.9, 0.5, 0.006, 0.8, TL.BLOOD, 1.7);
  }));
  Models.shrine = buildMesh(mb => {
    mb.box(-0.5, 0, -0.35, 0.5, 0.9, 0.35, TL.STONE, 1); mb.box(-0.56, 0.9, -0.4, 0.56, 1.0, 0.4, TL.STONE, 1);
    mb.push().translate(0, 1.0, -0.1); mb.lathe([[0.22, 0], [0.24, 0.4], [0.18, 0.9], [0.1, 1.05], [0.13, 1.15], [0.1, 1.3], [0.001, 1.34]], 10, TL.STONE, 2, 1); mb.pop();
    mb.push().translate(0, 1.0, 0.18); mb.lathe([[0.02, 0], [0.16, 0.05], [0.18, 0.1]], 10, TL.BRASS, 1, 1, true, false); mb.pop();
    for (const x of [-0.4, 0.4]) PropGeo.candle(mb, x, 1.0, 0.2, 0.25, 0.035);
  });
  Models.bowlGlow = buildMesh(mb => { mb.push().translate(0, 1.09, 0.18); mb._cap(0.16, 0, 10, TL.GLOW, 1); mb.pop(); });
  Models.trapOpen = buildMesh(mb => { mb.lathe([[0.3, 0], [0.31, 0.03], [0.3, 0.05]], 12, TL.IRON, 2, 1, true, true); for (const s of [-1, 1]) { mb.push().translate(s * 0.28, 0.04, 0); mb.rotZ(s * 1.35); for (let k = -3; k <= 3; k++) { mb.push().translate(0, 0, k * 0.07); mb.lathe([[0.02, 0], [0.001, 0.07]], 4, TL.STEEL, 1); mb.pop(); } mb.box(-0.01, 0, -0.26, 0.01, 0.03, 0.26, TL.IRON, 1); mb.pop(); } mb.box(-0.06, 0.04, -0.06, 0.06, 0.06, 0.06, TL.BRASS, 0.3); });
  Models.trapShut = buildMesh(mb => { mb.lathe([[0.3, 0], [0.31, 0.03], [0.3, 0.05]], 12, TL.IRON, 2, 1, true, true); for (const s of [-1, 1]) { mb.push().translate(s * 0.03, 0.04, 0).rotZ(s * 0.15); mb.box(-0.01, 0, -0.26, 0.01, 0.28, 0.26, TL.IRON, 1); for (let k = -3; k <= 3; k++) { mb.push().translate(0, 0.27, k * 0.07).rotZ(-s * 1.6); mb.lathe([[0.02, 0], [0.001, 0.06]], 4, TL.STEEL, 1); mb.pop(); } mb.pop(); } });
  Models.brazierFlameBase = null;
  Models.votive = buildMesh(mb => { mb.lathe([[0.06, 0], [0.07, 0.02], [0.06, 0.04]], 8, TL.BRASS, 1, 1, true, true); PropGeo.candle(mb, 0, 0.04, 0, 0.18, 0.035); });
  Models.flameGeo = buildMesh(mb => mb.lathe([[0.001, 0], [0.018, 0.015], [0.022, 0.035], [0.012, 0.06], [0.001, 0.085]], 7, TL.GLOW, 1));
}

/* ---- item pickup models ---- */
function buildItemModels() {
  const M = Models.items = {};
  const bottle = (L, cork = true) => buildMesh(mb => { mb.lathe([[0.05, 0], [0.065, 0.02], [0.065, 0.12], [0.03, 0.17], [0.022, 0.22], [0.026, 0.23]], 9, L, 1, 2, true, true); if (cork) { mb.push().translate(0, 0.23, 0); mb.cyl(0.02, 0.018, 0, 0.03, 6, TL.WOOD); mb.pop(); } });
  M.tonic = bottle(TL.CLOTHRED); M.laudanum = bottle(TL.BLUEGLOW); M.smelling = bottle(TL.PAPER);
  M.oil = buildMesh(mb => { mb.lathe([[0.08, 0], [0.09, 0.02], [0.09, 0.16], [0.05, 0.2], [0.02, 0.22], [0.02, 0.25]], 10, TL.BRASS, 1, 1, true, true); mb.push().translate(0, 0.18, 0.06).rotX(-0.8); mb.cyl(0.012, 0.008, 0, 0.1, 5, TL.BRASS); mb.pop(); });
  M.bandage = buildMesh(mb => { mb.push().rotZ(Math.PI / 2).translate(0, -0.07, 0); mb.cyl(0.05, 0.05, 0, 0.14, 10, TL.CLOTH); mb.pop(); });
  M.firebomb = buildMesh(mb => { mb.lathe([[0.06, 0], [0.075, 0.05], [0.07, 0.12], [0.03, 0.17], [0.025, 0.2]], 9, TL.WAX, 1, 1, true, true); mb.push().translate(0, 0.2, 0); mb.limb(0.012, 0.01, 0.08, 4, TL.CLOTH); mb.pop(); });
  M.salt = buildMesh(mb => { mb.sphere(0.08, 0.07, 0.08, 8, 6, TL.CLOTH, (x, y, z) => y > 0.6 ? 0.4 : 1); mb.push().translate(0, 0.06, 0); mb.cyl(0.02, 0.03, 0, 0.05, 6, TL.CLOTHRED); mb.pop(); });
  M.rattle = buildMesh(mb => { mb.push().rotZ(1.2); mb.limb(0.015, 0.012, 0.25, 5, TL.BONE); mb.pop(); PropGeo.skull(mb, 0.5); });
  M.shot = buildMesh(mb => { mb.sphere(0.07, 0.06, 0.07, 8, 6, TL.LEATHER, (x, y, z) => y > 0.7 ? 0.5 : 1); });
  M.coins = buildMesh(mb => { const r = new RNG(3); for (let k = 0; k < 6; k++) { mb.push().translate(r.range(-0.06, 0.06), k * 0.012, r.range(-0.06, 0.06)); mb.cyl(0.03, 0.03, 0, 0.01, 8, TL.BRASS); mb.pop(); } });
  M.key = buildMesh(mb => { mb.push().rotX(Math.PI / 2); mb.lathe([[0.035, -0.006], [0.042, 0], [0.035, 0.006], [0.028, 0]], 10, TL.BRASS, 1); mb.pop(); mb.box(-0.008, -0.005, 0.04, 0.008, 0.005, 0.2, TL.BRASS, 0.3); mb.box(0.008, -0.005, 0.15, 0.04, 0.005, 0.17, TL.BRASS, 0.3); mb.box(0.008, -0.005, 0.18, 0.035, 0.005, 0.2, TL.BRASS, 0.3); });
  M.ironKey = M.key;
  M.note = buildMesh(mb => { mb.quad([-0.12, 0.005, 0.16], [0.12, 0.005, 0.16], [0.12, 0.005, -0.16], [-0.12, 0.005, -0.16], TL.PAPER, [0, 0, 1, 1]); mb.quad([0.12, 0.004, 0.16], [-0.12, 0.004, 0.16], [-0.12, 0.004, -0.16], [0.12, 0.004, -0.16], TL.PAPER, [0, 0, 1, 1]); });
  M.relic = buildMesh(mb => { mb.lathe([[0.001, 0], [0.05, 0.02], [0.06, 0.06], [0.04, 0.1], [0.05, 0.14], [0.001, 0.18]], 8, TL.BRASS, 1, 1); mb.push().translate(0, 0.09, 0); mb.sphere(0.03, 0.03, 0.03, 6, 4, TL.GLOW); mb.pop(); });
  M.votive = Models.votive;
  M.wickCandle = Models.votive;
}

/* ---- weapons (viewmodel + pickup) — grip at origin, business end toward +y ---- */
function buildWeaponModels() {
  const W = Models.weapons = {};
  W.knife = buildMesh(mb => { mb.push().translate(0, -0.08, 0); mb.limb(0.018, 0.016, 0.12, 6, TL.LEATHER, false); mb.pop(); mb.box(-0.03, 0.035, -0.012, 0.03, 0.05, 0.012, TL.IRON, 0.2); mb.push().translate(0, 0.05, 0); mb.prism([[-0.018, -0.004], [0.02, -0.004], [0.022, 0.004], [-0.018, 0.004]], 0, 0.2, TL.STEEL, 0.3); mb.pop(); mb.push().translate(0, 0.25, 0); mb.prism([[-0.018, -0.003], [0.022, -0.003], [0.022, 0.003], [-0.018, 0.003]], 0, 0.001, TL.STEEL, 0.3); mb.pop(); mb.push().translate(0.002, 0.25, 0).rotZ(0.6); mb.box(-0.002, -0.04, -0.003, 0.02, 0.0, 0.003, TL.STEEL, 0.3); mb.pop(); });
  W.cudgel = buildMesh(mb => { mb.push().translate(0, -0.12, 0); mb.limb(0.022, 0.024, 0.5, 7, TL.WOOD, false); mb.pop(); mb.push().translate(0, 0.33, 0); mb.lathe([[0.03, 0], [0.055, 0.04], [0.06, 0.12], [0.045, 0.17], [0.001, 0.18]], 9, TL.IRON, 1); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mb.push().translate(Math.sin(a) * 0.058, 0.09, Math.cos(a) * 0.058); mb.sphere(0.014, 0.014, 0.014, 5, 3, TL.STEEL); mb.pop(); } mb.pop(); mb.push().translate(0, -0.1, 0); mb.cyl(0.026, 0.026, 0, 0.12, 7, TL.LEATHER, 1, false); mb.pop(); });
  W.cleaver = buildMesh(mb => { mb.push().translate(0, -0.08, 0); mb.limb(0.02, 0.018, 0.16, 6, TL.WOOD, false); mb.pop(); mb.box(-0.02, 0.07, -0.006, 0.13, 0.3, 0.006, TL.STEEL, 0.4); mb.box(0.1, 0.07, -0.007, 0.132, 0.3, 0.007, TL.STEEL, 0.4); mb.push().translate(0.08, 0.26, 0).rotX(Math.PI / 2); mb.cyl(0.012, 0.012, -0.008, 0.008, 8, TL.IRON); mb.pop(); });
  W.staff = buildMesh(mb => { mb.push().translate(0, -0.45, 0); mb.limb(0.02, 0.022, 1.45, 7, TL.WOOD, false); mb.pop(); mb.push().translate(0, 0.98, 0); mb.lathe([[0.024, 0], [0.035, 0.03], [0.03, 0.08], [0.001, 0.12]], 8, TL.IRON, 1); mb.pop(); mb.push().translate(0, 0.3, 0); mb.cyl(0.026, 0.026, 0, 0.1, 7, TL.CLOTHRED, 1, false); mb.pop(); });
  W.sickle = buildMesh(mb => { mb.push().translate(0, -0.1, 0); mb.limb(0.018, 0.017, 0.2, 6, TL.LEATHER, false); mb.pop(); for (let k = 0; k < 9; k++) { const a = k / 8 * 2.4; const x = Math.sin(a) * 0.12 - 0.0, y = 0.1 + (1 - Math.cos(a)) * -0.02 + Math.cos(a) * 0.12 * 0 + k * 0.02; mb.push().translate(Math.sin(a) * 0.13, 0.1 + Math.sin(a * 0.9) * 0.1 + (1 - Math.cos(a)) * 0.05, 0).rotZ(-a); mb.box(-0.012, 0, -0.004, 0.012, 0.045, 0.004, TL.STEEL, 0.2); mb.pop(); } });
  W.censer = buildMesh(mb => { mb.push().translate(0, -0.1, 0); mb.limb(0.02, 0.02, 0.35, 6, TL.WOOD, false); mb.pop(); mb.box(-0.004, 0.25, -0.004, 0.004, 0.45, 0.004, TL.IRON, 1); mb.push().translate(0, 0.5, 0); mb.lathe([[0.001, -0.06], [0.06, -0.04], [0.075, 0.0], [0.06, 0.05], [0.02, 0.08]], 9, TL.BRASS, 1); mb.pop(); mb.push().translate(0, 0.5, 0); mb.sphere(0.055, 0.03, 0.055, 7, 4, TL.EMBER); mb.pop(); });
  W.axe = buildMesh(mb => { mb.push().translate(0, -0.2, 0); mb.limb(0.022, 0.024, 0.75, 7, TL.WOOD, false); mb.pop(); mb.push().translate(0, 0.45, 0); mb.prism([[-0.03, -0.012], [0.03, -0.012], [0.19, -0.004], [0.19, 0.004], [0.03, 0.012], [-0.03, 0.012]], -0.05, 0.08, TL.STEEL, 0.3); mb.box(0.17, -0.1, -0.005, 0.2, 0.12, 0.005, TL.STEEL, 0.3); mb.pop(); });
  W.pistol = buildMesh(mb => { mb.push().translate(0, 0, 0).rotX(-0.35); mb.box(-0.018, -0.12, -0.03, 0.018, 0.0, 0.025, TL.WOOD, 0.3); mb.pop(); mb.box(-0.02, 0.0, -0.06, 0.02, 0.05, 0.05, TL.WOOD, 0.3); mb.push().translate(0, 0.03, 0.02).rotX(-Math.PI / 2); mb.cyl(0.016, 0.014, 0, 0.36, 8, TL.IRON, 2); mb.pop(); mb.box(0.018, 0.02, -0.03, 0.03, 0.07, 0.03, TL.STEEL, 0.2); mb.push().translate(0.024, 0.07, -0.02).rotX(0.5); mb.box(-0.004, 0, -0.004, 0.004, 0.04, 0.004, TL.STEEL, 0.2); mb.pop(); mb.box(-0.004, -0.04, -0.02, 0.004, 0.0, 0.0, TL.IRON, 0.2); });
  W.blunderbuss = buildMesh(mb => { mb.push().rotX(-0.35); mb.box(-0.02, -0.13, -0.03, 0.02, 0.0, 0.03, TL.WOOD, 0.3); mb.pop(); mb.box(-0.024, 0.0, -0.1, 0.024, 0.055, 0.1, TL.WOOD, 0.3); mb.push().translate(0, 0.035, 0.05).rotX(-Math.PI / 2); mb.lathe([[0.02, 0], [0.018, 0.25], [0.03, 0.4], [0.05, 0.46], [0.045, 0.47]], 9, TL.BRASS, 2); mb.pop(); mb.box(0.02, 0.02, -0.05, 0.034, 0.07, 0.02, TL.STEEL, 0.2); });
  // first-person hands & sleeves (camera space)
  const fist = (mb, left) => {
    mb.push(); mb.sphere(0.042, 0.05, 0.036, 8, 6, TL.HANDSKIN); mb.pop();
    for (let f = 0; f < 4; f++) { mb.push().translate(left ? 0.012 : -0.012, 0.03 - f * 0.021, -0.022).rotZ(Math.PI / 2 * (left ? -1 : 1)); mb.limb(0.012, 0.011, 0.05, 5, TL.HANDSKIN); mb.pop(); }
    mb.push().translate(left ? -0.03 : 0.03, 0.02, -0.02).rotZ(left ? 0.6 : -0.6); mb.limb(0.013, 0.011, 0.045, 5, TL.HANDSKIN); mb.pop();
  };
  Models.handR = buildMesh(mb => { fist(mb, false); mb.push().translate(0.01, -0.02, 0.02).rotX(2.69).rotZ(-0.16); mb.limb(0.03, 0.034, 0.08, 8, TL.HANDSKIN, false); mb.translate(0, 0.06, 0); mb.limb(0.038, 0.046, 0.3, 8, TL.BLACKCLOTH, false); mb.pop(); });
  Models.handL = buildMesh(mb => { fist(mb, true); mb.push().translate(-0.01, -0.01, 0.02).rotX(2.1).rotZ(0.79); mb.limb(0.03, 0.034, 0.08, 8, TL.HANDSKIN, false); mb.translate(0, 0.06, 0); mb.limb(0.038, 0.046, 0.32, 8, TL.BLACKCLOTH, false); mb.pop(); });
  Models.lantern = buildMesh(mb => lanternModel(mb));
  Models.lanternGlass = buildMesh(mb => { for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mb.push().rotY(a); mb.quad([-0.036, 0.03, 0.05], [0.036, 0.03, 0.05], [0.036, 0.185, 0.05], [-0.036, 0.185, 0.05], TL.GLOW, [0, 0, 1, 1]); mb.pop(); } });
}


export { Models, RIGS, Rig, buildMesh, buildRigs, buildInteractModels, buildItemModels, buildWeaponModels };
