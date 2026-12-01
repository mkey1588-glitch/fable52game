// Hero: the fal (Meshy) rigged character posed procedurally on a thin ivory board.
// Poses are model-space deltas per bone, so they do not depend on the rig's local axes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { makeHeroMaterial, makeBoardMaterial, addInk, heroUniforms, setupHands, setupArmTwist } from './toon.js';

// One decode per body: every surfer who wears it gets a copy of the same model (shared mesh and painting, her own
// skeleton). Loading the file again for each surfer of a crowded lake made some of them come out unpainted.
const BODIES = new Map(), CLIPS = new Map(), BOARDS = new Map();
function body(url) {
  let p = BODIES.get(url);
  if (!p) { p = new GLTFLoader().loadAsync(url).then(g => { g.scene.traverse(o => { if (o.isSkinnedMesh) dropStrays(o); }); return g.scene; }); p.catch(() => BODIES.delete(url)); BODIES.set(url, p); }
  return p.then(sc => cloneSkinned(sc));
}

const D = THREE.MathUtils.degToRad;

// ---- The arms. Each arm is given two directions, in a frame that turns with her chest but stays level (x: the left of
// her chest; y: up; z: where her chest faces): where the upper arm points and where the forearm points. The bones are turned straight
// from them: the elbow is a hinge that only folds the way an elbow folds, the palm turns toward the water by a turn of
// the forearm about itself (spread along the forearm in the shader, as on a real arm). Nothing is solved backward from
// a hand position, so nothing flips or wrings.
//                 left arm, the front one: [upper arm, forearm]       right arm, the back one: [upper arm, forearm]
const ARMS = {
  stand:  [[[0.30, -0.95, 0.06], [0.18, -0.84, 0.51]],   [[-0.30, -0.95, 0.06], [-0.18, -0.84, 0.51]]],   // loose by her sides, elbows soft
  crouch: [[[0.66, -0.42, 0.62], [0.18, 0.26, 0.95]],    [[-0.72, -0.52, 0.45], [-0.02, 0.00, 1.00]]],   // surf stance: both arms in front of her, forearms folded
  arch:   [[[0.74, -0.62, -0.20], [0.78, -0.50, 0.30]],  [[-0.74, -0.62, -0.20], [-0.78, -0.50, 0.30]]],  // soul arch: open low and wide
  open:   [[[0.62, 0.50, 0.35], [0.38, 0.86, 0.34]],     [[-0.82, -0.40, 0.22], [-0.78, -0.10, 0.60]]],   // in the air: front arm to the sky, back arm open for balance
  grab:   [[[0.75, 0.45, 0.20], [0.55, 0.76, 0.34]],     [[-0.25, -0.85, 0.45], [-0.10, -0.85, 0.52]]],   // her right hand goes down to the rail
  tuck:   [[[0.58, -0.50, 0.62], [0.40, 0.02, 0.92]],    [[-0.62, -0.50, 0.58], [-0.40, 0.02, 0.92]]],    // knees up: both arms forward, level
  carveL: [[[0.70, -0.30, 0.62], [0.52, 0.16, 0.84]],    [[-0.72, -0.66, 0.10], [-0.58, -0.56, 0.59]]],   // backside carve: the back hand trails low, the front arm lifts a little
  carveR: [[[0.50, -0.78, 0.38], [0.44, -0.56, 0.70]],   [[-0.80, -0.25, 0.42], [-0.62, 0.20, 0.76]]],    // frontside carve: the front hand goes down to the water, the back arm rises
  hit:    [[[0.82, 0.22, 0.30], [0.60, 0.66, 0.44]],     [[-0.82, 0.22, 0.30], [-0.60, 0.66, 0.44]]],     // bumped: both arms up and wide to keep her balance
  win:    [[[0.56, 0.62, 0.36], [0.30, 0.90, 0.30]],     [[-0.56, 0.62, 0.36], [-0.30, 0.90, 0.30]]],     // she bumped someone: arms to the sky
};
const ARMV = Object.fromEntries(Object.entries(ARMS).map(([n, a]) => [n, a.map(s => s.map(v => new THREE.Vector3().fromArray(v).normalize()))]));
const BASE = ['stand', 'crouch', 'arch', 'open', 'grab', 'tuck'];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _f = new THREE.Vector3(), _g = new THREE.Vector3(), _h = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _q4 = new THREE.Quaternion();
// distance from p to the segment a-b (the nearest point is left in _h)
function segDist(p, a, b) { _g.copy(b).sub(a); const l2 = _g.lengthSq(), t = l2 > 1e-9 ? THREE.MathUtils.clamp(_h.copy(p).sub(a).dot(_g) / l2, 0, 1) : 0; _h.copy(a).addScaledVector(_g, t); return _h.distanceTo(p); }
// a point is pushed out of her body (rounded segments [from, to, radius]) to the nearest free place; true if it moved
function pushOut(p, caps, m, k) { let moved = false;
  for (let it = 0; it < 2; it++) for (const [a, b, r] of caps) { const d = segDist(p, a, b), need = (r + m) * k; if (d < need && d > 1e-5) { p.addScaledVector(_g.copy(p).sub(_h).normalize(), need - d); moved = true; } }
  return moved; }
