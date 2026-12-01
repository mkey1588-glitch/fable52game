'use strict';
// CPU drivers. They produce the same inputs a player does and drive the same
// physics: pure pursuit along the racing line, drift through real corners for
// mini-turbos, dodge hazards, and pick their moment for each item.

const DIFFICULTY = [
  { id: 'easy', label: 'EASY', pace: 0.9, drift: 0, iq: 0.25, start: 0, wobble: 0.5, slow: 0.05, fast: 0.07, notice: 0.4 },
  { id: 'normal', label: 'NORMAL', pace: 0.955, drift: 0.6, iq: 0.6, start: 0.35, wobble: 0.3, slow: 0.045, fast: 0.055, notice: 0.7 },
  { id: 'hard', label: 'HARD', pace: 1.0, drift: 1, iq: 0.9, start: 0.8, wobble: 0.14, slow: 0.04, fast: 0.045, notice: 0.92 },
  { id: 'brutal', label: 'BRUTAL', pace: 1.035, drift: 1, iq: 1, start: 1, wobble: 0.06, slow: 0.01, fast: 0.04, notice: 1 },
];

class AIDriver {
  constructor(kart, diff, rng) {
    this.kart = kart; this.diff = diff; this.rng = rng;
    this.bias = 0; this.biasGoal = 0; this.biasT = 0;
    this.avoid = 0;
    this.driftDir = 0; this.driftT = 0; this.driftCd = 0;
    this.itemT = 0; this.itemDelay = 1;
    this.stuckT = 0;
    this.pace = 1 + rng.range(-0.012, 0.012);
    this.lane = rng.range(-1, 1) * 9;
    this.startBoost = rng.chance(diff.start);
  }

