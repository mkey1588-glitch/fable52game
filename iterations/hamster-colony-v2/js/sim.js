import { safeIconName } from './icons.js';
import {
  CAPACITY,
  COATS,
  DAY,
  HABITAT_THEME_ORDER,
  MAX_LINEAGE_RECORDS,
  NAMES,
  TAU,
  TRAITS,
  WHEEL_THEME_ORDER,
  ageOf,
  clamp,
  createLineageEntry,
  mix,
  newResident,
  pick,
  rand
} from './state.js';

export const wheelPos = { x: -4.38, z: -1.47 };
export const bowlPos = { x: -3.73, z: 1.93 };
export const housePos = { x: 4.18, z: -2.28 };
export const waterPos = { x: -0.43, z: -3.15 };
export const bounds = { x: 6.53, z: 3.55 };
export const slideOrigin = { x: 3.36, z: 1.08 };
export const slideYaw = 0.61;

// Canonical Quadratic Bezier parameters shared identically by simulation and Three.js mesh.
export const TUNNEL_P0 = { x: -1.35, y: 0.74, z: 0.22 };
export const TUNNEL_P1 = { x: -0.05, y: 1.12, z: -0.26 };
export const TUNNEL_P2 = { x: 1.25, y: 0.74, z: 0.26 };
export const TUNNEL_RADIUS = 0.7;
export const TUNNEL_ENTRANCE_A = { x: -2.32, z: 0.28 };
export const TUNNEL_ENTRANCE_B = { x: 2.22, z: 0.34 };

export function createTunnelCurve(THREE) {
  return new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(TUNNEL_P0.x, TUNNEL_P0.y, TUNNEL_P0.z),
    new THREE.Vector3(TUNNEL_P1.x, TUNNEL_P1.y, TUNNEL_P1.z),
    new THREE.Vector3(TUNNEL_P2.x, TUNNEL_P2.y, TUNNEL_P2.z)
  );
}

export function tunnelPoint(u) {
  const t = clamp(u, 0, 1);
  const mt = 1 - t;
  const x = mt * mt * TUNNEL_P0.x + 2 * mt * t * TUNNEL_P1.x + t * t * TUNNEL_P2.x;
  const y = mt * mt * TUNNEL_P0.y + 2 * mt * t * TUNNEL_P1.y + t * t * TUNNEL_P2.y;
  const z = mt * mt * TUNNEL_P0.z + 2 * mt * t * TUNNEL_P1.z + t * t * TUNNEL_P2.z;
  const dx = 2 * mt * (TUNNEL_P1.x - TUNNEL_P0.x) + 2 * t * (TUNNEL_P2.x - TUNNEL_P1.x);
  const dy = 2 * mt * (TUNNEL_P1.y - TUNNEL_P0.y) + 2 * t * (TUNNEL_P2.y - TUNNEL_P1.y);
  const dz = 2 * mt * (TUNNEL_P1.z - TUNNEL_P0.z) + 2 * t * (TUNNEL_P2.z - TUNNEL_P1.z);
  return { x, y, z, dx, dy, dz };
}

export function tunnelPath(t, reverse = false) {
  const u = reverse ? 1 - clamp(t, 0, 1) : clamp(t, 0, 1);
  const pt = tunnelPoint(u);
  const sign = reverse ? -1 : 1;
  const dx = pt.dx * sign;
  const dy = pt.dy * sign;
  const dz = pt.dz * sign;
  const horiz = Math.max(0.001, Math.hypot(dx, dz));
  return {
    x: pt.x,
    y: pt.y - 0.5,
    z: pt.z,
    angle: Math.atan2(dx, dz),
    pitch: -Math.atan2(dy, horiz) * 0.65
  };
}

export function slideWorld(x, z = 0) {
  const c = Math.cos(slideYaw);
  const s = Math.sin(slideYaw);
  return {
    x: slideOrigin.x + (x - 4.18) * c + z * s,
    z: slideOrigin.z - (x - 4.18) * s + z * c
  };
}

export function slidePath(t) {
  let x;
  let y;
  if (t < 0.4) {
    const k = t / 0.4;
    x = mix(6.15, 4.54, k);
    y = mix(0, 1.69, k);
  } else if (t < 0.59) {
    x = mix(4.54, 3.6, (t - 0.4) / 0.19);
    y = 1.69;
  } else {
    const k = clamp((t - 0.59) / 0.41, 0, 1);
    x = mix(3.6, 0.54, k);
    y = 1.59 * (1 - (3 * k * k - 2 * k * k * k)) + 0.085;
  }
  return { ...slideWorld(x), y, angle: slideYaw - Math.PI / 2 };
}

const blocks = [
  [-6.36, -2.38, -2.67, -0.56],
  [2.16, 6.11, -3.88, -0.9],
  [-1.03, 0.2, -3.85, -2.45]
];

let currentTunnelObstacle = true;

