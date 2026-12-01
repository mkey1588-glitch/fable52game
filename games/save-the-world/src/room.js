import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { A, pbr } from './assets.js';
import { mulberry, tex } from './textures.js';
import { TITLE, SUB } from './missions.js';

// The room the game starts in: a floor of an unfinished building used as a hideout, with a black table,
// rifles, the plan taped to the block wall, and a laptop with Fable on it.
// You can drag to look around. Say you are ready and the camera goes to the screen: it asks your
// name (your typing presses the laptop keys), gives you a mission, and Enter takes you into the game.
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '-apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif', MONO = 'Menlo, Consolas, monospace', BLACK = '"Arial Black", Impact, sans-serif';

function wrap(g, text, x, y, maxW, lh, draw = true) {
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (g.measureText(t).width > maxW && line) { if (draw) g.fillText(line, x, y); line = word; y += lh; } else line = t;
  }
  if (draw) g.fillText(line, x, y);
  return { y, w: g.measureText(line).width };
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function spark(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = '#d97757'; g.lineWidth = s * 0.17; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); }
  g.restore();
}
// Sets the biggest font that keeps `text` inside maxW.
function fit(g, text, weight, size, family, maxW) { do g.font = `${weight} ${size}px ${family}`; while (g.measureText(text).width > maxW && (size -= 4) > 24); }

// The laptop screen. s: { step, t: seconds in this step, name, mission, line, index, total }. `stats` are real numbers from the game.
// Type is big on purpose: on a phone the whole screen is only as wide as the phone.
function drawUI(g, W, H, s, time, stats) {
  g.globalAlpha = 1; g.fillStyle = '#262624'; g.fillRect(0, 0, W, H);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = '#1f1f1d'; g.fillRect(0, 0, W, 46);
  [['#ed6a5e', 28], ['#f4bf4f', 56], ['#61c554', 84]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(x, 23, 8, 0, 7); g.fill(); });
  g.fillStyle = '#8c877c'; g.font = `500 21px ${SANS}`; g.textAlign = 'center'; g.fillText('Claude Fable 5.2', W / 2, 31);
  g.fillStyle = '#77736a'; g.font = `400 24px ${SANS}`;
  g.fillText(`Every line of this game was written by Claude Fable 5.2  ·  ${stats.files} files  ·  ${stats.lines.toLocaleString('en-US')} lines`, W / 2, H - 32);
  g.textAlign = 'left';
  const caret = Math.floor(time * 2.1) % 2 === 0, a = Math.min(1, s.t * 3);

  if (s.step === 'ask') { // read from across the room
    g.textAlign = 'center';
    spark(g, W / 2, 200, 46, time * 0.4);
    g.fillStyle = '#f2c100'; fit(g, TITLE, 900, 156, BLACK, W - 160); g.fillText(TITLE, W / 2, 450);
    g.fillStyle = '#ecebe6'; g.font = `italic 400 80px ${SERIF}`; g.fillText(SUB, W / 2, 560);
    g.fillStyle = '#b9b4a8'; g.font = `400 42px ${SANS}`; g.fillText('I have a mission for you.', W / 2, 700);
    g.textAlign = 'left';
    return;
  }
  if (s.step === 'name' || s.step === 'brief') { // it asks who you are, and your typing lands in the box
    const typing = s.step === 'name';
    g.globalAlpha = typing ? a : 1;
    spark(g, 152, 198, 30); g.fillStyle = '#ecebe6'; g.font = `400 70px ${SERIF}`; g.fillText('Good. Who am I sending in?', 212, 222);
    rr(g, 120, 316, W - 240, 196, 36); g.fillStyle = '#30302e'; g.fill(); g.strokeStyle = typing ? '#d97757' : '#4a4944'; g.lineWidth = 3; g.stroke();
    g.font = `500 94px ${SANS}`;
    if (!s.name) { g.fillStyle = '#77736a'; g.fillText('Type your name', 176, 448); if (caret) { g.fillStyle = '#ecebe6'; g.fillRect(162, 366, 5, 100); } }
    else { g.fillStyle = '#ecebe6'; g.fillText(s.name, 172, 448); if (caret && typing) g.fillRect(172 + g.measureText(s.name).width + 12, 366, 5, 100); }
    const bx = W - 220, by = 414;
    g.fillStyle = s.name ? '#d97757' : '#4a4944'; g.beginPath(); g.arc(bx, by, 54, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx, by + 26); g.lineTo(bx, by - 24); g.moveTo(bx - 22, by - 2); g.lineTo(bx, by - 24); g.lineTo(bx + 22, by - 2); g.stroke();
    if (typing) { g.fillStyle = '#8c877c'; g.font = `400 38px ${SANS}`; g.fillText(s.name ? 'Press return when you are done.' : 'Use your keyboard.', 176, 596); }
    else { spark(g, 152, 640, 24, time * 4); g.fillStyle = '#b9b4a8'; g.font = `400 44px ${SERIF}`; g.fillText('Finding you a mission', 200, 656); }
    g.globalAlpha = 1;
    return;
  }
  // the mission, one line, and the way in
  const m = s.mission; g.globalAlpha = a;
  g.fillStyle = '#8c877c'; g.font = `600 27px ${SANS}`; g.fillText(`MISSION ${s.index + 1} OF ${s.total}`, 122, 138);
  g.fillStyle = '#ecebe6'; fit(g, `${s.name}, this one is yours.`, 400, 66, SERIF, W - 240); g.fillText(`${s.name}, this one is yours.`, 120, 232);
  g.fillStyle = '#f2c100'; fit(g, m.name, 900, 140, BLACK, W - 240); g.fillText(m.name, 112, 396);
  g.fillStyle = '#ecebe6'; g.font = `400 58px ${SERIF}`; wrap(g, s.line, 120, 496, W - 240, 72);
  const ready = s.loading >= 1; // the street may still be arriving
  g.globalAlpha = a * (ready ? 0.84 + Math.sin(time * 4) * 0.16 : 0.4); rr(g, 120, 664, 470, 124, 20); g.fillStyle = '#f2c100'; g.fill(); g.globalAlpha = a;
  if (!ready) { g.globalAlpha = a * 0.85; rr(g, 120, 664, 470 * s.loading, 124, 20); g.fill(); g.globalAlpha = a; }
  g.fillStyle = '#111'; g.font = `900 ${ready ? 62 : 40}px ${BLACK}`; g.textAlign = 'center'; g.fillText(ready ? 'ENTER' : `LOADING ${Math.round(s.loading * 100)}%`, 355, ready ? 748 : 741); g.textAlign = 'left';
  g.fillStyle = '#8c877c'; g.font = `500 25px ${MONO}`;
  g.fillText(s.touch ? 'LEFT THUMB moves · RIGHT THUMB looks' : 'WASD move · MOUSE look · CLICK shoot', 640, 716); g.fillText(s.touch ? 'FIRE and JUMP are on the right' : 'SHIFT run · SPACE jump · R reload', 640, 760);
  g.globalAlpha = 1;
}

