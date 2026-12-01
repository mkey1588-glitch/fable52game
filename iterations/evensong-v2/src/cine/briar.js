// The Briar Cloister's cutscenes (docs/design.md, "The second fight"; docs/modules/briar_king.md has the shot lists).
//
//   buildOpening   the pilgrim comes into the court; the King, asleep on his sword before his tomb, wakes      41.0 s
//   buildBloom     at half his life: he drives the sword into the water and everything white turns crimson     13.5 s
//   buildEnding    the briar lets go of him; he kneels down on his sword again and the roses fall like snow    27.0 s
//   BriarTitle     the picture behind the title: the King asleep under the moon
//
// The engine is the first fight's (timeline.js, rig.js, stage.js); so are the rules: everything is keyed to the
// cutscene's clock, nothing reads real time or Math.random, and whatever a piece changes for good it sets again in its
// end(), which the natural end and a skip both call. Cue times: src/cine/cues.js (briar_intro, briar_turn,
// briar_ending) until his score gives its own.
//
// THE KING ASLEEP. He stands at the foot of his tomb (arena.spawn.kneel), upright and still (`idle4`, one moment of
// it), his sword standing point down in the water before him with its cross across his front, both fists resting on
// its pommel, his head bowed. His fists are brought onto the pommel here (Rest: a two-bone reach for each arm, after
// the pose, every step), since no clip of his stands so.
import * as THREE from 'three';
import { Scene } from './timeline.js';
import { camera, rack } from './rig.js';
import { Curve, DEG, clamp, lerp, ramp, smoother, wobble } from './ease.js';
import { cues, line } from './cues.js';
import { playPose } from './intro.js';
import { marks } from './phase2.js';
import * as W from '../chars/weapons.js';
import { petalGeometry } from '../world/petals.js';

const NAME = 'The Briar King';
/** The cue times of a section of HIS score (assets/audio/music_briar/music.json: intro, turn, ending), over the fall-back in cues.js. */
function scoreCues(ctx, section) {
  const out = cues(ctx, 'briar_' + section), a = ctx.assets, m = a && a.has && a.has('cine.music.briar') ? a.json('cine.music.briar') : null, s = m && m[section];
  if (s && s.cues) for (const k in s.cues) if (Number.isFinite(s.cues[k])) out[k] = s.cues[k];
  return out;
}
const SWORD_AHEAD = 1.2;              // how far before him his sword stands while he sleeps (metres)
const SWORD_SINK = 1.95;              // ... and how much deeper it stands than the wardrobe plants it, so that its pommel is at his breast and his fists REST on it, as in the painting (standing; on one knee: KNEEL_SINK)
const KNEEL_SINK = 3.2;
const SWORD_YAW = Math.PI / 2;        // its cross across his front
const POMMEL = { y: -0.33, x: 0.012 }; // where a fist rests on the pommel, in the sword's own frame (its units): its top (the sword stands point down), the two fists a little apart
const BOWED = 0.72;                   // how far his face may be turned down while he sleeps (radians; the runtime's own limit is 40 degrees)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _ax = new THREE.Vector3();

/** Both of the King's fists on the cross of his planted sword. w: 0 (the clip's own arms) .. 1. */
class Rest {
  constructor(B) {
    this.B = B; this.w = 0; this.ok = false;
    try { const c = B.char; this.L = W.makeArm(c, 'Left'); this.R = W.makeArm(c, 'Right'); this.ok = true; } catch (e) { console.warn('briar: his hands cannot be laid on the sword (' + e.message + ')'); }
  }
  update() {
    const B = this.B, kit = B.kit; if (!this.ok || this.w <= 0.001 || !kit.swordPlanted) return;
    const o = kit.sword.object; o.updateMatrixWorld(true);
    _a.set(POMMEL.x, POMMEL.y, 0).applyMatrix4(o.matrixWorld); _b.set(-POMMEL.x, POMMEL.y, 0).applyMatrix4(o.matrixWorld);
    // which is on his left: +x is a figure's left when it faces +z. The right fist lies on the pommel, the left over it.
    const y = B.yaw, lx = Math.cos(y), lz = -Math.sin(y), left = (_a.x - _b.x) * lx + (_a.z - _b.z) * lz > 0 ? _a : _b, right = left === _a ? _b : _a;
    left.y += 0.17 * (B.char.scale || 1) * 0.3;
    this.R.reach(right, this.w); this.L.reach(left, this.w);
  }
}

/** One petal the camera can follow (the opening's first picture; the one that falls past his mask). */
class Petal {
  constructor(ctx, size = 0.15) {
    this.ctx = ctx;
    const m = this.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.95, 0.90, 0.80), roughness: 0.55, metalness: 0, side: THREE.DoubleSide, emissive: new THREE.Color(1.0, 0.86, 0.66), emissiveIntensity: 0.04 });
    const mesh = this.mesh = new THREE.Mesh(petalGeometry(), m); mesh.name = 'briar:petal'; mesh.scale.setScalar(size); mesh.visible = false; mesh.castShadow = false;
    ctx.scene.add(mesh); this.pos = mesh.position;
  }
  /** Falling from `from` to `to` (u 0..1): a slow pendulum, turning; it lies flat when it has landed. */
  fall(from, to, u, turns = 1) {
    const m = this.mesh, k = clamp(u), e = k * k * (3 - 2 * k), air = 1 - smoother((k - 0.9) / 0.1);
    m.visible = true;
    m.position.set(lerp(from.x, to.x, e) + Math.sin(k * 13.2 * turns) * 0.16 * air, lerp(from.y, to.y, k * (0.55 + 0.45 * k)), lerp(from.z, to.z, e) + Math.cos(k * 9.4 * turns) * 0.12 * air);
    m.rotation.set(Math.sin(k * 11 * turns) * 0.9 * air, k * 5.5 * turns, Math.cos(k * 8.3 * turns) * 0.8 * air);
  }
  hide() { this.mesh.visible = false; }
  dispose() { this.ctx.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.material.dispose(); }
}