// a soft follow: p goes to the target like a damped spring (never a snap, never an overshoot that rings)
function follow(p, v, target, om, dt) { v.addScaledVector(_g.copy(target).sub(p), om * om * dt).multiplyScalar(1 / (1 + 2 * om * dt)); p.addScaledVector(v, dt); }
const wrapPi = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

// model frame: character faces +Z, her left is +X, up +Y
// each entry: bone -> [axisX, axisY, axisZ] euler (deg) applied in model space, after the parents
export const POSES = {
  // standing on the board, calm: arms hang loose by the sides, weight on the back foot, head toward the horizon
  stand: {
    LeftUpLeg: [-4, 0, 9], RightUpLeg: [4, 0, -7], LeftLeg: [8, 0, 0], RightLeg: [4, 0, 0], LeftFoot: [-4, 0, -9], RightFoot: [-6, 0, 7],
    Spine: [0, 10, -2], Spine01: [2, 10, 0], Head: [-4, 42, 0],
  },
  // surf stance (as in the video): knees bent toward the nose, torso turned toward the nose, front arm low and
  // forward, back arm loose near the hip
  crouch: {
    LeftUpLeg: [-38, 18, 14], RightUpLeg: [-34, 26, -12], LeftLeg: [64, 0, 0], RightLeg: [72, 0, 0],
    LeftFoot: [-26, -18, -14], RightFoot: [-38, -26, 12],
    Spine: [14, 22, 0], Spine01: [6, 12, 0], Spine02: [2, 6, 0], Head: [-6, 30, 0],
  },
  // backside carve (turning toward her back): leans back, the back hand trails low behind toward the water
  carveL: { Spine: [-4, 6, 6], Spine01: [-6, 4, 4], Head: [0, 50, 4],
    LeftUpLeg: [-8, 0, 0], RightUpLeg: [-8, 0, 0], LeftLeg: [14, 0, 0], RightLeg: [14, 0, 0], LeftFoot: [-6, 0, 0], RightFoot: [-6, 0, 0] },
  // frontside carve (turning toward her chest): folds forward, the front hand reaches down to brush the water
  carveR: { Spine: [22, 0, -8], Spine01: [10, 0, -4], Head: [-10, 20, 0],
    LeftUpLeg: [-14, 0, 0], RightUpLeg: [-14, 0, 0], LeftLeg: [24, 0, 0], RightLeg: [24, 0, 0], LeftFoot: [-10, 0, 0], RightFoot: [-10, 0, 0] },
  // the "soul arch": standing tall on a calm glide, chest open to the sky, arms open low and wide
  arch: {
    LeftUpLeg: [-14, 10, 10], RightUpLeg: [-10, 16, -8], LeftLeg: [22, 0, 0], RightLeg: [26, 0, 0], LeftFoot: [-8, -10, -10], RightFoot: [-14, -16, 8],
    Spine: [-10, 14, 0], Spine01: [-12, 8, 0], Spine02: [-6, 4, 0], Head: [-18, 34, 0],
  },
  // in the air (the video's open pose): front arm lifted toward the sky, back arm open low for balance, knees soft
  open: {
    LeftUpLeg: [-30, 14, 14], RightUpLeg: [-26, 20, -12], LeftLeg: [54, 0, 0], RightLeg: [60, 0, 0],
    LeftFoot: [-24, -14, -14], RightFoot: [-30, -20, 12],
    Spine: [4, 16, 0], Spine01: [-4, 8, 0], Head: [-16, 30, 0],
  },
  // one hand grabs the rail (her right hand reaches down toward the board edge in front of her)
  grab: {
    LeftUpLeg: [-58, 0, 18], RightUpLeg: [-58, 0, -18], LeftLeg: [96, 0, 0], RightLeg: [96, 0, 0],
    LeftFoot: [-38, 0, -18], RightFoot: [-38, 0, 18],
    Spine: [30, 4, 0], Spine01: [14, 0, 0], Head: [-6, 40, 0],
  },
  tuck: {
    LeftUpLeg: [-62, 0, 16], RightUpLeg: [-62, 0, -16], LeftLeg: [100, 0, 0], RightLeg: [100, 0, 0],
    LeftFoot: [-38, 0, -16], RightFoot: [-38, 0, 16],
    Spine: [26, 10, 0], Spine01: [12, 6, 0], Head: [-10, 36, 0],
  },
};