export function passable(x, z, tunnelInstalled = currentTunnelObstacle) {
  if (Math.abs(x) > bounds.x || Math.abs(z) > bounds.z) return false;
  if ((x - bowlPos.x) ** 2 + (z - bowlPos.z) ** 2 < 1.21 ** 2) return false;
  const lx = 4.18 + (x - slideOrigin.x) * Math.cos(slideYaw) - (z - slideOrigin.z) * Math.sin(slideYaw);
  const lz = (x - slideOrigin.x) * Math.sin(slideYaw) + (z - slideOrigin.z) * Math.cos(slideYaw);
  if (lx > 0.68 && lx < 5.86 && Math.abs(lz) < 0.71) return false;
  if (((x - 5.3) / 1.12) ** 2 + ((z - 2.84) / 0.75) ** 2 < 1) return false;
  if (blocks.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return false;

  if (tunnelInstalled) {
    for (let k = 2; k <= 8; k++) {
      const p = tunnelPoint(k / 10);
      if (Math.hypot(x - p.x, z - p.z) < 0.76) return false;
    }
  }
  return true;
}

const CELL = 0.47;
const NX = 28;
const NZ = 16;
const grid = [];

for (let j = 0; j < NZ; j++) {
  for (let i = 0; i < NX; i++) {
    const x = (i - (NX - 1) / 2) * CELL;
    const z = (j - (NZ - 1) / 2) * CELL;
    grid.push({ x, z, i, j, open: true, adj: [] });
  }
}

export function rebuildGrid(tunnelInstalled) {
  currentTunnelObstacle = Boolean(tunnelInstalled);
  for (const n of grid) {
    n.open = passable(n.x, n.z, currentTunnelObstacle);
    n.adj.length = 0;
  }
  for (const n of grid) {
    if (!n.open) continue;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const i = n.i + dx;
        const j = n.j + dz;
        if (i < 0 || j < 0 || i >= NX || j >= NZ) continue;
        const k = j * NX + i;
        if (grid[k].open && (!dx || !dz || (grid[n.j * NX + i].open && grid[j * NX + n.i].open))) {
          n.adj.push(k);
        }
      }
    }
  }
}

rebuildGrid(true);

export function nearNode(x, z) {
  let id = -1;
  let d = Infinity;
  grid.forEach((n, k) => {
    if (!n.open) return;
    const dd = (n.x - x) ** 2 + (n.z - z) ** 2;
    if (dd < d) {
      d = dd;
      id = k;
    }
  });
  return id;
}

export function safePoint(x, z) {
  if (passable(x, z)) return { x, z };
  const idx = nearNode(x, z);
  const n = grid[idx >= 0 ? idx : 0];
  return { x: n.x, z: n.z };
}

export function canWalk(a, b) {
  const dist = Math.hypot(a.x - b.x, a.z - b.z);
  const steps = Math.ceil(dist / 0.2);
  for (let k = 1; k < steps; k++) {
    if (!passable(mix(a.x, b.x, k / steps), mix(a.z, b.z, k / steps))) return false;
  }
  return true;
}

export function pathTo(h, target) {
  const end = safePoint(target.x, target.z);
  if (canWalk(h, end)) return [end];
  const start = nearNode(h.x, h.z);
  const finish = nearNode(end.x, end.z);
  if (start < 0 || finish < 0) return [end];
  const prev = new Int16Array(grid.length).fill(-1);
  const queue = [start];
  prev[start] = start;
  for (let i = 0; i < queue.length && prev[finish] < 0; i++) {
    for (const next of grid[queue[i]].adj) {
      if (prev[next] >= 0) continue;
      prev[next] = queue[i];
      queue.push(next);
    }
  }
  if (prev[finish] < 0) return [{ x: grid[start].x, z: grid[start].z }];
  const pts = [end];
  for (let k = finish; k !== start; k = prev[k]) pts.push({ x: grid[k].x, z: grid[k].z });
  pts.push({ x: grid[start].x, z: grid[start].z });
  pts.reverse();
  const route = [];
  let at = h;
  for (let i = 0; i < pts.length; ) {
    let j = pts.length - 1;
    while (j > i && !canWalk(at, pts[j])) j--;
    route.push(pts[j]);
    at = pts[j];
    i = j + 1;
  }
  return route;
}

export function randomPoint() {
  return safePoint(rand(-6.14, 6.12), rand(-3.38, 3.4));
}

export function addNote(state, kind, symbol, key, params = {}, onEvent) {
  const entry = { t: state.t, kind, icon: safeIconName(symbol, 'paw'), key, params };
  state.events.unshift(entry);
  if (kind === 'life') {
    state.milestones.unshift(entry);
    if (state.milestones.length > 160) state.milestones.pop();
  }
  if (state.events.length > 160) state.events.pop();
  if (onEvent) onEvent();
}

const occupied = (state, act, id) => state.residents.some((h) => h.id !== id && h.action === act);

export function endPair(state, h) {
  const other = state.residents.find((a) => a.id === h.partner);
  if (other && other.partner === h.id) {
    other.partner = null;
    other.phase = 'idle';
    other.timer = rand(0.45, 1.05);
    other.action = 'groom';
    other.route = [];
  }
  h.partner = null;
}

function findCompanion(state, h) {
  return state.residents.filter(
    (a) =>
      a.id !== h.id &&
      !a.partner &&
      ['wander', 'groom'].includes(a.action) &&
      a.needs.food > 25 &&
      a.needs.water > 25
  );
}

function socialSpot(state, h, pal) {
  const reach = (a) => 0.54 + 0.46 * clamp(ageOf(state, a) / 4, 0, 1);
  const spacing = 0.98 * (reach(h) + reach(pal));
  const heading = Math.atan2(h.x - pal.x, h.z - pal.z);
  const spots = [];
  for (let i = 0; i < 12; i++) {
    const a = heading + (i * Math.PI) / 6;
    const x = pal.x + Math.sin(a) * spacing;
    const z = pal.z + Math.cos(a) * spacing;
    if (passable(x, z) && canWalk(pal, { x, z })) {
      const crowd = state.residents.filter(
        (other) => other !== h && other !== pal && Math.hypot(x - other.x, z - other.z) < 1
      ).length;
      spots.push({ x, z, score: Math.hypot(h.x - x, h.z - z) + crowd * 5 });
    }
  }
  return spots.sort((a, b) => a.score - b.score)[0];
}