// ---- keyboard layout (one unit = one 19 mm key pitch) ---------------------------
const U = 0.019, KW = 14.5 * U, KZ0 = -0.0885, KDEPTH = 0.1035;
const one = s => s.split(' ').map(l => [l, 1]);
const ROWS = [
  'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻'.split(' ').map(l => [l, 14.5 / 14]),
  [...one('` 1 2 3 4 5 6 7 8 9 0 - ='), ['delete', 1.5]],
  [['tab', 1.5], ...one('q w e r t y u i o p [ ] \\')],
  [['caps', 1.75], ...one("a s d f g h j k l ; '"), ['return', 1.75]],
  [['shift', 2.25], ...one('z x c v b n m , . /'), ['shift', 2.25]],
  [['fn', 1], ['control', 1], ['option', 1], ['command', 1.25], ['space', 5], ['command', 1.25], ['option', 1], ['◀', 1], ['▲▼', 1], ['▶', 1]],
];
const ROWZ = [-0.084, -0.0695, -0.0505, -0.0315, -0.0125, 0.0065];

export function buildRoom(screenTexture, dom, stats, renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x15110e);
  // something for the metal to reflect, made here so the room does not wait for the sky file
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.07;
  const rand = mulberry(11);
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const mat = (color, rough = 0.8, extra) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const sh = (o, cast = true) => { o.castShadow = cast; o.receiveShadow = true; return o; };
  // every helper takes y as the bottom of the thing
  function box(m, x, y, z, w, h, d, cast = true, parent = scene) { const o = sh(new THREE.Mesh(unit, m), cast); o.position.set(x, y + h / 2, z); o.scale.set(w, h, d); parent.add(o); return o; }
  function rbox(m, x, y, z, w, h, d, r, parent = scene) { const o = sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m)); o.position.set(x, y + h / 2, z); parent.add(o); return o; }
  function cyl(m, x, y, z, r0, r1, h, parent = scene, seg = 32) { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m)); o.position.set(x, y + h / 2, z); parent.add(o); return o; }

  // ---- the room: one floor of an unfinished building that somebody has moved into -----------
  const X = 2.8, Z0 = -1.3, Z1 = 3.4, H = 2.8, ZC = (Z0 + Z1) / 2, L = Z1 - Z0;
  // bare block walls, laid out in metres so the courses line up from one piece of wall to the next
  const TILE = 0.95;
  const blocks = (u0, v0, w, h) => { const m = pbr('concrete_block_wall', w / TILE, h / TILE, { color: 0xaab0b6 }); for (const t of [m.map, m.normalMap, m.roughnessMap]) t.offset.set(u0 / TILE, v0 / TILE); return m; };
  const concrete = pbr('concrete_wall_008', 1, 1, { color: 0xa39e95 }), rust = mat(0x6a3b22, 0.85, { metalness: 0.4 });
  box(pbr('concrete_floor_worn_001', 3, 2.6, { color: 0x9c978e }), 0, -0.1, ZC, X * 2, 0.1, L, false);
  box(pbr('concrete_wall_008', 3, 2.6, { color: 0x8d8880 }), 0, H, ZC, X * 2, 0.1, L);
  box(blocks(0, 0, X * 2, H), 0, 0, Z0 - 0.05, X * 2, H, 0.1, false); box(blocks(0, 0, X * 2, H), 0, 0, Z1 + 0.05, X * 2, H, 0.1);
  box(blocks(0, 0, L, H), X + 0.05, 0, ZC, 0.1, H, L);
  // a beam and a column cast in place, never plastered
  box(concrete, 0, H - 0.3, Z0 + 0.14, X * 2, 0.3, 0.28); box(concrete, X - 0.2, 0, Z0 + 0.2, 0.4, H - 0.3, 0.4);
  // left wall: a window opening with no window in it, only iron bars
  const WY0 = 0.95, WY1 = 2.35, WZ0 = -0.5, WZ1 = 1.3, lx = -X - 0.05;
  box(blocks(0, 0, L, WY0), lx, 0, ZC, 0.1, WY0, L); box(blocks(0, WY1, L, H - WY1), lx, WY1, ZC, 0.1, H - WY1, L);
  box(blocks(0, WY0, WZ0 - Z0, WY1 - WY0), lx, WY0, (Z0 + WZ0) / 2, 0.1, WY1 - WY0, WZ0 - Z0); box(blocks(WZ1 - Z0, WY0, Z1 - WZ1, WY1 - WY0), lx, WY0, (WZ1 + Z1) / 2, 0.1, WY1 - WY0, Z1 - WZ1);
  box(concrete, lx + 0.02, WY1, (WZ0 + WZ1) / 2, 0.16, 0.16, WZ1 - WZ0 + 0.5); box(concrete, lx + 0.03, WY0 - 0.06, (WZ0 + WZ1) / 2, 0.18, 0.06, WZ1 - WZ0 + 0.1);
  for (let i = 1; i < 8; i++) cyl(rust, lx + 0.02, WY0, WZ0 + (WZ1 - WZ0) * i / 8, 0.011, 0.011, WY1 - WY0, scene, 8);
  for (const y of [WY0 + 0.42, WY1 - 0.42]) box(rust, lx + 0.02, y, (WZ0 + WZ1) / 2, 0.012, 0.03, WZ1 - WZ0);
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 1.9, 1.3) }));
  outside.position.set(lx - 0.5, 1.7, 0.4); outside.rotation.y = Math.PI / 2; scene.add(outside);
  // rebar left sticking out of the floor, and a few spare blocks
  for (let i = 0; i < 5; i++) { const r = cyl(rust, -2.45 + rand() * 0.25, 0, -1.05 + rand() * 0.2, 0.007, 0.007, 1.1 + rand() * 0.9, scene, 6); r.rotation.z = (rand() - 0.5) * 0.12; }
  const loose = blocks(0, 0, 0.45, 0.22);
  for (const [x, y, z, ry] of [[-2.0, 0, -0.75, 0.2], [-1.98, 0.2, -0.76, -0.1], [-1.5, 0, -0.95, 1.4], [2.3, 0, 0.6, 0.5]]) box(loose, x, y, z, 0.45, 0.2, 0.2).rotation.y = ry;

  // ---- the table and what is on it ----------------------------------------------------------
  const DY = 0.75;
  const blackMetal = mat(0x0d0d0e, 0.5, { metalness: 0.7, envMapIntensity: 0.5 }), steel = mat(0x1b1c1e, 0.42, { metalness: 0.85, envMapIntensity: 1.2 }), brass = mat(0xb58a3c, 0.3, { metalness: 1 });
  rbox(mat(0x121214, 0.56, { metalness: 0.45, envMapIntensity: 0.8 }), 0, DY - 0.04, -0.85, 1.76, 0.04, 0.82, 0.004);
  for (const x of [-0.83, 0.83]) { box(blackMetal, x, 0, -1.2, 0.04, DY - 0.04, 0.04); box(blackMetal, x, 0, -0.5, 0.04, DY - 0.04, 0.04); box(blackMetal, x, 0.14, -0.85, 0.03, 0.03, 0.7); }
  box(blackMetal, 0, DY - 0.085, -1.2, 1.66, 0.045, 0.03);
  // the rifle from the game, without the arms: one on the table, one against the wall
  function rifle() {
    const src = A.ak && A.ak.scene.getObjectByName('ak47_modelShape'), g = new THREE.Group();
    if (!src) return g;
    const m = sh(new THREE.Mesh(src.geometry, src.material)), b = new THREE.Box3().setFromBufferAttribute(src.geometry.attributes.position), k = 0.87 / (b.max.z - b.min.z);
    m.position.copy(b.getCenter(new THREE.Vector3())).multiplyScalar(-1);
    const inner = new THREE.Group(); inner.add(m); inner.scale.setScalar(k); g.add(inner);
    g.inner = inner; g.thick = (b.max.x - b.min.x) * k; g.tall = (b.max.y - b.min.y) * k; scene.add(g); return g;
  }
  // magazines and loose rounds
  for (const [x, z, ry] of [[0.5, -0.6, 0.5], [0.63, -0.68, -0.9], [0.44, -0.98, 2.1]]) {
    const g = new THREE.Group(); g.position.set(x, DY, z); g.rotation.y = ry; scene.add(g);
    for (let i = 0; i < 4; i++) { const p = box(steel, i * 0.045 - 0.07, 0, i * i * 0.004, 0.05, 0.022, 0.068, true, g); p.rotation.y = -i * 0.09; }
  }
  const round = new THREE.CylinderGeometry(0.0038, 0.0038, 0.034, 10), tip = new THREE.ConeGeometry(0.0036, 0.018, 10), copper = mat(0xb5683a, 0.35, { metalness: 1 });
  for (let i = 0; i < 11; i++) {
    const g = new THREE.Group(); g.position.set(0.36 + rand() * 0.2, DY + 0.0038, -0.56 + rand() * 0.12); g.rotation.y = rand() * 6.3; scene.add(g);
    const c = sh(new THREE.Mesh(round, brass)), t = sh(new THREE.Mesh(tip, copper)); c.rotation.z = t.rotation.z = -Math.PI / 2; t.position.x = 0.026; g.add(c, t);
  }
  // money in bands, a radio, the notebook with the plan in it
  const note = mat(0x8a9a7c, 0.8), band = mat(0xe8e2d2, 0.7);
  for (const [x, z, n, ry] of [[0.62, -1.0, 5, 0.15], [0.45, -1.1, 3, -0.3], [0.64, -1.13, 2, 1.5]]) for (let i = 0; i < n; i++) {
    const g = new THREE.Group(); g.position.set(x + (rand() - 0.5) * 0.008, DY + i * 0.013, z + (rand() - 0.5) * 0.008); g.rotation.y = ry + (rand() - 0.5) * 0.12; scene.add(g);
    box(note, 0, 0, 0, 0.156, 0.0125, 0.066, true, g); box(band, 0, 0, 0, 0.03, 0.0128, 0.0665, false, g);
  }
  const radio = new THREE.Group(); radio.position.set(-0.62, DY, -1.02); radio.rotation.y = 0.6; scene.add(radio);
  rbox(mat(0x141516, 0.6), 0, 0, 0, 0.06, 0.03, 0.125, 0.006, radio); cyl(mat(0x0a0a0a, 0.7), 0.018, 0.008, -0.062 - 0.045, 0.004, 0.005, 0.09, radio, 8).rotation.x = Math.PI / 2;
  box(mat(0x2a3b2c, 0.3, { emissive: 0x38ff6a, emissiveIntensity: 0.5 }), -0.012, 0.0302, 0.03, 0.02, 0.0005, 0.014, false, radio);
  rbox(mat(0x1d1d1f, 0.7), -0.3, DY, -1.08, 0.15, 0.012, 0.21, 0.004).rotation.y = 0.3;
  const pencil = cyl(mat(0xe2b23a, 0.5), -0.3, DY + 0.012, -1.08, 0.0035, 0.0035, 0.16, scene, 6); pencil.rotation.set(Math.PI / 2, 0, -0.7);
  // one bare bulb on a wire
  cyl(mat(0x0a0a0a, 0.8), 0.34, 1.86, -0.78, 0.0025, 0.0025, H - 1.86, scene, 6); cyl(mat(0x111111, 0.6), 0.34, 1.8, -0.78, 0.016, 0.02, 0.06, scene, 12);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.3, 1.2) })); bulb.position.set(0.34, 1.775, -0.78); scene.add(bulb);
  const lamp = new THREE.PointLight(0xffc27d, 2.2, 5, 2); lamp.position.set(0.34, 1.74, -0.78); scene.add(lamp);

  // ---- the plan, taped to the wall ------------------------------------------------------------
  const HAND = '"Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
  const plan = tex(1024, 704, (g, w, h) => {
    g.fillStyle = '#d6cdb4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,80,60,.16)'; g.lineWidth = 2; for (const x of [w / 3, w * 2 / 3]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    const ink = '#1d2530'; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const y of [300, 360, 420, 480]) { g.beginPath(); g.moveTo(30, y + Math.sin(y) * 4); g.lineTo(w - 30, y + Math.cos(y) * 4); g.stroke(); } // the road
    g.setLineDash([22, 16]); g.lineWidth = 3; g.beginPath(); g.moveTo(30, 390); g.lineTo(w - 30, 391); g.stroke(); g.setLineDash([]);
    g.lineWidth = 5; g.strokeRect(430, 262, 44, 256); for (let y = 276; y < 510; y += 20) { g.beginPath(); g.moveTo(430, y); g.lineTo(474, y); g.stroke(); } // the bridge
    g.strokeRect(640, 70, 240, 170); g.lineWidth = 3; g.strokeRect(662, 92, 196, 126); // the building
    g.font = `400 38px ${HAND}`; g.fillText('BRIDGE', 492, 560); g.fillText('BUS STOP', 60, 610); g.fillText('ROOF', 706, 62);
    g.beginPath(); g.arc(150, 540, 16, 0, 7); g.fill();
    const red = '#c0281c'; g.strokeStyle = red; g.fillStyle = red; g.lineWidth = 7;
    g.setLineDash([18, 14]); g.beginPath(); g.moveTo(150, 540); g.lineTo(400, 548); g.lineTo(452, 500); g.lineTo(452, 250); g.lineTo(600, 228); g.lineTo(740, 170); g.stroke(); g.setLineDash([]);
    g.lineWidth = 11; g.beginPath(); g.moveTo(772, 126); g.lineTo(836, 190); g.moveTo(836, 126); g.lineTo(772, 190); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.ellipse(804, 158, 74, 60, -0.2, 0, 7); g.stroke();
    g.font = `400 46px ${HAND}`; g.fillText('THE BAG', 250, 150); g.lineWidth = 5; g.beginPath(); g.moveTo(450, 138); g.quadraticCurveTo(600, 90, 716, 140); g.stroke();
    g.fillText('18 MEN', 700, 640); g.font = `400 34px ${HAND}`; g.fillStyle = ink; g.fillText('do not cross the road. use the bridge.', 250, 668);
  });
  const paper = (map, x, y, w, h, rz) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.95 })); o.position.set(x, y, Z0 + 0.004 + rand() * 0.002); o.rotation.z = rz; o.receiveShadow = true; scene.add(o); return o; };
  const tapeM = mat(0xcdbf94, 0.6, { transparent: true, opacity: 0.85 });
  const tape = (x, y, rz) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.024), tapeM); o.position.set(x, y, Z0 + 0.008); o.rotation.z = rz; scene.add(o); };
  paper(plan, -0.62, 1.36, 0.86, 0.591, -0.015);
  for (const [x, y, rz] of [[-1.03, 1.645, 0.7], [-0.21, 1.635, -0.7], [-1.03, 1.085, -0.7], [-0.21, 1.075, 0.7]]) tape(x, y, rz);
  // three faces to look for, the last one circled
  const face = (boss) => tex(256, 310, (g, w, h) => {
    g.fillStyle = '#f1ede3'; g.fillRect(0, 0, w, h);
    const sky = g.createLinearGradient(0, 14, 0, 250); sky.addColorStop(0, '#6f7a80'); sky.addColorStop(1, '#3c4245'); g.fillStyle = sky; g.fillRect(14, 14, w - 28, 236);
    g.fillStyle = '#121416'; g.beginPath(); g.arc(w / 2, 118, 44, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, 250, 92, 84, 0, Math.PI, 0); g.fill();
    if (boss) { g.strokeStyle = '#c0281c'; g.lineWidth = 9; g.beginPath(); g.ellipse(w / 2, 122, 74, 66, 0.2, 0, 7); g.stroke(); g.fillStyle = '#c0281c'; g.font = `400 40px ${HAND}`; g.textAlign = 'center'; g.fillText('BOSS', w / 2, 294); }
  });
  [[0.1, 1.56, 0.05, false], [0.33, 1.5, -0.07, false], [0.22, 1.25, 0.03, true]].forEach(([x, y, rz, boss]) => { paper(face(boss), x, y, 0.15, 0.182, rz); tape(x, y + 0.092, rz); });
  const string = cyl(mat(0xb3261e, 0.8), 0, 0, 0, 0.0016, 0.0016, 0.5, scene, 5); string.position.set(-0.03, 1.36, Z0 + 0.012); string.rotation.z = 1.15; string.castShadow = false;

  // ---- what they brought with them --------------------------------------------------------------
  // The rifles, the props and the real sky arrive a moment after the room does, and are put in then.
  function addProps() {
    scene.environment = A.sky; scene.environmentIntensity = 0.1;
    const ak1 = rifle(); if (ak1.inner) { ak1.inner.rotation.z = Math.PI / 2; ak1.position.set(-0.45, DY + ak1.thick / 2, -0.57); ak1.rotation.y = Math.PI / 2 + 0.13; }
    const ak2 = rifle(); if (ak2.inner) { ak2.inner.rotation.x = -Math.PI / 2; ak2.position.set(1.12, 0.87 / 2 - 0.01, Z0 + 0.17); ak2.rotation.set(-0.16, 0.5, 0.05); }
    const put = (name, x, y, z, ry = 0, s = 1) => { if (!A.models[name]) return; const o = A.models[name].clone(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; };
    put('plastic_monobloc_chair_01', 1.0, 0, -0.2, -2.5);
    put('wooden_crate_02', 1.55, 0, -0.95, 0.2); put('plastic_jerrycan', 1.95, 0, -1.0, 0.6); put('plastic_jerrycan', 2.2, 0, -0.78, -0.4);
    put('portable_generator', 2.25, 0, -0.1, -1.4); put('cardboard_box_01', -1.25, 0, -1.02, 0.15); put('cardboard_box_01', -1.2, A.models.cardboard_box_01 ? A.models.cardboard_box_01.userData.box.max.y : 0.3, -1.0, -0.35, 0.85);
    put('barrel_03', -2.35, 0, -0.35, 0.4); put('old_tyre', -2.1, 0, 0.5, 1.1); put('plastic_bottle_gallon', -0.95, 0, -0.72, 2.2);
  }
  // the black bag, for when it comes back
  const duffel = new THREE.Group(); duffel.position.set(-1.05, 0, -0.2); duffel.rotation.y = 0.5; scene.add(duffel);
  const cloth = mat(0x0c0c0d, 0.92);
  const body = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.36, 8, 20), cloth)); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.92); body.position.y = 0.14; body.scale.y = 1; duffel.add(body);
  for (const z of [-0.07, 0.07]) { const strap = sh(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 8, 24, Math.PI), cloth)); strap.position.set(0, 0.25, z); strap.rotation.x = z < 0 ? -0.5 : 0.5; duffel.add(strap); }
  box(mat(0x3a3a3c, 0.4, { metalness: 0.8 }), 0, 0.288, 0, 0.5, 0.004, 0.008, false, duffel);

  // ---- laptop -----------------------------------------------------------------
  const lap = new THREE.Group(); lap.position.set(0, DY, -0.82); scene.add(lap);
  const alu = mat(0x2c2c30, 0.34, { metalness: 0.9, envMapIntensity: 5 });
  rbox(alu, 0, 0, 0, 0.3126, 0.012, 0.2, 0.004, lap);
  box(mat(0x060607, 0.7), 0, 0.0118, KZ0 + KDEPTH / 2, KW + 0.004, 0.0006, KDEPTH + 0.004, false, lap);
  box(mat(0x232326, 0.3, { metalness: 0.85 }), 0, 0.0119, 0.058, 0.13, 0.0003, 0.074, false, lap);
  const hinge = cyl(alu, 0, 0, -0.099, 0.004, 0.004, 0.26, lap, 12); hinge.rotation.z = Math.PI / 2; hinge.position.y = 0.009;
  const keys = [];
  ROWS.forEach((row, r) => { let x = -KW / 2; for (const [label, w] of row) { keys.push({ label, x: x + w * U / 2, z: ROWZ[r], w: w * U - 0.0026, d: r ? 0.0164 : 0.0085, down: 0 }); x += w * U; } });
  const keyMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.16), mat(0x0c0c0d, 0.5), keys.length);
  keyMesh.castShadow = true; keyMesh.receiveShadow = true; lap.add(keyMesh);
  const KY = 0.0124 + 0.0011, km = new THREE.Matrix4(), kq = new THREE.Quaternion(), kp = new THREE.Vector3(), ks = new THREE.Vector3();
  const setKey = (i, off = 0) => { const k = keys[i]; keyMesh.setMatrixAt(i, km.compose(kp.set(k.x, KY - off, k.z), kq, ks.set(k.w, 0.0022, k.d))); };
  keys.forEach((k, i) => setKey(i)); keyMesh.instanceMatrix.needsUpdate = true;
  const PX = 8000; // legend pixels per metre
  const legend = tex(Math.round(KW * PX), Math.round(KDEPTH * PX), g => {
    g.fillStyle = '#eef1f5'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const k of keys) {
      const cx = (k.x + KW / 2) * PX, cz = (k.z - KZ0) * PX, big = k.label.length === 1;
      g.font = big ? `500 40px ${SANS}` : k.d < 0.01 ? `500 17px ${SANS}` : `500 19px ${SANS}`;
      g.fillText(big ? k.label.toUpperCase() : k.label === 'space' ? '' : k.label, cx, cz + 2);
    }
  });
  const legendGeo = new THREE.PlaneGeometry(KW, KDEPTH); legendGeo.rotateX(-Math.PI / 2);
  const legendMesh = new THREE.Mesh(legendGeo, new THREE.MeshBasicMaterial({ map: legend, transparent: true, depthWrite: false, color: new THREE.Color(1.5, 1.55, 1.65) }));
  legendMesh.position.set(0, KY + 0.0013, KZ0 + KDEPTH / 2); lap.add(legendMesh);
  const charKey = {}; keys.forEach((k, i) => { if (k.label.length === 1) charKey[k.label] = i; else if (!(k.label in charKey)) charKey[k.label] = i; });
  // ch: a character, or a key's own name such as 'delete'
  function press(ch, loud) {
    const i = ch === ' ' ? charKey.space : ch === '\n' ? charKey.return : charKey[ch] ?? charKey[ch.toLowerCase()];
    if (i === undefined) return;
    keys[i].down = 0.11;
    if (ch.length === 1 && ch !== ch.toLowerCase()) keys[charKey.shift].down = 0.16;
    if (loud && api.onKey) api.onKey(ch);
  }
  // lid and screen
  const lid = new THREE.Group(); lid.position.set(0, 0.012, -0.1); lid.rotation.x = -0.3; lap.add(lid);
  rbox(alu, 0, 0, -0.0025, 0.3126, 0.2, 0.005, 0.0024, lid);
  const SW = 0.296, SH = 0.1665;
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(0.3066, 0.194), mat(0x030303, 0.25)); bezel.position.set(0, 0.1, 0.0002); lid.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: screenTexture })); screen.position.set(0, 0.1035, 0.0005); lid.add(screen);
  const canvas = document.createElement('canvas'); canvas.width = 1600; canvas.height = 900;
  const g2 = canvas.getContext('2d');
  const uiTex = new THREE.CanvasTexture(canvas); uiTex.colorSpace = THREE.SRGBColorSpace; uiTex.anisotropy = 16;
  const ui = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: uiTex, transparent: true, color: new THREE.Color(1.25, 1.25, 1.25) })); ui.position.set(0, 0.1035, 0.0008); lid.add(ui);
  scene.updateMatrixWorld(true);
  const sc = ui.getWorldPosition(new THREE.Vector3()), sn = ui.getWorldDirection(new THREE.Vector3());
  const glow = new THREE.PointLight(0xb9c4ff, 0.1, 1.2, 2); glow.position.copy(sc).addScaledVector(sn, 0.16); scene.add(glow);

  // ---- Clawd: sits on the desk and watches you, and hops up onto the screen when you say yes ----
  const clawd = new THREE.Group(); scene.add(clawd);
  const orange = mat(0xd9643f, 0.5), ink = mat(0x0c0a09, 0.4);
  rbox(orange, 0, 0.014, 0, 0.062, 0.036, 0.034, 0.0025, clawd);
  for (const x of [-0.021, -0.0075, 0.0075, 0.021]) rbox(orange, x, 0, 0, 0.008, 0.016, 0.01, 0.0012, clawd);
  for (const s of [-1, 1]) { rbox(orange, s * 0.0355, 0.024, 0, 0.011, 0.011, 0.015, 0.0015, clawd); box(ink, s * 0.012, 0.028, 0.0171, 0.005, 0.012, 0.0006, false, clawd); }
  const CS = 1.05; // Clawd's size
  const DESK = new THREE.Vector3(0.21, DY, -0.66), PERCH = lid.localToWorld(new THREE.Vector3(0.1, 0.2, -0.0025));
  const cl = { p: DESK.clone(), from: DESK.clone(), to: DESK.clone(), hop: -1, dur: 0.3, h: 0.02, wait: 2, land: 0, yaw: 0.4 };
  function hopTo(v, h, dur) { cl.from.copy(cl.p); cl.to.copy(v); cl.h = h; cl.dur = dur; cl.hop = 0; }
  function updateClawd(dt) {
    let y = 0, sq = 1;
    if (cl.hop >= 0) {
      cl.hop += dt / cl.dur; const s = Math.min(cl.hop, 1);
      cl.p.lerpVectors(cl.from, cl.to, s); y = 4 * cl.h * s * (1 - s); sq = 1 + 0.18 * Math.sin(s * Math.PI);
      if (cl.hop >= 1) { cl.hop = -1; cl.land = 0.12; if (cl.h > 0.015 && api.onHop) api.onHop(cl.h); }
    } else {
      cl.wait -= dt;
      if (cl.land > 0) { cl.land -= dt; sq = 1 - 0.24 * Math.max(0, cl.land / 0.12); }
      else if (cl.wait < 0.1) sq = 1 - 0.16 * (1 - Math.max(0, cl.wait) / 0.1);
      if (cl.wait <= 0) { hopTo(cl.p, 0.012, 0.28); cl.wait = 2.2 + rand() * 2.6; } // a small restless hop now and then
    }
    let d = Math.atan2(camera.position.x - cl.p.x, camera.position.z - cl.p.z) - cl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cl.yaw += d * Math.min(1, dt * 6);
    clawd.position.set(cl.p.x, cl.p.y + y, cl.p.z); clawd.rotation.y = cl.yaw;
    const w = CS * (1 + (1 - sq) * 0.5); clawd.scale.set(w, CS * sq, w);
  }

  // ---- light: late sun through the bars, grey daylight everywhere else ----------------------------
  const sun = new THREE.DirectionalLight(0xffe6cc, 3.6);
  sun.position.set(-7, 3.9, 2.6); sun.target.position.set(0.3, 0.9, -1.3);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.006;
  Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.2, bottom: -3.2, near: 1, far: 16 });
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xe6ebf2, 0x77726a, 2.3));

  // ---- camera: drag to look around and scroll to zoom, until you say yes and it goes to the screen ----
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.02, 30);
  const tgt = new THREE.Vector3(0.02, DY + 0.27, -0.84), look = new THREE.Vector3(), pos = new THREE.Vector3(), front = new THREE.Vector3(), read = new THREE.Vector3();
  const rc = lid.localToWorld(new THREE.Vector3(0, 0.137, 0.0008)); // the middle of what you read: the screen, and Clawd sitting on top of it
  const orb = { az: 0.4, el: 0.2, dist: 2.5, caz: 0.4, cel: 0.2, cdist: 2.5, idle: 9, drag: null };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  dom.addEventListener('pointerdown', e => { if (!api.active) return; orb.drag = { x: e.clientX, y: e.clientY, moved: 0 }; dom.setPointerCapture(e.pointerId); });
  dom.addEventListener('pointermove', e => {
    const d = orb.drag; if (!d || !api.active) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    if (api.step !== 'ask') return;
    orb.az = Math.max(-1.15, Math.min(1.15, orb.az - dx * 0.005)); orb.el = Math.max(0.02, Math.min(1.2, orb.el + dy * 0.004)); orb.idle = 0;
  });
  dom.addEventListener('pointerup', e => {
    const d = orb.drag; orb.drag = null; if (!d || !api.active || d.moved > 6) return;
    const r = dom.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObject(ui).length && api.onClick) api.onClick();
  });
  dom.addEventListener('wheel', e => { if (!api.active || api.step !== 'ask') return; e.preventDefault(); orb.dist = Math.max(0.3, Math.min(2.9, orb.dist * Math.exp(e.deltaY * 0.0012))); orb.idle = 0; }, { passive: false });

  // step: ask (look around the room) -> name (type it) -> brief (a beat while it picks) -> mission (press Enter)
  const api = { scene, camera, active: false, focus: 1.8, touch: false, loading: 1, step: 'ask', name: '', mission: null, line: '', index: 0, total: 1,
    onKey: null, onHop: null, onClick: null, onBrief: null, update, press, setStep, addProps,
    debugView(az, el, dist) { orb.az = orb.caz = az; orb.el = orb.cel = el; orb.dist = orb.cdist = dist; orb.idle = -1e9; } };
  let stepT = 0, zoom = 0;
  function setStep(step, instant) {
    const was = api.step; api.step = step; stepT = 0;
    if (step === 'ask') hopTo(DESK, 0.1, 0.5); else if (was === 'ask') hopTo(PERCH, 0.12, 0.55); else if (step === 'mission') hopTo(cl.p, 0.045, 0.34);
    if (instant) { zoom = step === 'ask' ? 0 : 1; cl.p.copy(step === 'ask' ? DESK : PERCH); cl.hop = -1; stepT = 1; }
  }
  // time: wall clock. k: 0 your own view, 1 right against the screen. fade: 1 shows the laptop's own screen, 0 the game.
  function update(time, dt, k, fade) {
    stepT += dt;
    if (api.step === 'brief' && stepT > 1.1) { setStep('mission'); if (api.onBrief) api.onBrief(); }
    let dirty = false;
    keys.forEach((key, i) => { if (key.down <= 0) return; key.down -= dt; setKey(i, key.down > 0 ? 0.0012 * (1 - Math.abs(key.down - 0.055) / 0.055) : 0); dirty = true; });
    if (dirty) keyMesh.instanceMatrix.needsUpdate = true;
    updateClawd(dt);
    orb.idle += dt;
    const drift = Math.max(0, Math.min(1, (orb.idle - 3) / 3)), q = Math.min(1, dt * 7);
    orb.caz += (orb.az + Math.sin(time * 0.16) * 0.09 * drift - orb.caz) * q; orb.cel += (orb.el + Math.sin(time * 0.11) * 0.015 * drift - orb.cel) * q; orb.cdist += (orb.dist - orb.cdist) * q;
    pos.set(tgt.x + orb.cdist * Math.cos(orb.cel) * Math.sin(orb.caz), tgt.y + orb.cdist * Math.sin(orb.cel), tgt.z + orb.cdist * Math.cos(orb.cel) * Math.cos(orb.caz));
    // close enough to read: the screen fills the view, whichever way the window is turned
    zoom += ((api.step === 'ask' ? 0 : 1) - zoom) * Math.min(1, dt * 3.4);
    const th = Math.tan(camera.fov * Math.PI / 360), z = zoom * zoom * (3 - 2 * zoom), e = k * k * (3 - 2 * k);
    read.copy(rc).addScaledVector(sn, Math.max(0.27 / 2 / th, SW * 1.07 / 2 / (th * camera.aspect)));
    pos.lerp(read, z); look.lerpVectors(tgt, rc, z);
    front.copy(sc).addScaledVector(sn, SH / 2 / th / Math.min(1, camera.aspect / (16 / 9)));
    camera.position.lerpVectors(pos, front, e); look.lerp(sc, e); camera.lookAt(look);
    api.focus = camera.position.distanceTo(look);
    ui.visible = fade > 0.001; ui.material.opacity = fade;
    if (ui.visible) { drawUI(g2, 1600, 900, { step: api.step, t: stepT, name: api.name, mission: api.mission, line: api.line, index: api.index, total: api.total, touch: api.touch, loading: api.loading }, time, stats); uiTex.needsUpdate = true; }
    glow.intensity = 0.1 + Math.sin(time * 2.1) * 0.01;
  }
  return api;
}
