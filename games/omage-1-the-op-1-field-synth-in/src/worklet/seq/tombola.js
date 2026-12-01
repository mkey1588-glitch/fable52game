// Tombola sequencer: up to 16 notes bounce inside a rotating polygon drum; a wall hit plays the note.
//
// The physics runs here, on the audio thread, in fixed sub-steps of 64 frames, so a hit is timed to
// 1.5 ms and does not depend on the display. Units: drum radius = 1, y points down, seconds.
// Walls are thin segments that rotate about the centre; a ball bounces off a wall relative to the
// wall's own speed, so the turning drum throws the notes around. Balls also push each other (silent).
// Notes that leave through an opening are gone.
// Commands: turn {d}   manual mode: turn the drum d detents by hand;  clear
// Data: { notes: [midi note, ...] }      view: { a: drum angle, b: [x, y, ...], h: hit bits, k: frame, m: manual }
import { Noise } from '../dsp/util.js';
import { tombolaSides, tombolaOpen } from '../../shared/defs/seq-tombola.js';

const MAXB = 16, MAXW = 8, SUB = 64;
const RAD = 0.07;                 // ball radius
const FRICTION = 0.0005;         // part of the sliding speed a contact takes away
const GATE_S = 0.11, COOL_S = 0.06;
const TAU = Math.PI * 2;
const TURN = TAU / 48;            // manual mode: one detent
const OUT_X = 3.6, OUT_Y = 1.75;  // beyond this a ball has left the picture

