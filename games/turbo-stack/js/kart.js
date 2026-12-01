'use strict';
// Kart physics. Arcade, with a little real slide in it: you steer the nose
// (head), and the direction of travel (ma) swings round to follow. On tarmac
// that happens almost at once. In a drift it lags, so the kart slides through
// the corner with its nose tucked in, and steering opens or closes the arc.

const KART_R = 8.5;
const GRAVITY = 560;
const DRIFT_T = [0.7, 1.7, 2.9];          // charge needed for spark levels 1..3
const TURBO_T = [0, 0.6, 1.05, 1.65];     // mini-turbo length per level
const DRIFT_GRIP = 5.5;                   // how fast travel follows the nose while drifting, 1/s
const DRIFT_SETTLE = 0.25;                // a slide has to settle before it starts charging

function kartStats(cls) {
  const c = KART_CLASSES[cls];
  const turn = 1.86 + c.handling * 0.085;  // nose turn rate at low speed, rad/s
  return {
    top: 204 + c.speed * 4,
    accel: 108 + c.accel * 17,
    turn,
    // A drift with the stick centred follows a typical bend (about 300px radius at speed).
    // Steering into it tightens to hairpin radius; steering out straightens it and then some,
    // so an over-cooked slide can always be caught without letting go.
    driftMid: turn * 0.33, driftIn: turn * 0.37, driftOut: turn * 0.45,
    grip: 10 + c.handling * 0.6,
    weight: 0.6 + c.weight * 0.2,
    offroad: cls === 'bruiser' ? 0.7 : cls === 'pod' ? 0.6 : 0.55,
  };
}