function foodSpot(state, h) {
  const opts = [];
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10;
    const x = bowlPos.x + Math.cos(a) * 1.27;
    const z = bowlPos.z + Math.sin(a) * 1.27;
    if (!passable(x, z)) continue;
    let score = Math.hypot(h.x - x, h.z - z) + rand(0, 0.4);
    for (const o of state.residents) {
      if (o !== h && o.action === 'eat' && o.dest && Math.hypot(o.dest.x - x, o.dest.z - z) < 1.15) {
        score += 16;
      }
    }
    opts.push({ x, z, score });
  }
  return opts.sort((a, b) => a.score - b.score)[0] || safePoint(bowlPos.x + 1.35, bowlPos.z);
}

function waterQueueSpot(state, h) {
  const spots = [
    [-1.68, -2.1],
    [0.85, -2.14],
    [-0.62, -1.16],
    [-1.88, -0.92],
    [1.4, -1.26],
    [-0.31, 1.05],
    [-2.36, 0.85],
    [1.12, 1.05]
  ].map(([x, z]) => safePoint(x, z));
  return (
    spots.find((p) =>
      state.residents.every(
        (a) =>
          a === h ||
          a.action !== 'wait' ||
          !a.dest ||
          Math.hypot(a.dest.x - p.x, a.dest.z - p.z) > 0.85
      )
    ) || randomPoint()
  );
}

export function releaseTreatClaim(state, h) {
  if (h.targetTreatId == null) return;
  const tr = state.treats.find((item) => item.id === h.targetTreatId);
  if (tr && tr.claimedBy === h.id) tr.claimedBy = null;
  h.targetTreatId = null;
}

function serveQueue(state) {
  if (state.water < 0.001 || occupied(state, 'drink', -1)) return;
  const waiting = state.residents
    .filter((a) => a.action === 'wait')
    .sort((a, b) => (a.requestAt ?? state.t) - (b.requestAt ?? state.t));
  if (waiting.length) startAction(state, waiting[0], 'drink');
}

export function startAction(state, h, act, extra = {}) {
  releaseTreatClaim(state, h);
  let meeting;
  if (act === 'wait') {
    if (h.requestAt == null) h.requestAt = state.t;
  } else if (act !== 'drink') {
    h.requestAt = null;
  }

  if (act === 'social') {
    const palTarget = extra.partnerId
      ? state.residents.find((a) => a.id === extra.partnerId && a.id !== h.id)
      : null;
    const pals = palTarget
      ? [palTarget]
      : findCompanion(state, h).sort(
          (a, b) => Math.hypot(h.x - a.x, h.z - a.z) - Math.hypot(h.x - b.x, h.z - b.z)
        );
    const pal = pals[0];
    meeting = pal && socialSpot(state, h, pal);
    if (!meeting) act = 'wander';
    else {
      h.partner = pal.id;
      pal.partner = h.id;
      pal.phase = 'waiting';
      pal.action = 'social';
      pal.timer = 21;
      pal.route = [];
      pal.ang = Math.atan2(meeting.x - pal.x, meeting.z - pal.z);
    }
  }
  if (act !== 'social' && h.partner) endPair(state, h);

  let p;
  switch (act) {
    case 'wait':
      p = waterQueueSpot(state, h);
      break;
    case 'eat':
      p = foodSpot(state, h);
      break;
    case 'drink':
      p = { x: waterPos.x + 0.08, z: -2.14 };
      break;
    case 'wheel':
      p = { x: wheelPos.x, z: -0.35 };
      break;
    case 'sleep':
      p = { x: housePos.x + rand(-0.42, 0.42), z: -0.6 };
      break;
    case 'slide':
      p = slideWorld(6.15);
      break;
    case 'tunnel':
      h.tunnelDir = Math.random() < 0.5 ? 1 : -1;
      p = safePoint(
        h.tunnelDir > 0 ? TUNNEL_ENTRANCE_A.x : TUNNEL_ENTRANCE_B.x,
        h.tunnelDir > 0 ? TUNNEL_ENTRANCE_A.z : TUNNEL_ENTRANCE_B.z
      );
      break;
    case 'treat': {
      const tr =
        state.treats.find((t) => t.id === extra.treatId) ||
        state.treats.find((t) => !t.claimedBy || t.claimedBy === h.id) ||
        state.treats[0];
      if (!tr) {
        act = 'wander';
        p = randomPoint();
      } else {
        tr.claimedBy = h.id;
        h.targetTreatId = tr.id;
        const dx = h.x - tr.x;
        const dz = h.z - tr.z;
        const d = Math.hypot(dx, dz) || 1;
        p = safePoint(tr.x + (dx / d) * 0.42, tr.z + (dz / d) * 0.42);
      }
      break;
    }
    case 'social':
      p = meeting;
      break;
    case 'groom':
      p = { x: h.x, z: h.z };
      break;
    default:
      p = randomPoint();
  }

  h.action = act;
  h.dest = p;
  h.route = pathTo(h, p);
  h.travelTime = 0;
  h.timer = 0;
  h.phase = 'travel';
  h.progress = 0;
}