export default class TombolaSeq {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.bx = new Float64Array(MAXB); this.by = new Float64Array(MAXB);
    this.vx = new Float64Array(MAXB); this.vy = new Float64Array(MAXB);
    this.note = new Int16Array(MAXB); this.vel = new Float32Array(MAXB);
    this.gate = new Int32Array(MAXB); this.cool = new Int32Array(MAXB);
    this.count = 0; this.hits = 0;
    this.wax = new Float64Array(MAXW); this.way = new Float64Array(MAXW);
    this.wex = new Float64Array(MAXW); this.wey = new Float64Array(MAXW); this.winv = new Float64Array(MAXW);
    this.sides = 0; this.cd = 1; this.sd = 0; this.open = 0;
    this.angle = 0; this.om = 0; this.target = 0; this.manual = false;
    this.acc = 0; this.noise = new Noise(0x51ed270b);
    this.vmax = 6; this.minHit = 0.7; this.vref = 0.26;
    this.gateN = Math.max(1, Math.round((GATE_S * sr) / SUB)); this.coolN = Math.max(1, Math.round((COOL_S * sr) / SUB));
    this._view = { a: 0, b: [], h: 0, k: 0, m: 0 };
  }

  setData(data) {
    const a = data && Array.isArray(data.notes) ? data.notes : [];
    let same = true, c = 0;
    for (let i = 0; i < a.length && c < MAXB; i++) {
      if (!Number.isInteger(a[i]) || a[i] < 0 || a[i] > 127) continue;
      if (c >= this.count || this.note[c] !== a[i]) same = false;
      c++;
    }
    if (same && c === this.count) return;      // the notes that are already bouncing: leave them alone
    this.count = 0;
    for (let i = 0; i < a.length && this.count < MAXB; i++) {
      if (!Number.isInteger(a[i]) || a[i] < 0 || a[i] > 127) continue;
      const k = this.count++;
      this.bx[k] = ((k % 4) - 1.5) * 0.17; this.by[k] = (((k / 4) | 0) - 1.5) * 0.17;
      this.vx[k] = 0; this.vy[k] = 0; this.note[k] = a[i]; this.vel[k] = 0.8; this.gate[k] = 0; this.cool[k] = 0;
    }
  }

  getData() {
    const notes = [];
    for (let i = 0; i < this.count; i++) notes.push(this.note[i]);
    return { notes };
  }

  /** Note off, unless another ball is still sounding the same note. */
  _off(i, out, off) {
    const n = this.note[i];
    for (let j = 0; j < this.count; j++) if (j !== i && this.note[j] === n && this.gate[j] > 0) return;
    out.noteOff(n, off);
  }

  _remove(i, out) {
    if (this.gate[i] > 0) { this.gate[i] = 0; this._off(i, out, 0); }
    const c = this.count - 1;
    for (let j = i; j < c; j++) {
      this.bx[j] = this.bx[j + 1]; this.by[j] = this.by[j + 1]; this.vx[j] = this.vx[j + 1]; this.vy[j] = this.vy[j + 1];
      this.note[j] = this.note[j + 1]; this.vel[j] = this.vel[j + 1]; this.gate[j] = this.gate[j + 1]; this.cool[j] = this.cool[j + 1];
    }
    this.count = c; this.dirty = true;
  }

  keyDown(note, vel, out) {
    if (this.count >= MAXB) this._remove(0, out);          // full: the oldest note makes room
    const k = this.count++, z = this.noise;
    this.bx[k] = z.next() * 0.12; this.by[k] = -0.08 + z.next() * 0.08;
    this.vx[k] = z.next() * 0.4; this.vy[k] = 0;
    this.note[k] = note; this.vel[k] = vel > 0 ? vel : 0.8; this.gate[k] = 0; this.cool[k] = 0;
    this.dirty = true;
  }

  keyUp() {}

  process(n, p, clk, out) {
    const dt = SUB / this.sr;
    const sides = tombolaSides(p.shape);
    if (sides !== this.sides) { this.sides = sides; const d = TAU / sides; this.cd = Math.cos(d); this.sd = Math.sin(d); }
    this.open = tombolaOpen(p.shape);
    const h = p.heavy > 0 ? (p.heavy < 99 ? p.heavy / 99 : 1) : 0, bn = p.bounce > 0 ? (p.bounce < 99 ? p.bounce / 99 : 1) : 0;
    const g = 1.5 * Math.pow(30, h), e = 0.3 + 0.7 * bn;
    // speeds scale with the square root of gravity: the limit, the slowest impact that sounds and
    // the impact of a fall through the drum (full velocity)
    const sg = Math.sqrt(g);
    this.vmax = Math.min(12, 2.2 * sg); this.minHit = 0.2 * sg; this.vref = 1 / (1.35 * sg);
    const manual = p.manual >= 0.5;
    if (manual && !this.manual) this.target = this.angle;
    this.manual = manual;
    const omT = manual ? 0 : (p.speed || 0) * (clk.bpm / 60) * (TAU / 32);
    this.acc += n;
    let off = 0;
    while (this.acc >= SUB) {
      this.acc -= SUB;
      this._step(dt, g, e, omT, off < n ? off : n - 1, out);
      off += SUB;
    }
  }

  _step(dt, g, e, omT, off, out) {
    // drum rotation: automatic, or towards the hand-set angle
    let om = this.om;
    if (this.manual) { om = (this.target - this.angle) * 14; if (om > 8) om = 8; else if (om < -8) om = -8; }
    else om += (omT - om) * Math.min(1, dt * 10);
    this.om = om;
    let a = this.angle + om * dt;
    if (a >= TAU) { a -= TAU; this.target -= TAU; } else if (a < 0) { a += TAU; this.target += TAU; }
    this.angle = a;

    // walls: each side shrunk around its middle by the opening
    const N = this.sides, keep = 1 - this.open, cd = this.cd, sd = this.sd;
    const wax = this.wax, way = this.way, wex = this.wex, wey = this.wey, winv = this.winv;
    let px = Math.cos(a - Math.PI / 2), py = Math.sin(a - Math.PI / 2);
    for (let w = 0; w < N; w++) {
      const qx = px * cd - py * sd, qy = px * sd + py * cd, mx = (px + qx) * 0.5, my = (py + qy) * 0.5;
      const ex = (qx - px) * keep, ey = (qy - py) * keep;
      wax[w] = mx - ex * 0.5; way[w] = my - ey * 0.5; wex[w] = ex; wey[w] = ey; winv[w] = 1 / (ex * ex + ey * ey);
      px = qx; py = qy;
    }

    const bx = this.bx, by = this.by, vx = this.vx, vy = this.vy, gate = this.gate, cool = this.cool;
    const vmax = this.vmax, minHit = this.minHit, eBall = 0.5 + 0.5 * e;
    for (let i = this.count - 1; i >= 0; i--) {
      let x = bx[i], y = by[i], u = vx[i], v = vy[i] + g * dt;
      x += u * dt; y += v * dt;
      let hit = 0;
      for (let w = 0; w < N; w++) {
        let t = ((x - wax[w]) * wex[w] + (y - way[w]) * wey[w]) * winv[w];
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const cx = wax[w] + t * wex[w], cy = way[w] + t * wey[w];
        let nx = x - cx, ny = y - cy;
        const d2 = nx * nx + ny * ny;
        if (d2 >= RAD * RAD) continue;
        const d = Math.sqrt(d2);
        if (d > 1e-9) { nx /= d; ny /= d; } else { const l = Math.sqrt(cx * cx + cy * cy) || 1; nx = -cx / l; ny = -cy / l; }
        // bounce relative to the moving wall
        const wu = -om * cy, wv = om * cx;
        const ru = u - wu, rv = v - wv, vn = ru * nx + rv * ny;
        if (vn < 0) {
          const vt = (rv * nx - ru * ny) * (1 - FRICTION);
          u = -ny * vt - nx * vn * e + wu; v = nx * vt - ny * vn * e + wv;
          if (-vn > hit) hit = -vn;
        }
        x = cx + nx * RAD; y = cy + ny * RAD;
      }
      const s2 = u * u + v * v;
      if (s2 > vmax * vmax) { const k = vmax / Math.sqrt(s2); u *= k; v *= k; }
      bx[i] = x; by[i] = y; vx[i] = u; vy[i] = v;

      if (gate[i] > 0 && --gate[i] === 0) this._off(i, out, off);
      if (cool[i] > 0) cool[i]--;
      if (hit > minHit && cool[i] === 0) {
        if (gate[i] > 0) out.noteOff(this.note[i], off);
        const hn = hit * this.vref;
        let vel = this.vel[i] * (0.4 + 0.7 * (hn < 1 ? hn : 1));
        if (vel > 1) vel = 1;
        out.noteOn(this.note[i], vel, off);
        gate[i] = this.gateN; cool[i] = this.coolN; this.hits |= 1 << i;
      }
      if (!(x > -OUT_X && x < OUT_X && y < OUT_Y && y > -40)) this._remove(i, out);
    }

    // balls push each other apart
    const c = this.count, D = RAD * 2;
    for (let i = 0; i < c; i++) {
      for (let j = i + 1; j < c; j++) {
        let nx = bx[j] - bx[i], ny = by[j] - by[i];
        const d2 = nx * nx + ny * ny;
        if (d2 >= D * D) continue;
        const d = Math.sqrt(d2);
        if (d > 1e-9) { nx /= d; ny /= d; } else { nx = 1; ny = 0; }
        const push = (D - d) * 0.5;
        bx[i] -= nx * push; by[i] -= ny * push; bx[j] += nx * push; by[j] += ny * push;
        const rn = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny;
        if (rn < 0) {
          const k = -(1 + eBall) * rn * 0.5;
          vx[i] -= nx * k; vy[i] -= ny * k; vx[j] += nx * k; vy[j] += ny * k;
        }
      }
    }
  }

  command(name, m, out) {
    if (name === 'turn') {
      if (!this.manual) { this.target = this.angle; this.manual = true; }
      this.target += (m.d | 0) * TURN;
    } else if (name === 'clear') {
      while (this.count > 0) this._remove(this.count - 1, out);
    }
  }

  view() {
    const v = this._view, b = v.b, c = this.count;
    if (b.length !== c * 2) b.length = c * 2;
    for (let i = 0; i < c; i++) { b[i * 2] = Math.round(this.bx[i] * 1000) / 1000; b[i * 2 + 1] = Math.round(this.by[i] * 1000) / 1000; }
    v.a = Math.round(this.angle * 1000) / 1000; v.h = this.hits; this.hits = 0;
    v.k = (v.k + 1) & 0xffff; v.m = this.manual ? 1 : 0;
    return v;
  }

  stop(out) {
    for (let i = 0; i < this.count; i++) if (this.gate[i] > 0) { this.gate[i] = 0; out.noteOff(this.note[i]); }
  }
}