  think(dt) {
    const k = this.kart, race = k.race, t = race.track, N = t.n, inp = k.input, d = this.diff;
    inp.throttle = 1; inp.brake = 0; inp.item = false; inp.back = false; inp.drift = false; inp.steer = 0;
    if (race.state === 'countdown') {
      // hold the gas for a start boost only in the last moments
      inp.throttle = (this.startBoost && race.countdown < 0.42) ? 1 : 0;
      return;
    }
    if (race.state !== 'racing' && race.state !== 'finished') { inp.throttle = 0; return; }
    const v = Math.max(0, k.speed), st = k.stats;
    const onGround = k.z <= 0;

    // ---- where to aim
    this.biasT -= dt;
    if (this.biasT <= 0) { this.biasT = this.rng.range(1.5, 4); this.biasGoal = this.rng.range(-1, 1) * d.wobble; }
    this.bias = damp(this.bias, this.biasGoal, 1.5, dt);
    const look = 36 + v * 0.3;
    const j = mod(k.idx + Math.round(look / t.ds), N);
    const curveN = Math.min(1, Math.abs(t.lk[j]) * 240);
    this.avoid = damp(this.avoid, this.scanAhead(v), 7, dt);
    let lat = t.lineOff[j] + this.lane + this.bias * (t.hw[j] - 26) * (1 - curveN * 0.85) + this.avoid;
    lat = clamp(lat, -(t.hw[j] - 13), t.hw[j] - 13);
    let ax = t.x[j] + t.nx[j] * lat, ay = t.y[j] + t.ny[j] * lat;
    // empty-handed: line up a crate nobody else is about to take
    if (!k.item && k.roulette <= 0 && !k.finished) {
      const lookN = Math.round(look / t.ds);
      for (const row of t.boxRows) {
        const dist = mod(row.idx - k.idx, N);
        if (dist < 2 || dist > 48) continue;
        let best = -1, bc = 1e9;
        for (const bi of row.boxes) {
          if (race.boxes[bi].t > 0.5) continue;
          const c = Math.abs(t.boxes[bi].lat - k.lat) + 40 * hash2(k.index, bi, k.lap + 5);
          if (c < bc) { bc = c; best = bi; }
        }
        if (best < 0) continue;
        if (dist <= lookN + 2) { ax = t.boxes[best].x; ay = t.boxes[best].y; }
        else { const bl = t.boxes[best].lat; ax = t.x[j] + t.nx[j] * bl; ay = t.y[j] + t.ny[j] * bl; }
      }
    }
    // a boost pad close to our line is worth a small detour
    if (d.iq >= 0.6 && k.boost <= 0 && !k.driftDir) {
      for (const pad of t.pads) {
        const dist = mod(pad.idx - k.idx, N);
        if (dist < 3 || dist > 40) continue;
        const pl = t.lateral(pad.x, pad.y, pad.idx);
        if (Math.abs(pl - k.lat) < 34) { ax = pad.x; ay = pad.y; }
      }
    }
    // steer on where the kart is about to be heading: travel swings toward the nose
    const err = angDiff(Math.atan2(ay - k.y, ax - k.x), k.ma + k.slip * (k.driftDir ? 0.5 : 0.75));

    // ---- drifting
    this.driftCd -= dt;
    const far = t.turnAhead(k.idx + 3, 52), near = t.turnAhead(k.idx + 2, 10);
    if (!this.driftDir && this.driftCd <= 0 && d.drift > 0 && onGround && !k.hopping && k.spin <= 0 &&
        v > st.top * 0.62 && k.surf !== SURF.ICE &&
        Math.abs(far) > 0.5 && Math.abs(near) > 0.04 && Math.sign(near) === Math.sign(far)) {
      if (this.rng.chance(d.drift)) { this.driftDir = Math.sign(far); this.driftT = 0; }
      else this.driftCd = 2.5;
    }
    if (this.driftDir) {
      this.driftT += dt;
      inp.drift = true;
      const dir = this.driftDir;
      if (k.driftDir) {
        const want = clamp(err * 3.2, -2.8, 2.8);            // turn rate the line needs
        const more = want * dir - st.driftMid;               // tighter (+) or wider (-) than a neutral slide
        inp.steer = clamp(more / (more > 0 ? st.driftIn : st.driftOut), -1, 1) * dir;
        const rem = t.turnAhead(k.idx + 2, 14) * dir;
        if (rem < 0.06 || err * dir < -0.5 || (k.driftLevel >= 3 && rem < 0.3)) { this.driftDir = 0; inp.drift = false; this.driftCd = 0.25; }
      } else {
        inp.steer = dir;
        if (!k.hopping && this.driftT > 0.15) { this.driftDir = 0; inp.drift = false; this.driftCd = 0.6; }
      }
    } else {
      inp.steer = clamp(err * 2.9, -1, 1);
    }

    // ---- speed for the corner ahead
    let kmax = 0;
    const scan = Math.round((24 + v * 0.55) / t.ds);
    for (let q = 1; q <= scan; q += 2) { const c = Math.abs(t.lk[mod(k.idx + q, N)]); if (c > kmax) kmax = c; }
    const drifty = d.drift >= 1 || k.driftDir !== 0;
    const cap = (drifty ? (st.driftMid + st.driftIn) * 1.05 : st.turn * 0.62) * (k.surf === SURF.ICE ? 0.6 : 1);
    const vSafe = cap / Math.max(kmax, 1e-4);
    if (v > vSafe * 1.12) { inp.throttle = 0; inp.brake = 1; }
    else if (v > vSafe) inp.throttle = 0;
    if (Math.abs(err) > 1.2 && v > 90) { inp.throttle = 0.3; }

    // a locked meteor lands where we would be: sharp CPUs lift off and let it fall short
    if (race.meteorTarget === k && d.iq >= 0.9 && k.boost <= 0) {
      for (const e of race.ents) if (e.type === 'meteor' && e.target === k && e.t >= e.lockAt) { inp.throttle = 0; inp.brake = 1; }
    }

    // ---- stuck? ask for a tow
    if (race.state === 'racing' && k.spin <= 0 && k.stall <= 0 && v < 14) this.stuckT += dt; else this.stuckT = 0;
    if (this.stuckT > 2.4) { this.stuckT = 0; k.startRescue(); }

    this.thinkItem(dt, v, err);
  }