function choose(state, h) {
  const n = h.needs;
  const hour = ((state.t / DAY + 9.2 / 24) % 1) * 24;
  const dayRest = hour > 8 && hour < 18 ? 9 : -5;
  const options = [
    ['wander', rand(10, 49) + (h.trait === 'Curious' ? 7 : 0)],
    ['groom', rand(7, 41)],
    ['sleep', 84 - n.energy + dayRest + rand(-6, 10) + (h.trait === 'Sleepy' ? 4 : 0)],
    [
      'social',
      findCompanion(state, h).length ? 85 - n.social + rand(-3, 13) + (h.trait === 'Sociable' ? 7 : 0) : -1
    ]
  ];

  const openTreats = state.treats
    .filter((tr) => !tr.claimedBy || tr.claimedBy === h.id || !state.residents.some((r) => r.id === tr.claimedBy))
    .sort((a, b) => Math.hypot(h.x - a.x, h.z - a.z) - Math.hypot(h.x - b.x, h.z - b.z));
  if (openTreats.length) {
    const tr = openTreats[0];
    const dist = Math.hypot(h.x - tr.x, h.z - tr.z);
    options.push(['treat', 132 - dist * 3.2 + (100 - n.joy) * 0.25, { treatId: tr.id }]);
  }

  if (state.food > 0 && state.residents.filter((a) => a !== h && a.action === 'eat').length < 4) {
    options.push(['eat', 93 - n.food + rand(0, 12)]);
  }

  const waterBusy = occupied(state, 'drink', h.id) || occupied(state, 'wait', h.id);
  if (state.water > 0 && !waterBusy) options.push(['drink', 96 - n.water + rand(-1, 11)]);
  else if (n.water < 40 && n.food > 15 && n.energy > 12) {
    options.push(['wait', 100 - n.water + rand(-1, 9)]);
  }

  if (n.energy > 31 && state.t - (h.lastRun ?? -100) > 16 && !occupied(state, 'wheel', h.id)) {
    options.push(['wheel', rand(8, 56) + (h.trait === 'Athletic' ? 7 : 0)]);
  }

  if (!occupied(state, 'slide', h.id)) {
    options.push(['slide', rand(6, 52) + (h.trait === 'Playful' ? 7 : 0)]);
  }

  if (state.tunnelInstalled && !occupied(state, 'tunnel', h.id)) {
    options.push(['tunnel', rand(12, 54) + (h.trait === 'Curious' ? 8 : h.trait === 'Playful' ? 7 : 0)]);
  }

  options.sort((a, b) => b[1] - a[1]);
  startAction(state, h, options[0][0], options[0][2] || {});
}

export function arrive(state, h, callbacks = {}) {
  h.phase = 'active';
  h.progress = 0;
  const durations = {
    wait: 10,
    eat: 9,
    drink: 9,
    wheel: rand(9, 19),
    sleep: rand(10, 18),
    social: rand(4, 9),
    wander: rand(1, 3.5),
    groom: rand(3, 7),
    slide: 6.4,
    treat: 4.5,
    tunnel: 5.2
  };
  h.timer = durations[h.action] ?? 4;

  if (h.action === 'wheel') {
    h.ang = Math.PI / 2;
    h.x = wheelPos.x;
    h.z = wheelPos.z + 0.23;
  }
  if (h.action === 'sleep') {
    const slots = [
      [-0.67, -0.2],
      [0.65, -0.18],
      [0.06, -0.75],
      [-0.5, 0.55],
      [0.54, 0.55]
    ];
    const spot =
      slots.find(([x, z]) =>
        state.residents.every(
          (a) =>
            a === h ||
            a.action !== 'sleep' ||
            a.phase !== 'active' ||
            Math.hypot(a.x - housePos.x - x, a.z - housePos.z - z) > 0.71
        )
      ) || slots[2];
    h.x = housePos.x + spot[0];
    h.z = housePos.z + spot[1];
    h.ang = 0.32;
  }
  if (h.action === 'eat') h.ang = Math.atan2(bowlPos.x - h.x, bowlPos.z - h.z);
  if (h.action === 'drink') h.ang = Math.PI;
  if (h.action === 'treat') {
    const tr = state.treats.find((item) => item.id === h.targetTreatId);
    if (!tr) {
      h.targetTreatId = null;
      choose(state, h);
      return;
    }
    h.ang = Math.atan2(tr.x - h.x, tr.z - h.z);
    if (callbacks.onTreatArrive) callbacks.onTreatArrive(h, tr);
  }
  if (h.action === 'tunnel') {
    if (!state.tunnelInstalled) {
      choose(state, h);
      return;
    }
    const p = tunnelPath(0, h.tunnelDir < 0);
    h.x = p.x;
    h.z = p.z;
    h.ang = p.angle;
  }
  if (h.action === 'social') {
    const pal = state.residents.find((a) => a.id === h.partner);
    if (!pal || pal.partner !== h.id || Math.hypot(h.x - pal.x, h.z - pal.z) > 2.24) {
      endPair(state, h);
      h.timer = 0.1;
      return;
    }
    h.ang = Math.atan2(pal.x - h.x, pal.z - h.z);
    pal.phase = 'active';
    pal.timer = h.timer;
    pal.ang = h.ang + Math.PI;
    pal.progress = 0;
  }

  if (state.t > h.logAt + 36 && ['wheel', 'slide', 'social', 'sleep', 'tunnel'].includes(h.action)) {
    const keyMap = {
      wheel: 'event.wheel',
      slide: 'event.slide',
      social: 'event.social',
      sleep: 'event.sleep',
      tunnel: 'event.tunnel'
    };
    const partnerObj = state.residents.find((a) => a.id === h.partner);
    addNote(
      state,
      h.action === 'tunnel' ? 'care' : 'activity',
      h.action === 'social' ? 'heart' : h.action === 'sleep' ? 'moon' : h.action === 'tunnel' ? 'tunnel' : 'paw',
      keyMap[h.action],
      { name: h.name, partner: partnerObj ? partnerObj.name : '' },
      callbacks.onEvent
    );
    h.logAt = state.t;
  }
}