/** His sword stood in the water at (x, z), `sink` metres deeper than the wardrobe plants it. */
function plantDeep(st, B, x, z, yaw, sink) { st.plant(x, z, yaw); const o = B.kit.sword.object; o.position.y -= sink; o.updateMatrixWorld(true); }

/** Stand the King asleep on his sword at his mark. Returns his Rest (already on). */
function stageAsleep(ctx, st, rest) {
  const B = ctx.boss, K = ctx.arena.spawn.kneel, yaw = K.yaw || 0;
  st.place(B, K.x, K.z, yaw);
  plantDeep(st, B, K.x + Math.sin(yaw) * SWORD_AHEAD, K.z + Math.cos(yaw) * SWORD_AHEAD, yaw + SWORD_YAW, SWORD_SINK);
  st.play(B, 'idle4', { fade: 0, at: 1.0, speed: 0 });
  st.blade(0); st.bossLight(0);
  st.look(B, _c.set(K.x + Math.sin(yaw) * 5.5, 1.0, K.z + Math.cos(yaw) * 5.5), { weight: 1, rate: 60, head: 0.8, chest: 0.2, limitPitch: BOWED });
  rest.w = 1;
  return rest;
}
/** Give his look back as the fight wants it (the bow's wider limit is taken off again). */
const lookFree = (st, B) => { st.look(B, _c.set(B.pos.x + Math.sin(B.yaw) * 30, 5, B.pos.z + Math.cos(B.yaw) * 30), { weight: 0.01, rate: 20, limitPitch: 40 * DEG }); st.look(B, null, { rate: 6 }); };
/** Run `fn` after every step of a scene (after the cuts have re-posed the fighters): what is laid over the pose. */
const afterStep = (sc, fn) => { const step = sc.step.bind(sc); sc.step = (T, dt) => { step(T, dt); fn(T, dt); }; return sc; };

