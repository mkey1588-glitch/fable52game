// What the Briar King carries and wears (docs/modules/briar_king.md): the great sword in both fists, wound with the
// briar that grew out of them, and a torn crimson mantle from his shoulders. His crown, his plate and the roses on
// him are his own skin (gfx/materials.js, the `king` look).
//
//   const kit = dressKing(ctx, char)
//   kit.sword   = { object, base, tip, radius, glow }      glow 0..1: the roses and thorns on the blade smoulder before it can hurt
//   kit.plantSword(x, z, yaw), kit.takeSword()             upright in the floor at a place in the world / back in his fist
//   kit.mantle                                             cloth
//   kit.bloom                                              0..1, read from his look each step: the blade's roses turn with his own
//   kit.update(dt) after char.update(dt); kit.teleport(); kit.fade 0..1; kit.dispose()
//
// The hold is the Cantor's measured one (weapons.js, HOLDS.king: the same great-sword clips), and the left fist is
// brought the last of the way onto the grip as hers is. His gauntlets are one piece: no finger closes.
import * as THREE from 'three';
import * as W from './weapons.js';
import { Kit, onBone, wallOn } from './wardrobe.js';
import { WATER_Y } from '../core/constants.js';

const TEX = 'assets/models/props/';
export const ASSETS = {
  'prop.briarsword': TEX + 'briarsword.glb',
  'prop.tex.mantle': { url: TEX + 'tex_mantle.webp', type: 'texture', srgb: true },
};

const DEG = Math.PI / 180;
const FLOOR = WATER_Y + 0.012;
const PLANT_DEPTH = 0.13;                             // how much of the blade stands in the floor when it is planted (his own units)
const WHITE = new THREE.Color().setRGB(0.95, 0.90, 0.80), CRIMSON = new THREE.Color().setRGB(0.42, 0.028, 0.034);
const EMBER = new THREE.Color().setRGB(1.0, 0.62, 0.30), BLOOD = new THREE.Color().setRGB(1.0, 0.085, 0.06);
const _o = new THREE.Vector3(), _ax = new THREE.Vector3(), _t = new THREE.Vector3(), _v = new THREE.Vector3(), _p0 = new THREE.Vector3(), _p1 = new THREE.Vector3(), _c = new THREE.Color();

