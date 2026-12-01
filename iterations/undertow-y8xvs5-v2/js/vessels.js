/* Undertow V3 — Three distinct harbour tugs (Petrel, Boreas, Aegis) + 3D builders. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const VESSEL_KEY = 'undertow.v2.vessel';

  const VESSELS = {
    petrel: {
      id: 'petrel',
      name: { en: 'PETREL', zh: '海燕号 PETREL' },
      cls: { en: 'Agile Harbour Tug', zh: '敏捷港作拖轮' },
      desc: {
        en: 'Fast top speed & crisp rudder response. 112 kN tow hawser.',
        zh: '高极速、转向最灵敏的经典单轴港作拖轮。112 kN 拖缆承重。'
      },
      tag: { en: 'E Hook · Shift Boost', zh: 'E 挂缆 · Shift 加速' },
      bars: { torque: 68, agility: 95, towCap: 66 },
      specs: {
        m: 24, ex: 2.35, ez: 6.0, inertiaScale: 0.92,
        thrustFwd: 78, thrustRev: 46, boostMult: 1.62, turnRate: 2.85,
        dragF: 0.15, dragL: 2.4, dragW: 2.15,
        maxTowNormal: 112, maxTowFragile: 80,
        heatRate: 0.27, coolRate: 0.22, hullDmgMult: 1.0,
        enginePitch: 1.0, sternZ: -5.4, bittZ: -5.0,
        lateralThrust: 0, hasWaterCannon: false
      }
    },
    titan: {
      id: 'titan',
      name: { en: 'BOREAS', zh: '巨鲸号 BOREAS' },
      cls: { en: 'Heavy Twin-Screw Tug', zh: '重载双桨强拖轮' },
      desc: {
        en: 'Heavy hull & slow turning inertia, built for brute 175 kN pulls.',
        zh: '船体厚重抗浪、转向惯量大且极速较低，专攻 175 kN 重载强拖。'
      },
      tag: { en: 'E Hook · 175 kN Hawser', zh: 'E 挂缆 · 175 kN 强缆' },
      bars: { torque: 96, agility: 46, towCap: 98 },
      specs: {
        m: 38, ex: 2.85, ez: 6.7, inertiaScale: 1.65,
        thrustFwd: 84, thrustRev: 54, boostMult: 1.68, turnRate: 1.75,
        dragF: 0.29, dragL: 2.9, dragW: 2.40,
        maxTowNormal: 175, maxTowFragile: 110,
        heatRate: 0.21, coolRate: 0.17, hullDmgMult: 0.76,
        enginePitch: 0.80, sternZ: -6.1, bittZ: -5.6,
        lateralThrust: 0, hasWaterCannon: false
      }
    },
    aegis: {
      id: 'aegis',
      name: { en: 'AEGIS', zh: '神盾号 AEGIS' },
      cls: { en: 'Azimuth Fire-Rescue Tug', zh: '全回转消防援救艇' },
      desc: {
        en: 'Q/E lateral thrusters for crabbing & R roof water cannon to fight fires.',
        zh: '支持 Q/E 独立侧推横移靠泊，并配备 R 键消防水炮压制货柜火情。'
      },
      tag: { en: 'Q/E Strafe · R Cannon · F Hook', zh: 'Q/E 侧推 · R 水炮 · F 挂缆' },
      bars: { torque: 78, agility: 78, towCap: 78 },
      specs: {
        m: 29, ex: 2.55, ez: 6.3, inertiaScale: 1.15,
        thrustFwd: 74, thrustRev: 50, boostMult: 1.60, turnRate: 2.35,
        dragF: 0.21, dragL: 2.0, dragW: 2.25,
        maxTowNormal: 135, maxTowFragile: 95,
        heatRate: 0.24, coolRate: 0.21, hullDmgMult: 0.86,
        enginePitch: 0.92, sternZ: -5.7, bittZ: -5.2,
        lateralThrust: 210, hasWaterCannon: true
      }
    }
  };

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

  function buildTug(H, spec) {
    const T = H.T;
    const isTitan = spec.id === 'titan';
    const isAegis = spec.id === 'aegis';
    const len = isTitan ? 13.4 : isAegis ? 12.6 : 12.0;
    const beam = isTitan ? 5.7 : isAegis ? 5.1 : 4.6;
    const bowLen = isTitan ? 4.3 : 4.2;
    const sternR = isTitan ? 1.15 : isAegis ? 1.0 : 0.9;

    const g = new T.Group();
    g.name = isTitan ? 'boreas' : isAegis ? 'aegis' : 'petrel';

    const ol = boatOutline(len, beam, bowLen, sternR);
    g.add(H.mesh(H.hullGeo(ol, -1.25, 0.15, 0.97), 'hull_red'));
    g.add(H.mesh(H.hullGeo(ol, 0.15, 1.3, 1.0), isTitan ? 'steel_dark' : isAegis ? 'paint_red' : 'hull_paint'));
    if (isTitan) {
      g.add(H.mesh(H.hullGeo(ol, 1.02, 1.28, 1.01), 'paint_orange'));
    } else if (isAegis) {
      g.add(H.mesh(H.hullGeo(ol, 1.04, 1.29, 1.01), 'paint_white'));
    }
    g.add(H.mesh(H.hullGeo(ol, 1.28, 1.36, 0.93), 'diamond_plate'));

    const fpts = ol.filter((_, i) => i % 2 === 0).map(([x, z]) => new T.Vector3(x * 1.03, 1.05, z * 1.03));
    g.add(H.mesh(H.tubeGeo(fpts, isTitan ? 0.25 : 0.2, true, 80), 'rubber'));

    if (isTitan) {
      for (const s of [-1, 1]) {
        g.add(H.at(H.rbox(0.55, 1.65, 0.95, 0.08, 'rubber', 'bottom'), s * 0.95, 0.3, 6.25));
        g.add(H.at(H.rbox(0.62, 1.4, 0.55, 0.06, 'hazard_stripes', 'bottom'), s * 0.95, 0.65, 5.75));
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        const t = H.mesh(H.torusGeo(0.42, 0.2), 'tire');
        t.position.set(i * 0.75, 0.85 - Math.abs(i) * 0.1, len * 0.5 + 0.05 - Math.abs(i) * 0.25);
        t.rotation.y = i * 0.35; g.add(t);
      }
    }

    const sideX = beam * 0.5 + 0.12;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const t = H.mesh(H.torusGeo(isTitan ? 0.44 : 0.38, isTitan ? 0.2 : 0.17), 'tire');
        t.position.set(s * sideX, 0.72, -2.6 + k * 2.5);
        t.rotation.y = Math.PI / 2;
        g.add(t);
      }
    }

    const whW = isTitan ? 3.8 : isAegis ? 3.4 : 3.1;
    const whH = isTitan ? 2.45 : isAegis ? 2.3 : 2.2;
    const whL = isTitan ? 3.3 : 3.0;
    const whZ = isTitan ? 1.25 : 1.05;
    const wh = H.rbox(whW, whH, whL, 0.12, isTitan ? 'paint_yellow' : 'paint_white', 'bottom');
    H.at(wh, 0, 1.36, whZ); g.add(wh);
    const roof = H.rbox(whW + 0.45, 0.18, whL + 0.4, 0.05, isAegis ? 'paint_red' : 'steel_dark', 'bottom');
    H.at(roof, 0, 1.36 + whH, whZ); g.add(roof);

    const glassF = H.box(whW - 0.4, 0.7, 0.06, 'glass');
    H.at(glassF, 0, 1.36 + whH - 0.6, whZ + whL * 0.5 + 0.02); glassF.rotation.x = -0.2; g.add(glassF);
    for (const s of [-1, 1]) {
      const gs = H.box(0.06, 0.65, whL - 0.8, 'glass');
      H.at(gs, s * (whW * 0.5 + 0.01), 1.36 + whH - 0.65, whZ); g.add(gs);
    }
    const lit = H.box(whW - 0.6, 0.5, 0.04, H.EM(0xffc27a, 1.6));
    H.at(lit, 0, 1.36 + whH - 0.65, whZ + whL * 0.5 - 0.03); g.add(lit);

    const mastZ = whZ - 0.4;
    const mast = H.cyl(0.07, 0.09, 2.6, 'steel_galv', 8);
    H.at(mast, 0, 1.36 + whH + 1.34, mastZ); g.add(mast);
    const yard = H.box(1.8, 0.08, 0.08, 'steel_galv');
    H.at(yard, 0, 1.36 + whH + 2.04, mastZ); g.add(yard);

    const nav = (c, x, y, z) => {
      const m = H.mesh(new T.SphereGeometry(0.09, 8, 6), H.EM(c, 6));
      m.position.set(x, y, z); g.add(m); return m;
    };
    nav(0xff3020, whW * 0.5 + 0.1, 1.36 + whH + 0.14, whZ + whL * 0.45);
    nav(0x30ff70, -(whW * 0.5 + 0.1), 1.36 + whH + 0.14, whZ + whL * 0.45);
    nav(0xfff4e0, 0, 1.36 + whH + 2.69, mastZ);
    nav(0xfff4e0, 0, 1.6, -len * 0.5 + 0.1);

    const spot = H.cyl(0.22, 0.26, 0.4, 'steel_dark', 12);
    H.at(spot, 0.9, 1.36 + whH + 0.28, whZ + whL * 0.42); spot.rotation.x = Math.PI / 2; g.add(spot);
    const lens = H.mesh(new T.CircleGeometry(0.2, 12), H.EM(0xfff1d0, 8));
    lens.position.set(0.9, 1.36 + whH + 0.28, whZ + whL * 0.42 + 0.21); g.add(lens);

    const smokeOffsets = [];
    let cannonTip = null, strobeMesh = null;

    if (isTitan) {
      for (const s of [-1, 1]) {
        const fx = s * 0.85, fz = -1.6;
        const fun = H.cyl(0.45, 0.54, 2.35, 'steel_dark', 16); H.at(fun, fx, 2.55, fz); fun.scale.set(1, 1, 1.2); g.add(fun);
        const funTop = H.cyl(0.46, 0.46, 0.35, 'steel_worn', 16); H.at(funTop, fx, 3.85, fz); funTop.scale.set(1, 1, 1.2); g.add(funTop);
        const band = H.cyl(0.47, 0.49, 0.34, 'paint_yellow', 16); H.at(band, fx, 3.15, fz); band.scale.set(1, 1, 1.2); g.add(band);
        smokeOffsets.push(new T.Vector3(fx, 4.15, fz));
      }
      for (const s of [-1, 1]) {
        const drum = H.cyl(0.42, 0.42, 1.3, 'steel_worn', 14);
        H.at(drum, s * 1.0, 1.85, -3.5); drum.rotation.z = Math.PI / 2; g.add(drum);
        const wrap = H.cyl(0.47, 0.47, 1.05, 'rope', 14);
        H.at(wrap, s * 1.0, 1.85, -3.5); wrap.rotation.z = Math.PI / 2; g.add(wrap);
      }
    } else if (isAegis) {
      // Twin side exhaust masts + side thruster pods + roof fire monitor turret
      for (const s of [-1, 1]) {
        const fx = s * 1.15, fz = -1.7;
        const fun = H.cyl(0.32, 0.38, 2.1, 'paint_red', 14); H.at(fun, fx, 2.4, fz); g.add(fun);
        const funTop = H.cyl(0.33, 0.33, 0.3, 'steel_dark', 14); H.at(funTop, fx, 3.55, fz); g.add(funTop);
        const band = H.cyl(0.34, 0.35, 0.28, 'paint_white', 14); H.at(band, fx, 2.95, fz); g.add(band);
        smokeOffsets.push(new T.Vector3(fx, 3.85, fz));
        // Side thruster nozzle vents
        const pod = H.cyl(0.24, 0.24, 0.35, 'steel_galv', 10);
        H.at(pod, s * (beam * 0.48), 0.75, 0.2); pod.rotation.z = Math.PI / 2; g.add(pod);
      }
      const drum = H.cyl(0.42, 0.42, 1.7, 'steel_worn', 14);
      H.at(drum, 0, 1.85, -3.4); drum.rotation.z = Math.PI / 2; g.add(drum);
      const wrap = H.cyl(0.47, 0.47, 1.4, 'rope', 14);
      H.at(wrap, 0, 1.85, -3.4); wrap.rotation.z = Math.PI / 2; g.add(wrap);

      // Roof fire water monitor turret
      const turretBase = H.cyl(0.28, 0.34, 0.45, 'paint_yellow', 12);
      H.at(turretBase, -0.75, 1.36 + whH + 0.32, whZ + 0.6); g.add(turretBase);
      const barrel = H.cyl(0.11, 0.14, 1.1, 'steel_galv', 10);
      H.at(barrel, -0.75, 1.36 + whH + 0.68, whZ + 1.1); barrel.rotation.x = Math.PI / 2 - 0.15; g.add(barrel);
      cannonTip = new T.Object3D();
      cannonTip.position.set(-0.75, 1.36 + whH + 0.76, whZ + 1.65);
      g.add(cannonTip);

      // Emergency blue/amber roof strobe
      strobeMesh = H.mesh(new T.SphereGeometry(0.18, 10, 8), H.EM(0x45b8ff, 9));
      strobeMesh.position.set(0, 1.36 + whH + 0.28, whZ - 0.85);
      g.add(strobeMesh);
    } else {
      const fun = H.cyl(0.55, 0.65, 2.1, 'paint_orange', 16); H.at(fun, 0, 2.4, -1.4); fun.scale.set(1, 1, 1.3); g.add(fun);
      const funTop = H.cyl(0.56, 0.56, 0.35, 'steel_dark', 16); H.at(funTop, 0, 3.6, -1.4); funTop.scale.set(1, 1, 1.3); g.add(funTop);
      const band = H.cyl(0.57, 0.6, 0.3, 'paint_white', 16); H.at(band, 0, 2.9, -1.4); band.scale.set(1, 1, 1.3); g.add(band);
      smokeOffsets.push(new T.Vector3(0, 3.9, -1.4));

      const drum = H.cyl(0.45, 0.45, 1.8, 'steel_worn', 14);
      H.at(drum, 0, 1.85, -3.3); drum.rotation.z = Math.PI / 2; g.add(drum);
      const wrap = H.cyl(0.5, 0.5, 1.5, 'rope', 14);
      H.at(wrap, 0, 1.85, -3.3); wrap.rotation.z = Math.PI / 2; g.add(wrap);
    }

    const bittPostMat = H.M('steel_dark').clone();
    const bittBarMat = H.M('paint_yellow').clone();
    const bittMats = [bittPostMat, bittBarMat];
    const bittZ = spec.specs.bittZ;
    const bittSpan = isTitan ? 0.72 : 0.5;
    for (const s of [-1, 1]) {
      const p = H.box(isTitan ? 0.3 : 0.25, 0.95, isTitan ? 0.3 : 0.25, bittPostMat, 'bottom');
      H.at(p, s * bittSpan, 1.36, bittZ); g.add(p);
    }
    const bar = H.box(isTitan ? 1.9 : 1.4, 0.2, 0.24, bittBarMat);
    H.at(bar, 0, 2.15, bittZ); g.add(bar);
    if (isTitan) {
      for (const s of [-1, 1]) {
        const brace = H.box(0.14, 0.14, 0.9, bittPostMat);
        H.at(brace, s * bittSpan, 1.75, bittZ + 0.42); brace.rotation.x = 0.55; g.add(brace);
      }
    }

    const bittGlowMat = new T.MeshBasicMaterial({
      color: 0xff3018,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    const bittGlow = new T.Mesh(new T.SphereGeometry(isTitan ? 0.95 : 0.78, 12, 10), bittGlowMat);
    bittGlow.position.set(0, 2.15, bittZ);
    bittGlow.visible = false;
    g.add(bittGlow);

    const ring = H.mesh(H.torusGeo(0.32, 0.08), 'paint_orange');
    ring.position.set(whW * 0.5 + 0.05, 2.3, whZ - 0.8); ring.rotation.y = Math.PI / 2; g.add(ring);

    const rail = [];
    for (let i = 0; i < ol.length; i += 3) {
      const [x, z] = ol[i];
      if (z > -1 && z < 3.4) continue;
      rail.push(new T.Vector3(x * 0.9, 2.15, z * 0.9));
    }
    for (const p of rail) {
      const post = H.cyl(0.03, 0.03, 0.8, 'steel_galv', 6);
      H.at(post, p.x, 1.75, p.z); g.add(post);
    }

    g.userData = { lens, bittMats, bittGlow, bittZ, smokeOffsets, cannonTip, strobeMesh };
    return g;
  }

  window.UTVessels = {
    LIST: ['petrel', 'titan', 'aegis'],
    MAP: VESSELS,
    get(id) { return VESSELS[id] || VESSELS.petrel; },
    loadSaved() {
      try {
        const s = localStorage.getItem(VESSEL_KEY);
        return s && VESSELS[s] ? s : 'petrel';
      } catch (e) { return 'petrel'; }
    },
    save(id) {
      try { if (VESSELS[id]) localStorage.setItem(VESSEL_KEY, id); } catch (e) {}
    },
    buildTug
  };
})();
