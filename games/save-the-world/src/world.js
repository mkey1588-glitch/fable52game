import * as THREE from 'three';
import { tex, mulberry, signTex, hqTex } from './textures.js';
import { parkVehicle } from './vehicles.js';
import { A, pbr, pbrWorld } from './assets.js';

// The road runs along X. The player starts on the z > 0 side; the target
// building is across the road on the z < 0 side.
export const SW = 0.18; // sidewalk height

const SHOPS = [
  ['SUNRISE CAFE', '#7a1d12', '#ffe9a8'], ['STUDIO NINE HAIR', '#b0186a', '#ffffff'],
  ['CITY AUTO PARTS', '#12306b', '#ffd400'], ['GREEN CROSS PHARMACY', '#0e6b3a', '#ffffff'],
  ['CASH POINT · TRANSFERS', '#f2c100', '#111111'], ['FRESH MART SUPERMARKET', '#c21f1f', '#ffffff'],
  ['GOOD LIFE KITCHEN', '#1b1b1b', '#ffb000'], ['PHONE HUB ACCESSORIES', '#1f4fa8', '#ffffff'],
  ['THE RICE BOWL', '#6b3d1e', '#fff3d6'], ['NEEDLE & THREAD TAILORS', '#3a1f6b', '#ffe3ff'],
  ['COLD DRINKS · SNACKS', '#0f7fa8', '#ffffff'], ['CLEAN CUTS BARBERS', '#111111', '#e9e9e9'],
];