class Kart {
  constructor(race, racer, index) {
    this.race = race; this.racer = racer; this.index = index;
    this.model = 'kart:' + racer.id;
    this.stats = kartStats(racer.cls);
    this.isPlayer = false; this.ai = null;
    this.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, back: false };
    this.x = 0; this.y = 0; this.z = 0; this.vz = 0;
    this.ma = 0; this.head = 0; this.face = 0; this.speed = 0; this.kx = 0; this.ky = 0;
    this.yaw = 0; this.lean = 0; this.roll = 0; this.pitch = 0; this.recover = 0; this.driftArm = 0; this.driftT = 0;
    this.idx = 0; this.prog = 0; this.lap = -1; this.lat = 0; this.place = index + 1;
    this.finished = false; this.finishTime = 0; this.lapTimes = []; this.lapStart = 0; this.bestLap = Infinity;
    this.item = null; this.roulette = 0; this.rouletteAge = 0; this.itemPrev = false;
    this.driftDir = 0; this.driftCharge = 0; this.driftLevel = 0; this.driftPrev = false;
    this.hopping = false; this.air = 0; this.ramped = false;
    this.boost = 0; this.boostMul = 1;
    this.spin = 0; this.spinMax = 1; this.spinTurns = 0; this.spinDir = 1;
    this.invuln = 0; this.shield = 0; this.hyper = 0; this.shrink = 0; this.stall = 0;
    this.rescue = 0; this.rescueDone = false;
    this.surf = SURF.ROAD; this.paceMul = 1; this.draftT = 0; this.drafting = false;
    this.wrongT = 0; this.wrongWay = false; this.offT = 0;
    this.padCd = 0; this.revT = 0; this.fxT = 0; this.squash = 0; this.hitFlash = 0;
    this.skid = null; this.bob = Math.random() * 10;
    this.hits = 0; this.hitsDealt = 0; this.rescues = 0; this.progF = 0;
  }

  placeAt(slot) {
    const N = this.race.track.n;
    this.x = slot.x; this.y = slot.y; this.ma = this.head = this.face = slot.ang;
    this.idx = slot.idx; this.prog = this.progF = slot.idx - N;
  }

  get vx() { return Math.cos(this.ma) * this.speed + this.kx; }
  get vy() { return Math.sin(this.ma) * this.speed + this.ky; }
  get slip() { return angDiff(this.head, this.ma); }
  get scale() { return this.shrink > 0 ? lerp(1, 0.62, clamp(Math.min(this.shrink, 5 - this.shrink) * 4, 0, 1)) : 1; }
  get radius() { return KART_R * this.scale; }
  get lapShown() { return clamp(this.lap + 1, 1, this.race.laps); }

  applyBoost(time, mul) {
    if (this.boost <= 0) this.boostMul = mul; else this.boostMul = Math.max(this.boostMul, mul);
    this.boost = Math.max(this.boost, time);
    if (this.isPlayer) Sfx.play('boost');
  }

  endDrift(release) {
    if (release && this.driftLevel > 0) {
      this.applyBoost(TURBO_T[this.driftLevel], 1.3);
      fxRing(this.race.ps, this.x, this.y, FX_COL.spark[this.driftLevel], 60, 0.25);
    }
    // coming out of a slide the nose swings back to the direction of travel, not the other way round
    if (this.driftDir) this.recover = 0.3;
    this.driftDir = 0; this.driftCharge = 0; this.driftLevel = 0; this.skid = null;
  }

  // kind: 'spin' | 'blast' | 'zap'. Returns true when the kart was actually affected.
  hit(kind, by) {
    if (this.rescue > 0 || this.hyper > 0 || this.invuln > 0) return false;
    const ps = this.race.ps;
    if (this.shield > 0) {
      this.shield = 0; this.invuln = 0.9;
      fxShards(ps, this.x, this.y, 6, ['#ffffff', '#9ae6ff', '#47c8ff'], 18, 120);
      Sfx.at('pop', this.x, this.y);
      return false;
    }
    this.endDrift(false);
    this.boost = 0; this.hopping = false; this.ramped = false;
    this.spinDir = Math.random() < 0.5 ? -1 : 1;
    if (kind === 'blast') {
      this.spin = this.spinMax = 1.5; this.spinTurns = 3;
      this.vz = 175; this.z = Math.max(this.z, 0.1); this.speed *= 0.25;
    } else if (kind === 'zap') {
      this.spin = this.spinMax = 0.7; this.spinTurns = 1; this.shrink = 5; this.speed *= 0.6;
    } else {
      this.spin = this.spinMax = 1.0; this.spinTurns = 2; this.speed *= 0.8;
    }
    this.invuln = this.spin + 1.1;
    this.hitFlash = 0.25;
    this.hits++;
    if (by && by !== this) by.hitsDealt++;
    if (this.isPlayer) { this.race.shake = Math.max(this.race.shake, kind === 'blast' ? 9 : 5); Sfx.play('spin'); }
    else Sfx.at('spin', this.x, this.y, 0.6);
    this.race.onHit(this, by, kind);
    return true;
  }

  startRescue() {
    if (this.rescue > 0) return;
    this.rescue = 1.35; this.rescueDone = false; this.rescues++;
    this.endDrift(false);
    this.boost = 0; this.speed = 0; this.kx = 0; this.ky = 0; this.spin = 0; this.hopping = false; this.ramped = false;
    if (this.isPlayer) Sfx.play('rescue');
  }

  updateRescue(dt) {
    this.rescue -= dt;
    if (!this.rescueDone && this.rescue < 0.95) {
      this.rescueDone = true;
      const trk = this.race.track, i = this.idx;
      this.x = trk.x[i]; this.y = trk.y[i]; this.ma = this.head = this.face = trk.ang[i]; this.lean = 0;
      this.z = 60; this.vz = 0; this.lat = 0; this.surf = SURF.ROAD;
    }
    if (this.rescueDone && this.z > 0) {
      this.vz -= GRAVITY * dt; this.z += this.vz * dt;
      if (this.z <= 0) {
        this.z = 0; this.vz = 0; this.squash = 1;
        fxDust(this.race.ps, this.x, this.y, FX_COL.smoke, 8, 40);
        Sfx.at('land', this.x, this.y);
      }
    }
    if (this.rescue <= 0) { this.rescue = 0; this.invuln = 1.2; this.offT = 0; this.wrongT = 0; }
  }

  land() {
    this.hopping = false;
    if (this.ramped) {
      this.ramped = false;
      this.applyBoost(0.8, 1.3);
      fxRing(this.race.ps, this.x, this.y, ['#ffffff', '#9ff3ff', '#2ce8f5'], 70, 0.3);
    }
    if (this.air > 0.3) {
      this.squash = 1;
      fxDust(this.race.ps, this.x, this.y, this.race.dust, 6, 36);
      if (this.isPlayer) { Sfx.play('land'); this.race.shake = Math.max(this.race.shake, 2.5); }
    }
  }

  update(dt) {
    const race = this.race, trk = race.track, st = this.stats, inp = this.input;
    if (this.rescue > 0) { this.updateRescue(dt); return; }
    const live = race.state === 'racing' || race.state === 'finished';

    this.boost = Math.max(0, this.boost - dt);
    if (this.boost <= 0) this.boostMul = 1;
    this.invuln = Math.max(0, this.invuln - dt);
    this.shield = Math.max(0, this.shield - dt);
    this.hyper = Math.max(0, this.hyper - dt);
    this.shrink = Math.max(0, this.shrink - dt);
    this.stall = Math.max(0, this.stall - dt);
    this.padCd = Math.max(0, this.padCd - dt);
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.squash = damp(this.squash, 0, 12, dt);
    this.bob += dt;

    const onGround = this.z <= 0;
    if (onGround) this.surf = trk.surfAt(this.x | 0, this.y | 0);
    const surf = this.surf;

    if (race.state === 'countdown') this.revT = inp.throttle > 0.5 ? this.revT + dt : 0;

    let top = st.top * this.paceMul;
    if (this.shrink > 0) top *= 0.72;
    if (this.hyper > 0) top *= 1.2;
    if (this.drafting) top *= 1.06;
    if (this.finished) top *= 0.82;
    let surfMul = 1, accelMul = 1, turnMul = 1, gripMul = 1;
    if (onGround) {
      if (surf === SURF.ROUGH) { surfMul = st.offroad; accelMul = 0.7; gripMul = 0.7; }
      else if (surf === SURF.SHOULDER) surfMul = 0.9;
      else if (surf === SURF.ICE) { turnMul = 0.92; accelMul = 0.6; gripMul = 0.24; }
    }
    if (this.hyper > 0) surfMul = Math.max(surfMul, 0.92);
    const boosting = this.boost > 0;
    if (boosting) { top *= this.boostMul; surfMul = 1; }
    const maxSpd = top * surfMul;

    const ctrl = live && this.spin <= 0 && this.stall <= 0;
    const thr = ctrl ? inp.throttle : 0, brk = ctrl ? inp.brake : 0;
    const steer = ctrl ? clamp(inp.steer, -1, 1) : 0;

    // ---- speed
    if (this.spin > 0) {
      this.speed *= Math.exp(-2.4 * dt);
    } else if (onGround) {
      if (boosting && this.speed < maxSpd) {
        this.speed = Math.min(maxSpd, this.speed + 640 * dt);
      } else if (thr > 0 && this.speed < maxSpd) {
        const r = Math.max(0, this.speed) / maxSpd;
        this.speed = Math.min(maxSpd, this.speed + st.accel * accelMul * thr * (1.15 - r) * dt);
      }
      if (this.speed > maxSpd) this.speed = Math.max(maxSpd, this.speed - (surfMul < 0.95 ? 330 : 120) * dt);
      if (brk > 0) {
        if (this.speed > 4) this.speed -= 340 * dt;
        else if (thr <= 0) this.speed = Math.max(-72, this.speed - 170 * dt);
      } else if (thr <= 0) {
        const dec = (46 + Math.abs(this.speed) * 0.5) * dt;
        this.speed = Math.abs(this.speed) <= dec ? 0 : this.speed - Math.sign(this.speed) * dec;
      }
    }
    const ratio = Math.abs(this.speed) / st.top;

    // ---- hop and drift
    const dp = ctrl && inp.drift;
    if (dp && !this.driftPrev) {
      this.driftArm = 0.6;
      if (onGround && !this.driftDir && this.speed > 30) {
        this.vz = 64; this.z = 0.01; this.hopping = true;
        if (this.isPlayer) Sfx.play('hop');
      }
    }
    this.driftPrev = dp;
    this.driftArm = dp ? Math.max(0, this.driftArm - dt) : 0;
    if (this.driftDir && (!dp || ratio < 0.36)) this.endDrift(!dp);
    // the slide starts the moment drift is held with some steering on: no waiting for the hop to land
    if (dp && !this.driftDir && this.driftArm > 0 && Math.abs(steer) > 0.3 && ratio > 0.42 && (onGround || this.hopping)) {
      this.driftDir = Math.sign(steer); this.driftCharge = 0; this.driftLevel = 0; this.recover = 0; this.driftT = 0;
    }

    // ---- steering: turn the nose, then let the direction of travel catch up
    let yaw, grip;
    if (this.driftDir) {
      const sIn = steer * this.driftDir;                       // +1 steering into the slide, -1 out of it
      const rate = st.driftMid + (sIn > 0 ? st.driftIn : st.driftOut) * sIn;
      yaw = rate * turnMul * this.driftDir;
      grip = DRIFT_GRIP * gripMul;
      // Tighter slides charge faster, and nothing charges until the slide has settled,
      // so wiggling down a straight for free boosts is not worth it.
      this.driftT += dt;
      if (this.driftT > DRIFT_SETTLE && surf !== SURF.ROUGH) {
        this.driftCharge += dt * clamp(0.2 + 0.8 * rate / st.driftMid, 0.2, 1.7) * (boosting ? 0.5 : 1);
      }
      const lvl = this.driftCharge >= DRIFT_T[2] ? 3 : this.driftCharge >= DRIFT_T[1] ? 2 : this.driftCharge >= DRIFT_T[0] ? 1 : 0;
      if (lvl > this.driftLevel) {
        this.driftLevel = lvl;
        if (this.isPlayer) Sfx.play('spark' + lvl);
        fxShards(race.ps, this.x, this.y, 3, FX_COL.spark[lvl], 8, 70);
      }
    } else {
      const lowF = clamp(Math.abs(this.speed) / 42, 0, 1);
      const highF = lerp(1, 0.64, smoothstep(0.35, 1, ratio));
      const air = (onGround || this.hopping) ? 1 : 0.4;
      yaw = steer * st.turn * turnMul * lowF * highF * air * (this.speed < 0 ? -1 : 1);
      grip = st.grip * gripMul;
    }
    if (!onGround && !this.hopping) grip = 0;                  // off a ramp you keep flying the way you were going
    this.head += yaw * dt;
    this.yaw = yaw;
    const slip = angDiff(this.head, this.ma);
    if (this.recover > 0) {
      this.recover -= dt;
      const fix = slip * (1 - Math.exp(-10 * dt));
      this.ma += fix * 0.2; this.head -= fix * 0.8;
    } else {
      this.ma += slip * (1 - Math.exp(-grip * dt));
      // sliding sideways without meaning to (ice, mostly) scrubs speed
      if (onGround && !this.driftDir && Math.abs(slip) > 0.22) this.speed *= Math.exp(-(Math.abs(slip) - 0.22) * 1.1 * dt);
    }

    // cosmetic: nose tucked a touch further into a drift, body roll and squat
    this.lean = damp(this.lean, this.driftDir * 0.21, 9, dt);
    this.roll = damp(this.roll, clamp(yaw / 1.4, -1.6, 1.6) * Math.min(1, ratio), 8, dt);
    this.pitch = damp(this.pitch, boosting ? 1 : (brk > 0 && this.speed > 40) ? -0.9 : (thr > 0 && ratio < 0.45) ? 0.45 : 0, 7, dt);
    let spinA = 0;
    if (this.spin > 0) {
      this.spin -= dt;
      const u = 1 - Math.max(0, this.spin) / this.spinMax;
      spinA = this.spinDir * TAU * this.spinTurns * (1 - (1 - u) * (1 - u));
    }
    this.face = this.head + this.lean + spinA;

    // ---- move
    this.x += (Math.cos(this.ma) * this.speed + this.kx) * dt;
    this.y += (Math.sin(this.ma) * this.speed + this.ky) * dt;
    const kd = Math.exp(-4.5 * dt);
    this.kx *= kd; this.ky *= kd;
    if (this.z > 0 || this.vz > 0) {
      this.air += dt;
      this.vz -= GRAVITY * dt; this.z += this.vz * dt;
      if (this.z <= 0) { this.z = 0; this.vz = 0; this.land(); this.air = 0; }
    }
    this.x = clamp(this.x, 26, trk.W - 26);
    this.y = clamp(this.y, 26, trk.H - 26);

    this.trackProgress(dt);
    if (this.z <= 0 && trk.surfAt(this.x | 0, this.y | 0) === SURF.WATER) {
      fxSplash(race.ps, this.x, this.y);
      Sfx.at('splash', this.x, this.y);
      this.startRescue();
    } else if (this.offT > 3.5 || trk.edgeDist(this.x | 0, this.y | 0) > 290) {
      this.startRescue();
    }

    this.fxT += dt;
    if (this.fxT >= 1 / 60) { this.fxT = 0; this.emitFx(boosting, onGround, surf, ratio); }
  }

  trackProgress(dt) {
    const race = this.race, trk = race.track, N = trk.n;
    let ni = trk.locate(this.x, this.y, this.idx, 14, 26);
    const dx = this.x - trk.x[ni], dy = this.y - trk.y[ni];
    let far = dx * dx + dy * dy > (trk.hw[ni] + 46) * (trk.hw[ni] + 46);
    if (far) {
      // off the road: maybe we cut across to a later stretch
      const nj = trk.locate(this.x, this.y, this.idx + 100, 86, 90);
      const ex = this.x - trk.x[nj], ey = this.y - trk.y[nj];
      if (ex * ex + ey * ey < (trk.hw[nj] + 8) * (trk.hw[nj] + 8)) { ni = nj; far = false; }
    }
    let d = ni - this.idx;
    if (d > N / 2) d -= N; else if (d < -N / 2) d += N;
    this.idx = ni; this.prog += d;
    this.progF = this.prog + ((this.x - trk.x[ni]) * trk.tx[ni] + (this.y - trk.y[ni]) * trk.ty[ni]) / trk.ds;
    this.lat = trk.lateral(this.x, this.y, ni);
    this.offT = far ? this.offT + dt : 0;

    const fwd = Math.cos(this.ma) * trk.tx[ni] + Math.sin(this.ma) * trk.ty[ni];
    if (fwd < -0.3 && this.speed > 25) this.wrongT += dt; else this.wrongT = Math.max(0, this.wrongT - dt * 2);
    this.wrongWay = this.wrongT > 0.9;

    const lap = Math.floor(this.prog / N);
    if (lap > this.lap && race.state !== 'intro' && race.state !== 'countdown') {
      this.lap = lap;
      if (lap >= 1) {
        const lt = race.time - this.lapStart;
        this.lapTimes.push(lt);
        this.bestLap = Math.min(this.bestLap, lt);
        this.lapStart = race.time;
        if (lap >= race.laps && !this.finished) {
          this.finished = true; this.finishTime = race.time;
          race.onFinish(this);
        } else {
          race.onLap(this, lap);
        }
      }
    }
  }

  emitFx(boosting, onGround, surf, ratio) {
    const race = this.race, ps = race.ps;
    const fx = Math.cos(this.face), fy = Math.sin(this.face);
    const rx = this.x - fx * 9, ry = this.y - fy * 9;
    const wlx = rx + fy * 6.5, wly = ry - fx * 6.5, wrx = rx - fy * 6.5, wry = ry + fx * 6.5;
    const tvx = Math.cos(this.ma) * this.speed, tvy = Math.sin(this.ma) * this.speed;
    const sliding = this.driftDir || (Math.abs(this.slip) > 0.2 && ratio > 0.35);
    if (sliding && onGround) {
      if (this.driftLevel > 0) {
        fxSparks(ps, wlx, wly, this.driftLevel, -tvx * 0.25, -tvy * 0.25);
        fxSparks(ps, wrx, wry, this.driftLevel, -tvx * 0.25, -tvy * 0.25);
      } else if (Math.random() < 0.5) {
        fxDust(ps, Math.random() < 0.5 ? wlx : wrx, Math.random() < 0.5 ? wly : wry, ['#ffffff', '#c0cbdc', '#8b9bb4'], 1, 12);
      }
      if (surf !== SURF.ROUGH && surf !== SURF.WATER) {
        if (this.skid) {
          race.addSkid(this.skid[0], this.skid[1], wlx, wly);
          race.addSkid(this.skid[2], this.skid[3], wrx, wry);
        }
        this.skid = [wlx, wly, wrx, wry];
      } else this.skid = null;
    } else this.skid = null;
    if (boosting) {
      const cols = this.boostMul > 1.36 ? FX_COL.fire : FX_COL.boost;
      fxFlame(ps, rx, ry, 4 + this.z, -tvx * 0.3, -tvy * 0.3, cols);
      fxFlame(ps, rx, ry, 4 + this.z, -tvx * 0.3, -tvy * 0.3, cols);
    }
    if (onGround && surf === SURF.ROUGH && Math.abs(this.speed) > 45 && Math.random() < 0.6) {
      fxDust(ps, Math.random() < 0.5 ? wlx : wrx, Math.random() < 0.5 ? wly : wry, race.dust, 1, 16);
    }
    if (onGround && surf === SURF.ICE && ratio > 0.3 && Math.random() < 0.3) fxSparkle(ps, rx, ry, 1, ['#ffffff', '#b4e2f8'], 1, 6);
    if (this.hyper > 0 && Math.random() < 0.7) {
      fxSparkle(ps, this.x, this.y, 4 + this.z, [cssCol(hslCol(Math.random(), 1, 0.65)), '#ffffff'], 1, 11);
    }
    if (this.drafting && Math.random() < 0.5) {
      ps.add({ x: this.x + fx * 12 + rnd(-8, 8), y: this.y + fy * 12 + rnd(-8, 8), z: rnd(3, 12), vx: -tvx * 0.5, vy: -tvy * 0.5, life: 0.2, size: 1.5, cols: ['#ffffff', '#c0cbdc'], add: true });
    }
    if (race.state === 'countdown' && this.revT > 0 && Math.random() < 0.35) fxSmoke(ps, rx, ry, 3, 1);
    if (this.stall > 0 && Math.random() < 0.5) fxSmoke(ps, rx, ry, 4, 1);
  }
}