export class Hero {
  constructor() {
    this.root = new THREE.Group();        // position + heading (board forward = -Z)
    this.bank = new THREE.Group();        // roll in carves, pitch on slopes
    this.trick = new THREE.Group();       // aerial rotations (surfer + board together)
    this.fxg = new THREE.Group();         // the reaction to a bump (a wobble, a little hop): above the lean, under the heading
    this.root.add(this.fxg); this.fxg.add(this.bank); this.bank.add(this.trick);
    this.board = makeBoard();
    this.trick.add(this.board);
    this.body = new THREE.Group();        // character, rotated sideways on the board
    this.trick.add(this.body);
    this.bones = {}; this.rest = {}; this.ready = false;
    this.w = { stand: 1, crouch: 0, carveL: 0, carveR: 0, arch: 0, open: 0, tuck: 0, grab: 0 };
    this.crouchDrop = 0; this.t = 0;
    this.wind = heroUniforms.uWind;   // x = strength, w = time
    // her own clothes colours (several surfers can share the lake, each with her colours)
    // (and her own body: several surfers can be chosen, each with her own hands to close)
    this.uni = { uTop: { value: heroUniforms.uTop.value.clone() }, uPants: { value: heroUniforms.uPants.value.clone() },
      uTop0: { value: heroUniforms.uTop0.value.clone() }, uPants0: { value: heroUniforms.uPants0.value.clone() },
      uHandP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uHandD: { value: [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0)] },
      uHandA: { value: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(1, 0, 0)] }, uHandI: { value: new THREE.Vector2(-1, -1) }, uHandLen: { value: new THREE.Vector2(1, 1) }, uCurl: { value: 0 },
      uTwP: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uTwD: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 1, 0)) }, uTwL: { value: new THREE.Vector4(1, 1, 1, 1) },
      uTwA0: { value: new THREE.Vector4() }, uTwA1: { value: new THREE.Vector4() }, uTwI0: { value: new THREE.Vector4(-1, -1, -1, -1) }, uTwI1: { value: new THREE.Vector4(-1, -1, -1, -1) } };
  }
  setOutfit(top, pants) { this.uni.uTop.value.set(top); this.uni.uPants.value.set(pants); }
  ownOutfit() { this.uni.uTop.value.copy(heroUniforms.uTop.value); this.uni.uPants.value.copy(heroUniforms.uPants.value); }   // the colours painted on her own body
  // another surfer's body takes the place of this one (same skeleton, same poses); the old one stays until the new is ready
  async setModel(url) {
    if (this.url === url && this.model) return;
    const tk = this._tk = (this._tk || 0) + 1, old = this.model;
    const sc = await body(url);
    if (tk !== this._tk) return;
    this.install(sc); this.url = url;
    if (old) this.body.remove(old);
  }

  async load(url, gradTex) {
    this.install(await body(url)); this.url = url;
  }
  install(model) {
    this.bones = {}; this.rest = {}; this.inkTargets = [];
    // normalise: feet at 0, height 1.65
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const h = box.max.y - box.min.y, s = 1.62 / h;
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    model.traverse(o => {
      if (o.isMesh) {
        const map = o.material.map; if (map) map.colorSpace = THREE.SRGBColorSpace;
        o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        o.material = makeHeroMaterial(map, bb, this.uni);   // Heraclos-style painted toon (src/toon.js)
        this.inkTargets = (this.inkTargets || []).concat([[o, bb]]);
        o.castShadow = false; o.frustumCulled = false;
      }
      if (o.isBone) this.bones[o.name] = o;
    });
    this.model = model;
    this.body.add(model);
    this.uni.uCurl.value = 0; this.uni.uHandI.value.set(-1, -1);
    this.uni.uTwA0.value.set(0, 0, 0, 0); this.uni.uTwA1.value.set(0, 0, 0, 0); this.uni.uTwI0.value.set(-1, -1, -1, -1); this.uni.uTwI1.value.set(-1, -1, -1, -1);
    // her hands (which way the palms face, where the fingers fold) and the lines her arms turn about, in the mesh's bind space
    model.updateMatrixWorld(true);
    const palm = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)];
    model.traverse(o => { if (!o.isSkinnedMesh) return;
      const sk = o.skeleton, g2m = new THREE.Matrix4().copy(model.matrixWorld).invert().multiply(sk.bones[0].matrixWorld).multiply(sk.boneInverses[0]).multiply(o.bindMatrix);
      const pl = setupHands(o, this.uni, new THREE.Vector3(0, 0, 1).transformDirection(new THREE.Matrix4().copy(g2m).invert()));
      pl?.forEach((n, i) => { if (n) palm[i] = n.clone().transformDirection(g2m); });
      setupArmTwist(o, this.uni);
    });
    // a generated skeleton sometimes binds a whole forearm to the hand bone (the "hand" measures far too long): such a
    // hand must stay rigid with the forearm (no captured wrist motion, no closing of the fingers), or the mesh tears
    const L = this.uni.uHandLen.value, I = this.uni.uHandI.value;
    this.stiff = { Left: I.x < 0 || L.x > 0.3, Right: I.y < 0 || L.y > 0.3 };
    if (this.stiff.Left) I.x = -1; if (this.stiff.Right) I.y = -1;
    // thin ink contour (~6 mm on screen-scale of a 1.62 m body)
    if (!new URLSearchParams(location.search).has('noink')) for (const [o, bb] of this.inkTargets || []) addInk(o, bb, 0.0034 / s, this.uni);
    // sideways stance: her front faces the board's right (+X), her left (the nose) toward -Z
    this.body.rotation.y = Math.PI / 2;
    this.body.position.set(0.02, 0.07, 0.05);
    // rest model-space rotations
    model.updateMatrixWorld(true);
    const inv = new THREE.Quaternion();
    model.getWorldQuaternion(inv); inv.invert();
    for (const [n, b] of Object.entries(this.bones)) {
      const q = new THREE.Quaternion(); b.getWorldQuaternion(q);
      const pq = new THREE.Quaternion(); b.parent.getWorldQuaternion(pq);
      this.rest[n] = { local: b.quaternion.clone(), model: inv.clone().multiply(q), parentModel: inv.clone().multiply(pq) };
    }
    this.order = Object.values(this.bones).sort((a, b) => depth(a) - depth(b));
    this.curl0 = this.uni.uCurl.value;
    // the arms at rest, in her own frame: where the upper arm (d) and the forearm (e) point, which way the elbow folds (f:
    // toward her front, as the palms do in this A-pose), where the palm faces
    const mw = new THREE.Matrix4().copy(model.matrixWorld).invert();
    this.arm0 = ['Left', 'Right'].map((sd, i) => { const a = this.bones[sd + 'Arm'], fo = this.bones[sd + 'ForeArm'], hb = this.bones[sd + 'Hand']; if (!a || !fo || !hb) return null;
      const pa = a.getWorldPosition(new THREE.Vector3()).applyMatrix4(mw), pf = fo.getWorldPosition(new THREE.Vector3()).applyMatrix4(mw), ph = hb.getWorldPosition(new THREE.Vector3()).applyMatrix4(mw);
      const d = pf.clone().sub(pa).normalize(), e = ph.clone().sub(pf).normalize(), f = new THREE.Vector3(0, 0, 1); f.addScaledVector(d, -f.dot(d)).normalize();
      return { d, e, f, palm: palm[i] }; });
    this.chest = (this.bones.LeftShoulder || this.bones.LeftArm)?.parent?.name; this.armS = null;
    // ankle height above the soles in the rest pose (used to keep the feet planted on the deck)
    const v = new THREE.Vector3();
    this.feet = ['LeftFoot', 'RightFoot'].map(n => this.bones[n]).filter(Boolean);
    this.root.updateMatrixWorld(true);
    this.ankleH = this.feet.length ? Math.min(...this.feet.map(f => this.board.worldToLocal(f.getWorldPosition(v)).y)) - this.body.position.y : 0.08;
    this.boardTop = 0.05;
    this.ready = true;
  }

  // A bump. 'hit': someone ran into her: she wobbles, arms up for balance. 'win': she ran into someone: a little hop
  // with a turn of the board. Light and short; the camera follows her heading, not this, so the frame never shakes.
  react(kind) { if (kind === 'hit' || !this.fx || this.fx.kind !== 'hit' || this.fx.t > 0.6) this.fx = { kind, t: 0, s: Math.random() < 0.5 ? -1 : 1 }; }
  stepFx(dt) {
    const g = this.fxg, f = this.fx; this.fxHit = 0; this.fxWin = 0;
    if (!f) return;
    f.t += dt;
    if ((this.live?.air || 0) > 0.5 && f.kind === 'win') f.t = 9;   // (in the air the leap is the gesture)
    if (f.kind === 'hit') {
      const e = Math.exp(-3.2 * f.t) * Math.min(1, f.t / 0.06);
      g.rotation.set(0, 0.36 * e * Math.sin(8.5 * f.t) * f.s, 0.32 * e * Math.sin(11 * f.t + 0.6) * f.s, 'YXZ'); g.position.y = 0; this.fxHit = e;
      if (f.t > 1.8) { this.fx = null; g.rotation.set(0, 0, 0); }
    } else {
      const T = 0.66, p = Math.min(1, f.t / T), hop = Math.sin(Math.PI * p), sp = p * p * (3 - 2 * p);
      g.position.y = 0.48 * hop; g.rotation.set(-0.15 * hop, Math.PI * 2 * sp * f.s, 0, 'YXZ'); this.fxWin = hop;
      if (p >= 1) { this.fx = null; g.rotation.set(0, 0, 0); g.position.y = 0; }
    }
  }
  // The arms (see ARMS). chest: how her chest has turned from rest, in her own frame.
  poseArms(dt, chest) {
    const B = this.bones, A0 = this.arm0; if (!A0 || !A0[0] || !A0[1] || !B.Hips || !B.Head) return;
    const L = this.live || {}, w = this.w, t = this.t, hit = this.fxHit || 0, win = this.fxWin || 0;
    const mq = this.model.getWorldQuaternion(new THREE.Quaternion()), mqi = mq.clone().invert(), cq = mq.clone().multiply(chest);   // (her frame -> the world, the chest's frame -> the world)
    // the arms' frame: it turns with her chest, and follows only a little of its lean (level arms are what keeps a balance)
    const cf = _a.set(0, 0, 1).applyQuaternion(chest), aq = mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(_b.set(0, 1, 0), Math.atan2(cf.x, cf.z)).slerp(chest, 0.3));
    // her body, as rounded segments the arms stay out of (in the world): [from, to, radius]
    const P = n => B[n].getWorldPosition(new THREE.Vector3());
    const hips = P('Hips'), neck = B.neck ? P('neck') : P('Head'), head = P('Head'), up = new THREE.Vector3(0, 1, 0).applyQuaternion(mq);
    const caps = [[hips, neck, 0.125], [hips, hips, 0.155], [head, head.clone().addScaledVector(up, 0.1), 0.125]];
    for (const sd of ['Left', 'Right']) if (B[sd + 'UpLeg'] && B[sd + 'Leg'] && B[sd + 'Foot']) { const kn = P(sd + 'Leg'); caps.push([P(sd + 'UpLeg'), kn, 0.088], [kn, P(sd + 'Foot'), 0.058]); }
    let sw = 0; for (const n of BASE) sw += w[n] || 0;
    const sway = 0.35 + 0.65 * (L.glide || 0), air = L.air || 0, dip = L.dip || 0, fall = L.fall || 0;
    const tp = L.trickP >= 0 ? L.trickP : -1, lead = tp >= 0 ? Math.sin(Math.PI * tp) : 0, tk = L.trickKind;
    if (!this.armS) this.armS = [null, null];
    for (let i = 0; i < 2; i++) {
      const sd = i ? 'Right' : 'Left', sg = i ? -1 : 1, a0 = A0[i], ub = B[sd + 'Arm'], fb = B[sd + 'ForeArm'], hb = B[sd + 'Hand'];
      // 1. where the arm wants to point, in the chest's frame: her stance, the carve, then what lives on top of it
      const U = _a.set(0, 0, 0), F = _b.set(0, 0, 0);
      if (sw > 0.01) { for (const n of BASE) { const k = (w[n] || 0) / sw; if (k > 0) { U.addScaledVector(ARMV[n][i][0], k); F.addScaledVector(ARMV[n][i][1], k); } } }
      else { U.copy(ARMV.crouch[i][0]); F.copy(ARMV.crouch[i][1]); }
      for (const n of ['carveL', 'carveR']) { const k = Math.min(1, w[n] || 0); if (k > 0) { U.lerp(ARMV[n][i][0], k); F.lerp(ARMV[n][i][1], k); } }
      // a slow balance: the arm breathes, the forearm a little behind it
      U.y += 0.045 * Math.sin(t * 1.3 + i * 1.9) * sway; U.z += 0.04 * Math.sin(t * 0.9 + 2 + i) * sway;
      F.y += 0.07 * Math.sin(t * 1.3 + i * 1.9 - 0.7) * sway; F.z += 0.05 * Math.sin(t * 0.9 + 1.3 + i) * sway; F.x += sg * 0.04 * Math.sin(t * 0.7 + i * 2.6) * sway;
      // a landing takes the arms down and out; a fall floats them open
      U.y += -0.28 * dip + 0.3 * fall; U.x += sg * (0.12 * dip + 0.15 * fall); F.y += -0.2 * dip + 0.4 * fall + 0.1 * fall * Math.sin(t * 3.2 + i * 1.7) + 0.06 * air * Math.sin(t * 1.6 + i);
      // inside a rotation the arms lead it
      if (tp >= 0) {
        if (tk === 'spin') { U.x += sg * 0.5 * lead; U.y += 0.3 * lead; F.x += sg * 0.5 * lead; F.y += 0.25 * lead; }
        if (tk === 'salto') { const ar = Math.max(0, Math.sin(Math.PI * (tp - 0.55) / 0.45)); U.y += 0.7 * ar; U.x += sg * 0.3 * ar; F.y += 0.9 * ar; F.x += sg * 0.2 * ar; }
        if (tk === 'vrille') { if (i === 0) { U.y += 0.6 * lead; F.y += 0.8 * lead; } else { U.y -= 0.2 * lead; F.y -= 0.15 * lead; } }
      }
      // a bump: arms up and wide with a wobble (bumped), arms to the sky (she bumped)
      if (hit > 0.001) { const k = Math.min(1, hit * 1.1); U.lerp(ARMV.hit[i][0], k * 0.85); F.lerp(ARMV.hit[i][1], k * 0.85); U.y += 0.2 * k * Math.sin(t * 13) * sg; F.y += 0.28 * k * Math.sin(t * 13 + 0.8) * sg; }
      if (win > 0.001) { U.lerp(ARMV.win[i][0], win * 0.9); F.lerp(ARMV.win[i][1], win * 0.9); }
      U.normalize(); F.normalize();
      // 2. it goes there softly (the forearm a little later than the arm)
      let s = this.armS[i]; if (!s) s = this.armS[i] = { U: U.clone(), F: F.clone(), vU: new THREE.Vector3(), vF: new THREE.Vector3(), phi: null };
      follow(s.U, s.vU, U, 11, dt); follow(s.F, s.vF, F, 8.5, dt);
      const Uw = _c.copy(s.U).normalize().applyQuaternion(aq), Fw = _d.copy(s.F).normalize().applyQuaternion(aq);
      // 3. never in her body: the elbow, then the forearm, the wrist and the fingers are pushed out of it
      const S = ub.getWorldPosition(new THREE.Vector3()), l1 = fb.getWorldPosition(_e).distanceTo(S), l2 = hb.getWorldPosition(_f).distanceTo(_e), k = (l1 + l2) / 0.441;
      const E = new THREE.Vector3().copy(S).addScaledVector(Uw, l1);
      if (pushOut(E, caps, 0.06, k)) { Uw.copy(E).sub(S).normalize(); E.copy(S).addScaledVector(Uw, l1); }
      for (let it = 0; it < 2; it++) for (const [fr, m] of [[0.55, 0.055], [1, 0.05], [1.6, 0.03]]) { const q = _e.copy(E).addScaledVector(Fw, l2 * fr); if (pushOut(q, caps, m, k)) Fw.copy(q).sub(E).normalize(); }
      // 4. an elbow folds one way only: between a nearly straight arm and a closed one, the fold turned no further than a shoulder allows
      const Qs = _q1.setFromUnitVectors(_e.copy(a0.d).applyQuaternion(cq), Uw), fs = _f.copy(a0.f).applyQuaternion(cq).applyQuaternion(Qs);
      const beta = Math.acos(THREE.MathUtils.clamp(Uw.dot(Fw), Math.cos(2.0), Math.cos(0.1)));
      const fp = new THREE.Vector3().copy(Fw).addScaledVector(Uw, -Uw.dot(Fw)); fp.addScaledVector(fs, 0.15 * (1 - THREE.MathUtils.smoothstep(fp.length(), 0.1, 0.35))).normalize();
      const tau = THREE.MathUtils.clamp(Math.atan2(Uw.dot(_e.crossVectors(fs, fp)), fs.dot(fp)) * sg, -1.35, 1.75) * sg;   // (+: turned inward)
      fp.copy(fs).applyAxisAngle(Uw, tau); Fw.copy(Uw).multiplyScalar(Math.cos(beta)).addScaledVector(fp, Math.sin(beta));
      // 5. the bones: the arm (its turn from rest: the chest's, a swing, a turn about itself), the forearm (a hinge), the hand (in line)
      const Qup = new THREE.Quaternion().setFromAxisAngle(Uw, tau).multiply(Qs).multiply(cq).multiply(mqi);
      const upW = Qup.clone().multiply(mq).multiply(this.rest[sd + 'Arm'].model);
      ub.quaternion.copy(ub.parent.getWorldQuaternion(_q2).invert().multiply(upW));
      const Qfo = new THREE.Quaternion().setFromUnitVectors(_e.copy(a0.e).applyQuaternion(mq).applyQuaternion(Qup), Fw).multiply(Qup);
      const foW = Qfo.clone().multiply(mq).multiply(this.rest[sd + 'ForeArm'].model);
      fb.quaternion.copy(_q2.copy(upW).invert().multiply(foW));
      hb.quaternion.copy(this.rest[sd + 'Hand'].local);
      // 6. the palm: toward the water, by a turn of the forearm about itself (from palm up, 0, to palm down); thumb up when the arm hangs
      const n0 = _e.copy(a0.palm).applyQuaternion(mq).applyQuaternion(Qfo); n0.addScaledVector(Fw, -n0.dot(Fw)).normalize();
      const gd = _f.set(0, -1, 0); gd.addScaledVector(Fw, -gd.dot(Fw));
      let phi = 1.75;
      if (gd.lengthSq() > 1e-4) { const want = Math.atan2(Fw.dot(_g.crossVectors(n0, gd)), n0.dot(gd)) * sg, wg = 1 - THREE.MathUtils.smoothstep(Math.abs(Fw.y), 0.75, 0.97);
        phi += (THREE.MathUtils.clamp(1.75 + wrapPi(want - 1.75), 0.6, 2.95) - 1.75) * wg; }
      s.phi = s.phi === null ? phi : s.phi + (phi - s.phi) * (1 - Math.exp(-8 * dt));
      this.uni.uTwA0.value.setComponent(i, -tau); this.uni.uTwA1.value.setComponent(2 + i, sg * s.phi);
    }
    if (this.curl0) this.uni.uCurl.value = this.curl0 * 0.65;   // loose hands, a little closed: the fingers in one soft curve
  }
  // blend pose weights into per-bone model-space deltas, then convert to local quaternions
  applyPose() {
    if (!this.ready) return;
    const dtP = Math.min(0.05, Math.max(0, this.t - (this._tP ?? this.t))); this._tP = this.t;
    this.stepFx(dtP);
    const Lv = Object.assign({ glide: 0, air: 0, dip: 0, fall: 0, near: 0, trickP: -1 }, this.live); Lv.dip += 0.45 * (this.fxHit || 0);
    const e = new THREE.Euler(), q = new THREE.Quaternion();
    const total = {};   // bone -> cumulative model-space rotation
    const t = this.t;
    for (const b of this.order) {
      const n = b.name;
      let ax = 0, ay = 0, az = 0;
      for (const [p, w] of Object.entries(this.w)) {
        if (!w) continue; const d = POSES[p][n]; if (!d) continue;
        ax += d[0] * w; ay += d[1] * w; az += d[2] * w;
      }
      // breathing / balance micro motion
      // living balance: arms ride the glide, knees pump gently, the torso answers the carve; in the air the arms float
      const L = Lv;
      if (n === 'Spine01') { ax += Math.sin(t * 1.7) * 1.2 + L.dip * 10; ay += Math.sin(t * 0.9) * 3 * L.glide; }
      if (n === 'Spine') { az += Math.sin(t * 0.8) * 2.5 * L.glide; }
      if (n === 'LeftUpLeg' || n === 'RightUpLeg') { ax -= (Math.sin(t * 1.9) * 0.5 + 0.5) * 6 * L.glide + L.dip * 12; }
      if (n === 'LeftLeg' || n === 'RightLeg') { ax += (Math.sin(t * 1.9) * 0.5 + 0.5) * 12 * L.glide + L.dip * 24; }
      // inside a rotation the body leads it: the torso twists ahead, arms sweep, a salto ends with an arched back
      if (L.trickP >= 0) {
        const p = L.trickP, lead = Math.sin(Math.PI * p), dir = L.trickDir || 1;
        if (L.trickKind === 'spin') { if (n === 'Spine01') ay += 28 * lead * dir; if (n === 'Head') ay += 20 * lead * dir; }
        if (L.trickKind === 'salto') { const arch = Math.max(0, Math.sin(Math.PI * (p - 0.55) / 0.45));
          // she curls into the turn (back rounded, chin to the chest), then opens out of it with an arched back
          const c = Math.min(1, p / 0.2), curl = c * c * (3 - 2 * c) * (1 - Math.min(1, Math.max(0, (p - 0.5) / 0.2)));
          if (n === 'Spine' || n === 'Spine01') ax += 12 * curl - 22 * arch; if (n === 'Head') ax += 20 * curl - 18 * arch; }
        if (L.trickKind === 'vrille') { if (n === 'Spine01') az += 18 * lead * dir; if (n === 'Head') az -= 12 * lead * dir; }
      }
      // knees fold before touchdown
      if (n === 'LeftUpLeg' || n === 'RightUpLeg') ax -= L.near * 22;
      if (n === 'LeftLeg' || n === 'RightLeg') ax += L.near * 40;
      if (n === 'LeftFoot' || n === 'RightFoot') ax -= L.near * 18;
      if (n === 'Head') { ay += Math.sin(t * 0.7) * 3; ax += Math.sin(t * 1.9 + 0.5) * 2 * L.glide; }
      e.set(D(ax), D(ay), D(az), 'YXZ'); q.setFromEuler(e);
      const parentTotal = b.parent && total[b.parent.name] ? total[b.parent.name] : null;
      const cum = parentTotal ? q.clone().multiply(parentTotal) : q.clone();
      total[n] = cum;
      // world(model) rotation of the bone = cum * restModel ; local = parentModel^-1 * that
      const wq = cum.clone().multiply(this.rest[n].model);
      const pq = (parentTotal ? parentTotal.clone() : new THREE.Quaternion()).multiply(this.rest[n].parentModel);
      b.quaternion.copy(pq.invert().multiply(wq));
    }
    // knees bent lower the whole body
    const drop = 0.33 * this.w.crouch + 0.16 * this.w.open + 0.38 * this.w.tuck + 0.36 * this.w.grab;
    this.model.position.y = this.model.userData.y0 ?? (this.model.userData.y0 = this.model.position.y);
    this.model.position.y = this.model.userData.y0 - drop;
    // plant the lower foot on the deck: measure the ankles in the trick group's frame and shift the body
    if (this.feet.length) {
      this.root.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      const low = Math.min(...this.feet.map(f => this.board.worldToLocal(f.getWorldPosition(v)).y));
      const want = this.boardTop + this.ankleH;
      this.model.position.y += (want - low);
    }
    this.root.updateMatrixWorld(true);
    this.poseArms(dtP, (this.chest && total[this.chest]) || new THREE.Quaternion());
  }
}

