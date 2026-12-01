// Map 2: Stormharbor Terminal (暴雨港口集装箱撞击场).
//
// Built on the exact same procedural world contract as Bashwell Proving Ground:
//   - Closed filleted circuit (The Quay Loop) with 10 checkpoint gates
//   - Differentiated wet/industrial surfaces: wetAsphalt (0.82), wetConcrete (0.87),
//     steelDeck (0.68), puddle (0.55 + water drag) and gravel (0.74)
//   - 5 harbour jump ramps, towering gantry cranes, container canyons, fuel tanks,
//     bulkhead crash wall, 40 runaway dummies, smashable dockyard props and 8 pickups
//   - Surrounded on three sides by choppy storm ocean and offshore cargo ships.

import { WORLD, RIVALS } from './config.js';
import { makeBox, buildColliderIndex } from './kit.js';
import { makeRng, smoothstep, fbm2, TAU } from '../engine/math.js';

const HALF = WORLD.half;
const DEG = Math.PI / 180;

const HARBOR_START = { x: -30, z: 156 };
const HARBOR_CORNERS = [
  { x: 162, z: 156, r: 34, w: 8.2 },   // 0: East Pier Sweeper
  { x: 162, z: -40, r: 26, w: 7.8 },   // 1: Gantry Chicane In
  { x: 76, z: -40, r: 24, w: 7.6 },    // 2: Gantry Chicane Out
  { x: 76, z: -162, r: 28, w: 8.0 },   // 3: North Breakwater Bend
  { x: -156, z: -162, r: 32, w: 8.0 }, // 4: Lighthouse Corner
  { x: -156, z: -32, r: 24, w: 7.6 },  // 5: Tank Farm Turn
  { x: -58, z: -32, r: 24, w: 7.8 },   // 6: Smash Arena North
  { x: -58, z: 64, r: 24, w: 7.6 },    // 7: Slipway Dogleg
  { x: -158, z: 64, r: 26, w: 7.8 },   // 8: West Berth Turn
  { x: -158, z: 156, r: 30, w: 8.2 },  // 9: Harbor Master Final
];

const SHOULDER = 0.7;
const RAMP_KERB = { frac: 0.3, height: 0.42 };
const GATE_POST = { out: 0.45, half: 0.4, height: 7.2 };

