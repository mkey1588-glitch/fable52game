'use strict';
// Items: what comes out of the mystery crates, and everything they spawn.

const ITEMS = {
  nitro: { name: 'NITRO', model: 'nitro' },
  triple: { name: 'TRIPLE NITRO', model: 'nitro', count: 3 },
  oil: { name: 'OIL SLICK', model: 'oil' },
  ball: { name: 'STEEL BALL', model: 'ball' },
  rocket: { name: 'SEEKER', model: 'rocket' },
  bomb: { name: 'BOMB', model: 'bomb' },
  shield: { name: 'BUBBLE SHIELD', model: 'shield' },
  hyper: { name: 'HYPER STAR', model: 'star' },
  zap: { name: 'STORM', model: 'bolt' },
  meteor: { name: 'METEOR', model: 'meteor' },
};
const ITEM_ORDER = ['nitro', 'triple', 'oil', 'ball', 'rocket', 'bomb', 'shield', 'hyper', 'zap', 'meteor'];
// rows: 1st place .. last place. Leaders get defence, the back of the pack gets the big guns.
const ITEM_ODDS = [
  [10, 0, 35, 20, 0, 10, 25, 0, 0, 0],
  [20, 0, 20, 20, 15, 12, 13, 0, 0, 0],
  [22, 3, 12, 16, 22, 12, 10, 0, 0, 3],
  [22, 8, 8, 12, 24, 10, 8, 2, 1, 5],
  [20, 14, 4, 8, 22, 8, 6, 6, 4, 8],
  [16, 20, 2, 5, 18, 6, 4, 12, 7, 10],
  [12, 24, 0, 3, 14, 4, 3, 18, 10, 12],
  [8, 26, 0, 2, 10, 3, 2, 24, 13, 12],
];

function rollItem(race, kart) {
  const n = race.karts.length;
  const row = n > 1 ? Math.round((kart.place - 1) / (n - 1) * 7) : 0;
  const w = ITEM_ODDS[row].slice();
  if (race.time < 16 || race.bigCd > 0) { w[8] = 0; w[9] = 0; }
  if (race.time < 8) w[7] = 0;
  const type = ITEM_ORDER[race.rng.weighted(w)];
  return { type, count: ITEMS[type].count || 1 };
}

// ids are per race, so a race replays identically from the same seed
function addEnt(race, e) { e.id = race.entId = (race.entId || 0) + 1; e.age = 0; e.dead = false; race.ents.push(e); return e; }

function useItem(race, k) {
  const it = k.item;
  if (!it) return;
  const fx = Math.cos(k.ma), fy = Math.sin(k.ma);
  const back = k.input.back;
  switch (it.type) {
    case 'nitro': case 'triple':
      k.applyBoost(1.5, 1.42);
      break;
    case 'oil':
      addEnt(race, { type: 'oil', x: k.x - fx * 19, y: k.y - fy * 19, z: 0, r: 8.5, life: 45, hazard: true, owner: k, rot: Math.random() * TAU });
      Sfx.at('drop', k.x, k.y);
      break;
    case 'ball': {
      const dir = back ? -1 : 1, sp = back ? 250 : Math.max(k.speed, 140) + 190;
      addEnt(race, { type: 'ball', x: k.x + fx * 17 * dir, y: k.y + fy * 17 * dir, z: 4, vx: fx * sp * dir, vy: fy * sp * dir, r: 6, life: 9, bounces: 0, owner: k, grace: 0.4, idx: k.idx, rot: 0 });
      Sfx.at('throw', k.x, k.y);
      break;
    }
    case 'rocket': {
      const target = race.order[k.place - 2] || null;
      addEnt(race, { type: 'rocket', x: k.x + fx * 16, y: k.y + fy * 16, z: 7, a: k.ma, speed: Math.max(k.speed + 60, 345), r: 7, life: 9, owner: k, target, idx: k.idx, grace: 0.5 });
      Sfx.at('rocket', k.x, k.y);
      break;
    }
    case 'bomb': {
      const sp = back ? -60 : k.speed + 135;
      addEnt(race, { type: 'bomb', x: k.x + fx * (back ? -14 : 12), y: k.y + fy * (back ? -14 : 12), z: 8, vx: fx * sp, vy: fy * sp, vz: back ? 60 : 150, r: 6, fuse: 2.4, landed: false, owner: k, grace: 0.9, rot: 0 });
      Sfx.at('throw', k.x, k.y);
      break;
    }
    case 'shield':
      k.shield = 12;
      Sfx.at('shield', k.x, k.y);
      break;
    case 'hyper':
      k.hyper = 7; k.shrink = 0;
      if (k.isPlayer) Sfx.play('hyper'); else Sfx.at('hyper', k.x, k.y, 0.5);
      break;
    case 'zap':
      race.bigCd = 14;
      race.flash = 0.35;
      Sfx.play('zap', k.isPlayer ? 1 : 0.7);
      for (const o of race.karts) {
        if (o === k || o.place > k.place || o.finished) continue;
        fxLightning(race.ps, o.x, o.y);
        o.hit('zap', k);
      }
      break;
    case 'meteor': {
      race.bigCd = 14;
      let target = race.order[0];
      if (target === k) target = race.order[1] || k;
      addEnt(race, { type: 'meteor', x: target.x, y: target.y, z: 420, t: 0, lockAt: 2.0, hitAt: 3.0, owner: k, target, rot: 0 });
      race.meteorTarget = target;
      if (target.isPlayer || k.isPlayer) Sfx.play('warn');
      break;
    }
  }
  race.onItemUsed(k, it.type);
  it.count--;
  if (it.count <= 0) k.item = null;
}

