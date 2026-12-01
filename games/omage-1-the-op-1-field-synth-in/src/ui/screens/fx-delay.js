// Delay screen: range and speed on the left, feedback and level on the right, and a pond in the
// middle. Every note drops a ripple at the red source and one more for each echo: the rings leave
// one echo time apart (on the beat when the range is a note value), lean the way the speed pushes
// them and fade as fast as the feedback lets the echoes die. The blue ring marks the range. With
// nothing playing the pond lies still; turning range, speed or feedback shows the echo train dashed.
import { RANGES, echoSeconds, speedZone, echoGain } from '../../shared/defs/fx-delay.js';

const PX = 98, PY = 14, PS = 132;          // pond panel
const MESSAGE = ['SIGNAL FROM', 'SOMEWHERE ELSE'];
const N = 6, RMAX = 100;                   // notes rippling at once, radius where a ring is gone
const AGE = new Float32Array(N).fill(-1);  // echo times since each note (-1 = free)
const VEL = new Float32Array(N);
const GHOST = [2, 3], SOLID = [];
let next = 0, lastHit = Infinity, lastBeat = 0, slow = 0, since = 9, orbit = 0, seedPh = 0, seedAt = -1, msg0 = MESSAGE[0], msg1 = MESSAGE[1];

const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

function meter(g, x, y, frac) {
  const lit = Math.round(frac * 10);
  for (let i = 0; i < 10; i++) {
    const on = i < lit;
    g.line(x, y - i * 4.1, x + 10, y - i * 4.1, on ? g.enc(3) : g.pal.light, on ? 1.6 : 1.1);
  }
}

/** Spacing between ripples in pixels for an echo time. */
function spacing(sec) {
  const u = Math.log(sec / 0.0156) / Math.log(256);
  return 7 + 30 * (u < 0 ? 0 : u > 1 ? 1 : u);
}

/** Text with some characters swapped for question marks; the pattern changes with `seed`. */
function scramble(str, seed) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const h = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    out += str[i] !== ' ' && h - Math.floor(h) < 0.2 ? '?' : str[i];
  }
  return out;
}

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