export function createHarborWorld(seed, mapDef, helpers) {
  const { buildFilletedLoop, distToBox, smoothPath, ribbon, edt1d, SURFACE_NAMES, SURF } = helpers;
  const rng = makeRng(seed);
  const { route, corners } = buildFilletedLoop(HARBOR_START, HARBOR_CORNERS);
  const L = route.length;
  const NR = {}, PT = {};
  const sAt = (x, z) => route.nearest(x, z, -1, NR).s;
  const at = (s, side = 0) => {
    route.pointAt(s, PT);
    return { x: PT.x + Math.cos(PT.yaw) * side, z: PT.z - Math.sin(PT.yaw) * side, yaw: PT.yaw, w: PT.w, s: PT.s };
  };

  const ST = {
    eastPierIn: sAt(corners[0].inX, corners[0].inZ),
    eastPierOut: sAt(corners[0].outX, corners[0].outZ),
    chicaneIn: sAt(HARBOR_CORNERS[1].x, HARBOR_CORNERS[1].z),
    chicaneOut: sAt(HARBOR_CORNERS[2].x, HARBOR_CORNERS[2].z),
    northBreakIn: sAt(corners[3].inX, corners[3].inZ),
    northBreakOut: sAt(corners[3].outX, corners[3].outZ),
    lighthouse: sAt(HARBOR_CORNERS[4].x, HARBOR_CORNERS[4].z),
    tankTurn: sAt(HARBOR_CORNERS[5].x, HARBOR_CORNERS[5].z),
    arenaIn: sAt(HARBOR_CORNERS[6].x, HARBOR_CORNERS[6].z),
    slipway: sAt(HARBOR_CORNERS[7].x, HARBOR_CORNERS[7].z),
    westBerth: sAt(HARBOR_CORNERS[8].x, HARBOR_CORNERS[8].z),
    finalOut: sAt(corners[9].outX, corners[9].outZ),
  };

  // Dredge slag mound in the NE dockyard pocket
  const mound = { x: 156, z: -136, r: 24, h: 4.4 };

  // ---------------------------------------------------------------- solids
  const colliders = [];
  const structures = [];
  const ramps = [];
  const keepFlat = [];

  const add = (kind, type, x, z, hx, hz, yaw, h, extra) => {
    const c = makeBox(kind, x, z, hx, hz, yaw, 0, h);
    colliders.push(c);
    const s = Object.assign({ type, kind, x, z, hx, hz, yaw, h, collider: c }, extra);
    structures.push(s);
    return s;
  };
  const run = (kind, type, x0, z0, x1, z1, half, h, extra) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const pieces = Math.max(1, Math.ceil(len / 30));
    const yaw = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < pieces; i++) {
      const t = (i + 0.5) / pieces;
      add(kind, type, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, half, len / pieces / 2, yaw, h, extra);
    }
  };
  const pole = (x, z, yaw, extra) => add('pole', 'pole', x, z, 0.3, 0.3, yaw, 10, extra);

  // --- South Quay Terminal: dockside garages, harbor control tower, workshop & pit barriers
  add('building', 'garages', -52, 118, 35, 6.5, 0, 6.5, { bays: 8, word: 'HARBOR' });
  add('building', 'tower', 4, 116, 6, 6, 0, 17.5);
  add('building', 'workshop', 42, 116, 14, 9, 0, 7.5);
  const PIT_WALL_Z = 143.5;
  for (const [a, b] of [[-92, -60], [-50, -18], [-8, 24], [34, 62]]) {
    run('barrier', 'barrier', a, PIT_WALL_Z, b, PIT_WALL_Z, 0.3, 0.9, { style: 'hazard' });
  }
  for (const x of [-76, -34, 8, 48]) pole(x, PIT_WALL_Z - 0.6, 0, { reach: 2.8 });
  // Floodlight towers along South Seawall
  for (const x of [-112, -62, -6, 86, 134]) pole(x, 188, Math.PI, { reach: 0 });
  run('barrier', 'barrier', -124, 194, 140, 194, 0.35, 1.0, { style: 'redwhite' });

  // --- Ship-to-Shore Gantry Cranes (each leg is an individual collider; overhead boom spans high above)
  const gantry = (cx, cz, yaw, color) => {
    const spanX = 9.5, spanZ = 6.5, legH = 15.5;
    const co = Math.cos(yaw), si = Math.sin(yaw);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * spanX, lz = sz * spanZ;
        add('building', 'gantryLeg', cx + lx * co + lz * si, cz - lx * si + lz * co, 0.85, 0.85, yaw, legH, {
          legColor: color,
          gantryRoot: sx === -1 && sz === -1 ? { cx, cz, yaw, spanX, spanZ, legH, color } : null,
        });
      }
    }
    keepFlat.push([cx, cz, spanX + 2, spanZ + 2, yaw]);
  };
  gantry(-82, 182, 0, '#ff6a13');
  gantry(-18, 182, 0, '#ffc61a');
  gantry(186, 56, -Math.PI / 2, '#ff6a13');
  // Gantry crane straddling the Gantry Alley straight, positioned north of chicane & >26m clear of Gantry Rail Vault ramp
  {
    const cx = 76, cz = -68, spanX = 12.6, spanZ = 6.5, legH = 16.0, color = '#11a39b';
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        add('building', 'gantryLeg', cx + sx * spanX, cz + sz * spanZ, 0.85, 0.85, 0, legH, {
          legColor: color,
          gantryRoot: sx === -1 && sz === -1 ? { cx, cz, yaw: 0, spanX, spanZ, legH, color, noSeaBoom: true } : null,
        });
      }
    }
  }

  // --- Container Canyons (reusing modular container stack pipeline)
  const CONT = { len: 12.2, wid: 2.44, hgt: 2.6 };
  const containers = (cx, cz, rows, cols, levels, yaw = Math.PI / 2) => {
    const colors = [];
    for (let i = 0; i < rows * cols * levels; i++) colors.push(rng.int(0, 7));
    add('building', 'containers', cx, cz, (cols * CONT.wid) / 2, (rows * CONT.len) / 2, yaw, levels * CONT.hgt, { rows, cols, levels, colors });
  };
  // East Quay stacks
  containers(124, 96, 3, 2, 3, 0);
  containers(124, 48, 3, 2, 2, 0);
  containers(124, 2, 2, 3, 3, 0);
  // Gantry Alley stacks (west & east walls)
  containers(38, -76, 3, 2, 3, 0);
  containers(38, -120, 3, 2, 2, 0);
  containers(116, -86, 2, 2, 2, 0);
  containers(116, -124, 2, 2, 3, 0);
  // North Pier stacks
  containers(6, -132, 3, 2, 3, Math.PI / 2);
  containers(-46, -132, 3, 2, 2, Math.PI / 2);
  containers(-98, -132, 3, 2, 3, Math.PI / 2);
  containers(-72, -88, 2, 3, 2, Math.PI / 2);
  // South-West Berth stacks
  containers(-116, 108, 2, 2, 2, 0);
  containers(96, 118, 2, 2, 2, Math.PI / 2);

  // --- West Tank Farm: cylindrical port fuel silos
  const oilTank = (x, z, r, h, band) => add('building', 'oilTank', x, z, r * 0.92, r * 0.92, 0, h, { radius: r, band });
  oilTank(-186, -126, 6.4, 11.5, '#ff6a13');
  oilTank(-186, -98, 6.4, 11.5, '#11a39b');
  oilTank(-186, -70, 6.4, 11.5, '#ffc61a');
  oilTank(-124, -96, 5.8, 10.2, '#e03a2e');

  // --- Cargo Hangar, Customs Shed, Canteen & Marshal Posts
  add('building', 'hangar', -114, 16, 14, 15, Math.PI / 2, 10, { number: '04' });
  add('building', 'canteen', 86, 36, 12, 7, -Math.PI / 2, 4.6);
  add('building', 'shed', -186, 16, 8, 6, Math.PI / 2, 5);
  add('building', 'waterTower', 42, -16, 1.7, 1.7, 0, 17);
  add('building', 'marshalPost', 142, -18, 1.3, 1.3, 0, 3.3, { door: -1 });
  add('building', 'marshalPost', -138, -142, 1.3, 1.3, Math.PI / 2, 3.3, { door: 1 });

  // --- Bulkhead Impact Test Wall (east of Central Smash Arena)
  add('wall', 'crashWall', 14, 52, 6, 1.5, Math.PI, 5);
  for (const [x, z] of [[5, 42], [23, 42], [3, 32], [25, 32]]) {
    add('barrier', 'crashBlock', x, z, 0.6, 1.2, 0, 1.0);
  }

  // --- Seawall safety barriers & tyre walls at heavy braking zones
  run('barrier', 'barrier', -150, -188, 72, -188, 0.35, 1.0, { style: 'hazard' });
  run('wall', 'tyreWall', 176, 142, 176, 168, 0.6, 1.3);
  run('wall', 'tyreWall', 148, 170, 174, 170, 0.6, 1.3);
  run('wall', 'tyreWall', -172, -174, -144, -174, 0.6, 1.3);
  for (const [x, z] of [[-12, -184], [48, -184], [98, -62], [-86, 16], [14, -12], [62, 62]]) {
    pole(x, z, 0, { reach: 0 });
  }

  // --- 5 Harbour Jump Ramps
  const addRamp = (name, x, z, yaw, halfWidth, length, height, landing) => {
    const ramp = { name, x, z, yaw, halfWidth, length, height, landing };
    ramps.push(ramp);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), lx = Math.cos(yaw), lz = -Math.sin(yaw);
    const T = 0.3;
    for (const side of [-1, 1]) {
      for (const [a, b] of [[0, RAMP_KERB.frac], [RAMP_KERB.frac, 0.62], [0.62, 1]]) {
        const kerb = a === 0;
        const mid = ((a + b) / 2 - 0.5) * length, off = side * (halfWidth + (kerb ? T / 2 : -T / 2));
        add('ramp', 'rampSide', x + fx * mid + lx * off, z + fz * mid + lz * off, T / 2, ((b - a) * length) / 2, yaw, kerb ? RAMP_KERB.height : a * height - 0.03, { ramp, kerb });
      }
    }
    const back = length / 2 - T / 2;
    add('ramp', 'rampBack', x + fx * back, z + fz * back, halfWidth, T / 2, yaw, height * (1 - T / length) - 0.03, { ramp });
    const from = -length / 2 - 16, to = length / 2 + landing;
    keepFlat.push([x + fx * (from + to) / 2, z + fz * (from + to) / 2, halfWidth + 1.5, (to - from) / 2, yaw]);
    return ramp;
  };
  const rampA = addRamp('Berth Express Kicker', 36, 172, Math.PI / 2, 4.0, 10.5, 2.05, 50);
  const rampB = addRamp('Gantry Rail Vault', 94.0, -106, Math.PI, 3.8, 10, 2.0, 42);
  const rampC = addRamp('North Pier Flyer', -20, -176.5, -Math.PI / 2, 4.0, 10.5, 2.1, 48);
  const rampD = addRamp('Arena Deck Launch', -41.5, 4, 0, 4.0, 10, 1.95, 42);
  const rampE = addRamp('Tank Farm Booster', -171.5, -102, 0, 3.8, 10, 1.9, 42);

  // --- 10 Checkpoint Gates along the Quay Loop
  const gateAnchors = [
    [HARBOR_START.x, HARBOR_START.z],   // 0: South Berth Start
    [98, 156],                          // 1: Before East Pier Sweeper
    [162, 58],                          // 2: Seaward Quay Straight
    [118, -40],                         // 3: Gantry Chicane Mid
    [76, -112],                         // 4: Gantry Steel Bridge
    [-18, -162],                        // 5: North Seawall Straight
    [-156, -96],                        // 6: Tank Farm Straight
    [-106, -32],                        // 7: Into Smash Arena
    [-58, 18],                          // 8: Smash Arena Spine
    [-158, 112],                        // 9: West Berth Approach
  ];
  const checkpoints = gateAnchors.map((a, index) => {
    const s = index === 0 ? 0 : sAt(a[0], a[1]);
    const p = at(s, 0);
    return { index, x: p.x, z: p.z, yaw: p.yaw, halfWidth: WORLD.gateHalfWidth, s };
  });
  for (const g of checkpoints) {
    for (const side of [-1, 1]) {
      const off = side * (g.halfWidth + GATE_POST.out);
      add('pole', 'gatePost', g.x + Math.cos(g.yaw) * off, g.z - Math.sin(g.yaw) * off, GATE_POST.half, GATE_POST.half, g.yaw, GATE_POST.height, { gate: g.index });
    }
  }

  // ---------------------------------------------------------------- paved shapes (ordered)
  const shapes = [];
  const poly = (id, surface, tone, points, extra) => { shapes.push(Object.assign({ id, kind: 'poly', surface, tone, points }, extra)); };
  const rect = (id, surface, tone, x0, z0, x1, z1, extra) => poly(id, surface, tone, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], extra);
  const disc = (id, surface, tone, cx, cz, rx, rz, segs = 28) => {
    const pts = [];
    for (let i = 0; i < segs; i++) pts.push([cx + Math.cos((i / segs) * TAU) * rx, cz + Math.sin((i / segs) * TAU) * rz]);
    poly(id, surface, tone, pts, { puddle: surface === 'puddle' });
  };
  const strip = (id, surface, tone, center, halfWidth, extra) => {
    const r = ribbon(center, halfWidth);
    shapes.push(Object.assign({ id, kind: 'strip', surface, tone, left: r.left, right: r.right, center, halfWidth, closed: false }, extra));
  };

  // Broad wet concrete dockyard aprons
  rect('south-quay', 'wetConcrete', 'wetConcrete', -144, 102, 152, 193);
  rect('east-pier', 'wetConcrete', 'wetConcreteDark', 106, -50, 194, 174);
  rect('gantry-yard', 'wetConcrete', 'wetConcrete', 22, -150, 130, -28);
  rect('north-quay', 'wetConcrete', 'wetConcreteDark', -148, -187, 88, -120);
  rect('tank-apron', 'wetConcrete', 'wetConcrete', -196, -150, -114, -44);
  rect('smash-arena', 'wetConcrete', 'wetConcrete', -132, -24, 34, 62);
  rect('west-berth', 'wetConcrete', 'wetConcreteDark', -188, 52, -104, 146);

  // Ballast / gravel runoff pockets
  rect('ballast-ne', 'gravel', 'gravelDark', 130, -186, 194, -106);
  rect('ballast-mid', 'gravel', 'gravelDark', 36, -24, 104, 98);

  // Connecting service lanes
  strip('bulkhead-lane', 'wetAsphalt', 'wetAsphaltLight', [[14, -32], [14, 10], [14, 48]], 5.5);
  strip('east-shortcut', 'wetAsphalt', 'wetAsphaltLight', smoothPath([[14, -4], [58, 12], [96, 48], [96, 104]], 4), 4.5);
  strip('north-link', 'wetAsphalt', 'wetAsphaltLight', [[-58, -32], [-58, -82], [-58, -156]], 4.5);

  // The main Quay Loop (wet slick asphalt)
  {
    const left = [], right = [];
    const pts = route.points, n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let tx = b.x - a.x, tz = b.z - a.z;
      const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const hw = pts[i].w + SHOULDER;
      left.push([pts[i].x + tz * hw, pts[i].z - tx * hw]);
      right.push([pts[i].x - tz * hw, pts[i].z + tx * hw]);
    }
    shapes.push({ id: 'loop', kind: 'strip', surface: 'wetAsphalt', tone: 'wetAsphalt', left, right, closed: true });
  }

  // Low-friction corrugated Steel Loading Decks (grip 0.68!) laid across key sections
  rect('steel-gantry-bridge', 'steelDeck', 'steelDeck', 63, -128, 98, -68);
  rect('steel-arena-deck', 'steelDeck', 'steelDeck', -76, -12, -34, 46);

  // Standing Storm Puddles (grip 0.55 + water drag 0.28!)
  disc('puddle-berth', 'puddle', 'puddle', 84, 160, 15, 5.5);
  disc('puddle-east', 'puddle', 'puddle', 158, 32, 5.5, 16);
  disc('puddle-chicane', 'puddle', 'puddle', 118, -43, 13, 5.5);
  disc('puddle-north', 'puddle', 'puddle', -78, -158, 16, 5.5);
  disc('puddle-arena', 'puddle', 'puddle', -58, 22, 9.5, 12);
  disc('puddle-west', 'puddle', 'puddle', -154, 108, 5.5, 14);

  const softDirt = [
    { x: mound.x, z: mound.z, rx: mound.r + 2, rz: mound.r + 2 },
  ];

  // ---------------------------------------------------------------- rasters
  const SRES = 0.5, SLIM = HALF + 2, SN = Math.round((SLIM * 2) / SRES) + 1;
  let surf = new Uint8Array(SN * SN);
  // Default dockyard base outside paved aprons is rough gravel ballast
  surf.fill(SURF.gravel);
  const xs = [];
  const fillPoly = (pts, code) => {
    let minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < pts.length; i++) { if (pts[i][1] < minZ) minZ = pts[i][1]; if (pts[i][1] > maxZ) maxZ = pts[i][1]; }
    const j0 = Math.max(0, Math.ceil((minZ + SLIM) / SRES)), j1 = Math.min(SN - 1, Math.floor((maxZ + SLIM) / SRES));
    for (let j = j0; j <= j1; j++) {
      const z = -SLIM + j * SRES;
      xs.length = 0;
      for (let i = 0, n = pts.length; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= z) !== (b[1] <= z)) xs.push(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] + SLIM) / SRES)), i1 = Math.min(SN - 1, Math.floor((xs[k + 1] + SLIM) / SRES));
        for (let i = i0; i <= i1; i++) surf[j * SN + i] = code;
      }
    }
  };
  const QUAD = [null, null, null, null];
  for (const sh of softDirt) {
    const pts = [];
    for (let i = 0; i < 36; i++) pts.push([sh.x + Math.cos((i / 36) * TAU) * sh.rx, sh.z + Math.sin((i / 36) * TAU) * sh.rz]);
    fillPoly(pts, SURF.softDirt);
  }
  for (const sh of shapes) {
    const code = SURF[sh.surface] !== undefined ? SURF[sh.surface] : SURF.wetConcrete;
    if (sh.kind === 'poly') {
      fillPoly(sh.points, code);
    } else {
      const n = sh.left.length, last = sh.closed ? n : n - 1;
      for (let i = 0; i < last; i++) {
        const k = (i + 1) % n;
        QUAD[0] = sh.left[i]; QUAD[1] = sh.left[k]; QUAD[2] = sh.right[k]; QUAD[3] = sh.right[i];
        fillPoly(QUAD, code);
      }
    }
  }

  // Height grid: flat dock quay inside [-HALF, HALF] (except the NE slag mound), dropping into
  // choppy storm ocean on North, East & South, with rocky headland cliffs on the West!
  const HS = 2, HLIM = HALF + 170, HN = (HLIM * 2) / HS + 1;
  let H = new Float32Array(HN * HN);
  {
    const bx = rng.range(-300, 300), bz = rng.range(-300, 300);
    for (let j = 0; j < HN; j++) {
      const z = -HLIM + j * HS;
      for (let i = 0; i < HN; i++) {
        const x = -HLIM + i * HS;
        const k = j * HN + i;
        let h = 0;
        const dm = Math.hypot(x - mound.x, z - mound.z);
        if (dm < mound.r) h += mound.h * 0.5 * (1 + Math.cos((Math.PI * dm) / mound.r));
        const out = Math.max(Math.abs(x), Math.abs(z)) - HALF;
        if (out > 2) {
          // West side (-X) has coastal headland cliffs; North/East/South open to storm ocean!
          if (x < -HALF - 4 && z > -HALF + 10 && z < HALF - 10) {
            const rise = smoothstep(4, 110, -x - HALF);
            h = rise * (8 + 22 * fbm2((x + bx) / 95, (z + bz) / 95, 3));
          } else {
            const drop = smoothstep(2, 12, out);
            const swell = (fbm2((x + bx) / 26, (z + bz) / 26, 2) - 0.5) * 1.1;
            h = -2.4 * drop + swell * drop;
          }
        }
        H[k] = h;
      }
    }
    // Keep edt1d referenced for parity if needed by custom islands
    void edt1d;
  }

  for (const r of ramps) {
    r.cos = Math.cos(r.yaw);
    r.sin = Math.sin(r.yaw);
    r.reach2 = r.halfWidth * r.halfWidth + (r.length * r.length) / 4;
  }
  const HMAX = HN - 1.0001;
  function baseHeightAt(x, z) {
    if (!H) return 0;
    let fx = (x + HLIM) / HS, fz = (z + HLIM) / HS;
    if (!(fx > 0)) fx = 0; else if (fx > HMAX) fx = HMAX;
    if (!(fz > 0)) fz = 0; else if (fz > HMAX) fz = HMAX;
    const ix = fx | 0, iz = fz | 0;
    fx -= ix; fz -= iz;
    const k = iz * HN + ix;
    const a = H[k], b = H[k + 1], c = H[k + HN], d = H[k + HN + 1];
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
  }
  function rampAt(x, z) {
    for (let i = 0; i < ramps.length; i++) {
      const r = ramps[i];
      const dx = x - r.x, dz = z - r.z;
      if (dx * dx + dz * dz > r.reach2) continue;
      const lx = dx * r.cos - dz * r.sin, lz = dx * r.sin + dz * r.cos;
      if (lx >= -r.halfWidth && lx <= r.halfWidth && lz >= -r.length / 2 && lz <= r.length / 2) return r;
    }
    return null;
  }
  function heightAt(x, z) {
    const r = rampAt(x, z);
    if (r) return r.height * (((x - r.x) * r.sin + (z - r.z) * r.cos) / r.length + 0.5);
    return baseHeightAt(x, z);
  }
  function normalAt(x, z, out) {
    const r = rampAt(x, z);
    let gx, gz;
    if (r) {
      const g = r.height / r.length;
      gx = r.sin * g; gz = r.cos * g;
    } else {
      gx = (baseHeightAt(x + 1, z) - baseHeightAt(x - 1, z)) * 0.5;
      gz = (baseHeightAt(x, z + 1) - baseHeightAt(x, z - 1)) * 0.5;
    }
    const l = 1 / Math.sqrt(gx * gx + 1 + gz * gz);
    out[0] = -gx * l; out[1] = l; out[2] = -gz * l;
    return out;
  }
  function surfaceAt(x, z) {
    if (!surf) return 'wetConcrete';
    const i = Math.round((x + SLIM) / SRES), j = Math.round((z + SLIM) / SRES);
    if (!(i >= 0 && j >= 0 && i < SN && j < SN)) return 'gravel';
    return SURFACE_NAMES[surf[j * SN + i]];
  }
  let queryColliders = buildColliderIndex(colliders);

  // ---------------------------------------------------------------- spawns
  const inBounds = (x, z, margin) => x >= -HALF + margin && x <= HALF - margin && z >= -HALF + margin && z <= HALF - margin;
  const clearOf = (x, z, margin) => {
    for (let i = 0; i < colliders.length; i++) if (distToBox(colliders[i], x, z) < margin) return false;
    return true;
  };

  const startPoint = at(8, 0);
  const player = { x: startPoint.x, z: startPoint.z, yaw: startPoint.yaw };

  const rivalStations = [L - 95, ST.eastPierOut + 20, ST.chicaneOut + 32, ST.northBreakOut + 45, ST.arenaIn + 36];
  const rivals = RIVALS.map((_, i) => {
    const p = at(rivalStations[i % rivalStations.length] + Math.floor(i / rivalStations.length) * 65, 0);
    return { x: p.x, z: p.z, yaw: p.yaw };
  });

  // --- 40 Runaway Dockyard Dummies across 8 harbour crews
  const dummies = [];
  const dummy = (group, behavior, x, z, yaw, homeR, path = null, homeX = x, homeZ = z) => {
    dummies.push({ x, z, yaw, group, behavior, homeX, homeZ, homeR, path });
  };
  const jit = (a) => rng.range(-a, a);
  {
    // 0: 6 longshoremen crossing the Berth Zebra on the main straight
    const zx = 22;
    for (let i = 0; i < 6; i++) {
      const x = zx + (i % 2 ? 1.2 : -1.2) + jit(0.25), z = 147 + i * 3.6;
      const north = { x, z: 145 }, south = { x, z: 168 };
      dummy(0, 'pace', x, z, i % 2 ? Math.PI : 0, 14, i % 2 ? [north, south] : [south, north], zx, 156);
    }
    // 1: 5 quay joggers under the Gantry Cranes
    const quayLap = [{ x: -96, z: 174 }, { x: -4, z: 174 }, { x: -4, z: 178 }, { x: -96, z: 178 }];
    for (let i = 0; i < 5; i++) {
      dummy(1, 'jog', -90 + i * 20, 174, Math.PI / 2, 48, quayLap.slice(), -50, 176);
    }
    // 2: 5 container inspectors along Seaward East Pier
    for (let i = 0; i < 5; i++) {
      const z = 112 - i * 32;
      dummy(2, i % 2 === 0 ? 'idle' : 'wander', 152 + jit(2), z, jit(3), 5);
    }
    // 3: 5 steel-bridge crew in Gantry Alley
    for (let i = 0; i < 5; i++) {
      const z = -66 - i * 16;
      const a = { x: 66, z }, b = { x: 86, z };
      dummy(3, 'pace', 76 + (i % 2 ? 4 : -4), z, Math.PI / 2, 12, i % 2 ? [a, b] : [b, a], 76, z);
    }
    // 4: 5 breakwater lookouts along North Seawall
    for (let i = 0; i < 5; i++) {
      const x = 32 - i * 36;
      dummy(4, i % 2 ? 'wander' : 'idle', x, -162 + (i % 2 ? 3.5 : -3.5), jit(3), 5);
    }
    // 5: 5 fuel-tank crew on the West Tank Straight
    for (let i = 0; i < 5; i++) {
      const z = -140 + i * 22;
      dummy(5, i % 2 ? 'idle' : 'wander', -156 + (i % 2 ? -3.5 : 3.5), z, jit(3), 4.5);
    }
    // 6: 5 puddle-jumpers in the Central Steel Smash Arena
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      dummy(6, 'jog', -58 + Math.cos(a) * 14, 18 + Math.sin(a) * 14, a + Math.PI / 2, 18, [
        { x: -72, z: 6 }, { x: -44, z: 6 }, { x: -44, z: 34 }, { x: -72, z: 34 },
      ], -58, 20);
    }
    // 7: 4 crash-test volunteers in front of the Bulkhead Crash Wall
    for (let i = 0; i < 4; i++) {
      dummy(7, 'idle', 9.5 + i * 3.0, 44, Math.PI + jit(0.2), 2);
    }
  }

  // --- Dockyard Smashable Props (cones, water barrels, cargo boxes, tyres, signs, fences)
  const props = [];
  let stackId = 0;
  const prop = (type, x, z, yaw = 0, y = 0, stack = -1) => {
    if (!inBounds(x, z, 3) || !clearOf(x, z, 1.2)) return false;
    props.push({ type, x, z, yaw, y, stack });
    return true;
  };
  const coneLine = (x0, z0, x1, z1, n) => {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      prop('cone', x0 + (x1 - x0) * t + jit(0.08), z0 + (z1 - z0) * t + jit(0.08), jit(3));
    }
  };
  const barrelRow = (x0, z0, x1, z1, n) => {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      prop('barrel', x0 + (x1 - x0) * t + jit(0.06), z0 + (z1 - z0) * t + jit(0.06), jit(3));
    }
  };
  const boxWall = (x, z, yaw, base) => {
    const id = stackId++, lx = Math.cos(yaw), lz = -Math.sin(yaw);
    for (let level = 0; level < base; level++) {
      const count = base - level;
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * 0.88;
        prop('box', x + lx * off, z + lz * off, yaw + jit(0.05), level * 0.7, id);
      }
    }
  };
  const boxPile = (x, z, yaw) => {
    const id = stackId++, lx = Math.cos(yaw), lz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let level = 0; level < 3; level++) {
      const count = 3 - level;
      for (let i = 0; i < count; i++) {
        for (let j = 0; j < count; j++) {
          const a = (i - (count - 1) / 2) * 0.88, b = (j - (count - 1) / 2) * 0.88;
          prop('box', x + lx * a + fx * b, z + lz * a + fz * b, yaw + jit(0.05), level * 0.7, id);
        }
      }
    }
  };
  const tyreStack = (x, z, n) => {
    const id = stackId++;
    for (let i = 0; i < n; i++) prop('tire', x + jit(0.03), z + jit(0.03), jit(3), i * 0.3, id);
  };
  const fenceRun = (x0, z0, x1, z1, n) => {
    const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(-uz, ux);
    for (let i = 0; i < n; i++) prop('fence', x0 + ux * (0.95 + i * 1.9), z0 + uz * (0.95 + i * 1.9), yaw, 0, -1);
  };
  const signAt = (s, side) => { const p = at(s, side); prop('sign', p.x, p.z, p.yaw + Math.PI); };
  const apexCones = (s, side, n, gap = 2.6) => {
    for (let i = 0; i < n; i++) {
      const p = at(s + (i - (n - 1) / 2) * gap, 0);
      const off = side * (p.w - 0.7);
      prop('cone', p.x + Math.cos(p.yaw) * off + jit(0.06), p.z - Math.sin(p.yaw) * off + jit(0.06), jit(3));
    }
  };

  {
    // Ramp funnels & landing box walls for all 5 ramps
    for (const r of ramps) {
      const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), lx = Math.cos(r.yaw), lz = -Math.sin(r.yaw);
      for (const d of [5, 11]) {
        for (const side of [-1, 1]) {
          const back = r.length / 2 + d, off = side * (r.halfWidth + 0.9);
          prop('cone', r.x - fx * back + lx * off, r.z - fz * back + lz * off, jit(3));
        }
      }
      prop('sign', r.x - fx * (r.length / 2 - 1) - lx * (r.halfWidth + 2.2), r.z - fz * (r.length / 2 - 1) - lz * (r.halfWidth + 2.2), r.yaw + Math.PI);
      const far = r.length / 2 + r.landing + 4;
      boxWall(r.x + fx * far, r.z + fz * far, r.yaw, 4);
    }

    // Corner apex cones, warning signs & water-filled crash barrels around all 10 corners
    const cornerInside = [1, 1, -1, 1, 1, 1, -1, -1, 1, 1];
    for (let i = 0; i < HARBOR_CORNERS.length; i++) {
      const sc = sAt(HARBOR_CORNERS[i].x, HARBOR_CORNERS[i].z);
      apexCones(sc, cornerInside[i], 4, 2.8);
      signAt(sc - 26, -cornerInside[i] * 9.8);
      const outP = at(sc, -cornerInside[i] * 11.2);
      if (i % 2 === 0) barrelRow(outP.x - 1.5, outP.z, outP.x + 1.5, outP.z, 3);
      else tyreStack(outP.x, outP.z, 3);
    }

    // Extra smashable cargo clutter in Gantry Alley, Arena & Bulkhead Lane
    coneLine(66, 145, 84, 148, 6);
    boxPile(56, -98, 0.2);
    boxPile(-84, 28, -0.3);
    boxWall(14, 16, 0, 4);
    barrelRow(6, 46, 10, 46, 3);
    barrelRow(18, 46, 22, 46, 3);
    fenceRun(64, 143.5, 82, 143.5, 5);
    fenceRun(-88, -12, -74, -12, 5);
    tyreStack(-94, 136, 3);
    tyreStack(142, 128, 4);
  }

  // --- 8 Power-up Crates
  const pickups = [
    at(42, -3.2),
    at(ST.eastPierOut + 36, 3),
    at(ST.chicaneOut + 46, -3),
    at(ST.northBreakOut + 72, 3.2),
    at(ST.arenaIn + 52, 0),
    { x: mound.x, z: mound.z },
    { x: 14, z: 32 },
    { x: -82, z: 174 },
  ].map((p) => ({ x: p.x, z: p.z }));

  // ---------------------------------------------------------------- zones and minimap
  const zones = [
    { name: 'South Berth', x: -10, z: 156, r: 86 },
    { name: 'Seaward Quay', x: 162, z: 56, r: 84 },
    { name: 'Gantry Alley', x: 76, z: -96, r: 72 },
    { name: 'North Seawall', x: -40, z: -162, r: 88 },
    { name: 'Tank Farm', x: -156, z: -96, r: 68 },
    { name: 'Steel Smash Arena', x: -58, z: 16, r: 66 },
    { name: 'Bulkhead Test', x: 14, z: 24, r: 44 },
    { name: 'Slag Mound', x: mound.x, z: mound.z, r: 42 },
  ];

  const mm = [];
  mm.push({ kind: 'harborBase', points: [[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF]], closed: true });
  const outline = (sh) => (sh.kind === 'poly' ? sh.points.map((p) => [p[0], p[1]]) : sh.left.concat(sh.right.slice().reverse()).map((p) => [p[0], p[1]]));
  const thin = (pts, step) => pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
  for (const sh of shapes) if (sh.surface === 'wetConcrete') mm.push({ kind: 'pad', points: outline(sh), closed: true });
  for (const sh of shapes) if (sh.surface === 'steelDeck') mm.push({ kind: 'steel', points: outline(sh), closed: true });
  for (const sh of shapes) if (sh.surface === 'puddle') mm.push({ kind: 'puddle', points: thin(sh.points, 2), closed: true });
  mm.push({ kind: 'road', points: route.points.filter((_, i) => i % 2 === 0).map((p) => [p.x, p.z]), closed: true });
  for (const sh of shapes) if (sh.surface === 'wetAsphalt' && sh.center) mm.push({ kind: 'road', points: thin(sh.center, 3).map((p) => [p[0], p[1]]), closed: false });
  const boxOutline = (x, z, hx, hz, yaw) => {
    const co = Math.cos(yaw), si = Math.sin(yaw);
    return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [x + a * co + b * si, z - a * si + b * co]);
  };
  for (const s of structures) {
    if ((s.kind === 'building' && s.type !== 'gantryLeg') || s.type === 'crashWall' || s.type === 'tyreWall') {
      mm.push({ kind: 'building', points: boxOutline(s.x, s.z, s.hx, s.hz, s.yaw), closed: true });
    }
  }
  for (const r of ramps) mm.push({ kind: 'ramp', points: boxOutline(r.x, r.z, r.halfWidth, r.length / 2, r.yaw), closed: true });

  const kerbs = [
    [ST.eastPierIn - 6, ST.eastPierOut + 6, 1],
    [ST.chicaneIn - 16, ST.chicaneIn + 16, 1],
    [ST.chicaneOut - 16, ST.chicaneOut + 16, -1],
    [ST.northBreakIn - 6, ST.northBreakOut + 6, 1],
    [ST.lighthouse - 18, ST.lighthouse + 18, 1],
    [ST.tankTurn - 16, ST.tankTurn + 16, 1],
    [ST.arenaIn - 16, ST.arenaIn + 16, -1],
    [ST.slipway - 16, ST.slipway + 16, -1],
    [ST.westBerth - 16, ST.westBerth + 16, 1],
    [ST.finalOut - 24, ST.finalOut + 10, 1],
  ];

  const worldObj = {
    mapId: 'harbor',
    mapDef,
    theme: mapDef ? mapDef.theme : null,
    weather: 'storm',
    seed,
    disposed: false,
    bounds: { minX: -HALF, maxX: HALF, minZ: -HALF, maxZ: HALF },
    heightAt,
    normalAt,
    surfaceAt,
    colliders,
    queryColliders,
    route,
    checkpoints,
    spawns: { player, rivals, dummies, props, pickups },
    ramps,
    zones,
    minimap: { shapes: mm },
    baseHeightAt,
    layout: {
      mapId: 'harbor',
      shapes, softDirt, structures, mound, corners, stations: ST, kerbs,
      start: { x: HARBOR_START.x, z: HARBOR_START.z, yaw: checkpoints[0].yaw },
      shoulder: SHOULDER,
      gatePost: GATE_POST,
      container: CONT,
      zebra: { x: 22, z0: 147.5, z1: 164.5 },
      pitWallZ: PIT_WALL_Z,
      rampNames: [rampA.name, rampB.name, rampC.name, rampD.name, rampE.name],
    },
    dispose() {
      if (worldObj.disposed) return;
      worldObj.disposed = true;
      H = null;
      surf = null;
      if (queryColliders && typeof queryColliders.clear === 'function') queryColliders.clear();
      const emptyQuery = (_x, _z, _r, out) => { if (out) out.length = 0; return 0; };
      queryColliders = emptyQuery;
      worldObj.queryColliders = emptyQuery;
      colliders.length = 0;
      structures.length = 0;
      shapes.length = 0;
      mm.length = 0;
      ramps.length = 0;
      checkpoints.length = 0;
      zones.length = 0;
      rivals.length = 0;
      dummies.length = 0;
      props.length = 0;
      pickups.length = 0;
    },
  };
  return worldObj;
}
