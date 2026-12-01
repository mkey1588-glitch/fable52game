import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { loadAssets } from './assets.js';
import { Physics } from './physics.js';
import { buildWorld } from './world.js';
import { Traffic } from './vehicles.js';
import { Player } from './player.js';
import { Enemies } from './enemies.js';
import { FX } from './fx.js';
import { Sound } from './audio.js';
import { buildRoom } from './room.js';
import { MISSIONS } from './missions.js';
import { track, trackVisit } from './track.js';
import { glowTex } from './textures.js';

const $ = id => document.getElementById(id);
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// AgX is the same film-like view transform Blender uses by default
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;

track('open'); // before anything loads, so people who leave during loading still show up
await loadAssets(f => { $('loadfill').style.width = Math.round(f * 100) + '%'; }, 'room'); // the street loads later, behind the room

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(64, 16 / 9, 0.06, 900);
const game = { scene, camera, renderer, props: [], physics: new Physics(), sound: new Sound(), state: 'room', time: 0, clock: 0, characters: [], noLock: false, kills: 0, stage: 0 };
window.game = game;
// ---- the street: built once its files have arrived, while the player is still in the room ----
let pickups = [], bagPos = null, bag = null, home = null, homeMark = null;
function buildStreet() {
  game.world = buildWorld(game);
  game.fx = new FX(scene);
  game.player = new Player(game);
  game.enemies = new Enemies(game, game.world.spawns);
  game.traffic = new Traffic(game);
  game.characters = [game.player, ...game.enemies.list];

  // pickups and the bag
  const glow = glowTex();
  const std = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  function prop(parts, glowColor) {
    const g = new THREE.Group();
    for (const [m, x, y, z, w, h, d] of parts) { const o = new THREE.Mesh(unit, m); o.position.set(x, y, z); o.scale.set(w, h, d); o.castShadow = true; g.add(o); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: glowColor, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(1.3); g.add(s);
    scene.add(g); return g;
  }
  pickups = game.world.pickups.map(p => {
    const g = p.type === 'bread'
      ? prop([[std(0xb5762f), 0, 0, 0, 0.36, 0.14, 0.17], [std(0xd9a55a), 0, 0.07, 0, 0.32, 0.05, 0.13]], 0xffc070)
      : prop([[std(0x4a5a2a), 0, 0, 0, 0.32, 0.2, 0.22], [std(0x2a2a22), 0, 0.11, 0, 0.34, 0.03, 0.24]], 0x9fd070);
    g.position.set(p.x, p.y + 0.6, p.z);
    return { ...p, g, taken: false };
  });
  bagPos = game.world.bag;
  const leather = std(0x0c0c0e, 0.3);
  bag = prop([[leather, 0, 0, 0, 0.44, 0.3, 0.18], [leather, 0, 0.1, 0.095, 0.44, 0.12, 0.02], [new THREE.MeshStandardMaterial({ color: 0xd0d0d0, roughness: 0.2, metalness: 1 }), 0, 0.06, 0.11, 0.05, 0.05, 0.015]], 0xffd24a);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 18, Math.PI), leather); handle.position.y = 0.15; bag.add(handle);
  bag.position.set(bagPos.x, bagPos.y + 0.75, bagPos.z);
  home = game.world.start; homeMark = new THREE.Vector3(home.x, home.y + 1.6, home.z);
  setMission(game.mi);
}

// ---- rendering ---------------------------------------------------------------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 4, 4);
gtao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.3, thickness: 1.2, scale: 1.25, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 12 });
composer.addPass(gtao);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), 0.1, 0.5, 1.0));
composer.addPass(new OutputPass());
const screenRT = new THREE.WebGLRenderTarget(1600, 900, { type: THREE.HalfFloatType, samples: 4 });
const room = buildRoom(screenRT.texture, canvas, { files: 15, lines: 2928 }, renderer);