// the fal (Tripo) board arrives tilted: align it with its principal axes (long -> Z, thin -> Y), nose (narrow end) to -Z
export async function loadBoard(hero, url, gradTex) {
  // (decoded and straightened once: every surfer rides a copy of the same board)
  let bp = BOARDS.get(url); if (!bp) { bp = makeBoardFrom(url); bp.catch(() => BOARDS.delete(url)); BOARDS.set(url, bp); }
  const b = await bp; if (!b) return;
  hero.board.geometry.dispose(); hero.board.geometry = b.geo; if (b.mat) hero.board.material = b.mat;
  if (b.ink && new URLSearchParams(location.search).has('boardink')) hero.board.add(b.ink.clone());   // off: hull streaks on the thin deck
  hero.boardTop = b.top;
}
async function makeBoardFrom(url) {
  const g = await new GLTFLoader().loadAsync(url);
  let mesh = null; g.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
  if (!mesh) return null;
  g.scene.updateMatrixWorld(true);
  const geo = mesh.geometry.clone(); geo.applyMatrix4(mesh.matrixWorld);
  geo.computeBoundingBox(); const c = new THREE.Vector3(); geo.boundingBox.getCenter(c); geo.translate(-c.x, -c.y, -c.z);
  const P = geo.attributes.position, n = P.count;
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += v[a] * v[b] / n; }
  const mul = v => [0, 1, 2].map(a => C[a][0] * v[0] + C[a][1] * v[1] + C[a][2] * v[2]);
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  let e1 = [1, 0.3, 0.2]; for (let k = 0; k < 60; k++) e1 = norm(mul(e1));
  const l1 = Math.hypot(...mul(e1));
  const defl = v => { const m = mul(v), d = m[0] * e1[0] + m[1] * e1[1] + m[2] * e1[2]; return m.map((x, i) => x - l1 * e1[i] * (v[0] * e1[0] + v[1] * e1[1] + v[2] * e1[2])); };
  let e2 = [0.2, 1, 0.3]; for (let k = 0; k < 60; k++) { e2 = norm(defl(e2)); const d = e2[0] * e1[0] + e2[1] * e1[1] + e2[2] * e1[2]; e2 = norm(e2.map((x, i) => x - d * e1[i])); }
  const vZ = new THREE.Vector3(...e1), vX = new THREE.Vector3(...e2), vY = new THREE.Vector3().crossVectors(vZ, vX);
  const m = new THREE.Matrix4().makeBasis(vX, vY, vZ).invert();
  geo.applyMatrix4(m);
  geo.computeBoundingBox();
  const len = geo.boundingBox.max.z - geo.boundingBox.min.z, s = 2.2 / len;
  geo.computeBoundingBox();
  const wid = geo.boundingBox.max.x - geo.boundingBox.min.x;
  geo.scale(0.5 / wid, s * 0.5, s);   // a slim board: 2.2 m x 0.5 m
  // nose = narrow end -> -Z
  let wPos = 0, nPos = 0, wNeg = 0, nNeg = 0;
  for (let i = 0; i < P.count; i++) { const z = geo.attributes.position.getZ(i), x = Math.abs(geo.attributes.position.getX(i));
    if (z > 0.75) { wPos += x; nPos++; } if (z < -0.75) { wNeg += x; nNeg++; } }
  if (wPos / Math.max(nPos, 1) < wNeg / Math.max(nNeg, 1)) geo.rotateY(Math.PI);
  geo.computeBoundingBox(); geo.translate(0, -geo.boundingBox.min.y + 0.0, 0);
  geo.computeVertexNormals();
  const map = mesh.material.map; if (map) map.colorSpace = THREE.SRGBColorSpace;
  const mat = map ? makeBoardMaterial(map) : null;
  // ink contour for the board too (inverted hull, slightly inflated copy)
  const ink = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uInk: heroUniforms.uInk },
    vertexShader: 'void main(){ vec3 p = position + normal * 0.012; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk, 1.);\n#include <colorspace_fragment>\n}', side: THREE.BackSide }));
  ink.frustumCulled = false;
  geo.computeBoundingBox();
  return { geo, mat, ink, top: geo.boundingBox.max.y * 0.85 };
}