  // Lateral nudge (px) to pass slower karts and miss hazards.
  scanAhead(v) {
    const k = this.kart, race = k.race;
    const fx = Math.cos(k.ma), fy = Math.sin(k.ma);
    let av = 0;
    for (const o of race.karts) {
      if (o === k || o.rescue > 0) continue;
      const dx = o.x - k.x, dy = o.y - k.y, f = dx * fx + dy * fy;
      const l = -dx * fy + dy * fx;
      // rubbing doors: ease apart
      if (f > -16 && f <= 4 && Math.abs(l) < 21) { av += (l >= 0 ? -1 : 1) * (21 - Math.abs(l)) * 0.7; continue; }
      if (f < 4 || f > 84) continue;
      if (Math.abs(l) > 18) continue;
      if (o.speed > v - 4 && o.spin <= 0) continue;
      av += (l >= 0 ? -1 : 1) * (1 - f / 84) * 24;
    }
    for (const h of race.ents) {
      if (!h.hazard) continue;
      const dx = h.x - k.x, dy = h.y - k.y, f = dx * fx + dy * fy;
      if (f < 2 || f > 130) continue;
      const l = -dx * fy + dy * fx;
      if (Math.abs(l) > 15) continue;
      if (hash2(h.id, k.index, 91) > this.diff.notice) continue;
      av += (l >= 0 ? -1 : 1) * (1 - f / 130) * 30;
    }
    return clamp(av, -34, 34);
  }

  thinkItem(dt, v, err) {
    const k = this.kart, race = k.race, t = race.track, inp = k.input, d = this.diff;
    if (k.finished) return;
    if (!k.item || k.roulette > 0) { this.itemT = 0; this.itemDelay = this.rng.range(0.3, 1.2) + (1 - d.iq) * this.rng.range(1, 4); return; }
    this.itemT += dt;
    if (this.itemT < this.itemDelay || k.spin > 0 || k.rescue > 0) return;
    const smart = d.iq > 0.5, late = this.itemT - this.itemDelay;
    const type = k.item.type;
    const straight = Math.abs(t.turnAhead(k.idx, 28)) < 0.22;
    const fx = Math.cos(k.ma), fy = Math.sin(k.ma);
    // nearest rival in front / behind, in the kart's frame
    let ahead = null, aheadF = 1e9, behind = null, behindF = 1e9;
    for (const o of race.karts) {
      if (o === k || o.rescue > 0) continue;
      const dx = o.x - k.x, dy = o.y - k.y, f = dx * fx + dy * fy, l = Math.abs(-dx * fy + dy * fx);
      if (f > 0 && f < aheadF && l < 34) { ahead = { o, f, l }; aheadF = f; }
      if (f < 0 && -f < behindF && l < 30) { behind = { o, f: -f, l }; behindF = -f; }
    }
    let use = false, back = false;
    switch (type) {
      case 'nitro': case 'triple':
        use = k.boost <= 0 && k.z <= 0 && ((straight && Math.abs(err) < 0.25) || k.surf === SURF.ROUGH || !smart);
        if (race.meteorTarget === k && smart) use = true;
        break;
      case 'rocket':
        use = k.place > 1 && (!smart || late > 4 || this.gapToNext() < 150);
        if (k.place === 1) use = late > 6;
        break;
      case 'ball':
        if (ahead && ahead.f < 230 && ahead.l < 11) use = true;
        else if (smart && behind && behind.f < 150 && behind.l < 10) { use = true; back = true; }
        else if (late > 7 && straight) use = true;
        break;
      case 'oil':
        if (behind && behind.f < 110) use = true;
        else if (late > (smart ? 5 : 1.5)) use = true;
        break;
      case 'bomb':
        if (ahead && ahead.f > 70 && ahead.f < 190) use = true;
        else if (smart && behind && behind.f < 70) { use = true; back = true; }
        else if (late > 7) use = true;
        break;
      case 'shield':
        use = !smart || late > 5 || race.threatTo(k);
        break;
      case 'hyper':
        use = true;
        break;
      case 'zap': case 'meteor':
        use = k.place > 1 || late > 8;
        break;
    }
    if (use) { inp.item = true; inp.back = back; this.itemT = 0; this.itemDelay = this.rng.range(0.4, 1) + (1 - d.iq) * this.rng.range(0.5, 2); }
  }

  gapToNext() {
    const k = this.kart, race = k.race;
    const o = race.order[k.place - 2];
    return o ? (o.prog - k.prog) : 1e9;
  }
}