function explode(race, x, y, radius, owner, big) {
  fxExplosion(race.ps, x, y, 2, big ? 1.7 : 1);
  Sfx.at('explode', x, y, big ? 1.3 : 1);
  const d = Math.hypot(x - Sfx.listener.x, y - Sfx.listener.y);
  race.shake = Math.max(race.shake, (big ? 14 : 8) * clamp(1 - d / 420, 0, 1));
  for (const k of race.karts) {
    const dd = Math.hypot(k.x - x, k.y - y);
    if (dd > radius + KART_R) continue;
    k.hit(dd < radius * 0.62 ? 'blast' : 'spin', owner);
  }
  for (const e of race.ents) {
    if ((e.type === 'oil' || (e.type === 'bomb' && e.landed)) && Math.hypot(e.x - x, e.y - y) < radius) {
      if (e.type === 'bomb') e.fuse = Math.min(e.fuse, 0.12); else e.dead = true;
    }
  }
  addEnt(race, { type: 'scorch', x, y, z: 0, life: 9, r: radius * 0.55 });
}

function updateEnts(race, dt) {
  const t = race.track, ps = race.ps, ents = race.ents;
  for (let i = 0; i < ents.length; i++) {
    const e = ents[i];
    e.age += dt;
    if (e.grace > 0) e.grace -= dt;
    switch (e.type) {
      case 'oil': {
        e.life -= dt;
        if (e.life <= 0) { e.dead = true; break; }
        for (const k of race.karts) {
          if (k.z > 3 || k.rescue > 0) continue;
          const dx = k.x - e.x, dy = k.y - e.y;
          if (dx * dx + dy * dy < (e.r + k.radius * 0.7) ** 2) {
            if (k === e.owner && e.age < 0.8) continue;
            e.dead = true;
            Sfx.at('oil', e.x, e.y);
            fxShards(ps, e.x, e.y, 1, ['#68386c', '#262b44', '#2ce8f5'], 10, 60);
            k.hit('spin', e.owner);
            break;
          }
        }
        break;
      }
      case 'ball': {
        e.life -= dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        e.rot += dt * 9;
        e.idx = t.locate(e.x, e.y, e.idx, 20, 24);
        const lat = t.lateral(e.x, e.y, e.idx), lim = t.hw[e.idx] + 5;
        if (Math.abs(lat) > lim) {
          const s = Math.sign(lat), nx = t.nx[e.idx] * s, ny = t.ny[e.idx] * s;
          const vn = e.vx * nx + e.vy * ny;
          if (vn > 0) {
            e.vx -= 2 * vn * nx; e.vy -= 2 * vn * ny;
            e.bounces++;
            Sfx.at('bounce', e.x, e.y);
            fxShards(ps, e.x, e.y, 3, ['#ffffff', '#c0cbdc'], 5, 60);
          }
        }
        if (e.life <= 0 || e.bounces > 6 || e.x < 10 || e.y < 10 || e.x > t.W - 10 || e.y > t.H - 10) {
          e.dead = true; fxSmoke(ps, e.x, e.y, 4, 5); break;
        }
        for (const k of race.karts) {
          if (k.rescue > 0 || k.z > 12 || (k === e.owner && e.grace > 0)) continue;
          const dx = k.x - e.x, dy = k.y - e.y;
          if (dx * dx + dy * dy < (e.r + k.radius) ** 2) {
            e.dead = true;
            Sfx.at('crash', e.x, e.y);
            fxShards(ps, e.x, e.y, 5, ['#ffffff', '#c0cbdc', '#0099db'], 14, 110);
            if (k.hit('spin', e.owner)) { k.kx += e.vx * 0.25; k.ky += e.vy * 0.25; }
            break;
          }
        }
        break;
      }
      case 'rocket': {
        e.life -= dt;
        e.idx = t.locate(e.x, e.y, e.idx, 8, 26);
        const tg = e.target;
        let ax, ay;
        const live = tg && !tg.finished && tg.rescue <= 0;
        const td = live ? Math.hypot(tg.x - e.x, tg.y - e.y) : 1e9;
        if (live && td < 170) { ax = tg.x + tg.vx * 0.08; ay = tg.y + tg.vy * 0.08; }
        else { const j = mod(e.idx + 10, t.n); ax = t.lx[j]; ay = t.ly[j]; }
        const want = Math.atan2(ay - e.y, ax - e.x);
        const diff = angDiff(want, e.a), maxTurn = (td < 170 ? 6.5 : 5) * dt;
        e.a += clamp(diff, -maxTurn, maxTurn);
        e.x += Math.cos(e.a) * e.speed * dt; e.y += Math.sin(e.a) * e.speed * dt;
        if (Math.random() < 0.8) fxFlame(ps, e.x - Math.cos(e.a) * 8, e.y - Math.sin(e.a) * 8, e.z, -Math.cos(e.a) * 60, -Math.sin(e.a) * 60);
        if (Math.random() < 0.3) fxSmoke(ps, e.x, e.y, e.z, 1);
        let boom = e.life <= 0;
        for (const k of race.karts) {
          if (k.rescue > 0 || (k === e.owner && e.grace > 0) || (k === e.owner && live)) continue;
          const dx = k.x - e.x, dy = k.y - e.y;
          if (dx * dx + dy * dy < (e.r + k.radius) ** 2 && k.z < 16) { boom = true; break; }
        }
        if (boom) { e.dead = true; explode(race, e.x, e.y, 30, e.owner, false); }
        break;
      }
      case 'bomb': {
        e.rot += dt * 5;
        if (!e.landed) {
          e.vz -= GRAVITY * dt;
          e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
          if (e.z <= 0) {
            e.z = 0;
            if (e.vz < -120) { e.vz = -e.vz * 0.35; e.vx *= 0.5; e.vy *= 0.5; Sfx.at('bounce', e.x, e.y, 0.6); }
            else { e.landed = true; e.hazard = true; e.vx *= 0.3; e.vy *= 0.3; }
          }
        } else {
          e.x += e.vx * dt; e.y += e.vy * dt;
          const f = Math.exp(-4 * dt); e.vx *= f; e.vy *= f;
          e.fuse -= dt;
          if (Math.random() < 0.5) fxSparkle(ps, e.x, e.y, 12, ['#ffffff', '#fee761', '#f77622'], 1, 1);
        }
        let boom = e.landed && e.fuse <= 0;
        if (!boom) {
          for (const k of race.karts) {
            if (k.rescue > 0 || (k === e.owner && e.grace > 0)) continue;
            const dx = k.x - e.x, dy = k.y - e.y;
            if (dx * dx + dy * dy < (e.landed ? 21 * 21 : 12 * 12) && Math.abs(k.z - e.z) < 14) { boom = true; break; }
          }
        }
        if (boom) { e.dead = true; explode(race, e.x, e.y, 48, e.owner, false); }
        break;
      }
      case 'meteor': {
        e.t += dt; e.rot += dt * 4;
        const tg = e.target;
        if (e.t < e.lockAt && tg) {
          // aim where the target will be at impact if it keeps this pace, following the road
          const lead = (e.hitAt - e.t) * 0.92;
          const j = mod(tg.idx + Math.round(Math.max(0, tg.speed) * lead / t.ds), t.n);
          const [px, py] = t.pos(j, clamp(tg.lat, -t.hw[j], t.hw[j]));
          e.x = damp(e.x, px, 10, dt); e.y = damp(e.y, py, 10, dt);
        }
        const u = clamp(e.t / e.hitAt, 0, 1);
        e.z = 420 * (1 - u * u);
        if (e.t > 0.6) for (let q = 0; q < 2; q++) fxFlame(ps, e.x + rnd(-5, 5), e.y + rnd(-5, 5), e.z + 8, rnd(-20, 20), rnd(-20, 20));
        if (e.t >= e.hitAt) {
          e.dead = true;
          if (race.meteorTarget === tg) race.meteorTarget = null;
          explode(race, e.x, e.y, 62, e.owner, true);
          race.flash = Math.max(race.flash, 0.2);
        }
        break;
      }
      case 'scorch':
        e.life -= dt;
        if (e.life <= 0) e.dead = true;
        break;
    }
  }
  for (let i = ents.length - 1; i >= 0; i--) if (ents[i].dead) ents.splice(i, 1);
}