export function buildWorld(game) {
  const { scene, physics } = game;
  const rand = mulberry(20261110);
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const mat = (color, rough = 0.9, extra) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const MAT = {
    concrete: pbrWorld('concrete_wall_008', 3, { color: 0xd9d5cb }), conc2: pbrWorld('concrete_wall_008', 3, { color: 0xa7a39a }),
    slab: pbrWorld('concrete_floor_worn_001', 3, { color: 0xd0ccc2 }), blocks: pbrWorld('concrete_block_wall', 2),
    white: pbrWorld('concrete_wall_008', 3, { map: null, color: 0xe6e2d6 }), blue: pbrWorld('concrete_wall_008', 3, { map: null, color: 0x1f4fa8 }),
    yellow: mat(0xf2c100, 0.6), dark: mat(0x242428, 0.7), rust: mat(0x7a4a2a), wood: mat(0x8a6238), red: mat(0xb3261e, 0.7),
    green: mat(0x2e7d4f, 0.7), line: mat(0xe2ddcc, 0.8), yline: mat(0xd9a900, 0.8), tank: mat(0x141416, 0.5), roof: mat(0x6f6a62),
    lamp: mat(0xfff0c0, 0.4, { emissive: 0xffd890, emissiveIntensity: 2.4 }), sand: mat(0xc9a66b, 1), bag: mat(0xb9b2a0, 1), steel: mat(0x4a4d52, 0.5, { metalness: 0.6 }),
    plaster: pbrWorld('concrete_wall_008', 3, { color: 0xbdb9b0 }),
  };

  // Plain boxes are batched into one instanced mesh per material.
  const batches = new Map();
  function box(m, x, y, z, w, h, d, collide = true, color) {
    let a = batches.get(m); if (!a) batches.set(m, a = []);
    a.push([x, y + h / 2, z, w, h, d, color]);
    return collide ? physics.add(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2) : null;
  }
  function flush() {
    const o = new THREE.Object3D(), c = new THREE.Color();
    for (const [m, a] of batches) {
      const im = new THREE.InstancedMesh(unit, m, a.length);
      const tinted = a.some(b => b[6] !== undefined);
      a.forEach((b, i) => {
        o.position.set(b[0], b[1], b[2]); o.scale.set(b[3], b[4], b[5]); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
        if (tinted) im.setColorAt(i, c.set(b[6] ?? 0xffffff));
      });
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
      scene.add(im);
    }
  }
  function add(geo, m, x, y, z) {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true; scene.add(o); return o;
  }
  const blocks = null;
  function texBox(base, x, y, z, w, h, d, tw, th, collide = true) { return box(MAT.blocks, x, y, z, w, h, d, collide); }
  function sign(texture, w, h, x, y, z, ry, glow = 0) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7, emissiveMap: glow ? texture : null, emissive: glow ? 0xffffff : 0x000000, emissiveIntensity: glow }));
    o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o;
  }

  // ---- sky, haze and sun --------------------------------------------------
  // The scanned sky lights the scene; a sun light on top of it casts the shadows.
  const wantAz = Math.atan2(0.72, -0.55), skyAz = Math.atan2(A.skySun.z, A.skySun.x);
  const el = Math.max(0.3, Math.min(0.75, Math.asin(A.skySun.y)));
  const sunDir = new THREE.Vector3(Math.cos(el) * Math.cos(wantAz), Math.sin(el), Math.cos(el) * Math.sin(wantAz));
  scene.background = A.sky; scene.environment = A.sky;
  scene.backgroundRotation.y = scene.environmentRotation.y = skyAz - wantAz;
  scene.environmentIntensity = 0.3;
  scene.fog = new THREE.FogExp2(0xbfae9a, 0.0035);
  const sun = new THREE.DirectionalLight(0xffd9ae, 6);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -55; sc.right = sc.top = 55; sc.near = 1; sc.far = 240;
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // ---- ground, road, median, sidewalks ------------------------------------
  const earth = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), pbr('red_laterite_soil_stones', 150, 150));
  earth.rotation.x = -Math.PI / 2; earth.receiveShadow = true; scene.add(earth);
  const asph = pbr('asphalt_02', 58, 1.6);
  const pav = pbr('interlocking_concrete_pavers', 116, 2);
  for (const s of [1, -1]) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(290, 8), asph);
    r.rotation.x = -Math.PI / 2; r.position.set(0, 0.02, s * 5.5); r.receiveShadow = true; scene.add(r);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(290, 5), pav);
    p.rotation.x = -Math.PI / 2; p.position.set(0, SW + 0.004, s * 12); p.receiveShadow = true; scene.add(p);
    box(MAT.conc2, 0, 0, s * 12, 290, SW, 5);
    for (let x = -144; x < 144; x += 1.2) box(Math.round(x / 1.2) % 2 ? MAT.white : MAT.dark, x, 0, s * 9.56, 1.2, SW + 0.012, 0.14, false);
    box(MAT.line, 0, 0.022, s * 9.3, 290, 0.01, 0.12, false);
    box(MAT.yline, 0, 0.022, s * 1.75, 290, 0.01, 0.12, false);
    for (let x = -140; x < 140; x += 7) box(MAT.line, x, 0.022, s * 4.8, 2.6, 0.01, 0.14, false);
  }
  box(MAT.concrete, 0, 0, 0, 290, 0.25, 3);
  box(MAT.conc2, 0, 0.25, 0, 290, 0.75, 0.36, false);
  physics.add(-145, 0.25, -0.2, 145, 2.0, 0.2);
  for (const y of [1.35, 1.8]) box(MAT.green, 0, y, 0, 290, 0.05, 0.05, false);
  for (let x = -144; x < 144; x += 3) box(MAT.green, x, 1.0, 0, 0.06, 0.85, 0.06, false);
  for (let x = -126; x < 130; x += 28) {
    if (Math.abs(x) < 4) continue;
    box(MAT.steel, x, 0.25, 0, 0.16, 8.2, 0.16, false);
    box(MAT.steel, x, 8.35, 0, 0.1, 0.1, 5, false);
    for (const s of [1, -1]) box(MAT.lamp, x, 8.27, s * 2.4, 0.3, 0.08, 0.6, false);
  }

  // ---- far skyline in the haze --------------------------------------------
  const towerKinds = [['Facade006', 14], ['Facade001', 16], ['Facade018A', 13]];
  for (let i = 0; i < 34; i++) {
    const a = rand() * Math.PI * 2, d = 190 + rand() * 120;
    const z = Math.sin(a) * d; if (Math.abs(z) < 85) continue;
    const tw = 18 + rand() * 20, th = 34 + rand() * 80, [name, size] = towerKinds[i % 3], s = A.acg[name];
    const c = t => { const k = t.clone(); k.repeat.set(Math.round(tw / size), Math.round(th / size)); k.needsUpdate = true; return k; };
    const m = new THREE.MeshStandardMaterial({ map: c(s.Color), normalMap: c(s.NormalGL), roughnessMap: c(s.Roughness), metalnessMap: s.Metalness ? c(s.Metalness) : null, metalness: s.Metalness ? 1 : 0, roughness: 1 });
    const o = add(unit, [m, m, MAT.roof, MAT.roof, m, m], Math.cos(a) * d, th / 2, z); o.scale.set(tw, th, tw); o.castShadow = false;
  }

  // ---- buildings ----------------------------------------------------------
  // Walls are scanned, weathered plaster and paint. Windows, bars, balconies and
  // shop fronts are real geometry; doors, leak stains and road dust are decals.
  const tankGeo = new THREE.CylinderGeometry(0.8, 0.85, 1.5, 16);
  const zinc = pbr('rusty_corrugated_iron', 3, 2, { metalness: 0.5 }), zinc2 = pbr('box_profile_metal_sheet', 4, 3, { metalness: 0.6, color: 0xb9b3a8 });
  const WALLS = ['peeling_painted_wall', 'painted_plaster_wall', 'yellow_plaster', 'blue_plaster_weathered', 'red_plaster_weathered', 'beige_wall_001', 'worn_mossy_plasterwall', 'white_plaster_rough_01', 'damaged_plaster', 'dirty_concrete'].map(n => pbrWorld(n, 3.4));
  const SHUTTERS = ['worn_shutter', 'painted_metal_shutter', 'rusty_metal_shutter', 'rusted_shutter'].map(n => pbr(n, 1, 1, { metalness: 0.5 }));
  const B = {
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1a242b, roughness: 0.08, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.2 }),
    lit: mat(0xffd9a0, 0.5, { emissive: 0xffb860, emissiveIntensity: 1.5 }),
    frame: mat(0x33312e, 0.5, { metalness: 0.5 }), bars: mat(0x1c1c1e, 0.6, { metalness: 0.6 }),
    inside: mat(0x0d0b09, 1), ac: mat(0xb9b9b2, 0.6), cloth: mat(0xffffff, 0.9),
  };
  const SHUT = [0xffffff, 0xcfd8ff, 0xd8f0d0, 0xffd9c0, 0xfff2c0, 0xffc8c0];
  const CLOTH = [0xd33a2c, 0x2f6fd0, 0xf2c100, 0x3aa35c, 0xffffff, 0xe07ab0];
  const GOODS = [0x8a2a22, 0x2a4a7a, 0xa88a2a, 0x3a6a45, 0xb8b2a4, 0x6a3a5a, 0x2a2a2a, 0xa85a2a];
  // rain streaks: drips running down from the roof line
  const streakTex = tex(512, 512, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const x = rand() * W, wd = 2 + rand() * 16, len = 60 + rand() * 440;
      const gr = g.createLinearGradient(0, 0, 0, len);
      const a = 0.25 + rand() * 0.6; gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x, 0, wd, len);
    }
    const top = g.createLinearGradient(0, 0, 0, 70); top.addColorStop(0, 'rgba(255,255,255,.55)'); top.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = top; g.fillRect(0, 0, W, 70);
  }, { srgb: false });
  streakTex.wrapS = THREE.RepeatWrapping;
  // red road dust thrown up against the bottom of every wall
  const dustTex = tex(256, 256, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${rand() * 0.35})`; g.fillRect(rand() * W, rand() * H, 3 + rand() * 14, 2 + rand() * 8); }
  }, { srgb: false });
  dustTex.wrapS = THREE.RepeatWrapping;
  const decalMat = (alpha, color, rep, opacity = 1) => {
    const t = alpha.clone(); t.repeat.set(rep, 1); t.offset.x = rand(); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color, alphaMap: t, transparent: true, opacity, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  };
  const plane = new THREE.PlaneGeometry(1, 1);
  // a flat decal on a wall face
  function decal(f, m, u, y, wu, h, off = 0.03) {
    const o = new THREE.Mesh(plane, m); o.scale.set(wu, h, 1); o.receiveShadow = true;
    if (f.axis === 'z') { o.position.set(u, y + h / 2, f.pos + f.n * off); o.rotation.y = f.n > 0 ? 0 : Math.PI; }
    else { o.position.set(f.pos + f.n * off, y + h / 2, u); o.rotation.y = f.n > 0 ? Math.PI / 2 : -Math.PI / 2; }
    scene.add(o); return o;
  }
  const door = A.acg.Door001;
  const doorMat = new THREE.MeshStandardMaterial({ map: door.Color, alphaMap: door.Opacity, normalMap: door.NormalGL, roughnessMap: door.Roughness, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  // a box placed on a wall face: u runs along the wall, off is how far it stands out
  function onFace(f, m, u, y, off, wu, h, t, color) {
    if (f.axis === 'z') box(m, u, y, f.pos + f.n * off, wu, h, t, false, color);
    else box(m, f.pos + f.n * off, y, u, t, h, wu, false, color);
  }
  function windowAt(f, wm, u, y, ww, wh, detail, trim) {
    onFace(f, rand() < 0.1 ? B.lit : B.glass, u, y, 0.02, ww, wh, 0.05);
    if (!detail) { onFace(f, B.frame, u, y - 0.05, 0.0, ww + 0.14, wh + 0.1, 0.05); return; }
    onFace(f, B.frame, u, y + wh, 0.05, ww + 0.14, 0.07, 0.12); onFace(f, B.frame, u, y - 0.07, 0.05, ww + 0.14, 0.07, 0.12);
    for (const s of [-1, 1]) onFace(f, B.frame, u + s * (ww / 2 + 0.035), y, 0.05, 0.07, wh, 0.12);
    onFace(f, B.frame, u, y, 0.05, 0.05, wh, 0.07);
    onFace(f, wm, u, y - 0.17, 0.1, ww + 0.36, 0.1, 0.22, trim);
    if (rand() < 0.65) { // burglar bars
      for (let k = -2; k <= 2; k++) onFace(f, B.bars, u + k * ww / 5, y, 0.14, 0.022, wh, 0.022);
      for (const yy of [0.25, 0.75]) onFace(f, B.bars, u, y + wh * yy, 0.14, ww, 0.022, 0.022);
    }
    if (rand() < 0.16) onFace(f, B.ac, u + ww / 2 - 0.35, y - 0.75, 0.22, 0.75, 0.5, 0.42);
  }
  function building(x0, x1, zf, side, front = true) {
    const w = x1 - x0, d = 10 + rand() * 8, floors = 1 + (rand() * 4.4 | 0), h = floors * 3.3 + 0.3;
    const zc = zf + side * d / 2, xc = (x0 + x1) / 2;
    const wm = WALLS[rand() * WALLS.length | 0];
    const k = 0.92 + rand() * 0.3, paint = new THREE.Color(k * (0.96 + rand() * 0.1), k, k * (0.92 + rand() * 0.1)), trim = paint.clone().multiplyScalar(0.6);
    box(wm, xc, 0, zc, w, h, d, true, paint);
    const face = { axis: 'z', pos: zf, n: -side };
    const bays = Math.max(2, Math.round(w / 3.1)), bw = w / bays;
    const shop = front && rand() < 0.8, balcony = front && floors > 1 && rand() < 0.45;
    const doorBay = shop ? -1 : (rand() * bays | 0);
    for (let f = 0; f < floors; f++) {
      const y0 = f * 3.3;
      if (front && f > 0) onFace(face, wm, xc, y0 - 0.06, 0.05, w + 0.1, 0.2, 0.14, trim);
      for (let b = 0; b < bays; b++) {
        const u = x0 + (b + 0.5) * bw;
        if (f === 0 && shop) {
          const sw = Math.min(bw - 0.5, 2.7);
          if (rand() < 0.45) { // open shop: dark inside, a few goods, a bulb
            onFace(face, B.inside, u, 0.2, 0.01, sw, 2.5, 0.04);
            for (const sy of [0.75, 1.3, 1.85]) { // shelves of small goods
              onFace(face, B.frame, u, sy, 0.1, sw - 0.3, 0.03, 0.22);
              for (let q = 0; q < 14; q++) onFace(face, B.cloth, u - sw / 2 + 0.3 + q * (sw - 0.6) / 13, sy + 0.03, 0.12, 0.09 + rand() * 0.05, 0.12 + rand() * 0.14, 0.1, GOODS[rand() * GOODS.length | 0]);
            }
            onFace(face, B.lit, u, 2.45, 0.1, 0.5, 0.06, 0.06);
          } else { onFace(face, SHUTTERS[rand() * SHUTTERS.length | 0], u, 0.2, 0.03, sw, 2.5, 0.06, SHUT[rand() * SHUT.length | 0]); }
          onFace(face, B.frame, u, 2.7, 0.04, sw + 0.16, 0.08, 0.1);
          if (rand() < 0.4) onFace(face, B.cloth, u, 2.82, 0.65, sw + 0.3, 0.05, 1.3, CLOTH[rand() * 4 | 0]);
        } else if (f === 0 && b === doorBay && front) {
          decal(face, doorMat, u, 0.19, 1.15, 2.3);
          onFace(face, wm, u, 0, 0.3, 1.6, 0.19, 0.6, trim);
        } else windowAt(face, wm, u, y0 + 1.1, Math.min(1.5, bw - 1), 1.25, front, trim);
      }
      if (balcony && f > 0) {
        onFace(face, wm, xc, y0 - 0.02, 0.6, w * 0.92, 0.14, 1.2, trim);
        onFace(face, B.bars, xc, y0 + 1.0, 1.17, w * 0.92, 0.04, 0.04); onFace(face, B.bars, xc, y0 + 0.55, 1.17, w * 0.92, 0.025, 0.025);
        for (let u = x0 + w * 0.04; u <= x1 - w * 0.04 + 0.01; u += 0.45) onFace(face, B.bars, u, y0 + 0.12, 1.17, 0.025, 0.9, 0.025);
        if (rand() < 0.6) for (let q = 0; q < 5; q++) onFace(face, B.cloth, x0 + w * 0.12 + rand() * w * 0.76, y0 + 0.5, 1.2, 0.5 + rand() * 0.3, 0.52, 0.02, CLOTH[rand() * CLOTH.length | 0]);
      }
    }
    // weather: streaks from the roof, dust at the foot
    const sh = Math.min(h - 0.2, 4 + rand() * 4);
    decal(face, decalMat(streakTex, 0x241d16, w / 7, 0.5 + rand() * 0.35), xc, h - sh, w, sh, 0.035);
    if (front) decal(face, decalMat(dustTex, 0x8f5f3c, w / 5, 0.8), xc, 0, w, 1.1 + rand() * 0.5, 0.04);
    if (front) { // side walls get plain windows and their own streaks
      for (const s of [-1, 1]) {
        const sf = { axis: 'x', pos: s < 0 ? x0 : x1, n: s }, n = Math.max(1, Math.round(d / 4));
        for (let f = shop ? 1 : 0; f < floors; f++) for (let b = 0; b < n; b++) windowAt(sf, wm, zc - d / 2 + (b + 0.5) * d / n, f * 3.3 + 1.1, 1.3, 1.2, false, trim);
        decal(sf, decalMat(streakTex, 0x241d16, d / 7, 0.55), zc, h - sh, d, sh, 0.035);
      }
    }
    if (floors <= 2 && rand() < 0.65) {
      const z = add(unit, rand() < 0.5 ? zinc : zinc2, xc, h + 0.12, zc); z.scale.set(w + 0.7, 0.2, d + 0.9);
    } else {
      for (const s of [-1, 1]) { box(wm, xc, h, zc + s * (d / 2 - 0.1), w, 0.55, 0.2, false, trim); box(wm, xc + s * (w / 2 - 0.1), h, zc, 0.2, 0.55, d, false, trim); }
      if (rand() < 0.8) { const tx = xc + (rand() - 0.5) * (w - 4), tz = zc + (rand() - 0.5) * (d - 4); box(MAT.steel, tx, h, tz, 1.7, 1.6, 1.7, false); add(tankGeo, MAT.tank, tx, h + 2.35, tz); }
      if (rand() < 0.5) box(wm, xc + (rand() - 0.5) * (w - 4), h, zc + (rand() - 0.5) * (d - 4), 2.2, 2.3, 2.6, false, trim);
    }
    if (front && rand() < 0.8) {
      const s = SHOPS[rand() * SHOPS.length | 0];
      sign(signTex(s[0], s[1], s[2]), Math.min(w - 1.5, 7.5), 1.0, xc, 3.25, zf - side * 0.2, side > 0 ? Math.PI : 0);
    }
    return { x0, x1, zf, side, shop };
  }
  const fronts = [];
  for (const side of [1, -1]) {
    let x = -140;
    while (x < 138) {
      const w = 9 + rand() * 9, x1 = x + w;
      const skip = side < 0 ? (x1 > 15 && x < 45) : (x1 > 25 && x < 36);
      if (!skip) fronts.push(building(x, x1, side * (15 + rand() * 1.2), side));
      x = x1 + (rand() < 0.3 ? 1 + rand() * 2.5 : 0.35);
    }
    for (const zf of [38, 60]) {
      x = -140;
      while (x < 138) {
        const w = 11 + rand() * 12, x1 = x + w;
        if (!(side < 0 && zf === 38 && x1 > 14 && x < 46)) building(x, x1, side * (zf + rand() * 3), side, false);
        x = x1 + 1 + rand() * 4;
      }
    }
  }

  // ---- power poles and the usual tangle of wires ---------------------------
  const wirePts = [];
  for (const s of [1, -1]) {
    let prev = null;
    for (let x = -132; x <= 132; x += 33) {
      const px = x + (s > 0 ? 6 : -9), pz = s * 14.25;
      box(MAT.wood, px, SW, pz, 0.2, 8.6, 0.2);
      box(MAT.wood, px, 8.2, pz, 0.12, 0.12, 2.2, false);
      if (rand() < 0.35) box(MAT.steel, px, 6.6, pz - s * 0.5, 0.7, 1, 0.6, false);
      if (prev !== null) {
        for (let k = 0; k < 5; k++) {
          const zo = (k - 2) * 0.42, sag = 0.5 + rand() * 0.9, y0 = 8.3 - (k > 2 ? 1.2 : 0);
          for (let i = 0; i < 10; i++) {
            const t0 = i / 10, t1 = (i + 1) / 10;
            wirePts.push(prev + (px - prev) * t0, y0 - sag * 4 * t0 * (1 - t0), pz + zo, prev + (px - prev) * t1, y0 - sag * 4 * t1 * (1 - t1), pz + zo);
          }
        }
      }
      prev = px;
    }
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wirePts, 3));
  scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x15151a })));

  // ---- pedestrian bridge ---------------------------------------------------
  const deckY = SW + 30 * 0.18;
  // rails: 0 none, 2 both sides all the way, -1 or 1: both sides, but that side stops six steps short where a landing takes over
  function stairs(x0, yBase, zc, dir, n, rise, run, width, m, rails) {
    for (let i = 0; i < n; i++) {
      const top = yBase + (i + 1) * rise, xc = x0 + dir * (i + 0.5) * run;
      box(m, xc, top - rise, zc, run, rise, width);
      if (rails) for (const s of [-1, 1]) { if (s === rails && i >= n - 6) continue; box(MAT.white, xc, top, zc + s * (width / 2 - 0.03), run, 0.95, 0.06); box(MAT.blue, xc, top + 0.95, zc + s * (width / 2 - 0.03), run, 0.1, 0.1, false); }
    }
  }
  stairs(-10.5, SW, 12.5, 1, 30, 0.18, 0.3, 2, MAT.concrete, -1);
  stairs(10.5, SW, -12.5, -1, 30, 0.18, 0.3, 2, MAT.concrete, 1);
  box(MAT.concrete, 0, deckY - 0.3, 0, 3, 0.3, 27);
  box(MAT.conc2, 0, deckY - 0.75, 0, 0.9, 0.45, 27, false);
  for (const [x, zc] of [[-1.47, -2], [1.47, 2]]) { box(MAT.white, x, deckY, zc, 0.06, 1.0, 23); box(MAT.blue, x, deckY + 1.0, zc, 0.1, 0.1, 23, false); }
  // A wide landing where each stair meets the walkway, so you can start turning before the last step.
  for (const s of [-1, 1]) {
    const lx = s * 2.4, lz = -s * 10.5;
    box(MAT.concrete, lx, deckY - 0.3, lz, 1.8, 0.3, 2); box(MAT.conc2, lx, deckY - 0.75, lz, 0.5, 0.45, 2, false);
    box(MAT.white, s * 3.27, deckY, lz, 0.06, 1.0, 2); box(MAT.blue, s * 3.27, deckY + 1.0, lz, 0.1, 0.1, 2, false);
    box(MAT.white, lx, deckY, -s * 9.53, 1.8, 1.0, 0.06); box(MAT.blue, lx, deckY + 1.0, -s * 9.53, 1.8, 0.1, 0.1, false);
  }
  for (const z of [13.47, -13.47]) { box(MAT.white, 0, deckY, z, 3, 1.0, 0.06); box(MAT.blue, 0, deckY + 1.0, z, 3, 0.1, 0.1, false); }
  for (const z of [10.3, 0, -10.3]) box(MAT.concrete, 0, 0, z, 0.8, deckY - 0.3, 0.8);
  box(MAT.concrete, -6, SW, 12.5, 0.4, 2.3, 0.4); box(MAT.concrete, 6, SW, -12.5, 0.4, 2.3, 0.4);
  const hq = hqTex(), useBridge = signTex('USE THE PEDESTRIAN BRIDGE', '#f2c100', '#111111', 'DO NOT CROSS THE EXPRESSWAY');
  sign(hq, 7.6, 1.5, -1.53, deckY + 0.3, 5.5, -Math.PI / 2, 0.35); sign(useBridge, 7.6, 1.5, -1.53, deckY + 0.3, -5.5, -Math.PI / 2);
  sign(hq, 7.6, 1.5, 1.53, deckY + 0.3, -5.5, Math.PI / 2, 0.35); sign(useBridge, 7.6, 1.5, 1.53, deckY + 0.3, 5.5, Math.PI / 2);

  // ---- street dressing -----------------------------------------------------
  // real scanned props: clones share geometry and materials
  const wbox = new THREE.Box3();
  function put(name, x, y, z, ry = 0, s = 1, collide = false) {
    const o = A.models[name].clone(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o);
    if (collide) { o.updateMatrixWorld(true); wbox.setFromObject(o); physics.add(wbox.min.x, y, wbox.min.z, wbox.max.x, wbox.max.y, wbox.max.z); }
    const b = A.models[name].userData.box;
    if (Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) * s < 1.6) { game.props.push(o); o.traverse(m => { m.castShadow = false; }); } // small ones get hidden far away and cast no shadow, which keeps turning smooth
    return o;
  }
  const size = name => A.models[name].userData.box.getSize(new THREE.Vector3());
  const tyreH = size('old_tyre').y, crateH = size('plastic_crate_01').y, boxH = size('cardboard_box_01').y;
  const stack = (name, x, y, z, n, hgt) => { for (let i = 0; i < n; i++) put(name, x + (rand() - 0.5) * 0.06, y + i * hgt * 0.97, z + (rand() - 0.5) * 0.06, rand() * 6.3); };
  // fruit and vegetables: one instanced mesh of little spheres
  const produce = [];
  const woodM = pbrWorld('wood_table_001', 1.3, { color: 0xb09a84 });
  const brollyTex = c => tex(256, 16, (g, W, H) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#f1ede2' : c; g.fillRect(k * W / 8, 0, W / 8, H); } });
  const brollyGeo = new THREE.ConeGeometry(1.45, 0.5, 8, 1, true);
  function stall(x, z, color, side) {
    box(woodM, x, SW + 0.72, z, 1.8, 0.06, 0.9, false); physics.add(x - 0.9, SW, z - 0.45, x + 0.9, SW + 0.8, z + 0.45);
    for (const sx of [-0.8, 0.8]) for (const sz of [-0.36, 0.36]) box(woodM, x + sx, SW, z + sz, 0.06, 0.72, 0.06, false);
    const cols = [0xe07a10, 0xc21f1f, 0x4c8a2e, 0xf2c100, 0x8a2f8f];
    for (let h = 0; h < 3; h++) { // three heaps on the table
      const hx = x - 0.55 + h * 0.55, col = cols[rand() * cols.length | 0];
      for (let k = 0; k < 16; k++) { const a = rand() * 6.3, r = rand() * 0.2, lvl = k < 9 ? 0 : k < 14 ? 1 : 2; produce.push([hx + Math.cos(a) * r * (1 - lvl * 0.3), SW + 0.82 + lvl * 0.085, z + Math.sin(a) * r * (1 - lvl * 0.3), col]); }
    }
    put('plastic_crate_01', x + 1.25, SW, z + 0.1, rand() * 6.3); if (rand() < 0.6) put('plastic_crate_02', x + 1.25, SW + crateH, z + 0.1, rand() * 6.3);
    put('plastic_monobloc_chair_01', x - 0.2, SW, z + side * 0.95, side > 0 ? Math.PI : 0 + (rand() - 0.5));
    // umbrella standing in an old tyre
    const bx = x + 0.3, bz = z + side * 0.75;
    put('old_tyre', bx, SW, bz, rand() * 6.3);
    box(MAT.steel, bx, SW, bz, 0.045, 2.45, 0.045, false);
    const um = new THREE.Mesh(brollyGeo, new THREE.MeshStandardMaterial({ map: brollyTex(color), roughness: 0.85, side: THREE.DoubleSide }));
    um.position.set(bx, SW + 2.55, bz); um.rotation.z = (rand() - 0.5) * 0.16; um.castShadow = true; scene.add(um);
  }
  stall(-24, 13.5, '#c21f1f', 1); stall(-19.5, 13.6, '#1f4fa8', 1); stall(-15, 13.5, '#e0a800', 1); stall(16, 13.4, '#2e7d4f', 1);
  stall(-3, -13.4, '#c21f1f', -1); stall(14.5, -13.6, '#e0a800', -1); stall(-14, -13.5, '#1f4fa8', -1);
  // container kiosks
  const contM = pbr('container_side', 2, 1, { metalness: 0.4 });
  function kiosk(x, z, side, color, label) {
    const k = add(unit, contM.clone(), x, SW + 1.2, z); k.scale.set(3.2, 2.4, 2.2); k.material.color.set(color);
    physics.add(x - 1.6, SW, z - 1.1, x + 1.6, SW + 2.4, z + 1.1);
    box(B.inside, x, SW + 0.95, z - side * 1.09, 2.2, 1.1, 0.06, false);
    box(woodM, x, SW + 0.9, z - side * 1.3, 2.4, 0.05, 0.4, false);
    box(B.cloth, x, SW + 2.2, z - side * 1.7, 3.0, 0.04, 1.2, false, 0xd8d2c2);
    sign(signTex(label, '#f2c100', '#111111'), 2.8, 0.42, x, SW + 2.18, z - side * 1.115, side > 0 ? Math.PI : 0);
    for (let i = 0; i < 4; i++) put('plastic_bottle_gallon', x - 0.9 + i * 0.32, SW + 0.93, z - side * 1.32, rand() * 6.3);
    put('plastic_monobloc_chair_01', x + 2.1, SW, z - side * 0.6, rand() * 6.3);
  }
  kiosk(-46, 13.2, 1, 0xfff0d0, 'PHONE CREDIT'); kiosk(40, 13.2, 1, 0xd8e8ff, 'COLD DRINKS · WATER'); kiosk(-34, -13.2, -1, 0xffe0d8, 'PHONE REPAIRS'); kiosk(52, -13.2, -1, 0xe8ffe0, 'GROCERIES');
  // bus stop where the player starts
  box(MAT.blue, -33.5, SW + 2.5, 13.4, 5.4, 0.1, 1.9, false);
  for (const x of [-36, -31]) for (const z of [12.6, 14.2]) box(MAT.steel, x, SW, z, 0.08, 2.5, 0.08, false);
  box(woodM, -33.5, SW + 0.4, 14, 3.2, 0.06, 0.4, false); physics.add(-35.1, SW, 13.8, -31.9, SW + 0.46, 14.2);
  for (const x of [-34.9, -32.1]) box(MAT.steel, x, SW, 14, 0.05, 0.4, 0.36, false);
  sign(signTex('BUS STOP', '#12306b', '#ffffff', 'OSHODI · CMS · OBALENDE'), 4.2, 1.0, -33.5, SW + 3.15, 12.45, Math.PI);
  // billboard in the empty lot, with a car under a cover and a mechanic's tyres
  box(MAT.steel, 30.5, 0, 19, 0.7, 10, 0.7);
  box(MAT.dark, 30.5, 10, 19, 0.4, 5.4, 11, false);
  const bb = signTex('BUILT BY CLAUDE FABLE 5.2', '#111111', '#f2c100');
  sign(bb, 10.4, 2.6, 30.28, 12.7, 19, -Math.PI / 2, 0.25); sign(bb, 10.4, 2.6, 30.72, 12.7, 19, Math.PI / 2, 0.25);
  put('covered_car', 28.2, 0, 23.5, 0.4, 1, true);
  stack('old_tyre', 33.2, 0, 17.2, 4, tyreH); stack('old_tyre', 34.1, 0, 17.6, 3, tyreH); put('old_tyre', 33.6, 0, 16.4, 0); put('portable_generator', 34.6, 0, 19.5, 1.2, 1, true);
  // cover: real road barriers and barrels
  const longX = size('concrete_road_barrier').x > size('concrete_road_barrier').z ? 0 : Math.PI / 2;
  for (const [x, z] of [[20, -10.3], [-18, -10.4], [22.5, 10.4], [16.5, -10.3], [-4, -10.2], [30, -10.3]]) put('concrete_road_barrier', x, SW, z, longX, 1, true);
  for (const [x, y, z] of [[8.5, SW, -10.4], [9.2, SW, -10.5], [19, 0, -16.2], [-9, SW, 10.3], [12.6, SW, -13.9]]) put('barrel_03', x, y, z, rand() * 6.3, 1, true);
  // the life outside every shop: generators, chairs, cartons, jerrycans, rubbish
  const clear = (x, side) => !(side > 0 ? (x > -12 && x < 0) || (x > -37 && x < -30) : (x > 0 && x < 12) || (x > 15 && x < 45));
  for (const f of fronts) {
    const z = f.side * 14.15, span = f.x1 - f.x0, at = () => f.x0 + 0.8 + rand() * (span - 1.6);
    if (f.shop && rand() < 0.55) put('portable_generator', at(), SW, z, rand() * 6.3, 1, true);
    if (rand() < 0.7) put('plastic_monobloc_chair_01', at(), SW, z - f.side * 0.3, rand() * 6.3);
    if (rand() < 0.35) put('plastic_monobloc_chair_01', at(), SW, z - f.side * 0.4, rand() * 6.3);
    if (rand() < 0.5) { const x = at(); stack('cardboard_box_01', x, SW, z, 1 + (rand() * 3 | 0), boxH); if (rand() < 0.5) put('cardboard_box_01', x + 0.5, SW, z - f.side * 0.1, rand() * 6.3); }
    if (rand() < 0.4) { const x = at(); for (let i = 0; i < 3 + (rand() * 4 | 0); i++) put('plastic_jerrycan', x + (i % 3) * 0.3, SW, z - f.side * (0.1 + (i / 3 | 0) * 0.32), rand() * 0.6); }
    if (rand() < 0.4) { const x = at(); stack('plastic_crate_01', x, SW, z, 1 + (rand() * 3 | 0), crateH); }
    if (rand() < 0.3) put('wooden_crate_02', at(), SW, z, rand() * 6.3);
    if (rand() < 0.3) put(rand() < 0.5 ? 'utility_box_01' : 'power_box_01', at(), SW, f.side * 14.35, f.side > 0 ? Math.PI : 0);
    const cx = at();
    if (clear(cx, f.side) && rand() < 0.6) { // rubbish at the kerb
      const cz = f.side * (9.95 + rand() * 0.5);
      for (let i = 0; i < 2 + (rand() * 3 | 0); i++) put('trashbag', cx + (rand() - 0.5) * 1.2, SW, cz + (rand() - 0.5) * 0.5, rand() * 6.3, 0.85 + rand() * 0.4);
      if (rand() < 0.4) put('metal_trash_can', cx + 1.1, SW, cz, rand() * 6.3, 1, true);
      if (rand() < 0.35) put('old_tyre', cx - 1, SW, cz, rand() * 6.3);
    }
  }
  if (produce.length) {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.048, 8, 6), mat(0xffffff, 0.55), produce.length), o = new THREE.Object3D(), c = new THREE.Color();
    produce.forEach((p, k) => { o.position.set(p[0], p[1], p[2]); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, c.set(p[3])); });
    im.castShadow = im.receiveShadow = true; scene.add(im);
  }
  // ---- the road has been lived on: manholes, repairs, oil, puddles, sand ---
  const flat = (m, x, z, wx, wz, y = 0.03, ry = 0) => { const o = new THREE.Mesh(plane, m); o.rotation.set(-Math.PI / 2, 0, ry); o.position.set(x, y, z); o.scale.set(wx, wz, 1); o.receiveShadow = true; scene.add(o); return o; };
  const mh = A.acg.ManholeCover007;
  const mhMat = new THREE.MeshStandardMaterial({ map: mh.Color, alphaMap: mh.Opacity, normalMap: mh.NormalGL, roughnessMap: mh.Roughness, metalness: 0.6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  for (const [x, z] of [[-52, 4.6], [-12, -5.2], [24, 5], [63, -4.4], [-88, -5.6], [96, 5.4]]) flat(mhMat, x, z, 1.0, 1.0, 0.032, rand() * 6.3);
  const blobTex = n => tex(256, 256, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const x = W * (0.3 + rand() * 0.4), y = H * (0.3 + rand() * 0.4), r = 30 + rand() * 60; const gr = g.createRadialGradient(x, y, r * 0.5, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rand() * 0.5), rand() * 3, 0, 7); g.fill(); }
  }, { srgb: false });
  const dec = (alpha, color, opacity, extra) => new THREE.MeshStandardMaterial({ color, alphaMap: alpha, transparent: true, opacity, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...extra });
  const patches = [blobTex(3), blobTex(5), blobTex(2)];
  const patchM = patches.map(t => dec(t, 0x0e0e0f, 0.62)), oilM = patches.map(t => dec(t, 0x050506, 0.8, { roughness: 0.25 }));
  const puddleM = patches.map(t => new THREE.MeshPhysicalMaterial({ color: 0x1c1915, alphaMap: t, transparent: true, opacity: 0.92, depthWrite: false, roughness: 0.02, metalness: 0, envMapIntensity: 2.6, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }));
  for (let i = 0; i < 46; i++) { const s = rand() < 0.5 ? 1 : -1; flat(patchM[i % 3], -135 + rand() * 270, s * (2.2 + rand() * 6.6), 3 + rand() * 6, 1.6 + rand() * 2.6, 0.026, (rand() - 0.5) * 0.4); }
  for (let i = 0; i < 26; i++) { const s = rand() < 0.5 ? 1 : -1; flat(oilM[i % 3], -135 + rand() * 270, s * (rand() < 0.5 ? 3.3 : 6.3) + (rand() - 0.5), 1 + rand() * 1.6, 0.8 + rand() * 1.2, 0.028, rand() * 3); }
  for (let i = 0; i < 16; i++) { const s = rand() < 0.5 ? 1 : -1; flat(puddleM[i % 3], -120 + rand() * 240, s * (8.3 + rand() * 0.8), 3 + rand() * 5, 1.2 + rand() * 1.4, 0.034, (rand() - 0.5) * 0.2); }
  const sandT = tex(512, 64, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 4) { const h2 = H * (0.25 + 0.6 * Math.abs(Math.sin(x * 0.021) * Math.sin(x * 0.0073 + 2))) * (0.6 + rand() * 0.5); const gr = g.createLinearGradient(0, H, 0, H - h2); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, H - h2, 4, h2); }
  }, { srgb: false });
  sandT.wrapS = THREE.RepeatWrapping; sandT.repeat.set(9, 1);
  for (const s of [1, -1]) { const o = flat(dec(sandT, 0x9a6f48, 0.9), 0, s * 8.75, 290, 1.5, 0.03); if (s < 0) o.rotation.z = Math.PI; }
  parkVehicle(game, 'danfo', -25.5, 8.55, 1, 1); parkVehicle(game, 'keke', 11, 8.7, 1, 2); parkVehicle(game, 'car', 19, 8.6, 1, 3);
  parkVehicle(game, 'danfo', 7.5, -8.55, -1, 2); parkVehicle(game, 'car', -10, -8.6, -1, 5); parkVehicle(game, 'car', 25.5, -8.6, -1, 1); parkVehicle(game, 'keke', -24, -8.7, -1, 4);

  // ---- the uncompleted building --------------------------------------------
  const BX0 = 20, BX1 = 40, BZ0 = -34, BZ1 = -18, FY = [0.3, 3.7, 7.1, 10.5], TH = 0.25;
  // fence with the classic warning
  texBox(blocks, 21, 0, -15.2, 12, 2.1, 0.22, 1.8, 1.8); texBox(blocks, 38, 0, -15.2, 14, 2.1, 0.22, 1.8, 1.8);
  sign(signTex('PRIVATE PROPERTY', '#8f8b83', '#b3261e', 'KEEP OUT'), 8.5, 1.5, 37.2, 1.15, -15.08, 0);
  box(MAT.concrete, 30, 0, -26, BX1 - BX0 + 0.6, FY[0], BZ1 - BZ0 + 0.6);
  function slab(top, hx0, hx1, hz0, hz1) {
    const y = top - TH, b = (x0, x1, z0, z1) => { if (x1 - x0 > 0.01 && z1 - z0 > 0.01) box(MAT.slab, (x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, TH, z1 - z0); };
    b(BX0, hx0, BZ0, BZ1); b(hx1, BX1, BZ0, BZ1); b(hx0, hx1, BZ0, hz0); b(hx0, hx1, hz1, BZ1);
  }
  slab(FY[1], 23, 28.6, -27, -25); slab(FY[2], 23, 28.6, -33.5, -31.5); slab(FY[3], 23, 28.6, -27, -25);
  stairs(23, FY[0], -26, 1, 20, 0.17, 0.28, 2, MAT.concrete, false);
  stairs(28.6, FY[1], -32.5, -1, 20, 0.17, 0.28, 2, MAT.concrete, false);
  stairs(23, FY[2], -26, 1, 20, 0.17, 0.28, 2, MAT.concrete, false);
  for (const x of [20, 25, 30, 35, 40]) for (const z of [-34, -28.67, -23.33, -18]) {
    box(MAT.concrete, x, FY[0], z, 0.45, FY[3] - FY[0], 0.45);
    for (let k = 0; k < 4; k++) box(MAT.rust, x + (k % 2 ? 0.14 : -0.14), FY[3], z + (k < 2 ? 0.14 : -0.14), 0.03, 0.9 + rand() * 0.5, 0.03, false);
  }
  const wall = (x0, z0, x1, z1, y, h) => texBox(blocks, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.max(x1 - x0, 0.22), h, Math.max(z1 - z0, 0.22), 1.8, 1.8);
  const H = 3.15;
  wall(20.3, -34, 39.7, -34, FY[0], H); wall(20, -33.7, 20, -18.3, FY[0], H); wall(40, -33.7, 40, -26, FY[0], H);
  wall(20.3, -18, 23.5, -18, FY[0], H); wall(31, -18, 34.6, -18, FY[0], 1.1); wall(35.4, -18, 39.7, -18, FY[0], H);
  wall(20.3, -34, 39.7, -34, FY[1], H); wall(20, -33.7, 20, -18.3, FY[1], 1.1); wall(40, -33.7, 40, -18.3, FY[1], 1.1);
  wall(30.4, -18, 39.7, -18, FY[1], 1.1); wall(31, -29, 31, -24, FY[1], H);
  wall(20.3, -34, 39.7, -34, FY[2], 1.1); wall(40, -33.7, 40, -24, FY[2], H); wall(33, -23.4, 39.7, -23.4, FY[2], 1.1);
  wall(20.3, -34, 39.7, -34, FY[3], 0.9); wall(40, -33.7, 40, -18.3, FY[3], 0.9); wall(31.5, -29, 35, -29, FY[3], 1.1);
  // block piles, cement bags and a sand heap for cover
  const pile = (x, y, z, w = 1.3, h = 0.9, d = 0.7) => texBox(blocks, x, y, z, w, h, d, 1.8, 1.8);
  pile(34, FY[0], -24.5); pile(29.5, FY[0], -30.5, 0.7, 1.1, 1.6); pile(36.5, FY[1], -22, 1.6, 1.0, 0.7); pile(25, FY[1], -30); pile(34, FY[2], -29.5, 1.6, 1.1, 0.7);
  pile(26, FY[2], -21, 0.7, 0.9, 1.5); pile(27, FY[3], -22.5, 1.6, 1.0, 0.7); pile(24, 0, -16.6, 1.5, 0.9, 0.8);
  for (const [x, y, z] of [[37, FY[0], -20.5], [22.5, FY[1], -23], [37.5, FY[2], -31.5]]) for (let i = 0; i < 5; i++) box(MAT.bag, x + (i % 2) * 0.1, y + i * 0.17, z, 0.75, 0.17, 0.45, i === 4);
  add(new THREE.ConeGeometry(1.5, 1.1, 14), MAT.sand, 36.5, 0.55, -16.6);
  for (let i = 0; i < 9; i++) { // bamboo scaffolding on the front
    box(MAT.wood, 20.6 + i * 2.35, 0, -17.55, 0.09, 10.4, 0.09, false);
  }
  for (const y of [3.0, 6.4, 9.8]) box(MAT.wood, 30, y, -17.55, 19.6, 0.08, 0.08, false);

  flush();

  return {
    sun, sunDir, deckY, FY,
    start: { x: -29.5, y: SW, z: 11, yaw: -Math.PI / 2 },
    spawns: [
      { x: 0, y: deckY, z: -2, guard: true }, { x: 0.3, y: deckY, z: -9.5, guard: true },
      { x: 5, y: SW, z: -12.3 }, { x: 13, y: SW, z: -11 }, { x: -7, y: SW, z: -11.6 },
      { x: 26, y: 0, z: -16.6 }, { x: 33, y: 0, z: -16.5 },
      { x: 33, y: FY[0], z: -22 }, { x: 36, y: FY[0], z: -30, guard: true },
      { x: 34, y: FY[1], z: -25, guard: true }, { x: 37, y: FY[1], z: -31, guard: true }, { x: 24, y: FY[1], z: -21, guard: true },
      { x: 35, y: FY[2], z: -21, guard: true }, { x: 32, y: FY[2], z: -31, guard: true }, { x: 37.5, y: FY[2], z: -27, guard: true },
      { x: 30, y: FY[3], z: -21.5, guard: true }, { x: 33.5, y: FY[3], z: -26, guard: true },
      { x: 37, y: FY[3], z: -30.5, guard: true, boss: true },
    ],
    pickups: [
      { type: 'bread', x: 11.8, y: SW, z: -10.4 }, { type: 'ammo', x: 22, y: 0, z: -16.8 },
      { type: 'bread', x: 38, y: FY[1], z: -20 }, { type: 'ammo', x: 22, y: FY[2], z: -32.5 }, { type: 'bread', x: 22, y: FY[2], z: -20 },
    ],
    bag: { x: 37.6, y: FY[3], z: -32.4 },
    marks: { stairs: new THREE.Vector3(-11, SW + 1.6, 12.5), across: new THREE.Vector3(11, SW + 1.6, -12.5), gate: new THREE.Vector3(29, 1.8, -15.2), bag: new THREE.Vector3(37.6, FY[3] + 1.3, -32.4) },
  };
}