// ------------------------------------------------------------------------------------------------------ the opening
export function buildOpening(ctx, st, rig) {
  const c = scoreCues(ctx, 'intro'), P = ctx.player, B = ctx.boss, S = ctx.arena.spawn, K = S.kneel, PS = S.player, BS = S.boss, D = S.door;
  const say = line(ctx, 'king_intro');
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
  const rest = new Rest(B), petal = new Petal(ctx, 0.27), mote = new Petal(ctx, 0.22);
  const headB = (out) => st.bone(B, 'Head', out), headP = (out) => st.bone(P, 'Head', out);
  const sword = { x: K.x, z: K.z + SWORD_AHEAD };
  const cross = (out) => { const o = B.kit.sword.object; o.updateMatrixWorld(true); return out.set(0, POMMEL.y, 0).applyMatrix4(o.matrixWorld); };

  // ---- the pilgrim's way in: the performer's walk, on one straight line from the arch to where he will stand
  const WALK = 'walk_in', STOPPED = st.mark(P, WALK, 'stopped', 7.9), T0 = c.door - 0.3;
  const gone = { x: 0, z: 0, yaw: 0 }, by = { x: 0, z: 0, yaw: 0 }, carries = st.carried(P, WALK, STOPPED, gone), far = carries ? Math.hypot(gone.x, gone.z) : 8.5;
  let hx = PS.x - D.x, hz = PS.z - D.z; { const l = Math.hypot(hx, hz) || 1; hx /= l; hz /= l; }
  const walkYaw = Math.atan2(hx, hz), startX = PS.x - hx * far, startZ = PS.z - hz * far;
  const walkAt = (t, out) => { let d = far * clamp(t / STOPPED); if (carries) { st.carried(P, WALK, Math.min(t, STOPPED), by); d = Math.hypot(by.x, by.z); } return out.set(startX + hx * d, 0, startZ + hz * d); };
  let walk = null;

  const end = (skipped) => {
    rest.w = 0; petal.dispose(); mote.dispose();
    st.take(); st.place(B, BS.x, BS.z, BS.yaw || 0); if (skipped) st.play(B, 'idle', { fade: 0, loop: true });
    st.place(P, PS.x, PS.z, PS.yaw); if (skipped) st.play(P, 'idle', { fade: 0, loop: true }); st.relax(P, false, 0); st.sheathe(false); st.lantern(1);
    lookFree(st, B); st.look(P, null); st.blade(0); st.bossLight(null); st.mood(undefined, 0);
    if (B.fx && B.fx.clear) B.fx.clear();
    st.flush();
  };

  const sc = new Scene(ctx, st, rig, {
    name: 'intro', duration: c.end, end,
    letterbox: [[0, 1], [c.end - 1.6, 1], [c.end, 0, 's']],
    fade: [[0, 1], [0.5, 1], [3.2, 0, 's']],
    exposure: [[0, 1], [c.draw + 0.55, 1], [c.draw + 0.8, 1.22], [c.draw + 2.4, 1, 's']],
  });
  afterStep(sc, () => rest.update());

  sc.at(0, () => {
    st.puppets(true);
    stageAsleep(ctx, st, rest);
    P.puppet = true; st.sheathe(true); st.play(P, 'idle', { fade: 0, loop: true }); st.hidePilgrim();
    st.mood(undefined, 0);
  });

  // ------------------------------------------------------------------ 1. a petal
  // Black; then one white petal coming down out of the night, close, and the lens going down with it: stars, the top
  // of the broken arcade, the moon's disc out of focus and a shape standing in it, the water. It lands; a ring runs
  // out; the lens lifts and the focus goes to the shape: a king.
  const P0 = new THREE.Vector3(1.12, 2.5, 12.42), P1 = new THREE.Vector3(1.0, 0.016, 12.2), LAND = 3.7;
  sc.at(0, () => petal.fall(P0, P1, 0, 1));
  sc.during(0.3, LAND, (T, dt, u) => petal.fall(P0, P1, u, 1));
  sc.at(LAND, () => { st.ripple(P1.x, P1.z, 0.5, 0.22); });
  sc.at(c.court + 0.1, () => petal.hide());
  sc.shot('petal', 0, {
    pos: (out, t) => out.set(1.24 - t * 0.01, 0.15, 13.42 - t * 0.02),
    look: (out, t) => { if (t < LAND + 0.35) out.copy(petal.pos); else out.copy(P1).lerp(v1.set(K.x + 0.25, 3.4, K.z), smoother((t - LAND - 0.35) / (c.court - LAND - 0.5))); },
    lag: 6, fov: 30, aperture: 1, breathe: 0.05, sway: 0.004,
    focus: rack((out) => out.copy(petal.pos), (out) => headB(out), [[0, 0], [LAND + 0.25, 0], [c.court - 0.15, 1, 's']]),
  });

  // ------------------------------------------------------------------ 2. the court
  // One crane from over the west arcade down to the water: the court, the roses, the tomb, the moon, and him.
  sc.shot('court', c.court, {
    pos: [[0, [-4.6, 14.0, 13.4]], [c.door - c.court, [-1.4, 3.1, 8.2], 's']],
    look: [[0, [0.0, 0.5, -3.0]], [c.door - c.court, [0.4, 5.4, -11.0], 's']],
    fov: [[0, 46], [c.door - c.court, 35]], aperture: 0.12, breathe: 0.05,
  });

  // ------------------------------------------------------------------ 3. he comes in
  sc.at(T0, () => {
    st.place(P, startX, startZ, walkYaw); st.lantern(1.4);
    walk = st.play(P, WALK, { fade: 0, loop: false }); st.dirty.add(P);
    st.look(P, v1.set(K.x, 4.5, K.z), { weight: 0.7, rate: 2 });
  });
  sc.during(T0, T0 + STOPPED + 2.5, () => { if (walk && P.char.clipName === WALK) { walkAt(walk.time, v3); P.pos.x = v3.x; P.pos.z = v3.z; } });
  sc.during(T0 + 3, T0 + STOPPED, (T, dt, u) => st.lantern(u >= 1 ? 1 : 1.4 - 0.4 * u));
  // from low on the water inside the court, to one side of his line: the arch he comes through, the dark walk behind
  // him, and the moon's light finding him as he comes out from under the stone
  sc.shot('door', c.door, {
    pos: (out, t) => out.set(-2.7 + t * 0.05, 0.48 + t * 0.012, 8.9 - t * 0.06),
    look: (out, t, T) => { walkAt(T - T0, v2); out.set(lerp(v2.x, D.x, 0.35), 1.45, lerp(v2.z, D.z, 0.35)); },
    lag: 3, fov: [[0, 33], [5, 31]], aperture: 0.2, breathe: 0.06,
  });
  // his boots through the petals: they part round him and close behind
  sc.shot('boots', c.boots, {
    pos: (out, t) => { walkAt(c.boots + 1.3 - T0, v2); out.set(v2.x - 2.5 + t * 0.04, 0.2, v2.z - 0.9); },
    look: (out) => { st.bone(P, 'LeftFoot', v2); st.bone(P, 'RightFoot', v3); out.set((v2.x + v3.x) / 2, 0.16, (v2.z + v3.z) / 2); },
    lag: 6, fov: 32, aperture: 0.6, breathe: 0.06,
  });
  sc.at(T0 + STOPPED + 0.2, () => { st.look(P, headB(v1), { weight: 0.9, rate: 2.5 }); });
  sc.at(T0 + STOPPED + 2.4, () => { st.place(P, PS.x, PS.z, PS.yaw); st.play(P, 'look_around', { fade: 0.6, at: 5.5, speed: 0.1 }); });

  // ------------------------------------------------------------------ 4. the King
  // From far off on the water with a long lens, low: the effigy against the whole of the moon, his crowned head in
  // the disc, both fists on his sword, the roses white on his shoulders. A petal comes down past his mask.
  const M0 = new THREE.Vector3(K.x + 0.35, 8.6, K.z + 1.1), M1 = new THREE.Vector3(K.x + 0.1, 3.9, K.z + 1.25);
  sc.during(c.king + 0.6, c.hands - 0.2, (T, dt, u) => { mote.fall(M0, M1, u, 0.7); if (u >= 1) mote.hide(); });
  sc.shot('king', c.king, {
    pos: [[0, [-1.05, 1.1, 3.2]], [c.hands - c.king, [-1.0, 1.35, 1.4], 's']],
    look: (out) => { headB(out); out.y -= 1.15; },
    fov: [[0, 22], [c.hands - c.king, 19.5]], aperture: 0.35, breathe: 0.04, sway: 0.004, depth: 1.2,
    focus: (out) => headB(out),
  });
  // his fists on the cross; the briar that binds them to it begins to smoulder
  sc.during(c.hands - 0.4, c.draw, (T, dt, u) => st.blade(u >= 1 ? 0.9 : 0.75 * smoother(ramp(c.hands - 0.4, c.wake + 1, T)) * (0.86 + 0.14 * wobble(T * 3, 2))));
  sc.shot('hands', c.hands, {
    pos: (out, t) => out.set(sword.x - 1.5 + t * 0.07, 3.3 + t * 0.04, sword.z + 3.4),
    look: (out) => { cross(out); out.y += 0.45; },
    fov: 30, aperture: 0.6, breathe: 0.06,
    focus: (out) => cross(out),
  });

  // ------------------------------------------------------------------ 5. he wakes
  // his mask from below and to one side: the head comes up, slowly, and is turned on the pilgrim. His line.
  sc.at(c.wake + 0.35, () => st.look(B, headP(v1), { weight: 1, rate: 1.3, head: 0.8, chest: 0.2, limitPitch: BOWED }));
  sc.at(c.line, () => st.voice('king_intro', say.text, say.seconds + 0.4, 'king'));
  sc.shot('wake', c.wake, {
    pos: (out, t) => out.set(K.x - 1.55 + t * 0.03, 4.35 + t * 0.02, K.z + 3.5 - t * 0.04),
    look: (out) => { headB(out); out.y -= 0.12; },
    lag: 4, fov: [[0, 24], [c.draw - c.wake, 22.5]], aperture: 0.55, breathe: 0.06,
    focus: (out) => headB(out),
  });

  // ------------------------------------------------------------------ 6. the sword comes out of the water
  // Wide and low from beside the pilgrim. The blade's point is in the water before him; he heaves it up and round
  // (Mixamo's upward thrust): the water bursts where it leaves, the briar that held it tears and thorns stand up
  // round the place, petals go up, and a ring runs across the court to the pilgrim's boots.
  const UP0 = 1.02, RIP = c.blow !== undefined ? c.blow : c.draw + 0.62;      // on the score's great blow
  sc.at(c.draw, () => { rest.w = 0; st.take(); st.play(B, 'upward_thrust', { fade: 0, at: UP0, speed: 0 }); st.dirty.add(B); lookFree(st, B); st.look(B, headP(v1), { weight: 0.8, rate: 4 }); });
  sc.perform(B, 'upward_thrust', [[c.draw, UP0], [RIP - 0.1, 1.3], [RIP + 0.35, 1.68], [RIP + 1.5, 2.1]], { fade: 0, root: false });
  sc.at(RIP, () => {
    const tip = B.kit.sword.tip; tip.updateWorldMatrix(true, false); tip.getWorldPosition(v1); v1.y = 0;
    ctx.bus.emit('boss-slam', { pos: v1.clone(), radius: 4, power: 1.2 }); rig.shake(0.7, 1.0, 7);
    if (B.fx && B.fx.thornBurst) B.fx.thornBurst(sword.x, sword.z, 2.6, 14, 2.4, 2.6);
    st.ripple(sword.x, sword.z, 4, 2.4); st.gust(sword.x, sword.z, 1);
    if (ctx.candles && ctx.candles.blow) ctx.candles.blow(sword.x, sword.z, 14, 1.6);
    st.bossLight(0.25);
  });
  sc.at(RIP + 1.3, () => st.play(B, 'idle', { fade: 0.9, loop: true }));
  sc.during(RIP, RIP + 2.2, (T, dt, u) => st.blade(u >= 1 ? 0.25 : 1 - 0.75 * u));
  sc.during(RIP + 0.4, c.name, (T, dt, u) => st.bossLight(u >= 1 ? 0 : 0.25 * (1 - u)));
  // the pilgrim answers: his own sword out
  sc.perform(P, 'draw_sword', [[RIP + 0.7, 0], [RIP + 1.5, 0.49]], { fade: 0.35, root: false });
  sc.at(RIP + 1.5, () => { st.sheathe(false); st.sound('sword_draw', P.pos); });
  sc.perform(P, 'draw_sword2', [[RIP + 1.5, 0], [RIP + 2.45, 0.75]], { fade: 0.05, root: false });
  sc.at(RIP + 2.45, () => st.play(P, 'idle', { fade: 0.5, loop: true }));
  sc.shot('draw', c.draw, {
    pos: (out, t) => out.set(PS.x - 3.3 + t * 0.12, 0.62 + t * 0.05, PS.z - 6.6 + t * 0.35),
    look: (out, t) => out.set(K.x + 0.2, lerp(2.6, 4.3, smoother(t / 1.4)), K.z + 1.2),
    fov: [[0, 40], [4.5, 37]], aperture: 0.1, breathe: 0.08,
  });

  // ------------------------------------------------------------------ 7. his name
  // Both in one picture across the water: the pilgrim near and small on the left, the King under the moon. He comes
  // on to his mark; the camera goes round behind the pilgrim and settles where the play camera will be.
  const adv = new Curve([[c.name + 0.6, 0], [c.name + 3.2, 1, 's']]);
  sc.at(c.name + 0.5, () => st.nameCard(NAME, 4.2));
  sc.at(c.name + 0.5, () => { const a = st.play(B, 'walk_f', { fade: 0.5, loop: true }); if (a) a.timeScale = 0.3; });
  sc.during(c.name + 0.6, c.name + 3.2, (T, dt, u) => { const k = adv.at(T); B.pos.x = lerp(K.x, BS.x, k); B.pos.z = lerp(K.z, BS.z, k); });
  sc.at(c.name + 3.0, () => st.play(B, 'idle', { fade: 0.7, loop: true }));
  const playPos = new THREE.Vector3(), playDir = new THREE.Vector3(), playLook = new THREE.Vector3(); let playFov = 50;
  const probe = () => { playFov = playPose(ctx, playPos, playDir, st.playMode); playLook.copy(playPos).addScaledVector(playDir, 16); };
  sc.at(c.name, probe); sc.during(c.end - 2.4, c.end, probe);
  const len = c.end - c.name, hand = (t) => smoother((t - len * 0.45) / (len * 0.55));
  sc.shot('name', c.name, {
    // (over his shoulder: he is a dark shape in the right third of the picture, the King and the moon in the rest of it)
    pos: (out, t) => { out.set(PS.x - 1.35 + t * 0.06, 1.72 + t * 0.03, PS.z + 3.5 + t * 0.05); out.lerp(playPos, hand(t)); },
    look: (out, t) => { out.set(K.x - 2.2, 4.4, K.z); out.lerp(playLook, hand(t)); },
    fov: { at: (t) => lerp(42, playFov, hand(t)) }, breathe: 0.06,
  });

  return sc.ready();
}

