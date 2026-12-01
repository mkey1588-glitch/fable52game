// String screen. Sixteen strings hang from a rail and run to a bridge on the floor grid. They hang
// slack or pull straight with tension (blue marker on the first string) and move the way the exciter
// drives them: pluck kink, noise, or the travelling corner of a bowed string. Left: decay ruler
// (ochre). In front of the bridge: two dots that part with detune (gray). Right: impulse bar with
// the exciter zones (orange). Held notes pluck their own string, at once when a key goes down, and it
// rings down with the sound. Turned values glide; the strings in an encoder's colour shiver as it turns.
import { impulseName, ringSeconds, IMPULSES } from '../../shared/defs/engine-string.js';

const N = 16, M = 10, H = 4, PI = Math.PI, TAU = PI * 2;
const TX = 84, TDX = 7.2, TY = 18;              // rail
const BX = 158, BDX = 7.4, BY = 140, BDY = 2;   // bridge
const NX = 0.86, NY = -0.52;                    // direction the strings swing in
const RUL_X0 = 48, RUL_X1 = 62, RUL_TOP = 24, RUL_BOT = 128, TICKS = 24;
const BAR_X = 306, BAR_TOP = 16, BAR_BOT = 76;

const amp = new Float32Array(N), wgt = new Float32Array(H);
let prev = 0, lastT = 0, cols = null, hitAt = -Infinity;
// frame values read by point()
let fSlack = 0.5, fFold = 0.5, fPluck = 1, fNoise = 0, fBow = 0, fSize = 4, fF0 = 3, fT = 0, fFrame = 0, qx = 0, qy = 0;

const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const lin = (x, a, b) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a));
const position = (u) => (u < 0.3 ? 0.4 - 0.9667 * u : u < 0.48 ? 0.11 : u < 0.6 ? 0.11 + (u - 0.48) * 1.1667 : u < 0.74 ? 0.25 : 0.15 - (u - 0.74) * 0.3);
function hash(n) {
  n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13;
  n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
  return (n & 0xffff) / 32768 - 1;
}

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