/** The Briar King: the briar-wound great sword and the mantle. */
export function dressKing(ctx, char) {
  const kit = new Kit(ctx, char, 'king'), body = kit.body, B = char.bones;
  kit.wind.set(-0.3, 0, 0.45);                          // the night air comes down off the moon's side, across the court
  // ---- his body, for the mantle and for his own blade to keep out of (measured on his skin at rest: his own units)
  kit.cap('chest', ['Spine2', 0, 1.30, -0.01], ['Spine2', 0, 1.40, -0.02], 0.19);
  kit.cap('shoulders', ['Spine2', -0.2, 1.40, -0.03], ['Spine2', 0.2, 1.40, -0.03], 0.105);
  kit.cap('waist', ['Hips', 0, 1.08, 0.015], ['Spine1', 0, 1.22, 0.01], 0.155);
  kit.cap('hipL', ['Hips', 0.085, 1.0, 0.015], ['Hips', 0.085, 0.9, 0.015], 0.14);
  kit.cap('hipR', ['Hips', -0.085, 1.0, 0.015], ['Hips', -0.085, 0.9, 0.015], 0.14);
  kit.cap('head', ['Head', 0, 1.57, -0.012], ['Head', 0, 1.72, -0.012], 0.125);       // head and crown together
  for (const s of ['Left', 'Right']) {
    kit.limb('thigh' + s[0], s + 'UpLeg', s + 'Leg', 0.1); kit.limb('shin' + s[0], s + 'Leg', s + 'Foot', 0.085);
    kit.limb('arm' + s[0], s + 'Arm', s + 'ForeArm', 0.09); kit.limb('fore' + s[0], s + 'ForeArm', s + 'Hand', 0.072);
  }
  body.addFree('blade', 0.035);                         // his own blade: the mantle parts for it
  body.addFree('pilgrim', 0.42 / char.scale);           // the pilgrim: a solid thing to the cloth
  body.build();

  // ---- the mantle: pinned from pauldron to pauldron round the back of his neck, down his back to the water and a
  // man's length along it. Heavy, wet at the hem, the lower half in ribbons (the picture's alpha).
  const MC = 13, MR = 22, MHALF = 84 * DEG;
  const mantle = kit.addCloth({
    name: 'kit:mantle', cols: MC, rows: MR, subdiv: 2, use: ['chest', 'shoulders', 'waist', 'hipL', 'hipR', 'thighL', 'thighR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR', 'blade', 'pilgrim'],
    rest: (i, j) => { const v = j / (MR - 1), w = 0.58 + 0.52 * Math.pow(v, 0.8); return [(i / (MC - 1) - 0.5) * w, -v * 1.74]; },
    pin: (i, j) => { if (j) return null; const a = (i / (MC - 1) - 0.5) * 2 * MHALF, k = Math.abs(a) / MHALF; return onBone(char, 'Spine2', 0.255 * Math.sin(a), 1.44 + 0.018 * k * k, -0.035 - 0.175 * Math.cos(a)); },
    away: onBone(char, 'Spine2', 0, 1.3, 0.1), gravity: 20, damping: 0.85, drag: 2.0, bend: 0.25, shear: 0.5, friction: 0.4, flutter: 0.55, thickness: 0.012,
    carry: 1.6, maxSpeed: 3.3, rise: 1.2, toss: 1.0,   // (the Cantor's four limits: cloth on a body that moves like nothing alive)
    // (it hangs from his shoulders and stays behind them: bowed to the floor after the fall, it lies on his back, not over his crown)
    walls: [wallOn(char, 'Spine2', 0, 1.36, -0.04, 0, 0.12, -1), wallOn(char, 'Spine2', 0, 1.5, 0, 0, -1, -0.25)],
    material: kit.clothMaterial({ name: 'mantle', map: 'prop.tex.mantle', weave: 9, aspect: 1.7, bump: 0.4, sheenColor: 0xff8a70, sheen: 0.35, roughness: 0.88, rim: 0.8 }),
  });

  // ---- the sword
  const swordU = W.makeFade(1.8 * char.scale, 'king');  // (its own share in kit.fade: a sword left standing in the floor stays)
  const sword = W.makeWeapon(ctx, 'briarsword', { scale: 2.4, fade: swordU });
  const hand = W.grip(char); hand.add(sword.object);
  sword.glow = 0;
  const SM = sword.materials || {};
  // the left fist's place on the grip: on the figure at rest, the right fist's mirrored (as the Cantor's)
  const gripAt = new THREE.Vector3().setFromMatrixPosition(hand.userData.rest), gripLine = new THREE.Vector3().setFromMatrixColumn(hand.userData.rest, 1).normalize();
  const leftAt = W.mirrored(gripAt), leftLine = W.mirrored(gripLine);
  const leftArm = W.makeArm(char, 'Left', { point: leftAt, line: leftLine });
  // where a clip would carry the blade through his own head, crown or body, his wrist turns, then his arm from the shoulder
  const guard = W.makeCarry(char, { object: sword.object, body, names: ['head', 'chest', 'waist', 'hipL', 'hipR', 'thighL', 'thighR'], margin: 0.01,
    segs: [{ a: [0, sword.anchors.guard.position.y + 0.04, 0], b: [0, sword.tip.position.y, 0], r: 0.02 }],
    joints: [{ bone: B.RightHand, max: 0.6 }, { bone: B.RightArm, max: 0.9 }], floor: () => char.root.position.y });
  const gripLo = sword.anchors.pommel.position.y + 0.122, gripHi = -0.1;

  Object.assign(kit, {
    sword, swordPlanted: false, mantle, panels: mantle, leftOn: 0, leftPull: 0, bloom: 0, guards: { blade: guard },
    plantSword(x, z, yaw = 0) {
      kit.swordPlanted = true; const s = char.scale, o = sword.object; ctx.scene.add(o);
      const ground = ctx.arena && typeof ctx.arena.ground === 'function' ? ctx.arena.ground(x, z) : 0;
      o.scale.setScalar(s); o.rotation.set(Math.PI, yaw + Math.PI / 2, 0); o.position.set(x, ground + (sword.tip.position.y - PLANT_DEPTH) * s, z); o.updateMatrixWorld(true);
      o.visible = true;
    },
    takeSword() { kit.swordPlanted = false; const o = sword.object; hand.add(o); o.scale.setScalar(1); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); guard.rest(0.25); o.visible = kit.fade < 0.995; },
    onFade(f) { const vis = f < 0.995; mantle.mesh.castShadow = f < 0.5; mantle.mesh.visible = vis; sword.object.visible = vis || kit.swordPlanted; },
    update(dt) {
      kit.pose(); kit.readBody();
      { const a = swordU.uKit.value, b = kit.fadeU.uKit.value; a.copy(b); if (kit.swordPlanted) a.x = 0; swordU.uKitRim.value.copy(kit.fadeU.uKitRim.value); }
      if (!kit.swordPlanted) {
        guard.update(dt);
        // the left fist on the grip when the clip has it there (every two-handed clip does, to within a hand's breadth)
        const e = sword.object.matrixWorld.elements, s = char.scale;
        _o.set(e[12], e[13], e[14]); _ax.set(e[4], e[5], e[6]).normalize();
        leftArm.hollow(_v); let along = _t.subVectors(_v, _o).dot(_ax) / s; along = along < gripLo ? gripLo : along > gripHi ? gripHi : along;
        _t.copy(_o).addScaledVector(_ax, along * s);
        const d = _v.distanceTo(_t) / s, w = d < 0.14 ? 1 : d > 0.24 ? 0 : 1 - (d - 0.14) / 0.1, want = w * w * (3 - 2 * w);
        kit.leftOn += (want - kit.leftOn) * (1 - Math.exp(-dt * (want > kit.leftOn ? 9 : 6)));
        const ww = kit.leftOn < 0.004 ? 0 : kit.leftOn, far = d > 0.24 ? 0.24 / d : 1;
        if (far < 1) _t.lerpVectors(_v, _t, far);
        kit.leftPull = d * far * ww;
        if (ww > 0) { leftArm.align(_ax, ww * far); leftArm.reach(_t, ww); }
      } else { kit.leftOn = 0; kit.leftPull = 0; }
      kit.begin(dt);
      sword.base.getWorldPosition(_p0); sword.tip.getWorldPosition(_p1); body.setFree('blade', _p0.x, _p0.y, _p0.z, _p1.x, _p1.y, _p1.z);
      { const p = ctx.player, q = p && p.pos; if (q && p.alive !== false) body.setFree('pilgrim', q.x, q.y + 0.4, q.z, q.x, q.y + 1.4, q.z); else body.setFree('pilgrim', 0, -1e4, 0, 0, -1e4 - 1, 0); }
      for (const c of kit.cloths) c.update(dt);
      kit.hems(dt, [mantle], 0.9);
      // the roses on the blade turn with his own (his look's "gold" is the bloom), and roses and thorns smoulder before the blade can hurt
      const look = kit.look, g = kit.bloom = look && typeof look.gold === 'number' ? Math.min(1, Math.max(0, look.gold)) : 0, glow = sword.glow || 0;
      if (SM.rose) { SM.rose.color.copy(WHITE).lerp(CRIMSON, g); SM.rose.emissive.copy(EMBER).lerp(BLOOD, g); SM.rose.emissiveIntensity = 0.35 * g + (0.5 + 1.6 * g) * glow; }
      if (SM.briar) { SM.briar.emissive.copy(EMBER).lerp(BLOOD, g); SM.briar.emissiveIntensity = (0.25 + 0.9 * g) * glow; }
      if (SM.steel_old) { if (!SM.steel_old.emissive.r) SM.steel_old.emissive.copy(_c.setRGB(1.0, 0.5, 0.3)); SM.steel_old.emissiveIntensity = 0.05 * glow; }
      kit.end();
    },
    dispose() {
      W.disposeWeapon(sword);
      if (hand.parent) hand.parent.remove(hand);
      kit.disposeKit();
    },
  });
  return kit;
}
