// Random lfo screen: speed and amount of the stepped random signal, the destination module and parameter
// it joins on the way, and the envelope that fades it. The trace above the amount moves on by one step
// per clock cycle, on the beat; while the instrument sounds every new step sends a pulse down the path
// and the amount, the destination and the parameter jump to it.
import {
  num, raw, live, running, sounding, pop, throb, tempo, arrow, pointer, tag, lit, readout, valueBox, discTile, destTile, knobTile, fadeTile,
  flow, pulse, destParamLabel, stepOption,
} from './lfo-value.js';
import { DESTS, speedLabel, cyclesPerBeat, fadeSeconds } from '../../shared/defs/lfo-value.js';

const TAU = Math.PI * 2;
const S = 38, Y = 56, MID = Y + S / 2, SX = 30, AX = 91, AW = 51, JX = 192, DX = JX - S / 2, DY = 24, PX = 245, EY = 90;
const TO_AMOUNT = [SX + S + 2, MID, AX - 3, MID], PATH = [AX + AW, MID, JX, MID, PX - 7, MID];
const AT_JUNCTION = (JX - AX - AW) / (PX - 7 - AX - AW);
// the last steps, newest at `head`; this pattern shows until the audio runs
const SHOWN = 7, steps = new Float32Array([-0.2, -0.9, 0.9, 0.3, -0.6, 0.7, -0.3, 0.5]), N = steps.length;
let head = 0, ph = 0;

/** The steps as a trace in the box (x, y, w, h): the newest grows at the right edge, the rest move left. */
function trace(g, x, y, w, h, color) {
  const c = g.ctx, sw = w / SHOWN, x1 = x + w, r = h / 2, cy = y + r;
  c.strokeStyle = color; c.lineWidth = 1.3; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  for (let i = SHOWN; i >= 0; i--) {
    let v = steps[(head - i + 2 * N) % N]; v = v < -1 ? -1 : v > 1 ? 1 : v;
    const xa = x1 - (ph + i) * sw, xb = i ? x1 - (ph + i - 1) * sw : x1, py = cy - v * r;
    if (i === SHOWN) c.moveTo(xa < x ? x : xa, py); else c.lineTo(xa, py);
    c.lineTo(xb, py);
  }
  c.stroke();
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, hl = c.hl, ctx = g.ctx;
    const speed = num(p.speed, 60), amount = num(p.amount, 34), dest = num(p.dest, 0) & 3;
    const env = num(p.envelope, 0), enc = num(p.param, 0) & 3;
    const on = running(c), snd = on ? sounding(c) : 0, blue = g.enc(0, 'encBright'), orange = g.enc(3, 'encBright');
    const am = c.ease('rn.a', amount / 100, 0.07);

    // the clock: one step per cycle, on the beat. A rate too fast to follow is shown at a sub-multiple.
    let cps = (cyclesPerBeat(speed, 0) * tempo(c)) / 60, shown = cyclesPerBeat(speed, 0);
    while (cps > 6) { cps /= 2; shown /= 2; }
    if (on) {
      let now = a.beat * shown; now -= Math.floor(now);
      if (now < ph - 0.5) head = (head + 1) % N;
      else if (now < ph && ph - now < 0.5) now = ph;       // never backwards
      ph = now;
      steps[head] = raw(c);
    }
    const since = ph / cps, lv = live(c), sw = lv * am;
    const push = sw < 0 ? -Math.sqrt(-sw) : Math.sqrt(sw);

    discTile(g, SX, Y, S, 0, hl[0] * 0.6);
    readout(g, String(speed), SX + S / 2, MID, 15, blue, hl[0]);
    if (on) {
      const an = TAU * ph - Math.PI / 2;
      g.circle(SX + S / 2 + Math.cos(an) * (S * 0.43 - 2.6), MID + Math.sin(an) * (S * 0.43 - 2.6), 1.3, P.white, { fill: true });
    }
    lit(g, 'SPEED', SX + S / 2, Y + S + 12, 6.5, 0, hl[0]);
    const note = speedLabel(speed, 0);
    if (note) lit(g, note, SX + S / 2, Y + S + 24, 5.5, 0, hl[0], 'center', true);
    arrow(g, SX + S + 2, MID, AX - 1, MID, g.enc(0));
    // every step is a tick of the clock
    if (snd > 0.05) pulse(g, TO_AMOUNT, since / 0.07, 0.25 * snd, blue);

    // the random steps, as tall as the amount; brighter while there is something to move
    const tall = 0.15 + 0.85 * am;
    g.line(AX + 2, 36, AX + AW - 2, 36, P.darker, 1);
    ctx.globalAlpha = on ? 0.5 + 0.5 * snd : 1;
    trace(g, AX + 2, 36 - 9 * tall, AW - 4, 18 * tall, P.light);
    ctx.globalAlpha = 1;
    valueBox(g, AX, Y, AW, S, amount, 1, 0.5 + 0.5 * sw, snd, hl[1]);
    lit(g, 'AMOUNT', AX + AW / 2, Y + S + 12, 6.5, 1, hl[1]);

    // signal path: amount -> junction -> parameter, with destination above and envelope below
    g.line(AX + AW, MID, PX - 5, MID, P.purple, 1.3);
    g.line(JX, DY + S, JX, EY, P.purple, 1.3);
    flow(g, c.t, PATH, Math.sqrt(am) * (0.5 + 0.5 * lv), g.enc(1, 'encBright'), snd * 0.8);
    // a new step leaves the amount and arrives at the parameter
    const T = 0.8 / cps < 0.22 ? 0.8 / cps : 0.22, u = since / T, near = u - AT_JUNCTION;
    if (snd > 0.05) pulse(g, PATH, u, (0.3 + 0.7 * (lv < 0 ? -lv : lv)) * snd, P.white);
    const bump = snd * (near > -0.25 && near < 0.25 ? 1 - (near < 0 ? -near : near) * 4 : 0);
    g.circle(JX, MID, 2.4 + 1.6 * bump, bump > 0.3 ? P.light : P.purple, { fill: true });
    const th = throb(c), pd = pop(c, 'rn.d', dest);
    destTile(g, DX, DY, S, dest, enc, null, push * snd, a.kick * 0.55 + hl[2] * 0.25, pd > th ? pd : th);
    const ty = DY + S / 2;
    g.line(DX + S, ty, PX + S / 2, ty, P.purple, 1.3);
    g.line(PX + S / 2, ty, PX + S / 2, Y, P.purple, 1.3);
    tag(g, (DX + S + PX + S / 2) / 2, ty, DESTS[dest], g.enc(2), P.bg, 44, 6, hl[2]);
    const ph3 = c.shift ? hl[3] : 0, grown = pop(c, 'rn.p', enc);
    knobTile(g, PX, Y, S, enc, null, push, snd, ph3, grown);
    arrow(g, PX - 8, MID, PX - 1, MID, P.purple);
    pointer(g, PX + S / 2, Y + S + 11, g.enc(3));
    tag(g, PX + S / 2, Y + S + 19, destParamLabel(c, dest, enc), g.enc(3), P.bg, 62, 6, ph3 > grown ? ph3 : grown);

    // a marker runs along the fade after every key
    const eh = c.shift ? 0 : hl[3];
    fadeTile(g, DX, EY, S, env, orange, c.ease('rn.e', env, 0.08), env ? a.hit / fadeSeconds(env) : -1, snd, eh);
    lit(g, 'ENVELOPE', JX, EY + S + 11, 6.5, 3, eh);
  },

  // orange tap: next parameter (same as shift + orange)
  encTap(i, c) { return i === 3 ? stepOption(c, 'param') : false; },
};