// ---- who is playing, and which mission they are on ------------------------------
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
game.name = (store.get('stw-name') || '').slice(0, 14);
function setMission(i) {
  game.mi = (i % MISSIONS.length + MISSIONS.length) % MISSIONS.length; game.mission = MISSIONS[game.mi]; store.set('stw-mission', game.mi);
  room.mission = game.mission; room.index = game.mi; room.total = MISSIONS.length; room.line = game.mission.line.replace('{n}', game.enemies ? game.enemies.list.length : 18); // 18 until the street is in
  if (bag) bag.visible = game.mission.need === 'bag' || game.mission.need === 'return';
}
game.room = room;
setMission(Number(store.get('stw-mission')) || 0);
// the room gets its own pipeline with a camera-lens blur
const roomComposer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
roomComposer.addPass(new RenderPass(room.scene, room.camera));
const bokeh = new BokehPass(room.scene, room.camera, { focus: 1.8, aperture: 0.002, maxblur: 0.006 });
roomComposer.addPass(bokeh);
roomComposer.addPass(new OutputPass());
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); roomComposer.setSize(w, h); bokeh.uniforms.aspect.value = w / h;
  const pr = renderer.getPixelRatio(); gtao.setSize(Math.round(w * pr * 0.5), Math.round(h * pr * 0.5)); // half-size shading keeps it fast
  room.camera.aspect = w / h; room.camera.updateProjectionMatrix();
  lift();
}
addEventListener('resize', resize); resize();
// Sharp in the room, lighter on the street: the room is a small scene and the street is a big one.
const PR_ROOM = Math.min(devicePixelRatio, 2), PR_GAME = Math.min(devicePixelRatio, 1.25);
function setPR(v) { if (renderer.getPixelRatio() === v) return; renderer.setPixelRatio(v); composer.setPixelRatio(v); roomComposer.setPixelRatio(v); resize(); }
setPR(PR_ROOM);
// Phones only: when the street runs slowly, give up detail before giving up smoothness.
let slowT2 = 0, lean = 0, cullD = 4200, gamePR = PR_GAME;
function adapt(dt) {
  if (!game.touch || lean > 2 || game.state !== 'play') return;
  slowT2 = dt > 1 / 24 ? slowT2 + dt : Math.max(0, slowT2 - dt * 2);
  if (slowT2 < 2) return;
  slowT2 = 0; lean++;
  if (lean === 1) { gamePR = Math.min(PR_GAME, 1); cullD = 1600; } else if (lean === 2) { game.world.sun.castShadow = false; cullD = 900; } else gamePR = 0.75;
  setPR(gamePR);
}