export function finish(state, h, callbacks = {}) {
  if (h.action === 'wait' && h.needs.food > 15 && h.needs.energy > 12) {
    h.timer = 5;
    return;
  }
  if (h.action === 'drink') h.requestAt = null;
  if (h.action === 'wheel') h.lastRun = state.t;
  if (h.partner) endPair(state, h);

  if (h.action === 'wheel') {
    h.x = wheelPos.x;
    h.z = -0.34;
  }
  if (h.action === 'sleep') {
    h.x = housePos.x;
    h.z = -0.56;
  }
  if (h.action === 'slide') {
    Object.assign(h, slideWorld(0.42));
  }
  if (h.action === 'tunnel') {
    const exitPt = h.tunnelDir > 0 ? TUNNEL_ENTRANCE_B : TUNNEL_ENTRANCE_A;
    Object.assign(h, safePoint(exitPt.x, exitPt.z));
    h.needs.joy = clamp(h.needs.joy + 8, 0, 100);
  }
  if (h.action === 'treat') {
    const idx = state.treats.findIndex((item) => item.id === h.targetTreatId);
    if (idx >= 0) {
      const tr = state.treats[idx];
      state.treats.splice(idx, 1);
      if (tr.kind === 'seed') {
        h.needs.food = clamp(h.needs.food + 22, 0, 100);
        h.needs.joy = clamp(h.needs.joy + 18, 0, 100);
        h.needs.energy = clamp(h.needs.energy + 6, 0, 100);
      } else {
        h.needs.food = clamp(h.needs.food + 18, 0, 100);
        h.needs.water = clamp(h.needs.water + 14, 0, 100);
        h.needs.joy = clamp(h.needs.joy + 28, 0, 100);
        h.needs.social = clamp(h.needs.social + 6, 0, 100);
      }
      addNote(
        state,
        'care',
        tr.kind === 'seed' ? 'seed' : 'berry',
        tr.kind === 'seed' ? 'event.treatSeed' : 'event.treatBerry',
        { name: h.name },
        callbacks.onEvent
      );
      if (callbacks.onTreatConsumed) callbacks.onTreatConsumed(tr, h);
    }
    h.targetTreatId = null;
  }

  h.partner = null;
  choose(state, h);
}

function move(state, h, dt, callbacks) {
  const p = h.route[0];
  if (!p) {
    arrive(state, h, callbacks);
    return;
  }
  const dx = p.x - h.x;
  const dz = p.z - h.z;
  const dist = Math.hypot(dx, dz);
  const age = ageOf(state, h);
  const rushBoost = h.action === 'treat' ? 1.38 : 1;
  const v = (age < 2 ? 0.7 : 1.05) * ((h.id % 4) * 0.07 + 0.92) * (age > h.life * 0.8 ? 0.83 : 1) * rushBoost;
  if (dist < v * dt + 0.008) {
    h.x = p.x;
    h.z = p.z;
    h.route.shift();
    return;
  }
  const targetAng = Math.atan2(dx, dz);
  h.ang += Math.atan2(Math.sin(targetAng - h.ang), Math.cos(targetAng - h.ang)) * Math.min(1, dt * 8);
  h.x += (dx / dist) * v * dt;
  h.z += (dz / dist) * v * dt;
}

function pruneLineageIfNeeded(state) {
  if (state.lineage.length <= MAX_LINEAGE_RECORDS) return;
  const protectedIds = new Set();
  for (const r of state.residents) {
    protectedIds.add(r.id);
    for (const pid of r.parentIds || []) protectedIds.add(pid);
  }
  for (const e of state.lineage) {
    if (e.gen === 1) protectedIds.add(e.id);
  }
  const keepRecent = new Set(state.lineage.slice(-140).map((e) => e.id));
  state.lineage = state.lineage.filter((e) => e.alive || protectedIds.has(e.id) || keepRecent.has(e.id));
  if (state.lineage.length > MAX_LINEAGE_RECORDS) {
    const overflow = state.lineage.length - MAX_LINEAGE_RECORDS;
    let removed = 0;
    state.lineage = state.lineage.filter((e) => {
      if (removed < overflow && !e.alive && e.gen > 1 && !protectedIds.has(e.id)) {
        removed++;
        return false;
      }
      return true;
    });
  }
}

