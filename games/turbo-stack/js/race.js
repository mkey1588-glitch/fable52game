'use strict';
// One race: karts, crates, hazards, collisions, standings. DOM-free.

class Race {
  constructor(track, opts = {}) {
    this.track = track;
    this.laps = opts.laps || 3;
    this.diffIndex = opts.difficulty === undefined ? 2 : opts.difficulty;
    this.diff = DIFFICULTY[this.diffIndex];
    this.rng = new RNG(opts.seed || 12345);
    this.demo = !!opts.demo;
    this.dust = THEMES[track.theme].dust.map(cssCol);
    this.karts = [];
    this.player = null;
    const grid = opts.grid || RACERS.map(r => r.id);
    grid.forEach((id, slot) => {
      const racer = RACERS.find(r => r.id === id);
      const k = new Kart(this, racer, slot);
      k.placeAt(track.slots[slot]);
      if (id === opts.player && !this.demo) { k.isPlayer = true; this.player = k; }
      else k.ai = new AIDriver(k, this.diff, new RNG(this.rng.int(1, 1e9)));
      this.karts.push(k);
    });
    this.order = this.karts.slice();
    this.ents = [];
    this.ps = new Particles();
    this.skids = []; this.skidI = 0;
    this.boxes = track.boxes.map((b, i) => ({ x: b.x, y: b.y, t: 0, phase: i * 0.9 }));
    this.dyn = track.dyn.map(d => ({ m: d.m, x: d.x, y: d.y, hx: d.x, hy: d.y, z: 0, vx: 0, vy: 0, vz: 0, a: 0, va: 0, rest: true, t: 0 }));
    this.state = 'intro'; this.stateT = 0; this.introLen = opts.intro === undefined ? 3.6 : opts.intro;
    this.time = 0; this.clock = 0; this.countdown = 3; this.beeps = 4;
    this.shake = 0; this.flash = 0; this.bigCd = 0; this.meteorTarget = null;
    this.banner = null; this.finishers = 0; this.feed = [];
    this.tickT = 0;
  }

  setState(s) {
    this.state = s; this.stateT = 0;
    if (s === 'countdown') { this.countdown = 3; this.beeps = 4; }
  }

  say(text, color, t = 1.8) { this.banner = { text, color: color || '#ffffff', t, max: t }; }
  note(text, color) { this.feed.push({ text, color: color || '#ffffff', t: 3 }); if (this.feed.length > 3) this.feed.shift(); }

  update(dt) {
    this.stateT += dt; this.clock += dt;
    this.shake = Math.max(0, this.shake - dt * 24);
    this.flash = Math.max(0, this.flash - dt);
    this.bigCd = Math.max(0, this.bigCd - dt);
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
    for (let i = this.feed.length - 1; i >= 0; i--) { this.feed[i].t -= dt; if (this.feed[i].t <= 0) this.feed.splice(i, 1); }

    if (this.state === 'intro') {
      if (this.stateT >= this.introLen) this.setState('countdown');
    } else if (this.state === 'countdown') {
      const b = Math.ceil(this.countdown);
      if (b < this.beeps && b > 0) { this.beeps = b; Sfx.play('beep'); }
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.setState('racing');
        Sfx.play('go');
        for (const k of this.karts) {
          if (k.revT > 0.03 && k.revT < 0.5) { k.applyBoost(1.0, 1.36); k.speed = k.stats.top * 0.5; if (k.isPlayer) this.note('ROCKET START!', '#fee761'); }
          else if (k.revT > 1.7) { k.stall = 0.75; if (k.isPlayer) this.note('ENGINE FLOODED', '#f6757a'); }
        }
      }
    } else {
      this.time += dt;
    }