// point at s (0 = rail, 1 = bridge) on string i swinging with amplitude a -> qx, qy
function point(i, s, a) {
  const tx = TX + i * TDX, bx = BX + i * BDX, by = BY - i * BDY;
  const mx = (tx + bx) * 0.5, my = (TY + by) * 0.5;
  const cx = mx + (tx + 3 - mx) * fSlack, cy = my + (TY + 0.42 * (by - TY) - my) * fSlack;
  const r = 1 - s;
  qx = r * r * tx + 2 * s * r * cx + s * s * bx;
  qy = r * r * TY + 2 * s * r * cy + s * s * by;
  if (s <= 0 || s >= 1) return;
  // a slack string lies in folds; they pull out as it tightens
  let d = fFold * Math.sin(PI * s) * (1.5 * Math.sin(s * 11 + i * 0.33) + 0.9 * Math.sin(s * 23 - i * 0.21));
  qx += NX * d; qy += NY * d;
  if (a < 0.004) return;
  d = 0;
  if (fPluck > 0) {
    let v = 0;
    for (let h = 0; h < H; h++) v += wgt[h] * Math.sin(PI * (h + 1) * s) * Math.cos(TAU * fF0 * (h + 1) * (1 + 0.03 * h) * fT + i * 2.4);
    d += fPluck * 1.6 * v;
  }
  if (fNoise > 0) d += fNoise * 0.55 * Math.sin(PI * s) * hash(i * 131 + Math.round(s * 97) * 17 + fFrame * 1013);
  if (fBow > 0) {
    // bowed string: two straight pieces meeting at a corner that runs up and down the string
    let ph = fF0 * 0.7 * fT + i * 0.382; ph -= Math.floor(ph);
    const up = ph < 0.5, xc = up ? 2 * ph : 2 - 2 * ph;
    const tri = s < xc ? s / (xc > 1e-3 ? xc : 1e-3) : (1 - s) / (1 - xc > 1e-3 ? 1 - xc : 1e-3);
    d += fBow * (up ? 1.1 : -1.1) * 4 * xc * (1 - xc) * tri;
  }
  d *= a * fSize;
  qx += NX * d; qy += NY * d;
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, x = g.ctx, tele = c.tele;
    const an = c.a, hl = c.hl;
    const vt = num(p.tension, 50), vd = num(p.decay, 62), vu = num(p.detune, 16), vi = num(p.impulse, 26);
    const tn = c.ease('st.tn', c01(vt / 99), 0.1), dc = c.ease('st.dc', c01(vd / 99)), de = c.ease('st.de', c01(vu / 99)), u = c.ease('st.im', c01(vi / 99));
    if (!cols) {
      cols = [g.enc(0, 'encDim'), g.enc(0), g.enc(0), g.enc(0, 'encBright'), g.enc(1, 'encDim'), g.enc(1), g.enc(1), g.enc(1, 'encBright'),
        g.enc(2, 'encDim'), g.enc(2), g.enc(2), g.enc(2, 'encBright'), g.enc(3, 'encBright'), g.enc(3), g.enc(3), g.enc(3, 'encDim')];
    }
    let dt = c.t - lastT; lastT = c.t;
    if (!(dt > 0)) dt = 0; else if (dt > 0.1) dt = 0.1;

    // exciter mix along the impulse range, as the voice has it
    const bowW = lin(u, 0.74, 0.82);
    fPluck = 1 - lin(u, 0.3, 0.48); fBow = bowW; fNoise = lin(u, 0.3, 0.48) - 0.75 * bowW;
    fSlack = 1 - tn; fFold = Math.pow(1 - tn, 1.3); fSize = 3 + 6 * (1 - tn); fF0 = 1.4 + 3 * tn; fT = c.t; fFrame = Math.floor(c.t * 18);
    const pos = position(u), kexp = 2 - 0.8 * tn;
    let sum = 0;
    for (let h = 0; h < H; h++) { wgt[h] = Math.sin(PI * (h + 1) * pos) / Math.pow(h + 1, kexp); sum += Math.abs(wgt[h]); }
    for (let h = 0; h < H; h++) wgt[h] /= sum > 1e-6 ? sum : 1;

    // held notes pluck (or bow) their string; it rings for as long as the decay says
    let mask = 0;
    const notes = tele && tele.notes;
    if (notes) for (let k = 0; k < notes.length; k++) mask |= 1 << ((((notes[k] | 0) % N) + N) % N);
    let tau = ringSeconds(vd) * 0.3; tau = tau < 0.15 ? 0.15 : tau > 4 ? 4 : tau;
    const silent = tele && !mask && (!(tele.env > 0.01) || (an.level < 0.004 && an.hit > 0.3));
    const fall = Math.exp(-dt / (silent ? 0.07 : tau));
    // a key press plucks before the audio thread reports the note
    let now = -1;
    if (newHit(an)) {
      const h = c.app && c.app.heldNotes;
      if (h) for (const v of h.values()) if (v.note === an.hitNote && v.inst === c.inst) now = (((an.hitNote | 0) % N) + N) % N;
    }
    for (let i = 0; i < N; i++) {
      const on = (mask >> i) & 1;
      if (i === now || (on && !((prev >> i) & 1))) {
        amp[i] = 1;
        if (i > 0 && amp[i - 1] < 0.3) amp[i - 1] = 0.3;
        if (i < N - 1 && amp[i + 1] < 0.3) amp[i + 1] = 0.3;
      } else {
        amp[i] *= fall;
        const hold = on ? 0.85 * bowW : 0;
        if (amp[i] < hold) amp[i] += (hold - amp[i]) * Math.min(1, dt * 10);
      }
    }
    prev = mask;

    // floor grid: the bridge is its front edge
    const fx0 = BX - BDX, fy0 = BY + BDY, ux = BDX * 17, uy = -BDY * 17, wx = -58, wy = -24;
    for (let k = 0; k <= 4; k++) {
      const v = k / 4;
      g.line(fx0 + wx * v, fy0 + wy * v, fx0 + ux + wx * v, fy0 + uy + wy * v, P.darker, 1);
    }
    for (let k = 0; k <= 6; k++) {
      const v = k / 6;
      g.line(fx0 + ux * v, fy0 + uy * v, fx0 + ux * v + wx, fy0 + uy * v + wy, P.darker, 1);
    }

    // strings
    x.lineJoin = 'round'; x.lineCap = 'round';
    let a0 = 0;
    for (let i = 0; i < N; i++) {
      let a = amp[i];
      if (!tele) {
        // nothing is playing yet: a slow strum runs across the bundle
        const s = Math.sin(c.t * 1.1 - i * 0.45), idle = 0.14 + (s > 0 ? 0.4 * s * s * s : 0);
        if (a < idle) a = idle;
      }
      // the strings in the colour of an encoder shiver while it is turned (decay answers on its ruler)
      const e = i >> 2, sh = e === 1 ? 0 : 0.32 * hl[e];
      if (a < sh) a = sh;
      // the two strings of a note beat against each other
      a *= 1 - 0.5 * de * (0.5 - 0.5 * Math.cos(TAU * (0.4 + 2 * de) * c.t + i));
      if (i === 0) a0 = a;
      x.beginPath();
      for (let j = 0; j <= M; j++) {
        point(i, j / M, a);
        if (j) x.lineTo(qx, qy); else x.moveTo(qx, qy);
      }
      x.strokeStyle = amp[i] > 0.8 && an.kick > 0.25 ? P.white : cols[i]; x.lineWidth = 1.15 + 0.5 * (a < 1 ? a : 1); x.stroke();
    }
    g.line(TX - 4, TY - 2, TX + 15 * TDX + 4, TY - 2, P.dark, 1);

    // blue: tension marker rides down the first string as it tightens
    const blue = g.enc(0);
    const ms = (0.28 + 0.44 * tn) * M, mj = Math.floor(ms);
    point(0, mj / M, a0);
    let mx = qx, my = qy;
    point(0, (mj + 1) / M, a0);
    mx += (qx - mx) * (ms - mj); my += (qy - my) * (ms - mj);
    g.text('TENSION', 10, 148, { size: 8, color: blue });
    g.text(Math.round(vt), 10, 136 - 1.5 * hl[0], { size: 6 + 3 * hl[0], color: g.enc(0, 'encBright') });
    const lx = 10 + g.textWidth('TENSION', 8) + 4, ly = my + 10 > 140 ? 140 : my + 10;
    g.poly([lx, 148, 70, 148, 70, ly, mx, my], blue, { w: 1.3 });
    g.circle(mx, my, 3.2 + 1.6 * hl[0], g.enc(0, 'encBright'), { fill: true });

    // ochre: decay ruler, lit from the bottom up to the value
    const lvl = Math.round(dc * (TICKS - 1));
    for (let k = 0; k < TICKS; k++) {
      const y = RUL_BOT - (k * (RUL_BOT - RUL_TOP)) / (TICKS - 1), tilt = (1 - k / (TICKS - 1)) * 2.2;
      const long = k === lvl || k === 0 || k === TICKS - 1;
      const col = k === lvl ? g.enc(1, 'encBright') : k < lvl ? g.enc(1) : P.deepPurple;
      g.line(long ? RUL_X0 - 6 - (k === lvl ? 3 * hl[1] : 0) : RUL_X0, y + tilt, RUL_X1, y - tilt, col, k === lvl ? 1.6 + 0.8 * hl[1] : 1.2);
    }
    g.line(30, RUL_TOP, 38, RUL_TOP, P.white, 1.2); g.line(34, RUL_TOP - 4, 34, RUL_TOP + 4, P.white, 1.2);
    g.line(30, RUL_BOT, 38, RUL_BOT, P.white, 1.2);
    g.text('DECAY', 38, 72, { size: 8, color: g.enc(1), align: 'right' });
    g.text(Math.round(vd), 38, 84 + 1.5 * hl[1], { size: 6 + 3 * hl[1], color: g.enc(1, 'encBright'), align: 'right' });

    // gray: detune dots in front of the bridge
    const half = 3.5 + 17 * de, gx = 224, gy = 134;
    g.circle(gx - 0.965 * half, gy + 0.261 * half, 3 + 1.4 * hl[2], g.enc(2, 'encBright'), { fill: true });
    g.circle(gx + 0.965 * half, gy - 0.261 * half, 3 + 1.4 * hl[2], g.enc(2, 'encBright'), { fill: true });
    g.text('DETUNE', 240, 150, { size: 6, color: g.enc(2) });
    g.text(Math.round(vu), 240 + g.textWidth('DETUNE', 6) + 4, 150, { size: 6 + 3 * hl[2], color: P.white });

    // orange: impulse bar with the exciter zones, name of the current one
    const org = g.enc(3), name = impulseName(vi);
    g.text('IMPULSE', 296, 22, { size: 9, color: org, align: 'right' });
    g.text(name, 296, 35, { size: 6.5, color: g.enc(3, 'encBright'), align: 'right' });
    g.text(Math.round(vi), 296 - g.textWidth(name, 6.5) - 5, 35, { size: 6.5 + 3 * hl[3], color: P.white, align: 'right' });
    g.line(BAR_X, BAR_TOP, BAR_X, BAR_BOT, P.deepPurple, 1.8);
    g.line(BAR_X, BAR_BOT, BAR_X, BAR_BOT - (BAR_BOT - BAR_TOP) * u - 0.01, org, 2 + 1.2 * hl[3]);
    for (let k = 0; k < IMPULSES.length - 1; k++) {
      const y = BAR_BOT - ((BAR_BOT - BAR_TOP) * (IMPULSES[k][0] + 0.5)) / 99;
      g.line(BAR_X - 5, y, BAR_X - 2.5, y, vi > IMPULSES[k][0] ? org : P.dark, 1);
    }
  },
};