function depth(o) { let d = 0; while (o.parent) { d++; o = o.parent; } return d; }

// A generated body sometimes comes with a stray piece (a second hand floating beside the leg, bound to the hand bone):
// keep the body, drop any separate piece that belongs entirely to a hand.
function dropStrays(mesh) {
  const geo = mesh.geometry, P = geo.attributes.position, SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, idx = geo.index;
  if (!idx || !SI || !mesh.skeleton) return;
  const n = P.count, key = new Map(), w = new Int32Array(n);        // weld by position (texture seams duplicate vertices)
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 2e4) + ',' + Math.round(P.getY(i) * 2e4) + ',' + Math.round(P.getZ(i) * 2e4); let j = key.get(k); if (j === undefined) { j = key.size; key.set(k, j); } w[i] = j; }
  const par = new Int32Array(key.size); for (let i = 0; i < par.length; i++) par[i] = i;
  const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const A = idx.array; for (let t = 0; t < A.length; t += 3) { const a = find(w[A[t]]); par[find(w[A[t + 1]])] = a; par[find(w[A[t + 2]])] = a; }
  const tris = new Map(); for (let t = 0; t < A.length; t += 3) { const r = find(w[A[t]]); tris.set(r, (tris.get(r) || 0) + 1); }
  if (tris.size < 2) return;
  let main = -1, best = 0; for (const [r, c] of tris) if (c > best) { best = c; main = r; }
  const hand = mesh.skeleton.bones.map(b => /Hand$/.test(b.name)), tot = new Map(), inHand = new Map();
  for (let i = 0; i < n; i++) { const r = find(w[i]); let bw = -1, bi = 0; for (let c = 0; c < 4; c++) if (SW.getComponent(i, c) > bw) { bw = SW.getComponent(i, c); bi = SI.getComponent(i, c); }
    tot.set(r, (tot.get(r) || 0) + 1); if (hand[bi]) inHand.set(r, (inHand.get(r) || 0) + 1); }
  const stray = new Set(); for (const [r, c] of tris) if (r !== main && c < best * 0.25 && (inHand.get(r) || 0) > 0.9 * tot.get(r)) stray.add(r);
  if (!stray.size) return;
  const keep = []; for (let t = 0; t < A.length; t += 3) if (!stray.has(find(w[A[t]]))) keep.push(A[t], A[t + 1], A[t + 2]);
  geo.setIndex(keep);
  for (let i = 0; i < n; i++) if (stray.has(find(w[i]))) SW.setXYZW(i, 0, 0, 0, 0);   // (so nothing measures them as part of the hand)
  SW.needsUpdate = true;
}