// ---- HUD ---------------------------------------------------------------------
const hud = $('hud'), endEl = $('end');
let toastT = 0, hitT = 0, dmg = 0;
function toast(text, dur = 2.4) { $('toast').textContent = text; $('toast').style.opacity = 1; toastT = dur; }
game.toast = toast;
game.hitmark = (head, killed) => { hitT = killed ? 0.28 : 0.14; $('hitm').className = head ? 'head' : ''; killed ? game.sound.kill() : game.sound.hit(); };
game.onHurt = d => { dmg = Math.min(1, dmg + 0.3 + d / 30); };
// What a bullet does to whatever it hit that was not a person.
const meshRay = new THREE.Raycaster(), nrm = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
game.impact = (o, dir, p, box) => {
  if (box && box.model) { // a vehicle: find the exact spot on its body
    meshRay.set(o, dir); meshRay.far = 240;
    const h = meshRay.intersectObject(box.model, true)[0];
    const glass = h ? (h.object.material.transparent || (box.model.dims && h.point.y > box.model.dims.hgt * 0.55 && h.point.y < box.model.dims.hgt * 0.9 && Math.random() < 0.6)) : false;
    if (h) { p = h.point; nrm.copy(h.face.normal).transformDirection(h.object.matrixWorld); if (nrm.dot(dir) > 0) nrm.negate(); game.fx.mark(box.model, p, nrm, glass); }
    else nrm.copy(dir).negate();
    game.fx.sparks(p, glass ? 12 : 8, glass ? 0xdfefff : 0xffc060, glass ? 3.5 : 6, glass ? 0.035 : 0.022, !glass, nrm);
    glass ? game.sound.glass() : game.sound.clang();
    if (box.vehicle) game.traffic.damage(box.vehicle, p);
    return;
  }
  nrm.copy(up);
  if (box) {
    const dx = Math.min(Math.abs(p.x - box.minx), Math.abs(p.x - box.maxx)), dy = Math.min(Math.abs(p.y - box.miny), Math.abs(p.y - box.maxy)), dz = Math.min(Math.abs(p.z - box.minz), Math.abs(p.z - box.maxz));
    if (dx <= dy && dx <= dz) nrm.set(Math.abs(p.x - box.minx) < Math.abs(p.x - box.maxx) ? -1 : 1, 0, 0);
    else if (dz <= dy) nrm.set(0, 0, Math.abs(p.z - box.minz) < Math.abs(p.z - box.maxz) ? -1 : 1);
    else nrm.set(0, Math.abs(p.y - box.miny) < Math.abs(p.y - box.maxy) ? -1 : 1, 0);
  }
  game.fx.puff(p, 0xa39a8c, 0.28, 3); game.fx.sparks(p, 5, 0x8a8378, 3.2, 0.03, false, nrm);
  game.fx.mark(scene, p, nrm, false);
};
game.onKill = (e, why) => {
  game.kills++;
  if (e.boss) {
    game.slowT = 1.4; game.sound.smash(); game.fx.sparks(mv.set(e.body.x, e.body.y + 1.2, e.body.z), 30, 0x7a0d0a, 5, 0.04, false);
    const need = game.mission.need;
    if (need !== 'boss') toast(need === 'all' ? 'Their boss is down. Finish the rest.' : game.stage === 3 ? 'Their boss is down. Keep moving.' : 'Their boss is down. Take the bag.', 3.5);
  } else if (why === 'traffic') toast('Hit by a bus.');
};
const OBJ = [
  ['Cross the pedestrian bridge', 'The fence is too high and the traffic will not stop for you. Use the stairs.'],
  ['Fight your way to the unfinished building', 'Through the gate in the block fence.'],
];
const BACK = ['Bring the bag back to the bus stop', 'Back over the bridge. They will not let it go.'];
// What the corner of the screen tells you to do right now.
function objective() {
  const M = game.mission;
  if (game.stage === 3) return BACK;
  if (M.need === 'all' && game.stage >= 1) return [M.goal[0], `${game.enemies.left} left. The marker shows the nearest one.`];
  return game.stage < 2 ? OBJ[game.stage] : M.goal;
}
const mv = new THREE.Vector3(), tv = new THREE.Vector3();
const bossOf = () => game.enemies.list.find(e => e.boss);
// Where the marker points.
function target() {
  const m = game.world.marks, b = game.player.body, need = game.mission.need;
  if (game.stage === 3) return b.y > 2 && b.z > -14 ? m.stairs : b.z < 0 ? m.across : homeMark; // the way back: over the bridge again
  if (game.stage === 0) return b.y > 2 ? m.across : m.stairs;
  if (need === 'all') {
    let best = null, bd = 1e9;
    for (const e of game.enemies.list) { if (!e.alive) continue; const d = (e.body.x - b.x) ** 2 + (e.body.z - b.z) ** 2 + ((e.body.y - b.y) * 3) ** 2; if (d < bd) { bd = d; best = e; } }
    if (best) return tv.set(best.body.x, best.body.y + 1.3, best.body.z);
  }
  if (game.stage === 1) return m.gate;
  const boss = bossOf();
  return need === 'boss' && boss.alive ? tv.set(boss.body.x, boss.body.y + 1.3, boss.body.z) : m.bag;
}
function updateHud(dt) {
  const p = game.player, W = innerWidth, H = innerHeight;
  $('hpfill').style.width = p.hp + '%';
  $('hpfill').style.background = p.hp < 35 ? '#e23b2a' : '#f2c100';
  $('mag').textContent = p.reloadT > 0 ? '··' : String(p.mag).padStart(2, '0');
  $('res').textContent = p.reserve;
  $('kills').textContent = game.kills; $('left').textContent = game.enemies.left;
  const boss = bossOf(), showBoss = boss && boss.alive && (boss.alert || boss.hp < 320);
  $('boss').classList.toggle('hide', !showBoss); if (showBoss) $('bossfill').style.width = Math.max(0, boss.hp / 320 * 100) + '%';
  const [ot, os] = objective(), lim = game.mission.limit;
  $('objn').textContent = game.mission.name; $('objt').textContent = ot; $('objs').textContent = os;
  $('timer').classList.toggle('hide', !lim);
  if (lim) { const s = Math.max(0, Math.ceil(lim - game.clock)); $('timeleft').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('timeleft').style.color = s <= 30 ? '#ff4a3a' : ''; }
  $('cross').style.opacity = 1 - p.ads;
  toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0;
  hitT -= dt; $('hitm').style.opacity = Math.max(0, Math.min(1, hitT * 8));
  dmg = Math.max(0, dmg - dt * 0.9);
  $('dmg').style.opacity = Math.max(dmg, p.hp < 35 ? 0.35 + Math.sin(game.time * 6) * 0.1 : 0);
  const tg = target(), b = p.body;
  mv.copy(tg).project(camera);
  const el = $('mark');
  if (mv.z > 1) el.style.display = 'none';
  else {
    el.style.display = '';
    el.style.left = Math.max(30, Math.min(W - 30, (mv.x * 0.5 + 0.5) * W)) + 'px';
    el.style.top = Math.max(70, Math.min(H - 70, (-mv.y * 0.5 + 0.5) * H)) + 'px';
    $('markd').textContent = Math.round(Math.hypot(tg.x - b.x, tg.y - b.y - 1.6, tg.z - b.z)) + ' m';
  }
  drawMap(tg);
}

