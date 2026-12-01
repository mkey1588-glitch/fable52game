import * as THREE from 'three';
import { makeGun, M } from './character.js';
import { glowTex } from './textures.js';
import { A } from './assets.js';

const dir = new THREE.Vector3(), end = new THREE.Vector3(), muz = new THREE.Vector3();
const lerp = (a, b, t) => a + (b - a) * t;
const AK = 0.0155; // metres per unit of the rifle model

function limb(a, b, r, mat) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 3, 8), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

// First-person player: body box in the physics world, camera at the eyes, rifle in view.
export class Player {
  constructor(game) {
    this.game = game;
    this.body = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0.24, h: 1.75, onGround: true, ground: null, knock: 0 };
    this.keys = new Set(); this.fire = false; this.aim = false;
    this.eye = 1.62;

    const vm = this.vm = new THREE.Group();
    const gun = this.gun = makeGun(); gun.rotation.y = Math.PI; vm.add(gun);
    const sleeve = M(0x2a2b31), skin = M(0x6b4226);
    gun.add(limb(new THREE.Vector3(-0.01, -0.09, 0.02), new THREE.Vector3(-0.16, -0.3, -0.34), 0.04, sleeve));
    gun.add(limb(new THREE.Vector3(0.02, -0.04, 0.4), new THREE.Vector3(0.22, -0.28, -0.08), 0.04, sleeve));
    const hand = new THREE.SphereGeometry(0.048, 8, 6);
    for (const p of [[-0.005, -0.075, 0.035], [0.012, -0.03, 0.41]]) { const h = new THREE.Mesh(hand, skin); h.position.set(...p); gun.add(h); }
    this.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(4, 2.6, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.flash.position.copy(gun.muzzle.position); this.flash.position.z += 0.06; this.flash.visible = false; gun.add(this.flash);
    if (A.ak) { // the real rifle and arms replace the simple ones; it was modelled around a camera at its origin, looking down +Z
      gun.traverse(o => { if (o.isMesh) o.visible = false; });
      const ak = A.ak.scene; ak.rotation.y = Math.PI; ak.scale.setScalar(AK); vm.add(ak);
      this.mixer = new THREE.AnimationMixer(ak);
      this.fireAct = this.mixer.clipAction(A.ak.animations[0]); this.fireAct.setLoop(THREE.LoopOnce); this.fireAct.timeScale = 1.7;
      gun.muzzle.position.set(-5.45 * AK, -3.4 * AK, 47.6 * AK);
      this.flash.position.copy(gun.muzzle.position); this.flash.position.z += 0.05;
      this.real = true;
    }
    vm.traverse(o => { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; });
    game.camera.add(vm); game.scene.add(game.camera);

    addEventListener('keydown', e => { this.keys.add(e.code); if (e.code === 'Space' && game.state === 'play') e.preventDefault(); });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this.fire = this.aim = false; });
    const c = game.renderer.domElement;
    c.addEventListener('mousedown', e => { if (e.button === 0) this.fire = true; if (e.button === 2) this.aim = true; });
    addEventListener('mouseup', e => { if (e.button === 0) this.fire = false; if (e.button === 2) this.aim = false; });
    c.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => {
      if (game.state !== 'play') return;
      if (document.pointerLockElement !== c && !game.noLock) return;
      const s = 0.0022 * (1 - this.ads * 0.45);
      this.yaw -= e.movementX * s;
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - e.movementY * s));
    });
    // Touch: the left side of the screen is a move stick, the rest looks around. FIRE and JUMP are buttons over the game (index.html).
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), stick = this.stick = { id: null, x0: 0, y0: 0, x: 0, z: 0 }, look = { id: null, x: 0, y: 0 };
    const turn = t => { this.yaw -= (t.clientX - look.x) * 0.0058; this.pitch = clamp(this.pitch - (t.clientY - look.y) * 0.0048, -1.45, 1.45); look.x = t.clientX; look.y = t.clientY; };
    const down = (e, el) => {
      if (game.state !== 'play') return;
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (el === c && t.clientX < innerWidth * 0.42 && stick.id === null) Object.assign(stick, { id: t.identifier, x0: t.clientX, y0: t.clientY, x: 0, z: 0 });
        else if (look.id === null) Object.assign(look, { id: t.identifier, x: t.clientX, y: t.clientY });
      }
    };
    const move = e => {
      if (game.state !== 'play') return;
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === stick.id) { stick.x = clamp((t.clientX - stick.x0) / 55, -1, 1); stick.z = clamp((stick.y0 - t.clientY) / 55, -1, 1); }
        else if (t.identifier === look.id) turn(t);
      }
    };
    const up = e => { for (const t of e.changedTouches) { if (t.identifier === stick.id) { stick.id = null; stick.x = stick.z = 0; } if (t.identifier === look.id) look.id = null; } };
    const fireB = document.getElementById('tfire'), jumpB = document.getElementById('tjump');
    for (const el of [c, fireB, jumpB]) {
      el.addEventListener('touchstart', e => { down(e, el); if (el === fireB) this.fire = true; if (el === jumpB) this.keys.add('Space'); }, { passive: false });
      el.addEventListener('touchmove', move, { passive: false }); // a thumb holding FIRE can still drag to aim
      for (const n of ['touchend', 'touchcancel']) el.addEventListener(n, e => { up(e); if (el === fireB) this.fire = false; if (el === jumpB) this.keys.delete('Space'); });
    }
    this.reset();
  }

  reset() {
    const s = this.game.world.start, b = this.body;
    b.x = s.x; b.y = s.y; b.z = s.z; b.vx = b.vy = b.vz = 0; b.onGround = true; b.ground = null; b.knock = 0;
    this.yaw = s.yaw; this.pitch = 0; this.hp = 100; this.alive = true;
    this.mag = 30; this.reserve = 150; this.reloadT = 0; this.fireT = 0; this.lastHurt = -99;
    this.shots = 0; this.hits = 0; this.speed = 0; this.bob = 0; this.kick = 0; this.rec = 0; this.ads = 0; this.visY = s.y; this.stepT = 0; this.flashT = 0;
  }

  reload() {
    if (this.reloadT > 0 || this.mag >= 30 || this.reserve <= 0) return;
    this.reloadT = 1.7; this.game.sound.reload();
  }

  hurt(d, why) {
    if (!this.alive) return;
    this.hp -= d; this.lastHurt = this.game.time;
    this.game.sound.hurt(); this.game.onHurt(d);
    if (this.hp <= 0) { this.hp = 0; this.alive = false; this.game.lose(why); }
  }

  shoot() {
    const g = this.game, cam = g.camera, b = this.body;
    this.mag--; this.fireT = 0.1; this.shots++; this.kick = 1;
    if (this.fireAct) this.fireAct.reset().play();
    cam.updateMatrixWorld();
    cam.getWorldDirection(dir);
    const s = lerp(0.012, 0.003, this.ads) * (this.speed > 2 ? 1.5 : 1);
    dir.x += (Math.random() - 0.5) * s; dir.y += (Math.random() - 0.5) * s; dir.z += (Math.random() - 0.5) * s; dir.normalize();
    const o = cam.position;
    const wt = g.physics.raycast(o.x, o.y, o.z, dir.x, dir.y, dir.z, 220), box = g.physics.hit;
    const eh = g.enemies.hitscan(o, dir, wt);
    const t = eh ? eh.t : wt;
    end.copy(o).addScaledVector(dir, t);
    this.gun.muzzle.getWorldPosition(muz);
    g.fx.tracer(muz, end); g.fx.flash(muz);
    this.flash.visible = true; this.flashT = 0.045;
    this.flash.scale.setScalar(0.22 + Math.random() * 0.16); this.flash.material.rotation = Math.random() * 6.28;
    if (eh) {
      this.hits++;
      eh.enemy.hurt(eh.head ? 200 : 55, 'shot');
      const e = eh.enemy;
      e.flinch = 0.25;
      g.fx.puff(end, 0xb5140e, e.boss ? 0.16 : 0.11, 2, 0.9); g.fx.sparks(end, e.boss ? 10 : 6, 0x8a0f0a, 2.6, 0.013, false);
      if (e.boss) g.fx.sparks(end, 7, 0xffd070, 6, 0.02, true); // rounds ringing off his vest
      g.hitmark(eh.head, !e.alive);
    } else if (wt < 220) g.impact(o, dir, end, box);
    g.sound.shot();
    g.enemies.alarm(b.x, b.z, 28);
    this.rec = Math.min(0.11, this.rec + 0.007 + Math.random() * 0.004);
    this.yaw += (Math.random() - 0.5) * 0.005;
    if (this.mag === 0) this.reload();
  }

  update(dt) {
    const g = this.game, b = this.body, k = this.keys;
    let ix = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let iz = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    ix += this.stick.x; iz += this.stick.z;
    const sprint = (k.has('ShiftLeft') || k.has('ShiftRight') || this.stick.z > 0.95) && iz > 0 && !this.aim; // the stick pushed all the way up runs
    const sp = sprint ? 7.2 : this.aim ? 2.6 : 4.4;
    const l = Math.max(1, Math.hypot(ix, iz)); ix /= l; iz /= l;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const wx = (-sy * iz + cy * ix) * sp, wz = (-cy * iz - sy * ix) * sp;
    if (b.knock > 0) b.knock -= dt;
    else { const a = Math.min(1, dt * (b.onGround ? 14 : 3)); b.vx += (wx - b.vx) * a; b.vz += (wz - b.vz) * a; }
    const jump = k.has('Space');
    if (jump && !this.jumpHeld && b.onGround) { b.vy = 5.7; b.onGround = false; }
    this.jumpHeld = jump;
    g.physics.move(b, dt);
    this.speed = Math.hypot(b.vx, b.vz);
    if (Math.abs(b.y - this.visY) > 1.2) this.visY = b.y;
    this.visY += (b.y - this.visY) * Math.min(1, dt * 16);
    if (b.onGround && this.speed > 1) {
      this.bob += dt * this.speed * 1.9;
      this.stepT -= dt * this.speed;
      if (this.stepT <= 0) { this.stepT = 2.3; g.sound.step(); }
    }
    if (g.time - this.lastHurt > 4 && this.hp < 100) this.hp = Math.min(100, this.hp + 14 * dt);

    this.fireT -= dt;
    if (this.reloadT > 0) {
      this.reloadT -= dt;
      if (this.reloadT <= 0) { const n = Math.min(30 - this.mag, this.reserve); this.mag += n; this.reserve -= n; }
    } else if (this.fire && this.fireT <= 0) {
      if (this.mag > 0) this.shoot();
      else if (this.reserve > 0) this.reload();
      else { g.sound.empty(); this.fireT = 0.3; }
    }
    if (k.has('KeyR')) this.reload();
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) this.flash.visible = false; }
    if (this.mixer) this.mixer.update(dt);

    this.ads += ((this.aim && this.reloadT <= 0 ? 1 : 0) - this.ads) * Math.min(1, dt * 12);
    this.kick *= Math.exp(-dt * 13);
    this.rec *= Math.exp(-dt * 6);
    this.pose(sprint ? 1 : 0, dt);
  }

  // place camera and rifle from the current state
  pose(sprint = 0, dt = 0.016) {
    const g = this.game, b = this.body, cam = g.camera, a = this.ads;
    const sw = Math.min(this.speed / 5, 1.3) * (1 - a * 0.75);
    cam.position.set(b.x, this.visY + this.eye + Math.sin(this.bob * 2) * 0.03 * sw, b.z);
    cam.rotation.set(Math.min(1.5, this.pitch + this.rec), this.yaw, 0, 'YXZ');
    const fov = (64 - a * 20) * (cam.aspect < 1 ? 1.4 : 1); // a phone held upright sees wider, or the street feels like a keyhole
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    this.run = lerp(this.run || 0, sprint, Math.min(1, dt * 9));
    const rl = this.reloadT > 0 ? Math.sin(Math.PI * (1 - this.reloadT / 1.7)) : 0;
    this.vm.position.set(
      (this.real ? lerp(0.035, -0.0845, a) : lerp(0.17, 0, a)) + Math.sin(this.bob) * 0.012 * sw - this.run * 0.05,
      (this.real ? lerp(-0.045, 0.004, a) : lerp(-0.2, -0.098, a)) + Math.abs(Math.sin(this.bob)) * 0.012 * sw - rl * 0.12 - this.run * 0.04,
      (this.real ? lerp(-0.02, -0.2, a) : lerp(-0.34, -0.2, a)) + this.kick * (this.real ? 0.025 : 0.06));
    this.vm.rotation.set(this.kick * 0.07 - rl * 0.7 - this.run * 0.25, lerp(0.04, 0, a) + this.run * 0.6, rl * 0.5);
  }
}