function makeBoard() {
  // thin ivory board, pointed nose (-Z), round tail, rocker; ~2.15 m long
  const L = 2.2, W = 0.44;
  const shape = new THREE.Shape();
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N;                         // 0 tail -> 1 nose
    const z = -(t - 0.42) * L;
    const w = W / 2 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.62) * (t < 0.06 ? 0.75 + t * 4 : 1);
    if (i === 0) shape.moveTo(w, z); else shape.lineTo(w, z);
  }
  for (let i = N; i >= 0; i--) {
    const t = i / N, z = -(t - 0.42) * L;
    const w = W / 2 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.62) * (t < 0.06 ? 0.75 + t * 4 : 1);
    shape.lineTo(-w, z);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.02, bevelSegments: 3, curveSegments: 4, steps: 1 });
  geo.rotateX(Math.PI / 2);                  // shape xy -> xz, extrusion goes down
  geo.translate(0, 0.05, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const nose = Math.max(0, -z - 0.55), tail = Math.max(0, z - 0.7);
    p.setY(i, p.getY(i) + nose * nose * 0.22 + tail * tail * 0.12);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshToonMaterial({ color: 0xf2e6d0 });
  mat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { vec3 vv = normalize(vViewPosition); float rim = pow(1. - abs(dot(normalize(vNormal), -vv)), 2.5);
        gl_FragColor.rgb += vec3(1.0, 0.8, 0.66) * rim * 0.35; }`);
  };
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  return m;
}