// Corner map: turns with the player, so up is always the way you are facing.
const mapC = $('map'), mg = mapC.getContext('2d');
function drawMap(tg) {
  const S = mapC.width, c = S / 2, sc = 3.2, p = game.player, b = p.body;
  mg.clearRect(0, 0, S, S);
  mg.save(); mg.beginPath(); mg.arc(c, c, c - 2, 0, 7); mg.clip();
  mg.fillStyle = 'rgba(12,12,14,.72)'; mg.fillRect(0, 0, S, S);
  mg.translate(c, c); mg.rotate(p.yaw); mg.scale(sc, sc); mg.translate(-b.x, -b.z);
  mg.fillStyle = 'rgba(170,160,145,.5)'; mg.fillRect(-150, -14.5, 300, 5); mg.fillRect(-150, 9.5, 300, 5);
  mg.fillStyle = 'rgba(70,70,74,.95)'; mg.fillRect(-150, -9.5, 300, 8); mg.fillRect(-150, 1.5, 300, 8);
  mg.fillStyle = 'rgba(120,150,120,.8)'; mg.fillRect(-150, -0.5, 300, 1);
  mg.fillStyle = 'rgba(235,230,215,.95)'; mg.fillRect(-1.5, -13.5, 3, 27); mg.fillRect(-10.5, 11.5, 9, 2); mg.fillRect(1.5, -13.5, 9, 2);
  mg.strokeStyle = '#f2c100'; mg.lineWidth = 0.7; mg.strokeRect(20, -34, 20, 16);
  mg.fillStyle = 'rgba(242,193,0,.16)'; mg.fillRect(20, -34, 20, 16);
  for (const e of game.enemies.list) {
    if (!e.alive || Math.abs(e.body.y - b.y) > 4 || !(e.alert || Math.hypot(e.body.x - b.x, e.body.z - b.z) < 30)) continue;
    mg.fillStyle = e.boss ? '#ff8a2a' : '#ff4a3a'; mg.beginPath(); mg.arc(e.body.x, e.body.z, e.boss ? 1.7 : 1.25, 0, 7); mg.fill();
  }
  mg.restore();
  // objective, pinned to the rim when it is off the map
  let dx = (tg.x - b.x) * sc, dz = (tg.z - b.z) * sc;
  const cs = Math.cos(p.yaw), sn = Math.sin(p.yaw);
  let x = dx * cs - dz * sn, y = dx * sn + dz * cs;
  const d = Math.hypot(x, y), lim = c - 18;
  if (d > lim) { x *= lim / d; y *= lim / d; }
  mg.save(); mg.translate(c + x, c + y); mg.rotate(Math.PI / 4); mg.fillStyle = '#f2c100'; mg.fillRect(-8, -8, 16, 16); mg.restore();
  mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(c, c - 15); mg.lineTo(c + 11, c + 11); mg.lineTo(c, c + 5); mg.lineTo(c - 11, c + 11); mg.closePath(); mg.fill();
  mg.strokeStyle = 'rgba(255,255,255,.35)'; mg.lineWidth = 3; mg.beginPath(); mg.arc(c, c, c - 2, 0, 7); mg.stroke();
}

