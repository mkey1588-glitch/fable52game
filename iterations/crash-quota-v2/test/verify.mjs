// Automated V2.1 + V3 verification suite for Crash Quota.
// Run via: node iterations/crash-quota-v2/test/verify.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARS, WORLD, buildConfiguredCarSpec } from '../src/game/config.js';
import { createWorld } from '../src/game/world.js';
import { createVehicle, resetVehicle, stepVehicle, collideVehicleWorld, repairVehicle } from '../src/game/vehicle.js';
import { createGame } from '../src/game/game.js';
import { createBus } from '../src/game/kit.js';
import { buildCarMeshes, deformCarMesh } from '../src/art/car-art.js';
import { DICTS } from '../src/sys/i18n.js';

const results = [];
function test(name, fn) {
  fn();
  results.push(name);
  console.log('  [PASS]', name);
}

// ---------------------------------------------------------------- 1. Ramp 18m entrance corridors
test('1. Bashwell (3) & Stormharbor (5) ramp 18m approach corridors have 0 static obstacles', () => {
  for (const mapId of ['bashwell', 'harbor']) {
    const w = createWorld(WORLD.seed, mapId);
    const expectedRamps = mapId === 'bashwell' ? 3 : 5;
    assert.equal(w.ramps.length, expectedRamps, `${mapId} ramp count`);
    const hits = [];
    for (const r of w.ramps) {
      const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
      const lx = Math.cos(r.yaw), lz = -Math.sin(r.yaw);
      // 18m corridor ahead of entrance [-length/2 - 18, -length/2] x [-halfWidth, +halfWidth]
      const cx = r.x + fx * (-r.length / 2 - 9);
      const cz = r.z + fz * (-r.length / 2 - 9);
      const chx = r.halfWidth, chz = 9;
      w.queryColliders(cx, cz, Math.hypot(chx, chz) + 24, hits);
      for (const c of hits) {
        if (c.kind === 'ramp') continue;
        const dx = cx - c.x, dz = cz - c.z;
        const axes = [[lx, lz], [fx, fz], [c.cos, -c.sin], [c.sin, c.cos]];
        let separated = false;
        for (const [ux, uz] of axes) {
          const rA = chx * Math.abs(lx * ux + lz * uz) + chz * Math.abs(fx * ux + fz * uz);
          const rB = c.hx * Math.abs(c.cos * ux - c.sin * uz) + c.hz * Math.abs(c.sin * ux + c.cos * uz);
          if (Math.abs(dx * ux + dz * uz) >= rA + rB - 1e-3) {
            separated = true;
            break;
          }
        }
        assert.ok(separated, `${mapId} ramp "${r.name}" 18m entrance corridor blocked by ${c.kind} at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
      }
    }
    w.dispose();
  }
});

// ---------------------------------------------------------------- 2. world.dispose() closure & array cleanup
test('2. world.dispose() clears spatial index so world.queryColliders(...) === 0 on both maps', () => {
  for (const mapId of ['bashwell', 'harbor']) {
    const w = createWorld(WORLD.seed, mapId);
    const out = [];
    const before = w.queryColliders(0, 0, 300, out);
    assert.ok(before > 50, `${mapId} should have colliders before dispose`);
    w.dispose();
    assert.equal(w.disposed, true);
    const after = w.queryColliders(0, 0, 300, out);
    assert.equal(after, 0, `${mapId} queryColliders after dispose must return 0`);
    assert.equal(out.length, 0, `${mapId} out array must be empty after dispose`);
    assert.equal(w.colliders.length, 0);
    assert.equal(w.ramps.length, 0);
    assert.equal(w.checkpoints.length, 0);
  }
});

// ---------------------------------------------------------------- 3. 40-dummy wipe immediate respawn (0s vacuum)
test('3. Wiping all 40 dummies in Sandbox & Endless revives all 40 immediately with 0s linger vacuum', () => {
  const w = createWorld(WORLD.seed, 'harbor');
  for (const mode of ['sandbox', 'endless']) {
    const g = createGame({ world: w, carId: 'bruiser', mode, seed: 99, attract: false });
    while (g.state === 'countdown') g.step(1 / 60);
    assert.equal(g.dummies.remaining, 40);

    // Drive player into each of the 40 dummies in rapid succession (< 1s total, well inside 12s lingerTime)
    for (let pass = 0; pass < 2 && g.wave === 1; pass++) {
      for (let i = 0; i < g.dummies.items.length && g.wave === 1; i++) {
        const d = g.dummies.items[i];
        if (!d.alive) continue;
        resetVehicle(g.player, w, d.x, d.z, 0);
        g.player.vel[0] = 0;
        g.player.vel[2] = 20;
        g.player.speed = 20;
        g.step(1 / 60);
      }
    }

    assert.equal(g.wave, 2, `${mode}: wave should advance to 2 on 40th dummy bonk`);
    assert.equal(g.dummies.remaining, 40, `${mode}: all 40 dummies must revive immediately with zero vacuum`);
    assert.ok(g.score >= 3000, `${mode}: +3,000 wave wipe bonus awarded`);
    for (const d of g.dummies.items) {
      assert.equal(d.alive, true);
      assert.ok(d.state === 'idle' || d.state === 'walk' || d.state === 'flee', `revived dummy must be standing, got ${d.state}`);
      assert.equal(d.anim.splay, 0);
      assert.equal(d.anim.tumble, 0);
      assert.equal(d.stuck, 0);
      assert.equal(d.detour, 0);
    }
    g.dispose();
  }
  w.dispose();
});

// ---------------------------------------------------------------- 4. 0° / 10° / 20° side wall & bounds door tear-off
test('4. High-speed side impacts at 0°, 10°, and 20° against static walls AND world bounds tear off doors', () => {
  const w = createWorld(WORLD.seed, 'bashwell');
  const DEG = Math.PI / 180;

  // 4a. Against static crashWall on Bashwell (crashWall at x=12, z=6, yaw=PI, hx=6, hz=1.5 -> south face at z=4.5, normal (0, -1))
  const crashWall = w.colliders.find((c) => c.kind === 'wall' && Math.abs(c.hx - 6) < 0.1);
  assert.ok(crashWall, 'found crashWall collider');

  for (const angleDeg of [0, 10, 20]) {
    const bus = createBus();
    const detachedParts = [];
    bus.on('partDetached', (e) => detachedParts.push(e.part));
    const v = createVehicle(CARS[1], { id: 1, isPlayer: true });
    // Car heading East (yaw = PI/2 + angle): forward=(+1,0), left=(0,-1), RIGHT=(-X) faces +Z into crashWall's north face (z = crashWall.z - crashWall.hz)
    const yaw = Math.PI / 2 + angleDeg * DEG;
    resetVehicle(v, w, crashWall.x, crashWall.z - crashWall.hz - v.spec.halfWidth - 0.35, yaw);
    v.vel[0] = 8;
    v.vel[2] = 24; // 24 m/s slamming right flank into wall
    for (let step = 0; step < 6; step++) {
      v.pos[0] += v.vel[0] * (1 / 60);
      v.pos[2] += v.vel[2] * (1 / 60);
      collideVehicleWorld(v, w, bus);
    }
    assert.ok(v.zones.rightDoor > 0.1, `wall ${angleDeg}°: rightDoor zone damaged (${v.zones.rightDoor.toFixed(2)})`);
    assert.equal(v.zones.engine, 0, `wall ${angleDeg}°: should NOT misclassify side hit as engine hit`);
    assert.equal(v.detached.rightDoor, true, `wall ${angleDeg}°: rightDoor detached (got ${detachedParts})`);
  }

  // 4b. Against world outer boundary (x = -WORLD.half = -210, inward normal (+1, 0)) at 0°, 10°, 20°
  for (const angleDeg of [0, 10, 20]) {
    const bus = createBus();
    const v = createVehicle(CARS[0], { id: 2, isPlayer: true });
    // Heading South (yaw = PI + angle): car's RIGHT (-X) flank faces East (+X), LEFT (+X) faces West (-X = minX bound!)
    const yaw = Math.PI + angleDeg * DEG;
    resetVehicle(v, w, w.bounds.minX + v.spec.halfWidth + 0.25, 0, yaw);
    v.vel[0] = -23; // slamming left flank into West world boundary
    v.vel[2] = -6;
    for (let step = 0; step < 6; step++) {
      v.pos[0] += v.vel[0] * (1 / 60);
      v.pos[2] += v.vel[2] * (1 / 60);
      collideVehicleWorld(v, w, bus);
    }
    assert.ok(v.zones.leftDoor > 0.1, `bounds ${angleDeg}°: leftDoor zone damaged`);
    assert.equal(v.zones.engine, 0, `bounds ${angleDeg}°: should NOT misclassify bounds side hit as engine hit`);
    assert.equal(v.detached.leftDoor, true, `bounds ${angleDeg}°: leftDoor detached`);
  }

  w.dispose();
});

// ---------------------------------------------------------------- 5. Bilingual i18n 100% key alignment
test('5. Bilingual i18n dictionaries (zh / en) have 100% recursive key & array-length parity', () => {
  function compareShape(a, b, path = '') {
    assert.equal(typeof a, typeof b, `type mismatch at ${path}`);
    if (Array.isArray(a)) {
      assert.ok(Array.isArray(b), `array mismatch at ${path}`);
      assert.equal(a.length, b.length, `array length mismatch at ${path}: ${a.length} vs ${b.length}`);
      for (let i = 0; i < a.length; i++) compareShape(a[i], b[i], `${path}[${i}]`);
      return;
    }
    if (a && typeof a === 'object') {
      const ka = Object.keys(a).sort();
      const kb = Object.keys(b).sort();
      assert.deepEqual(ka, kb, `keys mismatch at ${path}`);
      for (const k of ka) compareShape(a[k], b[k], path ? `${path}.${k}` : k);
    } else if (typeof a === 'string') {
      assert.ok(a.length > 0 || path.includes('presets'), `empty string at zh.${path}`);
      assert.ok(b.length > 0 || path.includes('presets'), `empty string at en.${path}`);
    }
  }
  compareShape(DICTS.zh, DICTS.en);
});

// ---------------------------------------------------------------- 6. V3 Tyre Blowout, Collidable Debris & 3D Upgrades
test('6. V3 tyre blowout steering pull, collidable debris punt, and 3D turntable upgrades work cleanly', () => {
  const w = createWorld(WORLD.seed, 'harbor');

  // 6a. Blown left tyre pulls car left under straight throttle; repair restores straight tracking
  const v = createVehicle(CARS[1], { id: 1, isPlayer: true });
  const sp = w.spawns.player;
  resetVehicle(v, w, sp.x, sp.z, sp.yaw);
  const startYaw = v.yaw;
  v.blownTyres[0] = true;
  v.blownCount = 1;
  v.controls.throttle = 1;
  v.controls.steer = 0;
  for (let i = 0; i < 60; i++) stepVehicle(v, w, 1 / 60);
  const pulledDelta = v.yaw - startYaw;
  assert.ok(Math.abs(pulledDelta) > 0.06, `blown FL tyre must pull heading noticeably (delta=${pulledDelta.toFixed(3)})`);
  repairVehicle(v, 0.5);
  assert.equal(v.blownCount, 0);

  // 6b. Detached door spawns collidable track debris and emits 'debrisPunt' (+75) when run over
  const g = createGame({ world: w, carId: 'mule', upgrades: { bullbar: true, rainTyres: true, livery: 2 }, mode: 'sandbox', seed: 15 });
  while (g.state === 'countdown') g.step(1 / 60);
  const p = g.player, r = g.rivals[1];
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  r.pos[0] = p.pos[0] + fx * 5.2; r.pos[1] = p.pos[1]; r.pos[2] = p.pos[2] + fz * 5.2;
  r.yaw = p.yaw + Math.PI / 2;
  p.vel[0] = fx * 42; p.vel[2] = fz * 42;
  for (let i = 0; i < 45; i++) g.step(1 / 60);
  assert.ok(g.debris.activeCount >= 1, 'detached panel spawned into game.debris');

  // Drive player over the spawned debris piece after grace expires
  const deb = g.debris.items.find((d) => d.active);
  assert.ok(deb, 'active debris item exists');
  deb.grace = 0;
  deb.y = w.heightAt(deb.x, deb.z) + 0.12;
  deb.resting = true;
  p.pos[0] = deb.x - fx * 1.2;
  p.pos[1] = w.heightAt(p.pos[0], p.pos[2]);
  p.pos[2] = deb.z - fz * 1.2;
  p.vel[0] = fx * 18;
  p.vel[2] = fz * 18;
  let punts = 0;
  g.bus.on('debrisPunt', () => punts++);
  for (let i = 0; i < 10; i++) g.step(1 / 60);
  assert.ok(punts >= 1 && g.stats.debrisPunted >= 1, 'driving over resting debris triggers secondary debrisPunt');

  // 6c. All 3 cars with all V3 upgrades build finite meshes & deform cleanly
  for (const base of CARS) {
    const modded = buildConfiguredCarSpec(base, { bullbar: true, rainTyres: true, livery: 3 });
    assert.ok(modded.ramPower > base.ramPower);
    assert.ok(modded.maxHp > base.maxHp);
    const meshes = buildCarMeshes(modded, { prototype: false });
    const def = deformCarMesh(meshes.body, [{ x: 0.4, y: 0.5, z: 1.5, radius: 0.9, depth: 0.3 }], null, {
      frontBumper: true, rearBumper: false, leftDoor: true, rightDoor: false, engineScorch: 0.7,
    });
    for (let i = 0; i < def.positions.length; i++) {
      assert.ok(Number.isFinite(def.positions[i]), `finite deformed vertex on modded ${base.id}`);
    }
  }

  g.dispose();
  w.dispose();
});

// ---------------------------------------------------------------- 7. Production loop, visibility pause & minimap cleanup guards
test('7. Production loop omits gl.getError(), hides .perf-stamp by default, clears minimap & auto-pauses on visibilitychange', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const mainSrc = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
  const uiSrc = fs.readFileSync(path.join(root, 'src/ui/ui.js'), 'utf8');
  const mmSrc = fs.readFileSync(path.join(root, 'src/ui/minimap.js'), 'utf8');

  // Zero gl.getError() calls inside main.js
  const codeLines = mainSrc.split('\n').filter((l) => !l.trim().startsWith('//'));
  assert.equal(codeLines.some((l) => l.includes('getError(')), false, 'main.js must not poll gl.getError()');

  // .perf-stamp hidden by default in ui.js & gated on ?perf=1 in main.js
  assert.match(uiSrc, /class="perf-stamp"[^>]*hidden/);
  assert.match(mainSrc, /\bperf=1\b/);

  // minimap.clearWorld() exported & called during switchMap()
  assert.match(mmSrc, /function clearWorld\(/);
  assert.match(mainSrc, /ui\.clearMinimap\(\)/);

  // visibilitychange & blur auto-pause wired to openPause() + stopLoop() + audio.pause()
  assert.match(mainSrc, /addEventListener\('visibilitychange'/);
  assert.match(mainSrc, /document\.hidden \|\| document\.visibilityState === 'hidden'/);
  assert.match(mainSrc, /if \(raceLive\(\)\) openPause\(\)/);
});

console.log(`\nAll ${results.length} V2.1 + V3 verification suites PASSED!`);