// ------------------------------------------------------------------------------------------------------ the bloom
export function buildBloom(ctx, st, rig) {
  const c = scoreCues(ctx, 'turn'), P = ctx.player, B = ctx.boss, say = line(ctx, 'king_phase');
  const m = marks(ctx, 10.5), v1 = new THREE.Vector3(), tip = new THREE.Vector3();
  const look = (B.root.userData && B.root.userData.look) || (B.char.model.userData && B.char.model.userData.look) || null;
  const headB = (out) => st.bone(B, 'Head', out), chestB = (out) => st.bone(B, 'Spine2', out);
  const tipB = (out) => { const o = B.kit.sword.tip; o.updateWorldMatrix(true, false); o.getWorldPosition(out); return out; };
  const at = (out, f, s, y) => out.set(m.bx + m.dx * f - m.dz * s, y, m.bz + m.dz * f + m.dx * s);

  const end = (skipped) => {
    B.pos.y = 0;
    st.take(); st.place(B, m.bx, m.bz, m.byaw); if (skipped) st.play(B, 'idle', { fade: 0, loop: true });
    st.place(P, m.px, m.pz, m.pyaw); if (skipped) st.play(P, 'idle', { fade: 0, loop: true });
    if (look) look.gold = undefined;                                 // (his roses follow the night again: it is the bloom's)
    st.blade(0.5); if (skipped) st.snuffAll(0); st.mood(undefined, 1); st.bossLight(null);
    lookFree(st, B); st.look(P, null);
    st.flush();
  };

  const sc = new Scene(ctx, st, rig, {
    name: 'phase2', duration: c.end, end,
    letterbox: [[0, 0], [0.5, 1, 's'], [c.end - 1.3, 1], [c.end, 0, 's']],
    exposure: [[0, 1.15], [0.5, 1, 's'], [c.roar - 0.05, 1], [c.roar + 0.25, 1.2], [c.end, 1, 's']],
  });

  // ------------------------------------------------------------------ 1. he drives the sword into the water
  const HIT = 0.13;
  sc.at(0, () => {
    st.puppets(true);
    st.place(P, m.px, m.pz, m.pyaw); st.play(P, 'idle', { fade: 0, loop: true }); st.look(P, headB(v1), { weight: 0.8, rate: 3 });
    st.take(); st.place(B, m.bx, m.bz, m.byaw); st.look(B, null);
    st.blade(1); if (look) look.gold = 0;                            // his own roses stay white until the lens is on them
    if (B.fx && B.fx.wither) B.fx.wither();
  });
  // `cast`: the blade comes down from over his head and lies along the water before him; he stays down over it
  sc.perform(B, 'cast', [[0, 2.23], [HIT, 2.37], [c.red, 2.8], [c.face + 1.0, 3.2], [c.moon - 0.2, 3.6]], { fade: 0, root: false });
  sc.at(HIT, () => {
    tipB(tip); v1.set(lerp(m.bx, tip.x, 0.6), 0, lerp(m.bz, tip.z, 0.6));
    ctx.bus.emit('boss-slam', { pos: v1.clone(), radius: 3, power: 1.3 }); rig.shake(0.8, 1.0, 8);
    st.wake(B.pos.x, B.pos.z + 1.2, tip.x, tip.z, 1.2);
    if (B.fx && B.fx.thornBurst) B.fx.thornBurst(v1.x, v1.z, 3.0, 16, 2.2, 5.5);
  });
  sc.shot('drive', 0, {
    pos: (out, t) => { at(out, 9.6 - t * 0.2, 3.5 - t * 0.05, 0.55 + t * 0.03); },
    look: (out, t) => { const k = smoother(t / 0.8); at(out, lerp(1.6, 2.0, k), 0.3, lerp(2.5, 1.7, k) + t * 0.02); },
    fov: 46, breathe: 0.12,
  });

  // ------------------------------------------------------------------ 2. the red runs out
  // From high over the pilgrim: the red goes out from the King across the water in a ring, petal by petal, and up the
  // piers rose by rose; the petals it passes leave the water.
  sc.at(c.red - 0.1, () => st.snuffAll(c.face - c.red + 1.2));
  sc.during(c.red, c.moon + 1.5, (T, dt, u) => st.mood(undefined, u >= 1 ? 1 : smoother(u)));
  let ringAt = 0;
  sc.during(c.red, c.face + 1.5, (T, dt, u) => { const r = 3 + u * 26; if (u < 1 && r - ringAt >= 1.6) { ringAt = r; for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.2832 + r * 0.37; st.ripple(m.bx + Math.cos(a) * r, m.bz + Math.sin(a) * r, 0.5, 1.1); } } });      // the wave's front on the water
  // (from a man's height and a half behind the pilgrim, to one side: the water between them, the piers on both sides and
  // the moon are all in the picture, and the red comes toward the lens)
  sc.shot('red', c.red, {
    pos: (out, t) => { at(out, 14.6 + t * 0.25, -2.6, 3.0 + t * 0.2); },
    look: (out) => { at(out, 3.0, 0.4, 1.6); },
    fov: 48, breathe: 0.05,
  });

  // ------------------------------------------------------------------ 3. his roses
  // Close on his breast and mask, he bowed over the sword: the roses on him turn, from his heart outward, with a
  // burning edge. His line.
  sc.during(c.face + 0.3, c.moon - 0.4, (T, dt, u) => { if (look) look.gold = u >= 1 ? 1 : smoother(u); });      // (the score's chord falls in the middle of it)
  sc.at(c.line, () => st.voice('king_phase', say.text, say.seconds + 0.4, 'king'));
  sc.shot('face', c.face, {
    pos: (out, t) => { chestB(v1); at(out, 4.4 - t * 0.1, 2.5 - t * 0.06, Math.max(0.5, v1.y - 1.5) + t * 0.03); },
    look: (out) => { headB(out); chestB(v1); out.lerp(v1, 0.5); },
    lag: 5, fov: [[0, 32], [3, 30]], aperture: 0.5, breathe: 0.07,
    focus: (out) => headB(out),
  });

  // ------------------------------------------------------------------ 4. he stands up into it
  // Low from the water before the pilgrim: he rises against the moon as it deepens, arms opening, and the petals
  // go up round him; then round behind the pilgrim to where the play camera is.
  sc.at(c.moon - 0.25, () => { st.look(B, null); });
  sc.perform(B, 'roar', [[c.moon - 0.2, 0.25], [c.roar - 0.25, 1.0], [c.roar + 0.15, 1.22], [c.end - 0.5, 1.6]], { fade: 0.6, root: false });
  sc.at(c.roar, () => {
    rig.shake(0.5, 1.8, 3); st.ripple(m.bx, m.bz, 3, 2.5); st.gust(m.bx, m.bz, 1);
    if (ctx.candles && ctx.candles.blow) ctx.candles.blow(m.bx, m.bz, 16, 2.2);
    st.play(P, 'block_idle', { fade: 0.5, loop: true });
  });
  sc.at(c.end - 0.6, () => { st.play(B, 'idle', { fade: 0.6, loop: true }); st.play(P, 'idle', { fade: 0.5, loop: true }); });
  sc.during(c.moon, c.end - 0.5, (T, dt, u) => st.blade(u >= 1 ? 0.5 : 1 - 0.4 * u));
  const playPos = new THREE.Vector3(), playDir = new THREE.Vector3(), playLook = new THREE.Vector3(); let playFov = 50;
  const len = c.end - c.moon, hand = (t) => smoother((t - len * 0.5) / (len * 0.5));
  const probe = () => { playFov = playPose(ctx, playPos, playDir, st.playMode); playLook.copy(playPos).addScaledVector(playDir, 16); };
  sc.at(c.moon, probe); sc.during(c.moon + len * 0.45, c.end, probe);
  sc.shot('moon', c.moon, {
    pos: (out, t) => { at(out, 9.3 - t * 0.2, -2.7, 0.85 + t * 0.1); out.lerp(playPos, hand(t)); },
    look: (out, t) => { at(out, 0, 0.6, 5.6 + t * 0.2); out.lerp(playLook, hand(t)); },
    fov: { at: (t) => lerp(46, playFov, hand(t)) }, breathe: 0.07,
  });

  return sc.ready();
}