export function birth(state, callbacks = {}) {
  if (state.residents.length >= CAPACITY) return null;

  let parents = state.residents.filter((h) => ageOf(state, h) > 3 && ageOf(state, h) < h.life * 0.9);
  if (parents.length < 2) parents = [...state.residents];
  if (!parents.length) return null;

  let parentA;
  let parentB;
  let boosted = false;
  if (state.pairBoost && state.t < state.pairBoost.expiresAt) {
    const pA = state.residents.find((h) => h.id === state.pairBoost.idA);
    const pB = state.residents.find((h) => h.id === state.pairBoost.idB);
    if (pA && pB && pA.id !== pB.id) {
      parentA = pA;
      parentB = pB;
      boosted = true;
      state.pairBoost = null;
    }
  }
  if (!parentA) {
    parentA = pick(parents);
    const poolB = parents.filter((a) => a.id !== parentA.id);
    parentB = poolB.length ? pick(poolB) : parentA;
  }

  const id = state.nextId++;
  const namePool = NAMES.filter((n) => !state.residents.some((h) => h.name === n));
  const name = namePool.length ? pick(namePool) : 'Pup-' + id;
  const pt = safePoint(housePos.x + rand(-0.8, 0.8), -0.53);

  const allelesA = parentA.genes?.coatAlleles || [parentA.coat, parentA.coat];
  const allelesB = parentB.genes?.coatAlleles || [parentB.coat, parentB.coat];
  const fromA = pick(allelesA);
  const fromB = pick(allelesB);
  const mutationProb = boosted ? 0.24 : 0.14;
  const mutated = Math.random() < mutationProb;
  let expressedCoat;
  let coatSource;
  if (mutated) {
    const rareRoll = Math.random() < (boosted ? 0.62 : 0.42);
    expressedCoat = rareRoll ? pick([8, 9]) : Math.floor(rand(0, 8));
    coatSource = 'mutation';
  } else if (Math.random() < 0.56) {
    expressedCoat = fromA;
    coatSource = fromA === parentA.coat ? 'parentA' : 'recessiveA';
  } else {
    expressedCoat = fromB;
    coatSource = fromB === parentB.coat ? 'parentB' : 'recessiveB';
  }

  const tRoll = Math.random();
  let trait;
  let traitSource;
  if (tRoll < 0.42) {
    trait = parentA.trait;
    traitSource = 'parentA';
  } else if (tRoll < 0.78) {
    trait = parentB.trait;
    traitSource = 'parentB';
  } else {
    trait = pick(TRAITS);
    traitSource = 'spontaneous';
  }

  const gen = Math.max(parentA.gen, parentB.gen) + 1;
  const child = newResident(id, name, expressedCoat, gen, 0, pt.x, pt.z, state.t, {
    trait,
    parentIds: parentA.id === parentB.id ? [parentA.id] : [parentA.id, parentB.id],
    parent: parentA.name,
    otherParent: parentB.id !== parentA.id ? parentB.name : null,
    coatAlleles: [expressedCoat, expressedCoat === fromA ? fromB : fromA],
    coatSource,
    traitSource
  });

  state.residents.push(child);
  state.lineage.push(createLineageEntry(child, true, null));
  pruneLineageIfNeeded(state);
  state.births++;
  state.generation = Math.max(state.generation, child.gen);

  if (!state.coatAlmanac) state.coatAlmanac = {};
  const slot = state.coatAlmanac[child.coat] || { unlocked: false, firstDay: null, firstName: null, count: 0 };
  const isNewCoat = !slot.unlocked;
  slot.unlocked = true;
  if (slot.firstDay == null) slot.firstDay = Math.floor((state.t / DAY + 9.2 / 24)) + 1;
  if (!slot.firstName) slot.firstName = child.name;
  slot.count = (slot.count || 0) + 1;
  state.coatAlmanac[child.coat] = slot;

  addNote(
    state,
    'life',
    'sprout',
    'event.birth',
    { parentA: parentA.name, parentB: parentB.name, name: child.name, gen: child.gen },
    callbacks.onEvent
  );

  if (isNewCoat) {
    addNote(
      state,
      'life',
      'almanac',
      'event.almanacUnlock',
      { name: child.name, coatIdx: child.coat },
      callbacks.onEvent
    );
  }
  if (callbacks.onBirth) callbacks.onBirth(child, isNewCoat);
  return child;
}

function replenish(state, key, callbacks) {
  const due = key + 'Due';
  if (state[key] <= 0.001) {
    if (!state[due]) {
      state[key] = 0;
      state[due] = state.t + rand(11, 19);
      addNote(
        state,
        'supplies',
        key === 'food' ? 'wheat' : 'drop',
        key === 'food' ? 'event.foodEmpty' : 'event.waterEmpty',
        {},
        callbacks.onEvent
      );
    } else if (state.t >= state[due]) {
      state[key] = 100;
      state[due] = 0;
      addNote(
        state,
        'supplies',
        key === 'food' ? 'wheat' : 'drop',
        key === 'food' ? 'event.foodCaretaker' : 'event.waterCaretaker',
        {},
        callbacks.onEvent
      );
    }
  }
}

function separateResidents(state, dt) {
  const list = state.residents;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (a.phase !== 'travel' && b.phase !== 'travel') continue;
      const dx = a.x - b.x;
      const dz = a.z - b.z;
      const d = Math.hypot(dx, dz);
      const radius = 0.8 + 0.22 * clamp(Math.min(ageOf(state, a), ageOf(state, b)) / 4, 0, 1);
      if (d >= radius) continue;
      const amount = Math.min(0.19, (radius - d) * Math.min(1, dt * 4));
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      for (const [h, sign] of [
        [a, 1],
        [b, -1]
      ]) {
        if (h.phase !== 'travel') continue;
        const x = h.x + sign * nx * amount;
        const z = h.z + sign * nz * amount;
        if (passable(x, z)) {
          h.x = x;
          h.z = z;
        }
      }
    }
  }
}

