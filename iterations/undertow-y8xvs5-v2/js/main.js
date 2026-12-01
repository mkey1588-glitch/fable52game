/* UNDERTOW V3 — Modular entry point, fixed-step orchestration, zero-GC ropes, & Aegis water cannon.
   Exposes window.__UT = { input(G), game(G, L) } consumed by engine.js. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const P = window.UTPhysics;
  const { clamp, lerp, damp, rand, wrapA, axes, toWorld, toLocal, toWorldInterp, corners, inside, interpPose } = P;

  /* ------------------------------------------------------------------ input */
  const KEYS = new Set(), PRESSED = new Set();
  const ptr = { drag: false, dx: 0, dy: 0, wheel: 0, lastX: 0, lastY: 0, idle: 9 };
  const touch = { on: false, sx: 0, sy: 0, x: 0, y: 0, id: null, boost: false };

  function makeInput() {
    const canvas = document.getElementById('view');
    const repeatKeys = new Set([
      'KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyQ', 'KeyE', 'KeyR',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'ShiftLeft', 'ShiftRight', 'KeyH'
    ]);
    addEventListener('keydown', e => {
      if (e.repeat && !repeatKeys.has(e.code)) return;
      if (!KEYS.has(e.code)) PRESSED.add(e.code);
      KEYS.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', e => KEYS.delete(e.code));
    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      ptr.drag = true; ptr.lastX = e.clientX; ptr.lastY = e.clientY;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!ptr.drag) return;
      ptr.dx += e.clientX - ptr.lastX; ptr.dy += e.clientY - ptr.lastY;
      ptr.lastX = e.clientX; ptr.lastY = e.clientY; ptr.idle = 0;
    });
    const up = () => { ptr.drag = false; };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { ptr.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    const n = () => {};
    return {
      move: { x: 0, y: 0 }, look: { dx: 0, dy: 0 }, fire: false, ads: false,
      sprint: false, crouch: false, locked: false, touch: false,
      sensitivity: 1, device: 'kbm',
      down: k => KEYS.has(k), pressed: k => PRESSED.has(k),
      update: n, endFrame() { PRESSED.clear(); }, requestLock: n, exitLock: n
    };
  }

  /* ------------------------------------------------------------------ the game */
  async function makeGame(G, L) {
    const T = G.THREE, scene = G.scene, camera = G.camera;
    const I18N = window.UTI18n;
    const VESSELS = window.UTVessels;
    const RATING = window.UTRating;
    const UTSettings = window.UTSettings;
    const UTDaily = window.UTDaily;
    const CHAPTERS = window.UTChapters;
    const SHIFT = window.UTShift;

    const MUTE = !!(G.params.noaudio || G.params.mute);
    const A = (!MUTE && window.UTAudio ? window.UTAudio() : null) || {};
    const snd = (k, ...a) => { try { A[k] && A[k](...a); } catch (e) {} };
    const SEA = L.K.seaY;
    const seaH = (x, z) => { try { return G.ground.seaHeight(x, z); } catch (e) { return SEA; } };
    const M = n => G.mats.get(n);
    const EM = (hex, i) => G.mats.emissive(hex, i);
    const mesh = (geo, mat, o) => L.mesh(geo, typeof mat === 'string' ? M(mat) : mat, o);
    const box = (w, h, d, mat, anchor = 'center', o) => mesh(L.box(w, h, d, anchor), mat, o);
    const rbox = (w, h, d, r, mat, anchor = 'center', o) => mesh(L.rbox(w, h, d, r, anchor), mat, o);
    const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

    function cylGeo(rt, rb, h, seg = 16, open = false) {
      const g = new T.CylinderGeometry(rt, rb, h, seg, 1, open);
      const uv = g.attributes.uv, c = Math.PI * (rt + rb);
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * c, uv.getY(i) * h);
      return g;
    }
    const cyl = (rt, rb, h, mat, seg, o) => mesh(cylGeo(rt, rb, h, seg), mat, o);

    function torusGeo(R, r, rs = 8, ts = 24) {
      const g = new T.TorusGeometry(R, r, rs, ts);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TAU * R, uv.getY(i) * TAU * r);
      return g;
    }

    function tubeGeo(pts, r, closed = false, seg) {
      const curve = new T.CatmullRomCurve3(pts, closed);
      const len = Math.max(0.1, curve.getLength());
      const g = new T.TubeGeometry(curve, seg || Math.max(8, Math.round(len * 1.5)), r, 6, closed);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len, uv.getY(i) * TAU * r);
      return g;
    }

    function hullGeo(outline, y0, y1, scale = 1) {
      const s = new T.Shape();
      outline.forEach(([x, z], i) => (i ? s.lineTo(x * scale, -z * scale) : s.moveTo(x * scale, -z * scale)));
      const g = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 8 });
      g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
      g.computeVertexNormals();
      return g;
    }

    function boatOutline(len, beam, bowLen, sternR = 0.5) {
      const h = beam / 2, zs = -len / 2, zb = len / 2, zt = zb - bowLen, pts = [];
      pts.push([-h + sternR, zs], [h - sternR, zs]);
      for (let i = 1; i <= 4; i++) {
        const a = -Math.PI / 2 + i / 4 * Math.PI / 2;
        pts.push([h - sternR + Math.cos(a) * sternR, zs + sternR + Math.sin(a) * sternR]);
      }
      pts.push([h, zt]);
      for (let i = 1; i < 10; i++) {
        const t = i / 10;
        pts.push([h * Math.cos(t * Math.PI / 2) ** 0.9, zt + bowLen * Math.sin(t * Math.PI / 2)]);
      }
      pts.push([0, zb]);
      const n = pts.length;
      for (let i = n - 2; i >= 0; i--) pts.push([-pts[i][0], pts[i][1]]);
      pts.pop();
      return pts;
    }

    const sun = G.render.sun, sun0 = sun && sun.position.clone(), sunT0 = sun && sun.target.position.clone();
    const root = new T.Group(); root.name = 'undertow'; scene.add(root);
    const dyn = new T.Group(); root.add(dyn);

    /* Initialize scene fog ONCE before onLevelReady */
    const BASE_FOG_DENSITY = 0.0022;
    const BASE_FOG_RGB = [0.086, 0.125, 0.165];
    const DENSE_FOG_RGB = [0.22, 0.27, 0.32];
    scene.fog = new T.FogExp2(0x16202a, BASE_FOG_DENSITY);
    const baseVolAmbient = (G.render && G.render.tune && G.render.tune.volAmbient) || 0.2;

    const W = {
      berth: { x: 41, z: 34 },
      pen: { x: 92, z: 52, r: 12 },
      medic: { x: 44, z: 72, r: 8 },
      lane: { z0: 88, z1: 118, x0: 58, x1: 270 },
      bw: { x: 180, z0: -150, z1: 52 },
      bounds: { x0: 33, x1: 290, z0: -150, z1: 190 }
    };

    const pooled = [];
    function poolLight(color, intensity, dist) {
      const h = G.render.lightPool && G.render.lightPool.acquire && G.render.lightPool.acquire();
      if (!h) return null;
      h.light.color.set(color); h.light.intensity = intensity;
      if ('distance' in h.light) h.light.distance = dist || 30;
      pooled.push(h);
      return h.light;
    }

    function buildFerry() {
      const g = new T.Group(); g.name = 'albatross';
      const ol = boatOutline(66, 14, 18, 2.5);
      g.add(mesh(hullGeo(ol, -3.2, 0.2, 0.98), 'hull_red'));
      g.add(mesh(hullGeo(ol, 0.2, 5.2, 1), 'hull_paint'));
      const sheer = mesh(hullGeo(ol, 5.2, 5.6, 1.01), 'paint_white'); g.add(sheer);
      g.add(mesh(hullGeo(ol, 5.55, 5.65, 0.97), 'steel_worn'));
      const win = EM(0xffd29a, 3.2), dark = M('glass_dirty');
      const strips = [];
      const tiers = [[50, 3.2, 12, 0, 5.6], [40, 2.8, 11, -3, 8.8], [26, 2.6, 10, -2, 11.6]];
      for (const [l, h, w, z, y] of tiers) {
        const t = rbox(w, h, l, 0.2, 'paint_white', 'bottom'); at(t, 0, y, z); g.add(t);
        for (const s of [-1, 1]) {
          const st = box(0.05, 0.7, l - 4, win); at(st, s * (w / 2 + 0.03), y + h * 0.55, z); g.add(st); strips.push(st);
        }
      }
      const bridge = box(10.2, 1.1, 0.05, win); at(bridge, 0, 13.0, 11.03); g.add(bridge); strips.push(bridge);
      const fun = rbox(3.2, 5, 5, 0.6, 'paint_blue', 'bottom'); at(fun, 0, 14.2, -10); g.add(fun);
      const fb = rbox(3.3, 0.8, 5.1, 0.6, 'paint_white', 'bottom'); at(fb, 0, 17.2, -10); g.add(fb);
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
        const lb = rbox(1.6, 1.4, 6, 0.5, 'paint_orange', 'bottom'); at(lb, s * 6.2, 8.9, -14 + k * 8); g.add(lb);
      }
      const mast = cyl(0.15, 0.2, 7, 'steel_galv', 8); at(mast, 0, 17.7, 8); g.add(mast);
      const nav = (c, x, y, z, s = 0.25) => {
        const m = mesh(new T.SphereGeometry(s, 8, 6), EM(c, 7)); m.position.set(x, y, z); g.add(m); return m;
      };
      const navs = [nav(0xff3020, 5.4, 12.2, 10), nav(0x30ff70, -5.4, 12.2, 10), nav(0xfff4e0, 0, 21.3, 8), nav(0xfff4e0, 0, 6.5, -32.5)];
      g.userData = { strips, win, dark, navs };
      return g;
    }

    function buildBuoy(color, light) {
      const g = new T.Group();
      g.add(at(cyl(0.75, 0.75, 1.2, 'paint_' + color, 14), 0, 0.2, 0));
      g.add(at(cyl(0.12, 0.5, 1.6, 'paint_' + color, 10), 0, 1.6, 0));
      g.add(at(mesh(torusGeo(0.78, 0.1), 'rubber'), 0, 0.5, 0)).rotation.x = Math.PI / 2;
      const lm = mesh(new T.SphereGeometry(0.16, 8, 6), EM(light, 8)); lm.position.y = 2.5; g.add(lm);
      g.userData.lamp = lm;
      return g;
    }

    /* ---------- isolated buoys (permanent channel vs disposable Ch1 gate buoys) */
    const channelBuoys = [];
    const gateBuoys = [];
    function addChannelBuoy(color, light, x, z, period = 2, phase = 0) {
      const b = buildBuoy(color, light); at(b, x, SEA, z); root.add(b);
      channelBuoys.push({ obj: b, x, z, period, phase, ph: Math.random() * TAU, channel: true });
      return b;
    }
    for (let x = W.lane.x0 + 12; x <= W.lane.x1; x += 26) {
      addChannelBuoy('red', 0xff3020, x, W.lane.z1 + 3, 3, x * 0.1);
      addChannelBuoy('green', 0x30ff70, x, W.lane.z0 - 3, 3, x * 0.1 + 1.5);
    }

    const bwGroup = new T.Group(); root.add(bwGroup);
    for (let z = W.bw.z0, i = 0; z <= W.bw.z1 - 2; z += 5.2, i++) {
      const b = rbox(rand(5, 6.5), 4.2, rand(4.6, 5.6), 0.35, i % 3 ? 'concrete_dirty' : 'concrete', 'bottom');
      at(b, W.bw.x + rand(-0.6, 0.6), SEA - 2.3 + rand(-0.3, 0.3), z, rand(-0.25, 0.25));
      b.rotation.z = rand(-0.06, 0.06); bwGroup.add(b);
      if (i % 2) {
        const b2 = rbox(rand(3, 4), 2.6, rand(3, 4), 0.3, 'concrete_dirty', 'bottom');
        at(b2, W.bw.x + rand(-3.2, 3.2), SEA - 1.6, z + rand(-1, 1), rand(0, 3));
        bwGroup.add(b2);
      }
    }

    const lh = new T.Group(); at(lh, W.bw.x, SEA + 1.7, W.bw.z1 + 1); root.add(lh);
    lh.add(at(cyl(3.2, 3.6, 2, 'concrete', 20), 0, 0, 0));
    for (let k = 0; k < 4; k++) lh.add(at(cyl(1.5 - k * 0.12, 1.62 - k * 0.12, 2.6, k % 2 ? 'paint_white' : 'paint_red', 18), 0, 2.3 + k * 2.6, 0));
    lh.add(at(cyl(1.25, 1.25, 1.4, 'glass', 14), 0, 12.4, 0));
    lh.add(at(cyl(0.2, 1.4, 1, 'steel_dark', 14), 0, 13.6, 0));
    const lhLamp = mesh(new T.SphereGeometry(0.55, 12, 8), EM(0xfff0c8, 10)); lhLamp.position.y = 12.4; lh.add(lhLamp);
    const lhLight = poolLight(0xffe7b0, 0, 60);
    if (lhLight) { lhLight.position.set(W.bw.x, SEA + 15, W.bw.z1 + 1); root.add(lhLight); }

    const barge = new T.Group(), bargeX = W.pen.x, bargeZ = W.pen.z + W.pen.r + 7;
    at(barge, bargeX, SEA, bargeZ, Math.PI / 2); root.add(barge);
    const bol = boatOutline(36, 12, 3, 1.2);
    barge.add(mesh(hullGeo(bol, -1.6, 1.0), 'hull_paint'));
    barge.add(mesh(hullGeo(bol, 1.0, 1.2, 0.98), 'steel_rust'));
    barge.add(mesh(hullGeo(bol, 1.18, 1.26, 0.95), 'diamond_plate'));

    const crane = new T.Group(); at(crane, 3.5, 1.26, -13); barge.add(crane);
    crane.add(at(box(1.6, 1.4, 1.6, 'hazard_stripes', 'bottom'), 0, 0, 0));
    const tower = new T.Group(); crane.add(tower);
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) tower.add(at(box(0.18, 11, 0.18, 'paint_yellow', 'bottom'), sx, 1.4, sz));
    for (let y = 2.5; y < 12; y += 1.6) {
      tower.add(at(box(1.1, 0.1, 0.1, 'paint_yellow'), 0, y, 0.5));
      tower.add(at(box(1.1, 0.1, 0.1, 'paint_yellow'), 0, y, -0.5));
      tower.add(at(box(0.1, 0.1, 1.1, 'paint_yellow'), 0.5, y, 0));
      tower.add(at(box(0.1, 0.1, 1.1, 'paint_yellow'), -0.5, y, 0));
    }
    const cab = rbox(1.8, 1.6, 1.8, 0.1, 'paint_white', 'bottom'); at(cab, 0, 12.4, 0); tower.add(cab);
    const boomPivot = new T.Group(); boomPivot.position.set(0, 13.4, 0); tower.add(boomPivot);
    const boomLen = 22;
    for (const s of [-0.35, 0.35]) boomPivot.add(at(box(0.16, 0.16, boomLen, 'paint_yellow', 'center'), s, 0, boomLen / 2));
    for (let z = 1; z < boomLen; z += 1.8) boomPivot.add(at(box(0.7, 0.08, 0.08, 'paint_yellow'), 0, 0, z));
    const boomTip = new T.Object3D(); boomTip.position.set(0, -0.2, boomLen - 0.4); boomPivot.add(boomTip);
    boomPivot.rotation.x = -0.32;
    const craneLamp = poolLight(0xffd8a0, 30, 40);
    if (craneLamp) { craneLamp.position.set(0, 13, 0); crane.add(craneLamp); }
    barge.add(at(G.props.build('floodlight_stand', { seed: 3 }), -4.5, 1.26, 14));
    barge.add(at(G.props.build('generator', { seed: 4 }), -3.8, 1.26, -15));
    barge.add(at(G.props.build('cable_reel', { seed: 5 }), -4.3, 1.26, -9));

    const penBarrels = [];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU; if (Math.abs(wrapA(a - Math.PI)) < 0.45) continue;
      const b = G.props.build('barrel', { color: i % 2 ? 'red' : 'blue', seed: 10 + i });
      const x = W.pen.x + Math.cos(a) * W.pen.r, z = W.pen.z + Math.sin(a) * W.pen.r;
      at(b, x, SEA, z, -a);
      root.add(b); penBarrels.push({ obj: b, x, z, a });
    }
    const penRope = mesh(tubeGeo(penBarrels.map(p => new T.Vector3(p.x, SEA + 0.4, p.z)), 0.06, false), 'rope'); root.add(penRope);

    const pont = new T.Group(); at(pont, W.medic.x - 4, SEA + 0.25, W.medic.z, 0); root.add(pont);
    pont.add(at(box(5, 0.5, 14, 'wood_dark', 'bottom'), 0, 0, 0));
    for (let k = -1; k <= 1; k++) pont.add(at(box(5.2, 0.6, 0.3, 'rubber'), 0, 0.2, k * 6.8));
    pont.add(at(G.props.build('floodlight_stand', { seed: 21 }), -1.5, 0.5, -4));
    pont.add(at(G.props.build('toolbox_cart', { seed: 22 }), -1.6, 0.5, 3));
    const medicLamps = [];
    for (const [c, z] of [[0x3070ff, -1], [0xff3030, 1]]) {
      const m = mesh(new T.SphereGeometry(0.22, 8, 6), EM(c, 9)); m.position.set(1.8, 1.2, z); pont.add(m); medicLamps.push(m);
    }
    const medicLight = poolLight(0x3070ff, 0, 22);
    if (medicLight) { medicLight.position.set(W.medic.x - 2, SEA + 2.5, W.medic.z); root.add(medicLight); }

    const berth = new T.Group(); at(berth, W.berth.x - 7.5, SEA + 0.25, W.berth.z, 0); root.add(berth);
    berth.add(at(box(3, 0.5, 18, 'wood_pallet', 'bottom'), 0, 0, 0));
    for (const z of [-7, 0, 7]) berth.add(at(G.props.build('bollard_mooring', { seed: 30 + z }), 0.6, 0.5, z));
    berth.add(at(G.props.build('tire_stack', { seed: 33 }), -0.6, 0.5, 4));

    const term = new T.Group(); at(term, 30, 0, 103, 0); root.add(term);
    term.add(at(box(9, 1.6, 14, 'concrete', 'bottom'), 4.5, SEA - 0.1, 0));
    term.add(at(box(6, 0.3, 9, 'diamond_plate', 'bottom'), 7, 1.4, 0)).rotation.z = -0.12;
    term.add(at(G.props.build('guard_booth', { seed: 40 }), -4, 0, -9));
    term.add(at(G.props.build('floodlight_stand', { seed: 41 }), -2, 0, 9));
    term.add(at(G.props.build('floodlight_stand', { seed: 42 }), -2, 0, -6));
    for (let k = 0; k < 6; k++) term.add(at(G.props.build('jersey_barrier', { seed: 43 + k }), -6, 0, -10 + k * 3.4, Math.PI / 2));
    for (const z of [-5, 5]) term.add(at(G.props.build('bollard_mooring', { seed: 50 + z }), 8.4, 1.5, z));

    /* ---------- physics world */
    const PW = P.createWorld(W);
    const { bodies, statics, body, addStatic, syncPrev } = PW;
    addStatic(W.bw.x, (W.bw.z0 + W.bw.z1) / 2, 3.4, (W.bw.z1 - W.bw.z0) / 2 + 2, 0, 'breakwater');
    addStatic(W.bw.x, W.bw.z1 + 1, 3.4, 3.4, 0, 'breakwater');
    addStatic(bargeX, bargeZ, 6, 18, Math.PI / 2, 'barge');
    addStatic(W.berth.x - 7.5, W.berth.z, 1.6, 9, 0, 'pier');
    addStatic(W.medic.x - 4, W.medic.z, 2.6, 7, 0, 'pier');
    addStatic(39, -42, 10.5, 40.5, 0, 'ship');
    addStatic(34.5, 103, 4.6, 7, 0, 'pier');

    /* ---------- 3 tugs */
    const buildHelpers = { T, M, EM, mesh, box, rbox, cyl, at, hullGeo, tubeGeo, torusGeo };
    let currentVessel = VESSELS.get(VESSELS.loadSaved());
    const tugMeshes = {};
    for (const id of VESSELS.LIST) {
      tugMeshes[id] = VESSELS.buildTug(buildHelpers, VESSELS.get(id));
      dyn.add(tugMeshes[id]);
    }
    const tug = body({
      kind: 'tug',
      m: currentVessel.specs.m, ex: currentVessel.specs.ex, ez: currentVessel.specs.ez,
      inertiaScale: currentVessel.specs.inertiaScale,
      dragF: currentVessel.specs.dragF, dragL: currentVessel.specs.dragL, dragW: currentVessel.specs.dragW,
      obj: tugMeshes[currentVessel.id]
    });
    const tugLight = poolLight(0xfff0d0, 0, 26);
    if (tugLight) root.add(tugLight);

    /* ---------- containers & zero-GC chains/ropes */
    const COLORS = ['red', 'blue', 'green', 'yellow', 'orange', 'white', 'grey', 'teal'];
    let cargoIdx = 0;
    const boxes = [];
    const chains = [];
    const chainMat = M('steel_rust').clone();
    chainMat.color.setHex(0xc96c38);
    chainMat.emissive.setHex(0x2a1004);
    chainMat.emissiveIntensity = 0.6;

    const fireMat = new T.MeshBasicMaterial({
      color: 0xff5a20,
      transparent: true,
      opacity: 0.85,
      blending: T.AdditiveBlending,
      depthWrite: false
    });

    function spawnBox(o) {
      const size = o.size || (Math.random() < 0.55 ? 20 : 40);
      const name = size === 20 ? 'container20' : 'container40';
      const len = size === 20 ? 6.06 : 12.19;
      const color = o.color || COLORS[(Math.random() * COLORS.length) | 0];
      const obj = G.props.build(name, { color, seed: (Math.random() * 99999) | 0, wear: rand(0.3, 0.9), doors: 0 });
      const holder = new T.Group(); holder.add(obj); obj.position.set(0, 0, 0);

      let fireObj = null;
      if (o.fire > 0) {
        fireObj = new T.Mesh(new T.SphereGeometry(1.45, 10, 8), fireMat);
        fireObj.position.set(0, 2.3, 0);
        holder.add(fireObj);
      }
      dyn.add(holder);

      const b = body({
        kind: 'box', m: size === 20 ? 16 : 28, ex: len / 2, ez: 1.22,
        x: o.x, z: o.z, a: o.a ?? rand(0, TAU), dragF: 0.5, dragL: 0.9, dragW: 0.9, obj: holder
      });
      b.size = size; b.len = len; b.color = color;
      b.float = 1; b.sink = o.sink || rand(1 / 260, 1 / 190); b.tag = o.tag || ''; b.fragile = !!o.fragile;
      b.state = 'drift'; b.knock = !!o.knock; b.ph = Math.random() * TAU; b.lane = !!o.lane;
      b.chained = !!o.chained; b.fire = o.fire || 0; b.fireObj = fireObj;
      b.vx = o.vx || 0; b.vz = o.vz || 0; b.w = rand(-0.05, 0.05);
      syncPrev(b);
      boxes.push(b);
      return b;
    }

    function addChain(boxA, boxB, L = 4.2) {
      const rope = P.createDynamicRopeMesh(T, 10, 6, 0.075, chainMat);
      rope.mesh.castShadow = true;
      root.add(rope.mesh);
      chains.push({ a: boxA, b: boxB, L, rope, active: true });
    }

    function severChainsFor(b) {
      let severed = false;
      for (let i = chains.length - 1; i >= 0; i--) {
        const c = chains[i];
        if (c.a === b || c.b === b) {
          c.active = false;
          c.a.chained = false;
          c.b.chained = false;
          if (c.rope) {
            root.remove(c.rope.mesh);
            c.rope.dispose();
          }
          chains.splice(i, 1);
          severed = true;
        }
      }
      if (severed) SHIFT.onChainSevered(shiftCtx);
      return severed;
    }

    function removeBox(b) {
      severChainsFor(b);
      b.alive = false;
      if (b.fireObj && b.fireObj.geometry) b.fireObj.geometry.dispose();
      dyn.remove(b.obj);
      const i = boxes.indexOf(b); if (i >= 0) boxes.splice(i, 1);
      const j = bodies.indexOf(b); if (j >= 0) bodies.splice(j, 1);
    }

    /* ---------- ferry Albatross */
    const ferryObj = buildFerry(); dyn.add(ferryObj); ferryObj.visible = false;
    let FERRY_WIND = 115;
    const ferry = body({
      kind: 'ferry', m: 700, ex: 7, ez: 33, dragF: 0.08, dragL: 0.12, dragW: 0.6,
      obj: ferryObj, kinematic: true, ghost: true
    });
    ferry.lightsOn = true; ferry.mode = 'hidden';
    const ferryLight = poolLight(0xffd8a0, 0, 50);
    if (ferryLight) root.add(ferryLight);
    function ferryLights(on) {
      ferry.lightsOn = on; const u = ferryObj.userData;
      for (const s of u.strips) s.material = on ? u.win : u.dark;
      for (const n of u.navs) n.visible = on;
    }
    function ferrySetDynamic(d) {
      ferry.kinematic = !d; ferry.im = d ? 1 / ferry.m : 0; ferry.iI = d ? 1 / ferry.I : 0;
    }

    /* ---------- pre-allocated DynamicRopeMeshes (zero per-frame TubeGeometry GC) */
    P.resetRopeGeomAllocCount();
    const tow = { b: null, L: 9, F: 0, stress: 0, ratio: 0, crit: 0, max: 112, lx: 0, warnSparkCount: 0 };
    const ropeMat = M('rope');
    const towRopeMat = ropeMat.clone();
    const ropeBaseHex = ropeMat.color.getHex();
    const towRope = P.createDynamicRopeMesh(T, 16, 6, 0.06, towRopeMat);
    towRope.mesh.castShadow = true; root.add(towRope.mesh);
    const craneRope = P.createDynamicRopeMesh(T, 8, 6, 0.06, ropeMat);
    root.add(craneRope.mesh);

    const waterJetMat = new T.MeshBasicMaterial({
      color: 0xa4e8ff, transparent: true, opacity: 0.78, depthWrite: false
    });
    const waterJet = P.createDynamicRopeMesh(T, 12, 6, 0.14, waterJetMat, true);
    root.add(waterJet.mesh);

    const tmpV = new T.Vector3(), tmpV2 = new T.Vector3(), tmpDir = new T.Vector3();
    function hookPoint(b) {
      const [lx] = toLocal(b, tug.x, tug.z);
      const s = lx >= 0 ? 1 : -1;
      const [x, z] = toWorld(b, s * b.ex, 0);
      return { x, z, lx: s * b.ex };
    }
    function sternPoint() { return toWorld(tug, 0, currentVessel.specs.sternZ); }

    function clearCriticalVisuals() {
      tow.crit = 0;
      towRopeMat.emissiveIntensity = 0;
      towRopeMat.color.setHex(ropeBaseHex);
      for (const id of VESSELS.LIST) {
        const u = tugMeshes[id].userData;
        for (const m of u.bittMats) m.emissiveIntensity = 0;
        u.bittGlow.material.opacity = 0;
        u.bittGlow.visible = false;
      }
      snd('setStrain', 0);
    }

    function storeNum(k) {
      try {
        const raw = localStorage.getItem(k);
        if (raw === null || raw === '') return 0;
        const n = +raw;
        return Number.isFinite(n) && n >= 0 ? n : 0;
      } catch (e) { return 0; }
    }

    let currentSettings = UTSettings.load();
    const S = {
      state: 'title', mode: 'story', ch: 0, chT: 0, playTime: 0,
      hull: 100, heat: 0, over: 0, throttle: 0, rudder: 0, strafe: 0, boost: false, waterCannon: false,
      delivered: 0, lost: 0, rescued: false, flags: {},
      objectiveKey: '', objectiveParams: null, subKey: '', subParams: null,
      timer: -1, score: 0, lives: 3, shiftT: 0, spawnT: 0, ferryT: 0,
      totalDelivered: 0, snaps: 0, totalSnaps: 0,
      storm: 0.3, shake: 0, gustT: 8, gustDur: 0, gust: 0, knockId: null, pingFlash: 0,
      best: storeNum('undertow.best'), reached: clamp(Math.floor(storeNum('undertow.reached')), 0, 4),
      autoPaused: false, lastFailWhyKey: 'failHull', lastClearRes: null, lastShiftRes: null,
      dyingT: 0, cardT: 0, cardMeta: null,
      daily: false, dailyDate: UTDaily.todayKey(),
      shiftEvent: null, nextEventT: 20, eventQueue: [], eventsSurvived: 0, fireBox: null,
      fogIntensity: 0, buoysDark: false, buoyFlickerT: 0, hornPulseT: 0,
      currentX: 0, currentZ: 0, targetCurX: 0, targetCurZ: 0,
      vesselId: currentVessel.id
    };

    const deckSlots = [];
    for (let k = 0; k < 10; k++) deckSlots.push({ lx: k < 5 ? -2.2 : 2.6, lz: -10 + (k % 5) * 6.4, ly: 1.26, obj: null });
    const lifts = [];
    const gates = [];

    const hudCtx = {
      T, S, CH: CHAPTERS.LIST, I18N, VESSELS, RATING, UTDaily, UTSettings, W, SEA,
      clamp, lerp, camera, corners, tow, tug, ferry, ferryObj, boxes, chains, gates, snd,
      hookPoint, sternPoint,
      getVessel: () => currentVessel,
      getSettings: () => currentSettings,
      applySettings: s => applySettings(s),
      getDeckCount: () => deckSlots.filter(s => s.obj).length
    };
    const HUD = window.UTHUD.createHUD(hudCtx);
    const { DOM, isTouch, showEl, say, radioUpdate, radioClear, card, clearCard, flash, setObjective, setChapterLabel, buildChapterList, buildHistoryList, renderChapterClear, renderFailScreen, renderEndScreen, refreshAllText, updateHUD } = HUD;

    /* ---------- quality & audio settings */
    const QUALITY_PRESETS = {
      low: { name: 'low', scale: 0.7, msaa: 0, shadow: 2048, tex: 512, volSteps: 12, ao: false, planar: 0, bloom: true, motionBlur: false, rain: 0.5 },
      medium: { name: 'medium', scale: 0.85, msaa: 2, shadow: 2048, tex: 1024, volSteps: 16, ao: true, planar: 0.5, bloom: true, motionBlur: false, rain: 0.8 },
      high: { name: 'high', scale: 1.0, msaa: 4, shadow: 4096, tex: 1024, volSteps: 24, ao: true, planar: 0.5, bloom: true, motionBlur: true, rain: 1.0 }
    };
    function applySettings(next) {
      currentSettings = UTSettings.save(next);
      snd('setMaster', currentSettings.masterVol);
      snd('setEngineVol', currentSettings.engineVol);
      snd('setRadioVol', currentSettings.radioVol);
      const q = QUALITY_PRESETS[currentSettings.quality] || QUALITY_PRESETS.medium;
      try { G.render && G.render.setQuality && G.render.setQuality(Object.assign({}, q)); } catch (e) {}
      try { G.ground && G.ground.setReflections && G.ground.setReflections(q.name !== 'low'); } catch (e) {}
    }
    applySettings(currentSettings);

    /* ---------- physics fixed-step accumulator */
    const PHYS_FIXED_DT = 1 / 60;
    const PHYS_SUBSTEPS = 3;
    const PHYS_SUB_DT = PHYS_FIXED_DT / PHYS_SUBSTEPS;
    const PHYS_MAX_ACCUM = PHYS_FIXED_DT * 5;
    let physAccum = 0, physSimTime = 0, totalPhysSteps = 0;

    function resetEnvironmentHazards() {
      S.shiftEvent = null; S.fogIntensity = 0; S.buoysDark = false; S.buoyFlickerT = 0; S.hornPulseT = 0;
      S.currentX = 0; S.currentZ = 0; S.targetCurX = 0; S.targetCurZ = 0; S.fireBox = null;
      scene.fog.density = BASE_FOG_DENSITY;
      scene.fog.color.setRGB(BASE_FOG_RGB[0], BASE_FOG_RGB[1], BASE_FOG_RGB[2]);
      if (G.render && G.render.tune) G.render.tune.volAmbient = baseVolAmbient;
      DOM.fogVeil.style.opacity = '0';
      showEl(DOM.eventBanner, false);
      for (let i = chains.length - 1; i >= 0; i--) {
        const c = chains[i];
        if (c.rope) { root.remove(c.rope.mesh); c.rope.dispose(); }
      }
      chains.length = 0;
    }

    function resetWorld() {
      S.tok = (S.tok || 0) + 1;
      for (const b of boxes.slice()) removeBox(b);
      tow.b = null; tow.F = 0; tow.stress = 0; tow.ratio = 0; tow.crit = 0;
      towRope.mesh.visible = false; craneRope.mesh.visible = false; waterJet.mesh.visible = false;
      clearCriticalVisuals();
      lifts.length = 0;
      ferry.mode = 'hidden'; ferryObj.visible = false; ferry.ghost = true; ferrySetDynamic(false); ferryLights(true);
      S.hull = 100; S.heat = 0; S.over = 0; S.timer = -1; S.flags = {};
      S.chT = 0; S.snaps = 0; S.knockId = null; S.shake = 0; S.autoPaused = false; S.dyingT = 0; S.waterCannon = false;
      CHAPTERS.disposeGateBuoys(root, gateBuoys, gates);
      physAccum = 0;
      resetEnvironmentHazards();
      radioClear(); snd('setKnock', 0, 0); snd('setTension', 0); snd('setStrain', 0); snd('setWaterCannon', false);
      showEl(DOM.timer, false);
      clearCard();
    }

    function clearDeck() {
      deckSlots.forEach(s => { if (s.obj) { barge.remove(s.obj); s.obj = null; } });
    }
    function placeTug(x, z, a) {
      tug.x = x; tug.z = z; tug.a = a; tug.vx = tug.vz = tug.w = 0;
      syncPrev(tug);
    }

    function addGate(x, z, a) {
      const objs = [];
      const [ux, uxz] = axes({ a });
      for (const s of [-1, 1]) {
        const b = buildBuoy('yellow', 0xffb347);
        at(b, x + ux * s * 7, SEA, z + uxz * s * 7);
        root.add(b);
        gateBuoys.push({ obj: b, x: x + ux * s * 7, z: z + uxz * s * 7, period: 1, phase: 0, ph: Math.random() * TAU, channel: false });
        objs.push(b);
      }
      const g = { x, z, a, objs, done: false };
      gates.push(g);
      return g;
    }

    function deliverToBarge(b) {
      if (tow.b === b) dropLine();
      const wasChained = severChainsFor(b);
      if (b.fire > 0 && S.mode === 'shift' && S.shiftEvent && S.shiftEvent.type === 'fire_box') {
        S.eventsSurvived++; S.shiftEvent = null; S.nextEventT = 22;
      }
      b.fire = 0;
      if (b.fireObj) b.fireObj.visible = false;
      b.state = 'lift'; b.ghost = true; b.im = 0; b.iI = 0;
      const slot = deckSlots.find(s => !s.obj) || deckSlots[(S.delivered + S.totalDelivered) % deckSlots.length];
      lifts.push({ b, t: 0, from: new T.Vector3(b.x, b.obj.position.y, b.z), a0: b.a, slot });
      snd('hookLatch'); snd('shipGroan');
      if (wasChained && S.mode === 'shift') {
        S.hull = Math.min(100, S.hull + 8);
        say('HARBOUR', I18N.LINES.evTwinClear);
      }
    }

    function updateLifts(dt) {
      for (let i = lifts.length - 1; i >= 0; i--) {
        const l = lifts[i]; l.t += dt / 4.2;
        const t = clamp(l.t, 0, 1);
        barge.updateMatrixWorld(true);
        tmpV2.set(l.slot.lx, l.slot.ly + (l.slot.obj ? 2.6 : 0), l.slot.lz);
        barge.localToWorld(tmpV2);
        const up = Math.sin(Math.min(1, t * 1.4) * Math.PI / 2);
        const k = clamp((t - 0.25) / 0.65, 0, 1), s = k * k * (3 - 2 * k);
        const o = l.b.obj;
        o.position.set(
          lerp(l.from.x, tmpV2.x, s),
          lerp(l.from.y, tmpV2.y + 3, s) + up * 9 * (1 - s) + (s * 3) * (1 - Math.max(0, t - 0.9) * 10) - (t > 0.9 ? 3 * (t - 0.9) * 10 : 0),
          lerp(l.from.z, tmpV2.z, s)
        );
        o.rotation.set(0, lerp(l.a0, Math.PI / 2 + barge.rotation.y - Math.PI / 2, s) + Math.sin(t * 9) * 0.04 * (1 - t), 0);
        boomPivot.rotation.x = -0.32 + Math.sin(t * Math.PI) * 0.12;
        crane.rotation.y = lerp(crane.rotation.y, Math.atan2(o.position.x - bargeX, o.position.z - bargeZ) - barge.rotation.y, 0.1);
        boomTip.getWorldPosition(tmpV);
        craneRope.update(tmpV, tmpV2.set(o.position.x, o.position.y + 2.6, o.position.z), 0, null);
        if (l.t >= 1) {
          lifts.splice(i, 1); craneRope.mesh.visible = lifts.length > 0;
          const o2 = l.b.obj; dyn.remove(o2);
          const slot = l.slot; if (slot.obj) barge.remove(slot.obj);
          barge.add(o2); o2.position.set(slot.lx, slot.ly, slot.lz); o2.rotation.set(0, Math.PI / 2, 0); slot.obj = o2;
          const j = bodies.indexOf(l.b); if (j >= 0) bodies.splice(j, 1);
          const ix = boxes.indexOf(l.b); if (ix >= 0) boxes.splice(ix, 1);
          snd('thud', 0.35);
        }
      }
    }

    /* ---------- tow controls */
    let onHook = null;
    function tryHook() {
      if (tow.b) { dropLine(); return; }
      const [sx, sz] = sternPoint();
      let best = null, bd = 16;
      for (const b of boxes) {
        if (b.state !== 'drift') continue;
        const hp = hookPoint(b); const d = Math.hypot(hp.x - sx, hp.z - sz);
        if (d < bd) { bd = d; best = b; }
      }
      if (!best) { snd('chime'); return; }
      tow.b = best; tow.L = clamp(bd, 7, 11); tow.F = 0; tow.stress = 0; tow.ratio = 0; tow.crit = 0;
      tow.lx = hookPoint(best).lx; best.state = 'tow';
      snd('hookFire'); setTimeout(() => snd('hookLatch'), 220);
      onHook && onHook(best);
    }

    function dropLine() {
      if (!tow.b) return;
      if (tow.b.state === 'tow') tow.b.state = 'drift';
      tow.b = null; tow.ratio = 0; towRope.mesh.visible = false;
      clearCriticalVisuals();
      snd('release'); snd('setTension', 0);
    }

    function snapLine() {
      if (!tow.b) return;
      const b = tow.b; b.state = 'drift'; tow.b = null; tow.ratio = 0; towRope.mesh.visible = false;
      S.snaps++; S.totalSnaps++;
      clearCriticalVisuals();
      try {
        tug.obj.updateMatrixWorld(true);
        const bp = new T.Vector3(0, 2.15, currentVessel.specs.bittZ);
        tug.obj.localToWorld(bp);
        G.fx.sparks(bp, new T.Vector3(0, 0.8, 0), 18);
      } catch (e) {}
      snd('ropeSnap'); snd('setTension', 0);
      S.shake = Math.max(S.shake, 0.5); flash('ut-warn');
      say('HARBOUR', I18N.LINES.snap[(Math.random() * I18N.LINES.snap.length) | 0]);
      if (b.fragile) b.float = Math.max(0.15, b.float - 0.06);
    }

    function applyVesselStats(spec) {
      currentVessel = spec;
      const sp = spec.specs;
      tug.m = sp.m; tug.ex = sp.ex; tug.ez = sp.ez; tug.inertiaScale = sp.inertiaScale;
      tug.dragF = sp.dragF; tug.dragL = sp.dragL; tug.dragW = sp.dragW;
      tug.im = 1 / tug.m;
      tug.I = tug.m * ((2 * tug.ex) ** 2 + (2 * tug.ez) ** 2) / 12 * sp.inertiaScale;
      tug.iI = 1 / tug.I;
      for (const id of VESSELS.LIST) tugMeshes[id].visible = id === spec.id;
      tug.obj = tugMeshes[spec.id];
      snd('setEngineProfile', sp.enginePitch);
      syncBody(tug, G.time ? G.time.t : 0, 0.1, 0, 1);
    }

    function startChapter(i) {
      resetWorld();
      if (i === 0) clearDeck();
      S.mode = 'story'; S.ch = i; S.chT = 0; S.delivered = 0; S.snaps = 0;
      S.reached = Math.max(S.reached, i);
      try { localStorage.setItem('undertow.reached', S.reached); } catch (e) {}
      const c = CHAPTERS.LIST[i];
      setChapterLabel(c.name + ' · ' + I18N.chapterTitle(c.id).toUpperCase());
      card(c.name, c.id, true);
      onHook = CHAPTERS.setupChapter({
        S, W, ferry, ferryObj, gates, placeTug, spawnBox, addGate, setObjective, say, snd, syncPrev,
        ferryLights, ferrySetDynamic, I18N, rand
      }, i);
      setState('play');
    }

    function completeStoryChapter() {
      const c = CHAPTERS.LIST[S.ch];
      const res = RATING.evaluateChapter(c.id, {
        hull: S.hull, snaps: S.snaps, time: S.chT, vessel: currentVessel.id
      });
      RATING.saveChapter(c.id, res);
      S.lastClearRes = res;
      S.reached = Math.max(S.reached, Math.min(CHAPTERS.LIST.length - 1, S.ch + 1));
      try { localStorage.setItem('undertow.reached', S.reached); } catch (e) {}
      dropLine();
      snd('success');
      if (S.ch < CHAPTERS.LIST.length - 1) {
        renderChapterClear(res);
        setState('clear');
      } else {
        ferryLights(true); snd('ferryHorn', 0.2); flash('ut-good');
        say('ALBATROSS', I18N.LINES.leeDoneFerry);
        say('HARBOUR', I18N.LINES.leeDoneHarbour);
        ferrySetDynamic(false); ferry.mode = 'home';
        S.state = 'cine'; S.endT = 0;
      }
    }

    function showLeeClear() {
      if (S.lastClearRes) renderChapterClear(S.lastClearRes);
      setState('clear');
    }

    function showEnd() { renderEndScreen(); setState('end'); snd('success'); }

    const game = { state: 'title', S };
    function setState(s) {
      S.state = s;
      game.state = s === 'play' || s === 'cine' ? 'playing' : s;
      physAccum = 0;
      if (s !== 'paused') S.autoPaused = false;
      if (s === 'paused') clearCard();
      showEl(DOM.titleEl, s === 'title');
      showEl(DOM.pauseEl, s === 'paused');
      showEl(DOM.chClearEl, s === 'clear');
      showEl(DOM.failEl, s === 'fail');
      showEl(DOM.endEl, s === 'end');
      showEl(DOM.hudEl, s === 'play' || s === 'cine');
      showEl(DOM.touchEl, isTouch && s === 'play');
      showEl(DOM.autoPauseNoteEl, !!S.autoPaused);
      snd('setPaused', s !== 'play' && s !== 'cine');
      snd('horn', false);
      snd('setWaterCannon', false);
      if (s !== 'play') { snd('setKnock', 0, 0); snd('setTension', 0); snd('setStrain', 0); }
    }

    function fail(whyKey) {
      if (S.state !== 'play' && S.state !== 'cine') return;
      dropLine(); snd('fail');
      S.lastFailWhyKey = whyKey;
      if (S.mode === 'shift') {
        const res = RATING.evaluateShift({
          boxesSaved: S.score, hull: S.hull, snaps: S.snaps,
          time: S.shiftT, eventsSurvived: S.eventsSurvived,
          vessel: currentVessel.id, daily: S.daily
        });
        S.lastShiftRes = RATING.saveShift(res);
        RATING.recordShiftRun(res);
        if (S.score > S.best) {
          S.best = S.score;
          try { localStorage.setItem('undertow.best', S.best); } catch (e) {}
        }
      } else {
        S.lastShiftRes = null;
      }
      renderFailScreen();
      S.state = 'dying';
      S.dyingT = 1.4;
      game.state = 'dying';
    }

    const shiftCtx = {
      T, G, S, W, SEA, tug, ferry, ferryObj, boxes, tow, chains, scene,
      BASE_FOG_DENSITY, BASE_FOG_RGB, DENSE_FOG_RGB, baseVolAmbient,
      clamp, lerp, damp, axes, toWorld, toLocal, wrapA, inside, syncPrev,
      resetWorld, clearDeck, placeTug, setChapterLabel, card, setObjective,
      say, snd, flash, fail, spawnBox, addChain, dropLine, removeBox,
      setState, getVessel: () => currentVessel, I18N, UTDaily, shiftRng: Math.random
    };

    /* ---------- background pause & blur hygiene */
    function clearTransientInputs() {
      KEYS.clear(); PRESSED.clear();
      ptr.drag = false; ptr.dx = 0; ptr.dy = 0;
      touch.on = false; touch.x = 0; touch.y = 0;
      DOM.knob.style.transform = '';
      tb.hook = tb.boost = tb.horn = tb.water = false;
      snd('horn', false);
      snd('setWaterCannon', false);
    }

    addEventListener('blur', clearTransientInputs);
    document.addEventListener('visibilitychange', () => {
      physAccum = 0;
      if (document.hidden) {
        clearTransientInputs();
        snd('setPaused', true);
        snd('suspend');
        if (S.state === 'play') {
          S.autoPaused = true;
          setState('paused');
        }
      } else if (S.state === 'play' || S.state === 'cine') {
        snd('resume');
        snd('setPaused', false);
      }
    });

    /* ---------- menu & touch events */
    function selectVessel(id) {
      const spec = VESSELS.get(id);
      VESSELS.save(spec.id);
      S.vesselId = spec.id;
      applyVesselStats(spec);
      refreshAllText();
    }

    function setLang(mode) {
      I18N.setMode(mode);
      refreshAllText();
    }

    const ui = document.getElementById('ui');
    ui.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      snd('resume'); snd('chime');
      if (b.dataset.lang) { setLang(b.dataset.lang); return; }
      if (b.dataset.vessel) { selectVessel(b.dataset.vessel); return; }
      if (b.dataset.q) { applySettings(Object.assign({}, currentSettings, { quality: b.dataset.q })); HUD.syncSettingsUI(); return; }
      if (b.dataset.ch !== undefined) {
        S.totalDelivered = 0; S.totalSnaps = 0; S.playTime = 0;
        startChapter(+b.dataset.ch); return;
      }
      const a = b.dataset.a;
      if (a === 'story') { S.totalDelivered = 0; S.totalSnaps = 0; S.playTime = 0; startChapter(0); }
      else if (a === 'chapters') { showEl(DOM.historyEl, false); buildChapterList(); DOM.chaptersEl.classList.toggle('ut-hide'); }
      else if (a === 'history') { showEl(DOM.chaptersEl, false); buildHistoryList(); DOM.historyEl.classList.toggle('ut-hide'); }
      else if (a === 'settings') { HUD.syncSettingsUI(); showEl(DOM.settingsModalEl, true); }
      else if (a === 'closeset') { showEl(DOM.settingsModalEl, false); }
      else if (a === 'shift') SHIFT.startShift(shiftCtx, { daily: false });
      else if (a === 'daily') SHIFT.startShift(shiftCtx, { daily: true });
      else if (a === 'pause') { if (S.state === 'play') setState('paused'); }
      else if (a === 'resume') setState('play');
      else if (a === 'nextch') startChapter(Math.min(CHAPTERS.LIST.length - 1, S.ch + 1));
      else if (a === 'dawn') showEnd();
      else if (a === 'retry') { if (S.mode === 'shift') SHIFT.startShift(shiftCtx, { daily: S.daily }); else startChapter(S.ch); }
      else if (a === 'title') { resetWorld(); refreshAllText(); setState('title'); }
    });
    addEventListener('pointerdown', () => snd('resume'), { once: false });
    addEventListener('keydown', () => snd('resume'));

    const tb = { hook: false, boost: false, horn: false, water: false };
    DOM.stick.addEventListener('pointerdown', e => {
      touch.on = true; touch.id = e.pointerId;
      const r = DOM.stick.getBoundingClientRect();
      touch.sx = r.left + r.width / 2; touch.sy = r.top + r.height / 2;
      DOM.stick.setPointerCapture(e.pointerId); mv(e);
    });
    const mv = e => {
      if (!touch.on) return;
      touch.x = clamp((e.clientX - touch.sx) / 46, -1, 1);
      touch.y = clamp((e.clientY - touch.sy) / 46, -1, 1);
      DOM.knob.style.transform = `translate(${touch.x * 36}px,${touch.y * 36}px)`;
    };
    DOM.stick.addEventListener('pointermove', mv);
    const endStick = () => { touch.on = false; touch.x = touch.y = 0; DOM.knob.style.transform = ''; };
    DOM.stick.addEventListener('pointerup', endStick);
    DOM.stick.addEventListener('pointercancel', endStick);
    DOM.touchEl.querySelectorAll('.ut-tb').forEach(b => {
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); tb[b.dataset.k] = true;
        if (b.dataset.k === 'hook') PRESSED.add('Space');
      });
      const off = () => { tb[b.dataset.k] = false; };
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('pointerleave', off);
    });

    /* ---------- camera (interpolated target pose) */
    const cam = { yaw: Math.PI / 2, pitch: 0.32, dist: 15, off: 0, offP: 0, zoom: 0, x: 0, y: 0, z: 0, init: false, orbit: 0 };
    function updateCamera(dt, t, physAlpha = 1) {
      const look = new T.Vector3();
      if (S.state === 'title') {
        cam.orbit += dt * 0.05;
        const cx = 96, cz = 40;
        camera.position.set(cx + Math.cos(cam.orbit) * 46, SEA + 9 + Math.sin(cam.orbit * 0.7) * 2, cz + Math.sin(cam.orbit) * 46);
        look.set(cx, SEA + 2, cz); camera.lookAt(look); cam.init = false; return;
      }
      const tp = interpPose(tug, physAlpha);
      const fp = interpPose(ferry, physAlpha);

      cam.off += ptr.dx * -0.005; cam.offP = clamp(ptr.dy * 0.003 + cam.offP, -0.25, 0.6); ptr.dx = ptr.dy = 0;
      ptr.idle += dt; if (!ptr.drag && ptr.idle > 1.6) { cam.off = damp(cam.off, 0, 1.6, dt); cam.offP = damp(cam.offP, 0, 1.6, dt); }
      cam.zoom = clamp(cam.zoom + ptr.wheel * 1.5, -6, 14); ptr.wheel = 0;

      const target = new T.Vector3(tp.x, SEA + 1.5, tp.z);
      let dist = 15 + cam.zoom + (tow.b ? 6 : 0) + Math.hypot(tug.vx, tug.vz) * 0.25;
      let hy = tp.a;
      if (S.state === 'cine' && S.mode === 'story' && S.ch === 4) {
        target.set(fp.x, SEA + 6, fp.z); dist = 70; hy = fp.a + 2.4 + (S.endT || 0) * 0.05;
      }
      if (S.ch === 4 && S.state === 'play') {
        dist += 10; target.lerp(new T.Vector3(fp.x, SEA + 2, fp.z), 0.25);
      }
      if (!cam.init) { cam.yaw = hy; cam.init = true; }
      cam.yaw += wrapA(hy - cam.yaw) * (1 - Math.exp(-2.2 * dt));
      cam.tp = damp(cam.tp || 0, tow.b ? 0.16 : 0, 2, dt);
      const yaw = cam.yaw + cam.off, pitch = cam.pitch + cam.offP + cam.tp;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      const px = target.x - fx * dist * Math.cos(pitch), pz = target.z - fz * dist * Math.cos(pitch);
      let py = target.y + dist * Math.sin(pitch) + 2;
      py = Math.max(py, seaH(px, pz) + 1.2);
      cam.x = damp(cam.x || px, px, 8, dt); cam.y = damp(cam.y || py, py, 8, dt); cam.z = damp(cam.z || pz, pz, 8, dt);
      const sh = S.shake * S.shake;
      camera.position.set(
        cam.x + rand(-1, 1) * sh * 0.6,
        cam.y + rand(-1, 1) * sh * 0.6 + Math.sin(t * 0.9) * 0.15,
        cam.z + rand(-1, 1) * sh * 0.6
      );
      look.set(target.x + fx * 5, target.y + 0.5, target.z + fz * 5);
      camera.lookAt(look);
      camera.rotation.z += Math.sin(t * 0.7) * 0.006 * (0.5 + S.storm);
    }

    function updateTowTensionFixed(fixedDt) {
      if (!tow.b) { tow.ratio = 0; return; }
      const sp = currentVessel.specs;
      tow.max = tow.b.fragile ? sp.maxTowFragile : sp.maxTowNormal;
      const r = tow.F / tow.max;
      tow.ratio = r;
      if (r > 1) tow.stress += fixedDt * (r - 0.85) * 1.6;
      else tow.stress = Math.max(0, tow.stress - fixedDt * 0.8);
      if (tow.stress > 1) snapLine();
    }

    function syncBody(b, t, draft, lift, alpha = 1) {
      const o = b.obj; if (!o) return;
      const p = interpPose(b, alpha);
      const c = Math.cos(p.a), s = Math.sin(p.a);
      const toW = (lx, lz) => [p.x + c * lx + s * lz, p.z - s * lx + c * lz];
      const h = seaH(p.x, p.z);
      const [fx, fz] = toW(0, b.ez * 0.8), [bx, bz] = toW(0, -b.ez * 0.8);
      const [lx, lz] = toW(b.ex * 0.9, 0), [rx, rz] = toW(-b.ex * 0.9, 0);
      const pitch = Math.atan2(seaH(fx, fz) - seaH(bx, bz), b.ez * 1.6);
      const roll = Math.atan2(seaH(lx, lz) - seaH(rx, rz), b.ex * 1.8);
      o.position.set(p.x, h - draft + (lift || 0), p.z);
      o.rotation.order = 'YXZ';
      o.rotation.set(-pitch * 0.8, p.a, roll * 0.8 + (b === tug ? -b.w * 0.12 * clamp(Math.hypot(b.vx, b.vz) / 6, 0, 1) : 0));
      if (b.kind === 'box') {
        o.rotation.set(-pitch * 0.6, p.a, roll * 0.6 + Math.sin(t * 0.7 + b.ph) * 0.02 * (1 - b.float));
      }
    }

    /* ---------- main update */
    let wakeT = 0, smokeT = 0, pingT = 0, knockVol = 0, sparkT = 0, bittFlashT = 0;

    game.update = dt => {
      const frameDt = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05);
      const t = G.time.t;

      if (PRESSED.has('KeyL')) {
        I18N.cycleMode();
        refreshAllText();
        snd('chime');
      }

      if (PRESSED.has('Escape') || PRESSED.has('KeyP')) {
        if (!DOM.settingsModalEl.classList.contains('ut-hide')) showEl(DOM.settingsModalEl, false);
        else if (S.state === 'play') setState('paused');
        else if (S.state === 'paused') setState('play');
      }

      if (S.state === 'dying') {
        S.dyingT -= frameDt;
        if (S.dyingT <= 0) setState('fail');
      }
      if (S.cardT > 0 && S.state !== 'paused') {
        S.cardT -= frameDt;
        if (S.cardT <= 0) clearCard();
      }

      if (S.state === 'paused' || S.state === 'fail' || S.state === 'end' || S.state === 'clear') {
        updateCamera(0, t, 1);
        snd('setEngine', 0, 0, false);
        return true;
      }

      if (S.state === 'play' || S.state === 'cine') S.playTime += frameDt;
      radioUpdate(frameDt);

      const sp = currentVessel.specs;
      const k = KEYS;
      let th = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
      let ru = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
      let strafe = sp.lateralThrust > 0 ? ((k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0)) : 0;
      if (touch.on) { th = -touch.y; ru = touch.x; }
      if (S.state !== 'play') { th = 0; ru = 0; strafe = 0; }

      S.throttle = damp(S.throttle, th, th === 0 ? 2.5 : 1.6, frameDt);
      S.rudder = damp(S.rudder, ru, 5, frameDt);
      S.strafe = damp(S.strafe || 0, strafe, 6, frameDt);

      const wantBoost = (k.has('ShiftLeft') || k.has('ShiftRight') || tb.boost) && S.throttle > 0.3 && S.over <= 0;
      S.boost = wantBoost;
      if (S.boost) {
        S.heat += frameDt * sp.heatRate;
        if (S.heat >= 1) { S.over = 3.5; S.heat = 1; snd('shipGroan'); flash('ut-warn'); }
      } else S.heat = Math.max(0, S.heat - frameDt * sp.coolRate);
      if (S.over > 0) S.over -= frameDt;

      if (S.state === 'play') {
        const hookTriggered = PRESSED.has('Space') || PRESSED.has('KeyF') || (sp.lateralThrust === 0 && PRESSED.has('KeyE'));
        if (hookTriggered) tryHook();
        const hornActive = k.has('KeyH') || tb.horn;
        snd('horn', hornActive);
        if (hornActive) S.hornPulseT = 2.6;
        S.waterCannon = sp.hasWaterCannon && (k.has('KeyR') || tb.water);
        snd('setWaterCannon', S.waterCannon);
      } else {
        snd('horn', false);
        S.waterCannon = false;
        snd('setWaterCannon', false);
      }

      S.gustT -= frameDt;
      if (S.gustT <= 0) { S.gustT = rand(7, 16) * (1.3 - S.storm * 0.6); S.gustDur = rand(1.5, 3); snd('gust'); }
      S.gust = S.gustDur > 0 ? Math.sin(clamp(1 - S.gustDur / 3, 0, 1) * Math.PI) * S.storm : 0;
      S.gustDur = (S.gustDur || 0) - frameDt;
      try { G.ground.setRain && G.ground.setRain(0.35 + S.storm * 0.65); } catch (e) {}
      snd('setStorm', S.storm);

      // Fixed physics timestep accumulator (1/60s * 3 substeps)
      physAccum = Math.min(physAccum + frameDt, PHYS_MAX_ACCUM);
      let stepsThisFrame = 0;
      const stepCtx = {
        S, tug, ferry, tow, chains, sp, sternPoint, snapLine,
        ferryWind: () => FERRY_WIND, say, I18N
      };
      while (physAccum >= PHYS_FIXED_DT && stepsThisFrame < 5) {
        for (const b of bodies) { if (!b.static) syncPrev(b); }
        for (let s = 0; s < PHYS_SUBSTEPS; s++) {
          physSimTime += PHYS_SUB_DT;
          PW.stepPhysics(stepCtx, PHYS_SUB_DT);
        }
        updateTowTensionFixed(PHYS_FIXED_DT);
        if (S.state === 'cine' && S.mode === 'story' && S.ch === 4) {
          CHAPTERS.endCineFixed({ S, ferry, wrapA, showLeeClear }, PHYS_FIXED_DT);
        }
        physAccum -= PHYS_FIXED_DT;
        stepsThisFrame++;
        totalPhysSteps++;
      }
      const physAlpha = clamp(physAccum / PHYS_FIXED_DT, 0, 1);

      // Deduplicated collision consequences
      const uniqueEvents = PW.flushUniqueEvents();
      for (const e of uniqueEvents) {
        if ((e.A === ferry && e.B.tag === 'breakwater') || (e.B === ferry && e.A.tag === 'breakwater')) S.flags.ferryHit = 1;
        const isTug = e.A === tug || e.B === tug;
        const other = e.A === tug ? e.B : e.A;
        if (isTug && e.vn > 1.2) {
          const dmg = Math.max(0, (e.vn - 2.8)) * (other.kind === 'ferry' ? 3 : other.kind === 'box' ? 4 : 4.5) * sp.hullDmgMult;
          if (S.state === 'play') S.hull -= dmg;
          snd('thud', clamp(e.vn / 7, 0.2, 1));
          S.shake = Math.max(S.shake, clamp(e.vn / 6, 0.2, 1));
          try {
            G.fx.splash(new T.Vector3(e.px, SEA + 0.3, e.pz), clamp(e.vn / 3, 0.6, 2));
            if (e.vn > 3) G.fx.sparks(new T.Vector3(e.px, SEA + 1, e.pz), new T.Vector3(-e.nx, 0.5, -e.nz), 10);
          } catch (er) {}
          if (dmg > 2) flash('ut-hit');
        } else if (e.vn > 2) {
          snd('thud', clamp(e.vn / 10, 0.1, 0.5));
          try { G.fx.splash(new T.Vector3(e.px, SEA + 0.3, e.pz), 0.8); } catch (er) {}
        }
        if (other && other.kind === 'ferry' && isTug && e.vn > 0.3 && ferry.mode === 'blackout') S.flags.pushing = 1.0;
      }
      S.shake = Math.max(0, S.shake - frameDt * 1.8);

      for (const b of boxes.slice()) {
        if (b.state === 'lift' || S.state !== 'play') continue;
        b.float -= b.sink * frameDt * (b.state === 'tow' ? 0.6 : 1);
        if (b.float <= 0) {
          if (tow.b === b) dropLine();
          try { G.fx.splash(new T.Vector3(b.x, SEA, b.z), 2); } catch (e) {}
          snd('splash', 0.8);
          removeBox(b); onSunk(b); continue;
        }
        if (Math.hypot(b.x - W.pen.x, b.z - W.pen.z) < W.pen.r - 1.2 && !b.knock) {
          deliverToBarge(b); onDelivered(); continue;
        }
        if (b.knock && Math.hypot(b.x - W.medic.x, b.z - W.medic.z) < W.medic.r + 4) onRescue(b);
      }
      updateLifts(frameDt);

      if (S.mode === 'shift') SHIFT.updateFireBoxes(shiftCtx, frameDt, t);

      if (S.state === 'play' || S.state === 'cine') S.chT += frameDt;
      if (S.state === 'play' || S.state === 'cine') {
        if (S.mode === 'shift') SHIFT.shiftUpdate(shiftCtx, frameDt);
        else CHAPTERS.updateChapter({
          S, W, tug, ferry, ferryObj, gates, boxes, EM, snd, flash, say, fail,
          completeStoryChapter, setObjective, syncPrev, ferrySetDynamic, toLocal, corners, clamp, I18N
        }, frameDt);
      }

      if (S.hull <= 0 && S.state === 'play') fail('failHull');

      if (sun) {
        const fx = S.state === 'title' ? 96 : (S.ch === 4 && S.mode === 'story' ? (tug.x + ferry.x) / 2 : tug.x);
        const fz = S.state === 'title' ? 40 : (S.ch === 4 && S.mode === 'story' ? (tug.z + ferry.z) / 2 : tug.z);
        const ox = Math.round(Math.max(0, fx - 22) / 2) * 2;
        const oz = Math.round(clamp(fz, -120, 160) * 0.9 / 2) * 2;
        sun.position.set(sun0.x + ox, sun0.y, sun0.z + oz);
        sun.target.position.set(sunT0.x + ox, sunT0.y, sunT0.z + oz);
        sun.updateMatrixWorld(true); sun.target.updateMatrixWorld(true);
      }

      syncBody(tug, t, 0.1, 0, physAlpha);
      for (const b of boxes) if (b.state !== 'lift') syncBody(b, t, 1.2 + (1 - b.float) * 2.3, 0, physAlpha);
      if (ferryObj.visible) syncBody(ferry, t, 0.2, 0, physAlpha);

      let buoyPower = 1;
      if (S.buoysDark) {
        if (S.buoyFlickerT > 0) buoyPower = ((Math.sin(t * 37) * Math.cos(t * 19)) > 0.25) ? 1 : 0;
        else buoyPower = 0;
      }
      for (const bu of channelBuoys) {
        const h = seaH(bu.x, bu.z);
        bu.obj.position.y = h - 0.2;
        bu.obj.rotation.set(Math.sin(t * 1.3 + bu.ph) * 0.12, 0, Math.cos(t * 1.1 + bu.ph) * 0.12);
        bu.obj.userData.lamp.visible = (buoyPower > 0) && (((t + bu.phase) % bu.period) < 0.45);
      }
      for (const bu of gateBuoys) {
        const h = seaH(bu.x, bu.z);
        bu.obj.position.y = h - 0.2;
        bu.obj.rotation.set(Math.sin(t * 1.3 + bu.ph) * 0.12, 0, Math.cos(t * 1.1 + bu.ph) * 0.12);
        bu.obj.userData.lamp.visible = ((t + bu.phase) % bu.period) < 0.45;
      }
      for (const p of penBarrels) {
        p.obj.position.y = seaH(p.x, p.z) - 0.35;
        p.obj.rotation.x = Math.sin(t * 1.4 + p.a * 3) * 0.1;
      }
      medicLamps[0].visible = (t * 3) % 1 < 0.5;
      medicLamps[1].visible = !medicLamps[0].visible;
      if (medicLight) {
        medicLight.intensity = S.ch === 2 && S.flags.found ? 25 : 0;
        medicLight.color.set(medicLamps[0].visible ? 0x3070ff : 0xff3030);
      }
      const lhBlink = (t % 6) < 0.8 || ((t % 6) > 1.2 && (t % 6) < 2.0);
      lhLamp.visible = (buoyPower > 0) && lhBlink;
      if (lhLight) lhLight.intensity = lhLamp.visible ? 60 : 0;
      if (tugLight) {
        const [lx, lz] = toWorldInterp(tug, 0, 9, physAlpha);
        tugLight.position.set(lx, SEA + 3, lz);
        tugLight.intensity = 22 * (1 - 0.25 * S.fogIntensity);
      }
      if (ferryLight) {
        const fp = interpPose(ferry, physAlpha);
        ferryLight.position.set(fp.x, SEA + 10, fp.z);
        ferryLight.intensity = ferryObj.visible && ferry.lightsOn ? 50 : 0;
      }
      if (tug.obj.userData.strobeMesh) {
        tug.obj.userData.strobeMesh.visible = (t * 4) % 1 < 0.45;
      }

      // Aegis water cannon parabolic stream (zero GC)
      if (S.waterCannon && tug.obj.userData.cannonTip && S.state === 'play') {
        tug.obj.updateMatrixWorld(true);
        tug.obj.userData.cannonTip.getWorldPosition(tmpV);
        const [wx, wz] = toWorldInterp(tug, -0.75, 24, physAlpha);
        tmpV2.set(wx, seaH(wx, wz) + 0.1, wz);
        waterJet.update(tmpV, tmpV2, 0, null, 0.08, 2.8);
      } else {
        waterJet.mesh.visible = false;
      }

      // Chained containers dynamic rope update (interpolated endpoints)
      for (const c of chains) {
        if (!c.active || !c.a.alive || !c.b.alive) continue;
        const [ax, az] = toWorldInterp(c.a, c.a.ex, 0, physAlpha);
        const [bx, bz] = toWorldInterp(c.b, -c.b.ex, 0, physAlpha);
        tmpV.set(ax, c.a.obj.position.y + 1.8, az);
        tmpV2.set(bx, c.b.obj.position.y + 1.8, bz);
        const d = tmpV.distanceTo(tmpV2);
        const slack = Math.max(0.06, (c.L - d) * 0.45);
        c.rope.update(tmpV, tmpV2, slack, seaH, 0);
      }

      // Tow rope visual & P0-2 critical warning (r > 0.85, guarded clearCriticalVisuals)
      if (tow.b) {
        const [sx, sz] = toWorldInterp(tug, 0, sp.bittZ, physAlpha);
        const [hx, hz] = toWorldInterp(tow.b, tow.lx, 0, physAlpha);
        tmpV.set(sx, tug.obj.position.y + 2.15, sz);
        tmpV2.set(hx, tow.b.obj.position.y + 2.2, hz);
        const d = tmpV.distanceTo(tmpV2);
        const slack = Math.max(0, tow.L + 0.5 - d) * 0.6 + (tow.F < 5 ? 0.5 : 0.05);

        const r = tow.ratio;
        if (r > 0.85 && S.state === 'play') {
          const crit = clamp((r - 0.85) / 0.35 + tow.stress * 0.35, 0, 1);
          tow.crit = crit;
          const pulse = 0.5 + 0.5 * Math.sin(t * (28 + 24 * crit));
          towRopeMat.emissive.setHex(0xff2210);
          towRopeMat.emissiveIntensity = (1.0 + 3.0 * crit) * (0.25 + 0.75 * pulse);
          towRopeMat.color.setHex(pulse > 0.5 ? 0xff785a : 0xd8a888);

          const u = tug.obj.userData;
          for (const m of u.bittMats) {
            m.emissive.setHex(0xff2010);
            m.emissiveIntensity = (1.3 + 3.4 * crit) * (0.2 + 0.8 * pulse);
          }
          u.bittGlow.visible = true;
          u.bittGlow.material.opacity = (0.38 + 0.55 * crit) * pulse;
          u.bittGlow.scale.setScalar(0.85 + 0.5 * pulse + 0.3 * crit);

          bittFlashT -= frameDt;
          if (bittFlashT <= 0) {
            bittFlashT = 0.11;
            if (G.render && G.render.lightPool && G.render.lightPool.flash) {
              G.render.lightPool.flash(tmpV, 0xff2810, 14 + 20 * crit, 12, 0.09);
            }
          }

          sparkT -= frameDt;
          if (sparkT <= 0) {
            sparkT = lerp(0.14, 0.045, crit);
            tmpDir.subVectors(tmpV2, tmpV).normalize();
            tmpDir.y += 0.65;
            try {
              G.fx.sparks(tmpV, tmpDir, Math.round(5 + 9 * crit));
              const mid = tmpV.clone().lerp(tmpV2, rand(0.15, 0.5));
              G.fx.sparks(mid, new T.Vector3(rand(-0.5, 0.5), 0.8, rand(-0.5, 0.5)), 3);
            } catch (e) {}
            tow.warnSparkCount++;
          }
          S.shake = Math.max(S.shake, 0.07 + 0.14 * crit);
          snd('setTension', clamp(r, 0, 1));
          snd('setStrain', crit);
          towRope.update(tmpV, tmpV2, slack, seaH, crit * 0.045);
        } else {
          if (tow.crit > 0) clearCriticalVisuals();
          snd('setTension', clamp(r, 0, 1));
          towRope.update(tmpV, tmpV2, slack, seaH, 0);
        }
      } else {
        if (tow.crit > 0) clearCriticalVisuals();
        snd('setTension', 0);
      }

      // wake & smoke particles
      const spd = Math.hypot(tug.vx, tug.vz);
      wakeT -= frameDt;
      if (spd > 3 && wakeT <= 0 && S.state === 'play') {
        wakeT = 0.18;
        const [bx, bz] = toWorld(tug, rand(-1.5, 1.5), tug.ez);
        try { G.fx.splash(new T.Vector3(bx, seaH(bx, bz) + 0.2, bz), clamp(spd / 6, 0.4, 1.3)); } catch (e) {}
      }
      smokeT -= frameDt;
      if (smokeT <= 0) {
        smokeT = S.over > 0 ? 0.08 : 0.35 - Math.abs(S.throttle) * 0.2;
        tug.obj.updateMatrixWorld(true);
        for (const off of tug.obj.userData.smokeOffsets) {
          tmpV.copy(off);
          tug.obj.localToWorld(tmpV);
          try {
            G.fx.smoke(tmpV, {
              size: 0.6 + Math.abs(S.throttle), life: 2.5, rise: 1.2,
              color: S.over > 0 ? 0x111111 : 0x3a3a3a, count: 1,
              vel: new T.Vector3(-tug.vx * 0.5 - 1, 0.6, -tug.vz * 0.5 - 0.6)
            });
          } catch (e) {}
        }
      }
      snd('setEngine', S.throttle, clamp(spd / 9, 0, 1), S.boost);

      const kb = S.knockId && S.knockId.alive && S.knockId.state !== 'lift' ? S.knockId : null;
      if (kb && S.ch === 2) {
        const d = Math.hypot(kb.x - tug.x, kb.z - tug.z);
        const ang = Math.atan2(kb.x - tug.x, kb.z - tug.z), rel = wrapA(ang - tug.a);
        knockVol = clamp(1 - d / 90, 0, 1);
        snd('setKnock', knockVol * knockVol, clamp(-Math.sin(rel), -1, 1));
        pingT -= frameDt;
        if (pingT <= 0 && !S.flags.found) {
          pingT = clamp(d / 25, 0.8, 4);
          snd('ping', clamp(1 - d / 140, 0.05, 1));
          S.pingFlash = 1;
        }
      } else snd('setKnock', 0, 0);
      S.pingFlash = Math.max(0, (S.pingFlash || 0) - frameDt * 1.5);

      updateHUD(frameDt, t);
      updateCamera(frameDt, t, physAlpha);
      return true;
    };

    function onSunk(b) {
      S.lost++;
      if (S.mode === 'shift') {
        S.lives--; flash('ut-hit');
        say('HARBOUR', I18N.LINES.sink[(Math.random() * I18N.LINES.sink.length) | 0]);
        if (S.lives <= 0) fail('failBoxes');
        return;
      }
      if (b.knock) { fail('failNico'); return; }
      if (S.ch === 1) {
        say('HARBOUR', I18N.LINES.flotsamSunk);
        spawnBox({ x: rand(140, 165), z: rand(-10, 50) });
      }
    }

    function onDelivered() {
      S.delivered++; S.totalDelivered++;
      snd('success');
      if (S.mode === 'shift') {
        S.score++; S.hull = Math.min(100, S.hull + 12);
        setObjective('objShift', { n: S.score }, 'objShiftLives', { n: S.lives });
        if (Math.random() < 0.5) say('HARBOUR', I18N.CARGO[cargoIdx++ % I18N.CARGO.length]);
        return;
      }
      if (S.ch === 1) {
        setObjective('objFlotsam', null, 'objProgress', { cur: Math.min(3, S.delivered), max: 3 });
        if (S.delivered < 3) say('HARBOUR', I18N.CARGO[cargoIdx++ % I18N.CARGO.length]);
      } else if (S.ch === 3) {
        say('HARBOUR', I18N.LINES.shiftPenCleared);
      }
    }

    function onRescue(b) {
      if (S.flags.rescued) return;
      S.flags.rescued = 1; dropLine();
      b.state = 'saved'; b.sink = 0; b.im = 0; b.iI = 0; b.vx = b.vz = b.w = 0;
      snd('success'); flash('ut-good');
      say('HARBOUR', I18N.LINES.knockRescuedHarbour);
      say('NICO', I18N.LINES.knockRescuedNico);
      S.flags.doneT = S.chT;
    }

    game.start = () => {
      const p = G.params;
      S.totalDelivered = 0; S.totalSnaps = 0; S.playTime = 0;
      if (p.mode === 'shift') SHIFT.startShift(shiftCtx, { daily: false });
      else startChapter(clamp(+(p.ch || 1) - 1, 0, 4));
    };

    window.__UNDERTOW = {
      overlaps: () => statics.filter(s => PW.sat(tug, s)).map(s => s.tag),
      setWind: v => { FERRY_WIND = v; },
      S, tug, boxes, ferry, tow, W, chains, bodies, game, scene,
      gates, channelBuoys, gateBuoys, lhLamp, towRopeMat, ptr,
      get buoys() { return channelBuoys.concat(gateBuoys); },
      startChapter,
      startShift: opts => SHIFT.startShift(shiftCtx, opts),
      selectVessel,
      getVessel: () => currentVessel,
      setLang, getLang: () => I18N.getMode(),
      triggerShiftEvent: t => SHIFT.triggerShiftEvent(shiftCtx, t),
      tryHook, dropLine, snapLine, deliverToBarge, fail, setState,
      completeStoryChapter, showEnd,
      getBittGlow: () => tug.obj.userData.bittGlow,
      applySettings, getSettings: () => currentSettings,
      UTRating: RATING, UTI18n: I18N, UTVessels: VESSELS, UTSettings, UTDaily,
      phys: {
        fixedDt: PHYS_FIXED_DT,
        substeps: PHYS_SUBSTEPS,
        get accum() { return physAccum; },
        get totalSteps() { return totalPhysSteps; }
      },
      perf: {
        get ropeGeomAllocations() { return P.getRopeGeomAllocCount(); }
      }
    };

    applyVesselStats(currentVessel);
    placeTug(W.berth.x - 1.8, W.berth.z, 0);
    for (let i = 0; i < 4; i++) spawnBox({ x: rand(110, 170), z: rand(-20, 60) });
    syncBody(tug, 0, 0.1, 0, 1);
    refreshAllText();
    setState('title');
    return game;
  }

  window.__UT = { input: makeInput, game: (G, L) => makeGame(G, L) };
})();