    for (const k of this.karts) if (k.ai) k.ai.think(dt);
    for (const k of this.karts) this.itemButton(k, dt);
    for (const k of this.karts) k.update(dt);
    this.collide(dt);
    updateEnts(this, dt);
    this.updateDyn(dt);
    this.rank();
    this.rubberBand(dt);
    for (const b of this.boxes) if (b.t > 0) { b.t -= dt; if (b.t <= 0) { b.t = 0; fxSparkle(this.ps, b.x, b.y, 6, ['#ffffff', '#fee761', '#ff6ad5'], 6, 6); } }
    this.ps.update(dt);
  }

  itemButton(k, dt) {
    const pressed = k.input.item && !k.itemPrev;
    k.itemPrev = k.input.item;
    if (k.roulette > 0) {
      k.roulette -= dt; k.rouletteAge += dt;
      if (k.isPlayer) { this.tickT -= dt; if (this.tickT <= 0) { this.tickT = 0.08; Sfx.play('tick'); } }
      if (k.roulette <= 0 || (pressed && k.rouletteAge > 0.45)) {
        k.roulette = 0;
        k.item = rollItem(this, k);
        if (k.isPlayer) Sfx.play('item');
      }
    } else if (pressed && k.item && this.state === 'racing' && !k.finished && k.spin <= 0 && k.rescue <= 0) {
      useItem(this, k);
    }
  }

  collide(dt) {
    const ks = this.karts, t = this.track, ps = this.ps;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = ks[i], b = ks[j];
      if (a.rescue > 0 || b.rescue > 0) continue;
      const cdx = b.x - a.x, cdy = b.y - a.y;
      if (cdx * cdx + cdy * cdy > 1600 || Math.abs(a.z - b.z) > 9) continue;
      // karts are longer than wide: two circles each, resolve the deepest overlap
      const la = 6.5 * a.scale, lb = 6.5 * b.scale, rs = 7.6 * (a.scale + b.scale);
      const ax = Math.cos(a.head) * la, ay = Math.sin(a.head) * la, bx = Math.cos(b.head) * lb, by = Math.sin(b.head) * lb;
      let best = rs * rs, dx = 0, dy = 0;
      for (let ia = -1; ia <= 1; ia += 2) for (let ib = -1; ib <= 1; ib += 2) {
        const qx = cdx + bx * ib - ax * ia, qy = cdy + by * ib - ay * ia, q2 = qx * qx + qy * qy;
        if (q2 < best) { best = q2; dx = qx; dy = qy; }
      }
      if (best >= rs * rs) continue;
      const d = Math.sqrt(best) || 0.01, nx = dx / d, ny = dy / d, pen = rs - d;
      const wa = a.stats.weight * (a.hyper > 0 ? 3 : 1) * (a.shrink > 0 ? 0.4 : 1);
      const wb = b.stats.weight * (b.hyper > 0 ? 3 : 1) * (b.shrink > 0 ? 0.4 : 1);
      const fa = wb / (wa + wb), fb = wa / (wa + wb);
      a.x -= nx * pen * fa; a.y -= ny * pen * fa; b.x += nx * pen * fb; b.y += ny * pen * fb;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const imp = -rel * 0.9;
        this.shove(a, -nx * imp * fa, -ny * imp * fa);
        this.shove(b, nx * imp * fb, ny * imp * fb);
        if (imp > 26) {
          Sfx.at('bump', a.x, a.y, clamp(imp / 130, 0.3, 1));
          fxShards(ps, a.x + nx * a.radius, a.y + ny * a.radius, 5, ['#ffffff', '#fee761'], 5, 70);
          if (a.isPlayer || b.isPlayer) this.shake = Math.max(this.shake, 2);
        }
      }
      if (a.hyper > 0 && b.hyper <= 0) b.hit('spin', a);
      else if (b.hyper > 0 && a.hyper <= 0) a.hit('spin', b);
    }

    for (const k of ks) {
      if (k.rescue > 0) continue;
      const ccx = clamp((k.x / CELL) | 0, 0, t.cols - 1), ccy = clamp((k.y / CELL) | 0, 0, t.rows - 1);
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const cx = ccx + ox, cy = ccy + oy;
        if (cx < 0 || cy < 0 || cx >= t.cols || cy >= t.rows) continue;
        for (const p of t.cells[cy * t.cols + cx]) {
          if (!p.r || k.z > p.h) continue;
          const dx = k.x - p.x, dy = k.y - p.y, rs = p.r + k.radius, d2 = dx * dx + dy * dy;
          if (d2 >= rs * rs) continue;
          const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d;
          k.x = p.x + nx * rs; k.y = p.y + ny * rs;
          const vn = k.vx * nx + k.vy * ny;
          if (vn >= 0) continue;
          const head = -(Math.cos(k.ma) * nx + Math.sin(k.ma) * ny) * Math.sign(k.speed || 1);
          if (head > 0.5 && Math.abs(k.speed) > 60) {
            k.speed *= 0.3; k.kx += nx * 75; k.ky += ny * 75;
            k.endDrift(false);
            fxShards(ps, k.x - nx * k.radius, k.y - ny * k.radius, 5, ['#ffffff', '#c0cbdc'], 8, 80);
            if (k.isPlayer) { Sfx.play('crash'); this.shake = Math.max(this.shake, 5); } else Sfx.at('crash', k.x, k.y, 0.5);
          } else {
            k.speed *= Math.exp(-2.2 * dt);
            k.kx -= nx * vn * 0.4; k.ky -= ny * vn * 0.4;
          }
        }
      }
      if (k.z <= 0) {
        for (const p of t.pads) {
          if (k.padCd > 0) break;
          const dx = k.x - p.x, dy = k.y - p.y, ca = Math.cos(p.ang), sa = Math.sin(p.ang);
          if (Math.abs(dx * ca + dy * sa) < p.hl + 5 && Math.abs(-dx * sa + dy * ca) < p.hwid + 4) {
            k.applyBoost(1.15, 1.36); k.padCd = 0.6;
            if (k.isPlayer) Sfx.play('pad');
            fxRing(ps, k.x, k.y, ['#ffffff', '#fee761', '#f77622'], 70, 0.3);
          }
        }
        for (const p of t.ramps) {
          const dx = k.x - p.x, dy = k.y - p.y, ca = Math.cos(p.ang), sa = Math.sin(p.ang);
          if (Math.abs(dx * ca + dy * sa) < p.hl + 3 && Math.abs(-dx * sa + dy * ca) < p.hwid + 3 && k.speed > 85 && !k.ramped) {
            if (k.driftDir) k.endDrift(true);
            k.vz = 150 + k.speed * 0.1; k.z = 0.01; k.ramped = true; k.hopping = false;
            if (k.isPlayer) Sfx.play('jump');
          }
        }
      }
      for (const b of this.boxes) {
        if (b.t > 0) continue;
        const dx = k.x - b.x, dy = k.y - b.y;
        if (dx * dx + dy * dy < (k.radius + 9) * (k.radius + 9) && k.z < 16) {
          b.t = 2.2;
          fxShards(ps, b.x, b.y, 8, ['#ffffff', '#fee761', '#ff6ad5', '#f77622'], 16, 120);
          if (k.isPlayer) Sfx.play('box'); else Sfx.at('box', b.x, b.y, 0.5);
          if (!k.item && k.roulette <= 0 && !k.finished) { k.roulette = k.isPlayer ? 1.7 : 1.1; k.rouletteAge = 0; }
        }
      }
      for (const c of this.dyn) {
        if (c.z > 8) continue;
        const dx = c.x - k.x, dy = c.y - k.y;
        if (dx * dx + dy * dy < (k.radius + 4) * (k.radius + 4) && k.z < 8) {
          if (c.rest || c.t > 0.2) Sfx.at('cone', c.x, c.y);
          c.vx = k.vx * 0.9 + rnd(-40, 40); c.vy = k.vy * 0.9 + rnd(-40, 40);
          c.vz = 100 + Math.abs(k.speed) * 0.35; c.z = Math.max(c.z, 0.1);
          c.va = rnd(-16, 16); c.rest = false; c.t = 0;
          k.speed *= 0.985;
        }
      }
    }

    // slipstream
    for (const k of ks) {
      let dr = false;
      if (this.state === 'racing' && k.z <= 0 && k.speed > k.stats.top * 0.7) {
        const fx = Math.cos(k.ma), fy = Math.sin(k.ma);
        for (const o of ks) {
          if (o === k || o.speed < 120 || o.rescue > 0) continue;
          const dx = o.x - k.x, dy = o.y - k.y, f = dx * fx + dy * fy;
          if (f < 22 || f > 125) continue;
          if (Math.abs(-dx * fy + dy * fx) < 11 + f * 0.05) { dr = true; break; }
        }
      }
      k.draftT = dr ? Math.min(2, k.draftT + dt) : Math.max(0, k.draftT - dt * 2.5);
      const was = k.drafting;
      k.drafting = k.draftT > 0.9;
      if (k.drafting && !was && k.isPlayer) Sfx.play('draft');
    }
  }

  // Split a sideways shove into the kart's own speed and a decaying knock.
  shove(k, ix, iy) {
    const hx = Math.cos(k.ma), hy = Math.sin(k.ma);
    let along = (ix * hx + iy * hy) * 0.35;
    // rear-ending someone should cost a little speed, not all of it
    if (along < 0) along = Math.max(along, -Math.abs(k.speed) * 0.1);
    k.speed += along;
    k.kx += ix - hx * along; k.ky += iy - hy * along;
  }

  updateDyn(dt) {
    for (const c of this.dyn) {
      if (c.rest) {
        if (c.x !== c.hx || c.y !== c.hy) {
          c.t += dt;
          if (c.t > 9) { c.x = c.hx; c.y = c.hy; c.a = 0; c.t = 0; fxSmoke(this.ps, c.x, c.y, 3, 4); }
        }
        continue;
      }
      c.t += dt;
      c.vz -= GRAVITY * dt;
      c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.va * dt;
      c.x = clamp(c.x, 10, this.track.W - 10); c.y = clamp(c.y, 10, this.track.H - 10);
      if (c.z <= 0) {
        c.z = 0;
        if (c.vz < -70) { c.vz = -c.vz * 0.4; c.vx *= 0.6; c.vy *= 0.6; c.va *= 0.6; }
        else { c.rest = true; c.vx = c.vy = c.vz = 0; c.t = 0; }
      }
    }
  }

  rank() {
    this.order.sort((a, b) => {
      if (a.finished || b.finished) return (a.finished ? a.finishTime : 1e9) - (b.finished ? b.finishTime : 1e9);
      return b.progF - a.progF;
    });
    for (let i = 0; i < this.order.length; i++) this.order[i].place = i + 1;
  }

  rubberBand(dt) {
    const p = this.player, d = this.diff;
    for (const k of this.karts) {
      if (!k.ai || k.isPlayer) { k.paceMul = 1; continue; }
      let rb = 1;
      if (p && !p.finished) {
        const gap = (k.progF - p.progF) * this.track.ds;
        rb = 1 - d.slow * smoothstep(120, 900, gap) + d.fast * smoothstep(120, 900, -gap);
      }
      k.paceMul = damp(k.paceMul, d.pace * k.ai.pace * rb, 2, dt);
    }
  }

  threatTo(k) {
    if (this.meteorTarget === k) return true;
    for (const e of this.ents) {
      if (e.type === 'rocket' && e.target === k && Math.hypot(e.x - k.x, e.y - k.y) < 280) return true;
      if (e.type === 'ball' && e.owner !== k && Math.hypot(e.x - k.x, e.y - k.y) < 90) return true;
    }
    return false;
  }

  addSkid(x0, y0, x1, y1) {
    const s = { x0, y0, x1, y1, t: this.clock };
    if (this.skids.length < 700) this.skids.push(s);
    else { this.skids[this.skidI] = s; this.skidI = (this.skidI + 1) % 700; }
  }

  onLap(k, lap) {
    if (!k.isPlayer) return;
    if (lap === this.laps - 1) { this.say('FINAL LAP!', '#fee761', 2.4); Sfx.play('final'); this.finalLap = true; }
    else { this.say('LAP ' + (lap + 1), '#ffffff', 1.6); Sfx.play('lap'); }
  }

  onFinish(k) {
    this.finishers++;
    if (k.isPlayer) {
      this.rank();
      this.setState('finished');
      Sfx.play(k.place <= 3 ? 'finish' : 'lose');
      k.ai = new AIDriver(k, DIFFICULTY[1], new RNG(99));
      k.item = null; k.roulette = 0;
    } else if (this.demo && this.finishers >= 3 && this.state === 'racing') {
      this.setState('finished');
    }
  }

  onHit(victim, by, kind) {
    if (!by || by === victim) return;
    if (victim.isPlayer) this.note(by.racer.name + ' GOT YOU!', '#f6757a');
    else if (by.isPlayer) this.note('YOU HIT ' + victim.racer.name + '!', '#63c74d');
  }

  onItemUsed(k, type) {
    if (type === 'zap' && !k.isPlayer && this.player && this.player.place < k.place) this.note(k.racer.name + ' CALLED A STORM', '#fee761');
    if (type === 'meteor' && this.player && this.meteorTarget === this.player) this.note('METEOR INCOMING!', '#f77622');
  }

  // Standings with a time for everyone; unfinished karts get an estimate.
  results() {
    this.rank();
    const total = this.laps * this.track.n;
    return this.order.map((k, i) => ({
      kart: k, racer: k.racer, place: i + 1, isPlayer: k.isPlayer,
      time: k.finished ? k.finishTime : this.time + Math.max(0, total - k.progF) * this.track.ds / (k.stats.top * 0.88),
      best: k.bestLap, finished: k.finished,
    }));
  }
}