export function step(state, dt, callbacks = {}) {
  state.t += dt;
  if (!state.stats) state.stats = { totalTreatsGiven: 0, totalWheelSeconds: 0 };

  if (
    state.pairBoost &&
    (state.t >= state.pairBoost.expiresAt ||
      !state.residents.some((r) => r.id === state.pairBoost.idA) ||
      !state.residents.some((r) => r.id === state.pairBoost.idB))
  ) {
    state.pairBoost = null;
  }

  const dirtRate = 0.042 + state.residents.length * 0.011;
  state.cleanliness = clamp(state.cleanliness - dt * dirtRate, 0, 100);
  const desiredSpots = Math.min(10, Math.floor((100 - state.cleanliness) / 8));
  if (state.soiledSpots.length < desiredSpots) {
    const pt = randomPoint();
    state.soiledSpots.push({
      id: state.nextSpotId++,
      x: pt.x,
      z: pt.z,
      r: rand(0.28, 0.44)
    });
  }

  for (const h of state.residents) {
    const n = h.needs;
    n.food = Math.max(0, n.food - dt * 0.47);
    n.water = Math.max(0, n.water - dt * 0.45);
    n.energy = Math.max(0, n.energy - dt * (h.action === 'wheel' ? 1.35 : 0.34));
    n.social = Math.max(0, n.social - dt * 0.43);

    const comfortTarget =
      ((n.food + n.water + n.energy + n.social) / 4) * 0.68 + state.cleanliness * 0.32;
    n.joy = clamp(mix(n.joy, comfortTarget, 1 - Math.exp(-dt * 0.025)), 0, 100);

    h.anim += dt;
    if (h.phase === 'waiting' && h.action === 'social') {
      if (!state.residents.some((a) => a.id === h.partner && a.partner === h.id)) {
        h.partner = null;
        choose(state, h);
        continue;
      }
    }

    if (h.phase === 'travel') {
      h.travelTime = (h.travelTime || 0) + dt;
      if (h.travelTime > 24) {
        if (h.partner) endPair(state, h);
        startAction(state, h, 'wander');
        continue;
      }
      if (
        h.action === 'social' &&
        !state.residents.some((a) => a.id === h.partner && a.partner === h.id)
      ) {
        finish(state, h, callbacks);
        continue;
      }
      if (h.action === 'treat' && !state.treats.some((tr) => tr.id === h.targetTreatId)) {
        h.targetTreatId = null;
        choose(state, h);
        continue;
      }
      move(state, h, dt, callbacks);
      continue;
    }

    h.timer -= dt;
    h.progress = (h.progress || 0) + dt;

    if (h.phase === 'active') {
      switch (h.action) {
        case 'eat':
        case 'drink': {
          const key = h.action === 'eat' ? 'food' : 'water';
          const portion = key === 'water' ? 0.19 : 0.22;
          const gain = Math.min(dt * (key === 'water' ? 16 : 10), 99 - n[key], state[key] / portion);
          if (gain > 0) {
            n[key] += gain;
            state[key] = Math.max(0, state[key] - gain * portion);
            if (callbacks.onConsumeSupply) callbacks.onConsumeSupply(key, gain * portion);
          }
          if (n[key] > 98 || state[key] < 0.001) h.timer = 0;
          break;
        }
        case 'sleep':
          n.energy = Math.min(100, n.energy + dt * 5);
          if (n.energy > 99) h.timer = 0;
          break;
        case 'social':
          if (
            state.residents.some(
              (a) => a.id === h.partner && a.partner === h.id && Math.hypot(h.x - a.x, h.z - a.z) < 2.26
            )
          ) {
            n.social = Math.min(100, n.social + dt * 7);
            n.joy = clamp(n.joy + dt * 2.2, 0, 100);
          } else {
            h.timer = 0;
          }
          break;
        case 'wheel':
        case 'slide':
        case 'tunnel':
          n.joy = clamp(n.joy + dt * 2.8, 0, 100);
          if (h.action === 'wheel') {
            h.wheelRunSeconds = (h.wheelRunSeconds || 0) + dt;
            state.stats.totalWheelSeconds += dt;
            if (callbacks.onWheelStep) callbacks.onWheelStep(h, dt);
          } else if (h.action === 'slide') {
            const p = slidePath(h.progress / 6.4);
            h.x = p.x;
            h.z = p.z;
            h.ang = p.angle;
          } else if (h.action === 'tunnel') {
            const p = tunnelPath(h.progress / 5.2, h.tunnelDir < 0);
            h.x = p.x;
            h.z = p.z;
            h.ang = p.angle;
          }
          break;
        case 'treat':
          n.joy = clamp(n.joy + dt * 4.2, 0, 100);
          if (!state.treats.some((tr) => tr.id === h.targetTreatId)) h.timer = 0;
          break;
      }
    }

    if (h.timer <= 0) finish(state, h, callbacks);
  }

  separateResidents(state, dt);
  replenish(state, 'food', callbacks);
  replenish(state, 'water', callbacks);
  serveQueue(state);

  if (state.t >= state.nextBirth) {
    if (state.residents.length < CAPACITY && (state.residents.length < 7 || Math.random() < 0.38)) {
      birth(state, callbacks);
    }
    state.nextBirth = state.t + DAY * rand(1.05, 2.1);
  }

  for (let i = state.residents.length - 1; i >= 0; i--) {
    const h = state.residents[i];
    if (ageOf(state, h) < h.life) continue;
    if (state.residents.length <= 3) birth(state, callbacks);

    endPair(state, h);
    releaseTreatClaim(state, h);

    const record = state.lineage.find((item) => item.id === h.id);
    if (record) {
      record.alive = false;
      record.diedAt = state.t;
    }

    state.residents.splice(i, 1);
    state.deaths++;
    addNote(
      state,
      'life',
      'leaf',
      'event.death',
      { name: h.name, age: Math.floor(ageOf(state, h)) },
      callbacks.onEvent
    );
    if (callbacks.onDeath) callbacks.onDeath(h);
    if (callbacks.onResidentRemoved) callbacks.onResidentRemoved(h.id);
  }

  if (state.t >= state.sample) {
    state.hist.push([state.residents.length, state.births, state.deaths]);
    if (state.hist.length > 18) state.hist.shift();
    state.sample = state.t + DAY * 0.2;
  }
}