// ------------------------------------------------------------------------------------------------------ the ending
export function buildEnding(ctx, st, rig) {
  const c = scoreCues(ctx, 'ending'), P = ctx.player, B = ctx.boss, say = line(ctx, 'king_end');
  const m = marks(ctx, 9.5), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const look = (B.root.userData && B.root.userData.look) || (B.char.model.userData && B.char.model.userData.look) || null;
  const headB = (out) => st.bone(B, 'Head', out), chestB = (out) => st.bone(B, 'Spine2', out);
  const at = (out, f, s, y) => out.set(m.bx + m.dx * f - m.dz * s, y, m.bz + m.dz * f + m.dx * s);
  const rest = new Rest(B), petals = ctx.candles;
  const sword = { x: m.bx + m.dx * 1.75, z: m.bz + m.dz * 1.75 };

  const end = (skipped) => {
    // he stays as the cutscene left him: on one knee before his tomb, both fists on his sword, the roses white again
    st.place(B, m.bx, m.bz, m.byaw); plantDeep(st, B, sword.x, sword.z, m.byaw + SWORD_YAW, KNEEL_SINK);
    st.play(B, 'kneel_idle', { fade: skipped ? 0 : 0.2, at: 1.0, speed: 0 }); rest.w = 1;
    st.look(B, v1.set(sword.x, 0.5, sword.z + m.dz * 2), { weight: 1, rate: 60, limitPitch: BOWED });
    if (look) look.gold = 0;
    st.place(P, m.px, m.pz, m.pyaw); st.play(P, 'look_around', { fade: skipped ? 0 : 0.3, at: 5.5, speed: 0.1 }); st.sheathe(true); st.lantern(1);
    st.blade(0); st.bossLight(0); st.mood(undefined, 0);
    if (petals) { petals.snow = 0.35; if (petals.relight) petals.relight(1, 0); }
    if (B.fx && B.fx.clear) B.fx.clear();
    st.flush(); rest.update();
    // (after a skip nothing lays his fists on the cross again step by step: the game holds both as puppets, and a
    // puppet's pose is written every step, so the stage keeps doing it)
    if (!ctx.cine._briarRest) { ctx.cine._briarRest = true; ctx.gfx.onBeforeRender(() => { if (B.puppet && B.kit.swordPlanted && rest.w > 0 && ctx.game.state === 'won') rest.update(); }); }
  };

  const sc = new Scene(ctx, st, rig, {
    name: 'ending', duration: c.end, end,
    letterbox: [[0, 0], [0.6, 1, 's'], [c.end, 1]],
    fade: [[0, 0], [c.end - 2.2, 0], [c.end, 0.55, 's']],
  });
  afterStep(sc, () => rest.update());

  // ------------------------------------------------------------------ 1. he is struck down
  // Wide and low from behind the pilgrim's shoulder: the King reels and goes down on one knee; the storm breaks, the
  // thorns sink back into the water.
  sc.at(0, () => {
    st.puppets(true);
    st.place(P, m.px, m.pz, m.pyaw); st.play(P, 'idle', { fade: 0.2, loop: true }); st.look(P, headB(v1), { weight: 0.8, rate: 3 });
    st.take(); st.place(B, m.bx, m.bz, m.byaw); st.look(B, null);
    if (B.fx && B.fx.wither) B.fx.wither();
    if (look) look.gold = 1;
    st.blade(0.6);
  });
  sc.perform(B, 'kneel_down', [[0, 0.5], [1.3, 1.25], [c.pale - 0.6, 2.7]], { fade: 0.25, root: false });
  sc.at(1.75, () => { st.bone(B, 'RightLeg', v1); v1.y = 0; ctx.bus.emit('boss-slam', { pos: v1.clone(), radius: 3.2, power: 0.9 }); rig.shake(0.5, 0.9, 6); });
  sc.at(c.pale - 0.6, () => st.play(B, 'kneel_idle', { fade: 0.5, loop: true }));
  sc.shot('fall', 0, {
    pos: (out, t) => { at(out, 12.2 + t * 0.1, 2.2, 1.25 + t * 0.03); },
    look: (out, t) => { chestB(out); out.y = lerp(out.y, 3.6, 0.5); },
    lag: 3, fov: [[0, 40], [c.pale, 37]], breathe: 0.08,
  });

  // ------------------------------------------------------------------ 2. the briar lets go
  // Closer, from his side: the red goes out of the roses on him, from the crown down; the night's red goes with it;
  // and the first white petals come down.
  sc.during(c.pale - 0.4, c.face + 0.5, (T, dt, u) => { if (look) look.gold = u >= 1 ? 0 : 0.62 * (1 - smoother(u)); });      // (from 0.62 down: above that every rose on him is still wholly red)
  sc.during(c.pale, c.lie + 3, (T, dt, u) => { st.mood(undefined, u >= 1 ? 0 : 1 - smoother(u)); st.blade(u >= 1 ? 0 : 0.6 * (1 - u)); });
  sc.at(c.pale + 0.5, () => { if (petals && petals.relight) petals.relight(1, 0); });
  sc.during(c.pale, c.snow + 2, (T, dt, u) => { if (petals) petals.snow = u >= 1 ? 1 : smoother(u); });
  sc.shot('pale', c.pale, {
    pos: (out, t) => { at(out, 5.2 - t * 0.12, -4.4 + t * 0.1, 2.4 + t * 0.06); },
    look: (out) => { chestB(out); out.y += 0.3; },
    lag: 4, fov: [[0, 34], [c.face - c.pale, 31]], aperture: 0.3, breathe: 0.06,
    focus: (out) => chestB(out),
  });

  // ------------------------------------------------------------------ 3. his mask; his line
  sc.at(c.face - 0.3, () => st.look(B, v1.set(m.px, 1.6, m.pz), { weight: 0.9, rate: 1.6, head: 0.9, chest: 0.1 }));
  sc.at(c.line, () => st.voice('king_end', say.text, say.seconds + 0.4, 'king'));
  sc.at(c.line + say.seconds + 0.3, () => st.look(B, v1.set(m.bx + m.dx * 3, 0.4, m.bz + m.dz * 3), { weight: 1, rate: 1.1, limitPitch: BOWED }));
  sc.shot('face', c.face, {
    pos: (out, t) => { headB(v1); at(out, 3.3 - t * 0.05, 1.5 - t * 0.04, v1.y - 0.75 + t * 0.02); },
    look: (out) => { headB(out); out.y -= 0.1; },
    lag: 5, fov: [[0, 25], [c.lie - c.face, 23.5]], aperture: 0.6, breathe: 0.06,
    focus: (out) => headB(out),
  });

  // ------------------------------------------------------------------ 4. he sleeps again
  // From the side, the tomb and the moon beyond him: he sets his sword in the water before him, lays both fists on
  // its cross and bows his head, as he stood before the pilgrim came.
  sc.at(c.lie, () => { plantDeep(st, B, sword.x, sword.z, m.byaw + SWORD_YAW, KNEEL_SINK); st.play(B, 'kneel_idle', { fade: 0, at: 1.0, speed: 0 }); st.dirty.add(B); st.ripple(sword.x, sword.z, 1.5, 1.2); });
  sc.during(c.lie, c.lie + 1.2, (T, dt, u) => { rest.w = smoother(u); });
  sc.at(c.lie + 0.2, () => st.look(B, v1.set(sword.x, 0.5, sword.z + m.dz * 2), { weight: 1, rate: 0.9, limitPitch: BOWED }));
  sc.shot('lie', c.lie, {
    // (from the south: the toppled pier lies on the north side of the court)
    pos: (out, t) => { at(out, 3.4 + t * 0.1, -8.4 + t * 0.12, 1.5 + t * 0.05); },
    look: (out) => { at(out, 0.9, 0, 3.3); },
    fov: [[0, 36], [c.snow - c.lie, 34]], aperture: 0.2, breathe: 0.05,
  });

  // ------------------------------------------------------------------ 5. the roses fall
  // One slow crane up and back over the pilgrim: the court white with falling petals, the moon amber again, the King
  // on his knee before his tomb, small; the pilgrim puts up his sword.
  sc.at(c.snow + 1.0, () => { st.sheathe(true); st.sound('sword_draw', P.pos, 0.5); st.play(P, 'look_around', { fade: 0.8, at: 5.5, speed: 0.1 }); st.look(P, headB(v1), { weight: 0.6, rate: 1.5 }); });
  sc.shot('snow', c.snow, {
    pos: [[0, [m.px + 1.0, 1.95, m.pz + 2.7]], [c.end - c.snow, [m.px + 2.0, 9.0, Math.min(m.pz + 5.4, 13.4)], 's']],
    look: [[0, [m.bx - 0.8, 3.0, m.bz]], [c.end - c.snow, [m.bx, 1.6, m.bz + 1.5], 's']],
    fov: [[0, 40], [c.end - c.snow, 46]], breathe: 0.04,
  });

  return sc.ready();
}

