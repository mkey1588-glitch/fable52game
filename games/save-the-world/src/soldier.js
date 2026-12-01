import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { A } from './assets.js';
import { makeGun } from './character.js';

// A rigged, animated fighter. The wrapper group faces +Z like everything else.
const UP = new THREE.Vector3(0, 1, 0);
const q = new THREE.Quaternion(), pq = new THREE.Quaternion(), m = new THREE.Matrix4();
const vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3();
const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), d2 = new THREE.Vector3();

export function makeSoldier({ tint = 0x34363e, scale = 1 } = {}) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const inner = new THREE.Group(); inner.scale.setScalar(scale); root.add(inner);
  const model = SkeletonUtils.clone(A.soldier.scene); inner.add(model);
  const bones = {};
  model.traverse(o => {
    if (o.isBone) bones[o.name.replace('mixamorig', '')] = o;
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.material = o.material.clone(); o.material.color.set(tint); }
  });
  const mixer = new THREE.AnimationMixer(model), acts = {};
  for (const clip of A.soldier.animations) {
    if (clip.name === 'TPose') continue;
    const act = mixer.clipAction(clip); act.play(); act.setEffectiveWeight(clip.name === 'Idle' ? 1 : 0);
    act.time = Math.random() * clip.duration; acts[clip.name] = act;
  }
  const gun = makeGun(), hand = bones.RightHand, ws = new THREE.Vector3();
  root.updateMatrixWorld(true); hand.getWorldScale(ws);
  const k = scale / ws.x;
  gun.scale.setScalar(k); gun.rotation.x = -Math.PI / 2; gun.position.set(0, 0.1 * k, 0.03 * k);
  hand.add(gun);
  return { root, bones, mixer, acts, gun, w: { Idle: 1, Walk: 0, Run: 0 } };
}

// Turn a bone so it points along `dir` (bones run along their own +Y).
function point(bone, dir) {
  vy.copy(dir).normalize();
  vz.copy(UP).addScaledVector(vy, -UP.dot(vy)).normalize().negate();
  vx.crossVectors(vy, vz);
  m.makeBasis(vx, vy, vz); q.setFromRotationMatrix(m);
  bone.parent.getWorldQuaternion(pq);
  bone.quaternion.copy(pq.invert().multiply(q));
  bone.updateMatrixWorld(true);
}

// speed picks idle, walk or run. With a target, both arms raise the rifle at it.
export function animSoldier(s, dt, speed, target) {
  const want = speed < 0.3 ? 'Idle' : speed < 2.6 ? 'Walk' : 'Run';
  for (const k in s.w) { s.w[k] += ((k === want ? 1 : 0) - s.w[k]) * Math.min(1, dt * 8); s.acts[k].setEffectiveWeight(s.w[k]); }
  s.mixer.update(dt);
  if (!target) return;
  const B = s.bones;
  s.root.updateMatrixWorld(true);
  B.RightArm.getWorldPosition(a);
  d.copy(target).sub(a).normalize();
  point(B.RightArm, d); point(B.RightForeArm, d); point(B.RightHand, d);
  B.RightHand.getWorldPosition(b); b.addScaledVector(d, 0.36);
  B.LeftArm.getWorldPosition(a);
  d2.copy(b).sub(a).normalize();
  point(B.LeftArm, d2); point(B.LeftForeArm, d2);
}