export function spawnTreat(state, kind, x, z, callbacks = {}) {
  const pt =
    typeof x === 'number' && typeof z === 'number'
      ? safePoint(x, z)
      : safePoint(rand(-2.9, 2.4), rand(-0.6, 2.7));

  if (state.treats.length >= 8) {
    const evictIdx = state.treats.findIndex((t) => !t.claimedBy);
    const removed = state.treats.splice(evictIdx >= 0 ? evictIdx : 0, 1)[0];
    if (removed && callbacks.onTreatEvicted) callbacks.onTreatEvicted(removed);
  }

  const treat = {
    id: state.nextTreatId++,
    kind: kind === 'berry' ? 'berry' : 'seed',
    x: pt.x,
    z: pt.z,
    createdAt: state.t,
    claimedBy: null
  };
  state.treats.push(treat);
  if (!state.stats) state.stats = { totalTreatsGiven: 0, totalWheelSeconds: 0 };
  state.stats.totalTreatsGiven++;

  // Exclude hamsters actively in wheel/sleep/slide/tunnel/treat so none clip through wheel posts.
  const candidates = state.residents
    .filter(
      (h) =>
        !(h.action === 'sleep' && h.phase === 'active') &&
        !(h.action === 'slide' && h.phase === 'active') &&
        !(h.action === 'tunnel' && h.phase === 'active') &&
        !(h.action === 'wheel' && h.phase === 'active') &&
        h.action !== 'treat'
    )
    .sort((a, b) => Math.hypot(a.x - pt.x, a.z - pt.z) - Math.hypot(b.x - pt.x, b.z - pt.z));

  if (candidates.length) {
    startAction(state, candidates[0], 'treat', { treatId: treat.id });
  }

  addNote(
    state,
    'care',
    treat.kind === 'seed' ? 'seed' : 'berry',
    treat.kind === 'seed' ? 'event.playerSeed' : 'event.playerBerry',
    {},
    callbacks.onEvent
  );

  return { treat, responder: candidates[0] || null };
}

export function cleanBedding(state, callbacks = {}) {
  if (state.cleanliness >= 99 && state.soiledSpots.length === 0) {
    return { skipped: true, hadDirt: false, cleanedCount: 0 };
  }
  const cleanedCount = state.soiledSpots.length;
  state.cleanliness = 100;
  state.soiledSpots = [];
  for (const h of state.residents) {
    h.needs.joy = clamp(h.needs.joy + 10, 0, 100);
  }
  addNote(state, 'care', 'broom', 'event.playerClean', {}, callbacks.onEvent);
  return { skipped: false, hadDirt: true, cleanedCount };
}

export function cycleWheelTheme(state, callbacks = {}) {
  const idx = WHEEL_THEME_ORDER.indexOf(state.wheelTheme);
  const next = WHEEL_THEME_ORDER[(idx + 1) % WHEEL_THEME_ORDER.length];
  state.wheelTheme = next;
  addNote(state, 'care', 'palette', 'event.playerWheel', { themeId: next }, callbacks.onEvent);
  return next;
}

export function cycleHabitatTheme(state, callbacks = {}) {
  const idx = HABITAT_THEME_ORDER.indexOf(state.habitatTheme);
  const next = HABITAT_THEME_ORDER[(idx + 1) % HABITAT_THEME_ORDER.length];
  state.habitatTheme = next;
  addNote(state, 'care', 'theme', 'event.playerTheme', { habitatThemeId: next }, callbacks.onEvent);
  return next;
}

export function toggleTunnel(state, callbacks = {}) {
  const next = !state.tunnelInstalled;
  state.tunnelInstalled = next;
  rebuildGrid(next);

  for (const h of state.residents) {
    if (h.action === 'tunnel') {
      Object.assign(h, safePoint(h.x, h.z));
      h.phase = 'idle';
      h.timer = 0.2;
      choose(state, h);
    } else if (h.phase === 'travel' && h.dest) {
      h.route = pathTo(h, h.dest);
    }
  }

  addNote(
    state,
    'care',
    'tunnel',
    next ? 'event.playerTunnelOn' : 'event.playerTunnelOff',
    {},
    callbacks.onEvent
  );
  return next;
}

export function recommendPairing(state, idA, idB, callbacks = {}) {
  const pA = state.residents.find((h) => h.id === idA);
  const pB = state.residents.find((h) => h.id === idB);
  if (!pA || !pB || pA.id === pB.id) return { ok: false };

  state.pairBoost = {
    idA: pA.id,
    idB: pB.id,
    expiresAt: state.t + DAY * 1.5
  };
  if (state.residents.length < CAPACITY) {
    state.nextBirth = Math.min(state.nextBirth, state.t + 14);
  }
  pA.needs.joy = clamp(pA.needs.joy + 8, 0, 100);
  pB.needs.joy = clamp(pB.needs.joy + 8, 0, 100);

  if (
    ['wander', 'groom'].includes(pA.action) &&
    ['wander', 'groom'].includes(pB.action) &&
    !pA.partner &&
    !pB.partner
  ) {
    startAction(state, pA, 'social', { partnerId: pB.id });
  }

  addNote(
    state,
    'life',
    'nest',
    'event.pairGuided',
    { nameA: pA.name, nameB: pB.name },
    callbacks.onEvent
  );
  return { ok: true, pairA: pA.name, pairB: pB.name };
}

export function seedInitialActions(state) {
  const r = state.residents;
  if (r.length < 6) return;
  const pip = r.find((h) => h.name === 'Pip') || r[4];
  const clover = r.find((h) => h.name === 'Clover') || r[2];
  const mochi = r.find((h) => h.name === 'Mochi') || r[5];
  const pebble = r.find((h) => h.name === 'Pebble') || r[0];
  const biscuit = r.find((h) => h.name === 'Biscuit') || r[1];
  const maple = r.find((h) => h.name === 'Maple') || r[3];

  startAction(state, pip, 'eat');
  pip.ang = 0.64;
  pip.needs.food = 34;

  startAction(state, clover, 'wheel');
  arrive(state, clover);
  clover.timer = 15;

  mochi.action = 'groom';
  arrive(state, mochi);
  mochi.timer = 8;
  mochi.ang = 0.28;

  pebble.action = biscuit.action = 'social';
  pebble.partner = biscuit.id;
  biscuit.partner = pebble.id;
  arrive(state, pebble);

  startAction(state, maple, 'drink');
  maple.needs.water = 35;
}