// ------------------------------------------------------------------------------------------------------ the title
/** The picture behind the title: the King asleep on his sword before his tomb, the moon behind him; the camera low on the water, drifting. */
export class BriarTitle {
  constructor(ctx, stage, rig) {
    this.ctx = ctx; this.stage = stage; this.rig = rig; this.t = 0; this.on = false; this.rest = null;
    const K = ctx.arena.spawn.kneel, head = new THREE.Vector3();
    this.cam = camera({
      // low on the water west and a little north of him: he stands in the right half of the picture against the moon,
      // the court's arcades and their roses run away on the left, where the logo is
      // (the lens, his head and the moon lie on one line: from his head toward the moon is 0.06, 0.38, -0.92)
      pos: (out, t) => out.set(K.x - 0.85 + Math.sin(t * 0.04) * 0.3, 1.25 + Math.sin(t * 0.031 + 1) * 0.06, K.z + 12.2 - Math.sin(t * 0.026 + 0.4) * 0.4),
      look: (out, t) => out.set(K.x - 3.3 + Math.sin(t * 0.03) * 0.12, 4.7, K.z + 0.5),
      fov: 50, aperture: 0.2, breathe: 0.05, sway: 0.004,
      focus: (out) => { stage.bone(ctx.boss, 'Head', head); out.copy(head); },
    });
  }
  start() {
    const ctx = this.ctx, st = this.stage;
    this.on = true; this.t = 0;
    this.rest = this.rest || new Rest(ctx.boss);
    ctx.boss.puppet = true; stageAsleep(ctx, st, this.rest);
    ctx.player.puppet = true; st.play(ctx.player, 'idle', { fade: 0, loop: true }); st.hidePilgrim();
    st.flush(); this.rest.update();
    this.rig.cut(); this.update(0);
  }
  stop() {
    if (!this.on) return;
    const ctx = this.ctx, st = this.stage, s = ctx.arena.spawn;
    this.on = false; this.rest.w = 0;
    st.take(); st.place(ctx.boss, s.boss.x, s.boss.z, s.boss.yaw || 0); st.play(ctx.boss, 'idle', { fade: 0, loop: true }); lookFree(st, ctx.boss); st.bossLight(null);
    st.place(ctx.player, s.player.x, s.player.z, s.player.yaw); st.lantern(1);
    st.flush(); st.release();
    ctx.gfx.post.dof.on = false;
  }
  update(dt) {
    if (!this.on) return;
    this.t += dt;
    this.stage.update(dt);
    this.rest.update();
    this.rig.apply(this.cam, this.t, dt, this.t);
  }
}