// ---- game flow -----------------------------------------------------------------
const locked = () => document.pointerLockElement === canvas;
function lock() {
  if (game.noLock || locked()) return;
  try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { game.noLock = true; }); } catch { game.noLock = true; }
}
document.addEventListener('pointerlockerror', () => { game.noLock = true; });
canvas.addEventListener('click', () => { if (game.state === 'play') lock(); });

let pushT = 0, started = false, warm = 0;
function startPlay() {
  game.state = 'play'; game.clock = 0; room.active = false; game.sound.setBed(1);
  setPR(gamePR); if (game.touch) gtao.enabled = false; // phones skip the soft-shadow pass
  hud.classList.remove('hide'); $('intro').classList.add('hide');
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  game.player.vm.visible = true;
  hud.classList.toggle('touch', !!game.touch); $('touch').classList.toggle('hide', !game.touch);
  toast('Cross the bridge.', 2.6);
}
function reset() { resetWorld(); endEl.classList.add('hide'); startPlay(); lock(); }
// Back to the desk, with the mission on the laptop waiting for Enter.
function toRoom() {
  resetWorld();
  if (document.exitPointerLock) document.exitPointerLock();
  endEl.classList.add('hide'); hud.classList.add('hide'); $('pause').classList.add('hide'); $('intro').classList.remove('hide');
  game.state = 'room'; pushT = 0; room.active = true; game.sound.setBed(0.1); setPR(PR_ROOM);
  showAsk(false); room.name = game.name; room.setStep(game.name ? 'mission' : 'name', true);
}
function resetWorld() {
  game.player.reset(); game.player.eye = 1.62;
  game.enemies.reset();
  game.characters = [game.player, ...game.enemies.list];
  for (const p of pickups) { p.taken = false; p.g.visible = true; }
  game.kills = 0; game.stage = 0; dmg = 0; game.slowT = 0; game.run = (game.run || 0) + 1; game.ending = false;
  setMission(game.mi);
  game.traffic.reset(); game.fx.clearMarks();
}
// Runs fn a moment later, unless the mission was restarted in between.
function later(fn, ms) { const run = game.run; setTimeout(() => { if (game.run === run && game.state === 'play') fn(); }, ms); }
function finish(title, sub) {
  if (document.exitPointerLock) document.exitPointerLock();
  const p = game.player, s = Math.floor(game.clock), won = game.state === 'won';
  $('endt').textContent = title; $('ends').textContent = sub;
  $('endstats').textContent = `TIME ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ·  DOWN ${game.kills}  ·  ACCURACY ${p.shots ? Math.round(p.hits / p.shots * 100) : 0}%`;
  $('toroom').textContent = won ? 'NEXT MISSION' : 'BACK TO THE ROOM'; $('again').textContent = won ? 'PLAY THIS ONE AGAIN' : 'TRY AGAIN';
  setTimeout(() => { if (game.state !== 'play') endEl.classList.remove('hide'); }, 900);
}
game.lose = why => {
  if (game.state !== 'play') return;
  game.state = 'dead';
  track('lose', true);
  finish('MISSION FAILED', why === 'traffic' ? 'The bus did not stop. It never does.' : why === 'time' ? 'Out of time. The bag left without you.' : 'They got to you first.');
};
function win() {
  game.state = 'won'; bag.visible = false; game.sound.win(); track('win', true);
  const w = game.mission.won;
  finish('MISSION COMPLETE', game.name ? `${game.name}, ${w}` : w[0].toUpperCase() + w.slice(1));
}