export default {
  draw(g, c) {
    const p = c.p, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, dt = a.dt;
    let ri = Math.round(p.range); if (!(ri >= 0)) ri = 0; else if (ri >= RANGES.length) ri = RANGES.length - 1;
    const r = RANGES[ri];
    const bpm = (c.tele && c.tele.bpm) || (c.state && c.state.tempo && c.state.tempo.bpm) || 120;
    const sec = echoSeconds(ri, p.speed, bpm), gain = echoGain(p.feedback);
    const zone = r.ms ? 0 : speedZone(p.speed);
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);

    // echo times that went by in this frame: on the beat clock for note values, in seconds otherwise
    const dBeat = a.beat - lastBeat; lastBeat = a.beat;
    const du = !r.ms && c.tele && sec >= 0.1 && dBeat >= 0 && dBeat < 1 ? dBeat / ((sec * bpm) / 60) : dt / (sec < 0.1 ? 0.1 : sec);
    // a note-on (or a sudden sound that came without one) drops a new ripple
    slow += (lv - slow) * (1 - Math.exp(-dt / 0.25)); since += dt;
    let drop = -1, vel = 0;
    if (a.hit < lastHit - 1e-4) { if (since > 0.08) { drop = a.hit; vel = a.hitVel; } }   // a chord is one ripple
    else if (lv - slow > 0.14 && a.hit > 0.4 && since > 0.12) { drop = 0; vel = unit(lv * 1.5); }
    lastHit = a.hit;
    if (drop >= 0 && drop < 20) { AGE[next] = drop / (sec < 0.1 ? 0.1 : sec); VEL[next] = 0.45 + 0.55 * vel; next = (next + 1) % N; since = 0; }

    // left: range (blue) and speed (ochre)
    g.text('RANGE', 20, 18, { size: 7.5, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    readout(g, r.label + (r.reverse ? '' : zone < 0 ? ' D' : zone > 0 ? ' T' : ''), 20, 29.5, 7.5, g.enc(0, 'encBright'), pal.white, hl[0]);
    if (!r.reverse && (!r.ms || Math.round(p.speed) !== 50)) {
      const ms = sec * 1000;
      g.text(ms >= 1000 ? (ms / 1000).toFixed(2) + ' S' : Math.round(ms) + ' MS', 20, 41, { size: 5.5, color: hl[0] + hl[1] > 0 ? pal.light : pal.slate });
    }
    g.text('SPEED', 20, 88, { size: 7.5, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(p.speed)), 18, 113, 22, pal.light, pal.white, hl[1]);

    // right: feedback (gray) and level (orange)
    g.text('FEEDBACK', 302, 18, { size: 7.5, color: hl[2] > 0 ? pal.light : pal.slate, align: 'right' });
    readout(g, String(Math.round(p.feedback)), 303, 42, 22, pal.light, pal.white, hl[2], 'right');
    g.text('LEVEL', 302, 88, { size: 7.5, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    const level = c.ease('dl.lv', unit(p.level / 99), 0.08);
    meter(g, 292, 138, level);

    // pond
    g.rect(PX, PY, PS, PS, pal.navy, { fill: true, r: 5 });
    ctx.save();
    ctx.beginPath(); ctx.rect(PX, PY, PS, PS); ctx.clip();
    const lean = c.ease('dl.ln', (p.speed - 50) / 50, 0.1);     // -1 slow .. +1 fast
    const sx = PX + PS / 2 + lean * 22, sy = PY + PS / 2 + 6 + lean * 6;
    const sp = c.ease('dl.sp', spacing(sec), 0.1), drift = lean * 0.42;
    // range marker
    const mark = c.ease('dl.mk', spacing(echoSeconds(ri, 50, bpm)), 0.1);
    if (r.reverse) {
      for (let k = 0; k < 10; k++) {
        const an = (k / 10) * Math.PI * 2 + orbit;
        g.text('?', sx + Math.cos(an) * mark, sy + Math.sin(an) * mark, { size: 5, color: g.enc(0), align: 'center' });
      }
    } else g.circle(sx - mark * drift, sy - mark * drift * 0.3, mark, g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), { w: 1.5 + 0.8 * hl[0] });

    // ripples: ring k of a note is its echo k, as loud as that echo. Backward echoes fall back in.
    const far = r.reverse ? 3 : RMAX / sp;
    let pulse = 0, alive = 0;
    for (let i = 0; i < N; i++) {
      let u = AGE[i];
      if (u < 0) continue;
      u += du;
      const k0 = u > far ? Math.ceil(u - far) : 0;
      if (u > 60 || VEL[i] * Math.pow(gain, k0) < 0.04) { AGE[i] = -1; continue; }
      AGE[i] = u;
      for (let k = k0; k <= u; k++) {
        const am = VEL[i] * (k ? Math.pow(gain, k) : 1);
        if (am < 0.04) break;
        const n = u - k, rad = r.reverse ? (3 - n) * sp : n * sp, edge = rad / RMAX;
        const fresh = n < 1 ? am * (1 - n) * (1 - n) : 0;
        if (fresh > pulse) pulse = fresh;
        if (am > alive) alive = am;
        ctx.globalAlpha = (0.15 + 0.85 * am) * (r.reverse ? (n < 0.5 ? n * 2 : 1) : 1 - edge * edge);
        g.circle(sx - rad * drift, sy - rad * drift * 0.3, rad, k ? pal.light : pal.white, { w: k ? 1.2 : 1.5 });
      }
    }
    // while range, speed or feedback is turned: where the echoes would be
    const h = Math.max(hl[0], hl[1], hl[2]) * (1 - alive);
    if (h > 0.02) {
      ctx.setLineDash(GHOST);
      for (let k = 1; k < 9 && k * sp < RMAX; k++) {
        const am = Math.pow(gain, k);
        if (am < 0.05) break;
        ctx.globalAlpha = h * (0.2 + 0.6 * am);
        g.circle(sx - k * sp * drift, sy - k * sp * drift * 0.3, k * sp, pal.light, { w: 1 });
      }
      ctx.setLineDash(SOLID);
    }
    ctx.globalAlpha = 1;
    // which way the tape pulls: ochre chevrons ahead of the source
    const nch = Math.round(Math.abs(lean) * 3);
    for (let k = 1; k <= nch; k++) {
      const dx = (lean > 0 ? 1 : -1) * (7 + k * 5), dy = dx * 0.3, s = lean > 0 ? 1 : -1;
      g.poly([sx + dx - 2.5 * s, sy + dy - 3, sx + dx, sy + dy, sx + dx - 2.5 * s, sy + dy + 3], g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), { w: 1.2 });
    }
    // source: as big as the level, swells with the sound and jumps at every note and echo
    g.circle(sx, sy, 2.5 + 4 * level + 1.2 * lv + 2.4 * Math.max(pulse, a.kick) + hl[3], g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), { fill: true });
    ctx.restore();

    if (r.reverse) {
      // the message breaks up differently while echoes are in the air
      const busy = unit(Math.max(alive, lv) * 3);
      orbit += dt * 0.4 * busy; if (orbit > 64) orbit -= Math.PI * 20;
      seedPh += dt * 2.5 * busy; if (seedPh > 4096) seedPh = 0;
      const seed = Math.floor(seedPh);
      if (seed !== seedAt) { seedAt = seed; msg0 = scramble(MESSAGE[0], seed); msg1 = scramble(MESSAGE[1], seed + 7); }
      g.text(msg0, PX + PS / 2, PY + 14, { size: 6, color: g.enc(3, 'encBright'), align: 'center' });
      g.text(msg1, PX + PS / 2, PY + PS - 13, { size: 6, color: g.enc(3, 'encBright'), align: 'center' });
    }
  },
};
