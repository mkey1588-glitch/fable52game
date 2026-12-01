// Midi lfo screen: continuous controllers 1 to 4, each above the module it reaches and the encoder of the
// parameter it moves there. The bar under a number is that controller's level: it glides to each new
// value, and the whole column lights up while its controller is being moved.
import {
  num, raw, running, sounding, pop, throb, arrow, tag, readout, destTile, knobTile, glyphKeys, flow, destParamLabel, fit,
} from './lfo-value.js';
import { CONTROLLERS } from '../../shared/defs/lfo-midi.js';

const S = 36, COL = [99, 141, 183, 225], NUM_Y = 31, BAR_Y = 41, DY = 47, KY = 91, TX = 283;
const DEST = ['d1', 'd2', 'd3', 'd4'], PARAM = ['p1', 'p2', 'p3', 'p4'], DEF_D = [0, 0, 1, 2];
const BAR = ['mi.b0', 'mi.b1', 'mi.b2', 'mi.b3'], DK = ['mi.d0', 'mi.d1', 'mi.d2', 'mi.d3'], PK = ['mi.p0', 'mi.p1', 'mi.p2', 'mi.p3'];
const IN = [20 + S + 2, NUM_Y, 75, NUM_Y];
const level = new Float32Array(4);
const moved = new Float32Array(4);     // 1 while a controller moves, falling to 0 after it stops
let active = -1;

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, hl = c.hl, ctx = g.ctx, shift = !!c.shift;
    const on = running(c), snd = on ? sounding(c) : 0, fall = Math.exp(-a.dt / 0.3);
    // telemetry packs the controller moved last and its level
    if (on) {
      const x = (raw(c) + 1) * 2, k = x >= 4 ? 3 : x < 0 ? 0 : Math.floor(x), lv = x - k;
      if (lv > 0.001 || k === active) {
        const v = lv > 1 ? 1 : lv, d = v - level[k];
        if (d > 0.004 || d < -0.004) moved[k] = 1;
        level[k] = v; active = k;
      }
    }
    let any = 0;
    const th = throb(c);
    for (let k = 0; k < 4; k++) { if (moved[k] > any) any = moved[k]; }

    // the keyboard lights up when it sends something: a controller, or a key
    const sent = any > a.kick ? any : a.kick;
    g.rect(20, 14, S, S, P.dark, { fill: true, r: 6 });
    if (sent > 0.01) { ctx.globalAlpha = sent * 0.7; g.rect(20, 14, S, S, P.slate, { fill: true, r: 6 }); ctx.globalAlpha = 1; }
    glyphKeys(g, 20 + S / 2, 14 + S / 2, S, P.white, P.dark, ((a.hitNote % 4) + 4) % 4, a.kick * 1.5, g.enc(0, 'encBright'));
    g.text('MIDI', 20 + S / 2, 60, { size: 6.5, color: P.light, align: 'center' });
    arrow(g, 20 + S + 2, NUM_Y, 77, NUM_Y, P.dark);
    flow(g, c.t, IN, 1, P.white, any, 80, 7);
    g.text('CONTINUOUS CONTROLLER', (COL[0] + COL[3]) / 2, 11, { size: 6, color: P.light, align: 'center' });

    for (let k = 0; k < 4; k++) {
      const cx = COL[k], x = cx - S / 2, col = g.enc(k), hot = g.enc(k, 'encBright');
      const dest = num(p[DEST[k]], DEF_D[k]) & 3, enc = num(p[PARAM[k]], k) & 3;
      const lv = c.ease(BAR[k], level[k], 0.05), m = moved[k], h = hl[k];
      // what the controller does is heard while the instrument sounds
      const carry = lv > 0.005 ? (m > snd ? m : snd) : m;
      readout(g, String(CONTROLLERS[k]), cx, NUM_Y - 3, 12, hot, m);
      g.line(cx - 13, BAR_Y, cx + 13, BAR_Y, P.darker, 2.5);
      if (lv > 0.005) {
        g.line(cx - 13, BAR_Y, cx - 13 + 26 * lv, BAR_Y, k === active ? hot : col, 2.5 + m);
        if (m > 0.02) { ctx.globalAlpha = m; g.line(cx - 13, BAR_Y, cx - 13 + 26 * lv, BAR_Y, P.white, 2.5 + m); ctx.globalAlpha = 1; }
      }
      g.line(cx, BAR_Y + 2, cx, DY, P.purple, 1.3);
      g.line(cx, DY + S, cx, KY, P.purple, 1.3);
      if (carry > 0.02) {
        ctx.globalAlpha = carry;
        g.line(cx, BAR_Y + 2, cx, DY, hot, 1.3 + m); g.line(cx, DY + S, cx, KY, hot, 1.3 + m);
        ctx.globalAlpha = 1;
      }
      // the layer the encoders edit now wears their colours
      destTile(g, x, DY, S, dest, enc, shift ? hot : null, lv * carry, m * 0.35 + a.kick * 0.4 + (shift ? h * 0.3 : 0), Math.max(th, pop(c, DK[k], dest)));
      knobTile(g, x, KY, S, enc, shift ? P.purple : col, lv, carry, shift ? 0 : h, pop(c, PK[k], enc));
      fit(g, destParamLabel(c, dest, enc), cx, KY + S + 9, 5, hot, 40, h);
      moved[k] = m * fall < 0.004 ? 0 : m * fall;
    }

    // which row the encoders turn: parameters, or destinations while shift is held
    const dy = DY + S / 2, ky = KY + S / 2, ex = COL[3] + S / 2;
    g.line(ex, dy, TX - 19, dy, P.purple, 1.3);
    g.line(ex, ky, TX - 19, ky, P.purple, 1.3);
    tag(g, TX, dy, 'DEST', shift ? P.white : P.purple, shift ? P.bg : P.light, 40);
    tag(g, TX, ky, 'PARAM', shift ? P.purple : P.white, shift ? P.light : P.bg, 40);
    g.text('SHIFT', TX, dy + 12, { size: 4.6, color: shift ? P.white : P.slate, align: 'center' });
  },
};