// ---- the room: ready? -> your name -> your mission -> Enter ------------------------
const nameIn = $('name');
function showAsk(on) { $('ask').classList.toggle('hide', !on); $('hint').classList.toggle('hide', !on); }
function yes() {
  if (game.state !== 'room' || room.step !== 'ask') return;
  showAsk(false); game.sound.init(); track('yes');
  room.name = nameIn.value = game.name; room.setStep('name');
  nameIn.focus(); // inside the tap, so a phone brings its keyboard up
}
$('yes').addEventListener('click', yes);
$('no').addEventListener('click', () => { $('askq').textContent = 'NO RUSH. LOOK AROUND.'; $('no').classList.add('hide'); $('yes').textContent = "I'M READY"; });
// What you type goes onto the laptop screen, and the matching laptop key goes down.
nameIn.addEventListener('input', () => {
  const v = nameIn.value.replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/^\s+/, '').slice(0, 14);
  if (v !== nameIn.value) nameIn.value = v;
  if (room.step !== 'name') return;
  if (v.length > room.name.length) room.press(v[v.length - 1], true); else if (v.length < room.name.length) room.press('delete', true);
  room.name = v;
});
function sendName() {
  const v = nameIn.value.trim();
  if (game.state !== 'room' || room.step !== 'name' || !v) return;
  game.name = room.name = v; store.set('stw-name', v); nameIn.blur(); track('name');
  room.press('\n', true); game.sound.send(); room.setStep('brief');
}
$('namef').addEventListener('submit', e => { e.preventDefault(); sendName(); });
function ready() {
  if (game.state !== 'room' || !started || room.step !== 'mission' || !game.ready) return; // Enter waits for the street
  game.sound.init(); lock(); room.active = false; track('play', true);
  $('intro').classList.add('hide'); game.state = 'push'; pushT = 0;
}
room.onClick = () => { if (room.step === 'name') { if (nameIn.value.trim()) sendName(); else nameIn.focus(); } else ready(); };
room.onBrief = () => game.sound.done();
room.onKey = ch => game.sound.key(ch);
room.onHop = h => game.sound.hop(h);
canvas.addEventListener('click', () => { if (game.state === 'room' && room.step === 'name') nameIn.focus(); });
// A phone's keyboard covers the bottom of the page, so the laptop moves up into what is left.
const vv = window.visualViewport;
function lift() {
  const kb = window.visualViewport ? innerHeight - window.visualViewport.height : 0;
  if (kb > 80 && game.state === 'room' && room.step === 'name') room.camera.setViewOffset(innerWidth, innerHeight, 0, kb / 2, innerWidth, innerHeight); else room.camera.clearViewOffset();
}
if (vv) vv.addEventListener('resize', lift);
nameIn.addEventListener('blur', lift);
// On a phone there is no mouse to capture, and the game shows its touch buttons.
addEventListener('touchstart', () => { game.touch = game.noLock = room.touch = true; }, { once: true, passive: true });
// Sound needs a click first, so the room waits for one.
function begin() {
  if (started) return;
  started = true; room.active = true; track('start');
  game.sound.init(); game.sound.setBed(0.1);
  $('load').classList.add('hide'); $('intro').classList.remove('hide'); showAsk(true);
}
$('load').addEventListener('click', begin);
addEventListener('keydown', e => {
  if (game.state !== 'room' || !started) return;
  if (room.step === 'name') { if (e.code === 'Enter') { e.preventDefault(); sendName(); } else if (document.activeElement !== nameIn) nameIn.focus(); }
  else if (e.code === 'Enter') { if (room.step === 'ask') yes(); else ready(); }
});
$('again').addEventListener('click', () => reset());
$('toroom').addEventListener('click', () => { if (game.state === 'won') setMission(game.mi + 1); toRoom(); });

function rules(dt) {
  const p = game.player, b = p.body, M = game.mission;
  game.clock += dt;
  if (M.limit && game.clock >= M.limit) return game.lose('time');
  if (game.stage === 0 && b.z < -9.5 && b.y < 1.2) { game.stage = 1; toast('You made it across. Now find the building.'); }
  if (game.stage <= 1 && b.x > 19.5 && b.x < 40.5 && b.z < -17.5 && b.z > -34.5) { game.stage = 2; toast(M.up); }
  for (const k of pickups) {
    if (k.taken) continue;
    k.g.rotation.y += dt * 1.6; k.g.position.y = k.y + 0.6 + Math.sin(game.time * 2.4 + k.x) * 0.06;
    if (Math.hypot(k.x - b.x, k.z - b.z) < 1 && Math.abs(k.y - b.y) < 1.4) {
      if (k.type === 'bread' && p.hp >= 100) continue;
      k.taken = true; k.g.visible = false; game.sound.pickup();
      if (k.type === 'bread') { p.hp = Math.min(100, p.hp + 50); toast('Bread. Health up.'); } else { p.reserve += 60; toast('Ammo.'); }
    }
  }
  // how this mission ends
  if (bag.visible) {
    bag.rotation.y += dt * 1.2; bag.position.y = bagPos.y + 0.75 + Math.sin(game.time * 2) * 0.07;
    if (Math.hypot(bagPos.x - b.x, bagPos.z - b.z) < 1.2 && Math.abs(bagPos.y - b.y) < 1.2) {
      if (M.need !== 'return') return win();
      bag.visible = false; game.stage = 3; game.sound.pickup(); toast('You have it. Now get back to the bus stop.', 3.5);
    }
  }
  if (game.stage === 3 && b.y < 2 && Math.hypot(home.x - b.x, home.z - b.z) < 3) return win();
  if (!game.ending && (M.need === 'boss' ? !bossOf().alive : M.need === 'all' && game.enemies.left === 0)) { game.ending = true; later(win, M.need === 'boss' ? 1500 : 1100); }
}

// ---- loop ----------------------------------------------------------------------
const clock = new THREE.Clock();
const ac = new THREE.PerspectiveCamera(), pq = new THREE.Quaternion(), pp = new THREE.Vector3();
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function sunFollow(x, z) {
  const s = game.world.sun;
  s.target.position.set(x, 0, z); s.position.copy(s.target.position).addScaledVector(game.world.sunDir, 110);
}
// Small street props are a few pixels past 65 m, so they are only drawn near the camera.
function cullProps() {
  const c = camera.position;
  for (const o of game.props) { const dx = o.position.x - c.x, dz = o.position.z - c.z; o.visible = dx * dx + dz * dz < cullD; }
}
function tick(dt) {
  adapt(dt);
  if (game.slowT > 0) { game.slowT -= dt; dt *= 0.3; } // the boss goes down in slow motion
  game.time += dt;
  const t = game.time, p = game.player;
  if (game.state === 'room' || game.state === 'push') {
    let k = 0, fade = 1;
    if (game.state === 'push') {
      pushT += dt;
      const u = Math.min(pushT / 2.4, 1);
      k = smooth(u); fade = 1 - smooth((pushT - 0.5) / 0.9);
      if (u >= 1) { startPlay(); return; }
    }
    // The street behind the laptop screen is only seen on the way in (and drawn a few times at the start so nothing stutters later).
    if (game.ready && (game.state === 'push' || warm < 4)) {
      warm++;
      game.traffic.update(dt); game.fx.update(dt); game.enemies.idle(dt);
      ac.position.set(-21 + Math.sin(t * 0.1) * 6, 6 + Math.sin(t * 0.08) * 1.2, 11.4);
      ac.lookAt(3, 3.2, -4);
      p.pose(); pp.copy(camera.position); pq.copy(camera.quaternion);
      const e = game.state === 'push' ? smooth(pushT / 2.4) : 0;
      camera.position.lerpVectors(ac.position, pp, e); camera.quaternion.slerpQuaternions(ac.quaternion, pq, e);
      camera.fov = 50 + 14 * e; camera.aspect = 16 / 9; camera.updateProjectionMatrix();
      p.vm.visible = e > 0.6;
      sunFollow(camera.position.x, camera.position.z - 6);
      cullProps();
      renderer.setRenderTarget(screenRT); renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    }
    room.update(t, dt, k, fade);
    bokeh.uniforms.focus.value = room.focus; bokeh.uniforms.aperture.value = Math.min(0.02, 0.0042 / room.focus) * (1 - k);
    renderer.toneMappingExposure = 1.2; roomComposer.render(); renderer.toneMappingExposure = 1.0;
    return;
  }
  const paused = game.state === 'play' && !game.noLock && !locked();
  $('pause').classList.toggle('hide', !paused);
  if (game.state === 'play' && !paused) {
    p.update(dt); game.enemies.update(dt); game.traffic.update(dt); game.fx.update(dt); rules(dt);
  } else if (game.state !== 'play') {
    game.enemies.update(dt); game.traffic.update(dt); game.fx.update(dt);
    if (game.state === 'dead') { p.eye += (0.35 - p.eye) * Math.min(1, dt * 3); p.pose(0, dt); camera.rotation.z += (0.6 - camera.rotation.z) * 0.5; }
  }
  sunFollow(p.body.x, p.body.z);
  cullProps();
  composer.render();
  updateHud(dt);
}
$('load').classList.add('go'); $('loadtext').textContent = 'CLICK TO START';
trackVisit();
// The street loads and gets built behind the room. The laptop shows how far along it is, and Enter waits for it.
const waiting = [], whenReady = fn => { if (game.ready) fn(); else waiting.push(fn); };
room.loading = 0;
loadAssets(f => { room.loading = f * 0.3; }, 'props').then(() => { room.addProps(); return loadAssets(f => { room.loading = 0.3 + f * 0.67; }, 'street'); })
  .then(() => { buildStreet(); game.ready = true; room.loading = 1; waiting.splice(0).forEach(fn => fn()); });
renderer.setAnimationLoop(() => tick(Math.min(clock.getDelta(), 0.05)));

// Testing hooks: ?play skips the room and runs without mouse capture.
game.debug = {
  start() { game.noLock = true; startPlay(); },
  tp(x, y, z) { const b = game.player.body; b.x = x; b.y = y; b.z = z; b.vy = 0; game.player.visY = y; },
  look(yaw, pitch = 0) { game.player.yaw = yaw; game.player.pitch = pitch; },
  step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt); },
  intro(step = 'mission', name = 'Mercy') { begin(); showAsk(step === 'ask'); game.name = room.name = nameIn.value = name; room.setStep(step, true); },
};
const q = new URLSearchParams(location.search);
if (q.has('play')) whenReady(() => { begin(); game.debug.start(); });
if (q.has('m')) setMission(Math.max(0, MISSIONS.findIndex(m => m.id === q.get('m')))); // ?m=clock picks a mission
if (q.has('step')) game.debug.intro(q.get('step'), q.get('name') || 'Mercy'); // ?step=ask|name|mission jumps to that part of the room
if (q.has('orbit')) { const [az, el, dist] = q.get('orbit').split(',').map(Number); room.debugView(az, el, dist); } // ?orbit=az,el,dist sets the room camera
if (q.has('view')) whenReady(() => { // photo mode: ?view=x,y,z,yaw,pitch
  const [x, y, z, yaw, pitch] = q.get('view').split(',').map(Number);
  begin(); game.debug.start();
  game.player.update = function (dt) { this.pose(0, dt); };
  if (!q.has('live')) game.enemies.update = dt => game.enemies.idle(dt);
  else for (const e of game.enemies.list) { e.alert = true; e.react = 0; e.losT = 0; e.shootT = 99; }
  game.debug.tp(x, y, z); game.debug.look(yaw, pitch || 0);
});
