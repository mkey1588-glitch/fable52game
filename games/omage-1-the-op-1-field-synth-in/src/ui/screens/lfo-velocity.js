// Velocity lfo screen: the keyboard feeds two amounts, one to a parameter of a module and one to the volume.
// Every key lights the keyboard and sends a pulse as strong as it was played down both paths: the amounts
// fill with what gets through and the destinations answer when it arrives.
import {
  num, unit, raw, live, running, sounding, pop, throb, arrow, lit, valueBox, destTile, outTile, knobTile, glyphKeys, glyphSpeaker,
  pulse, destParamLabel, fit, stepOption,
} from './lfo-value.js';
import { DESTS } from '../../shared/defs/lfo-value.js';

const S = 38, KX = 34, KY = 59, BUS = 92, BX = 115, BW = 51, TOP = 27, BOT = 91, DX = 185, PX = 241;
const YT = TOP + S / 2, YB = BOT + S / 2, MID = KY + S / 2;
// connectors: keyboard to the two amounts, and on to the destinations
const IN_TOP = [KX + S + 2, MID, BUS, MID, BUS, YT, BX, YT], IN_BOTTOM = [KX + S + 2, MID, BUS, MID, BUS, YB, BX, YB];
const OUT_TOP = [BX + BW, YT, DX, YT], OUT_BOTTOM = [BX + BW, YB, DX - 3, YB];
const T_IN = 0.2, T_OUT = 0.11;      // seconds a pulse takes to the amounts, and from there to the destinations
let inBox = 0, atDest = 0;           // the velocity that has arrived so far

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, hl = c.hl, ctx = g.ctx;
    const amount = num(p.amount, 30), volume = num(p.volume, 50), dest = num(p.dest, 0) & 3, enc = num(p.param, 0) & 3;
    const on = running(c), snd = on ? sounding(c) : 0, vel = on ? unit(live(c)) : 0;
    const hit = a.hit, hv = unit(a.hitVel), kick = a.kick;

    // keyboard: the key just played lights up, the bar beside it jumps to how hard it was played
    g.rect(KX, KY, S, S, P.dark, { fill: true, r: 6 });
    if (kick > 0.01) { ctx.globalAlpha = kick * 0.8; g.rect(KX, KY, S, S, P.slate, { fill: true, r: 6 }); ctx.globalAlpha = 1; }
    glyphKeys(g, KX + S / 2, MID, S, P.white, P.dark, ((a.hitNote % 4) + 4) % 4, kick * 1.5, g.enc(0, 'encBright'));
    const bar = unit(c.spring('ve.b', vel, 7, 0.45));
    g.line(KX - 7, KY + 1, KX - 7, KY + S - 1, P.darker, 3);
    if (bar > 0.01) g.line(KX - 7, KY + S - 1 - bar * (S - 2), KX - 7, KY + S - 1, P.white, 3);
    g.text('VELOCITY', KX + S / 2 - 3, KY + S + 11, { size: 6.5, color: P.light, align: 'center' });
    if (on) g.text(String(Math.round(unit(raw(c)) * 100)), KX + S / 2 - 3, KY + S + 22, { size: 5.5 * (1 + 0.3 * kick), color: P.white, align: 'center' });

    arrow(g, KX + S + 2, MID, BUS, MID, P.dark);
    g.line(BUS, YT, BUS, YB, P.dark, 1.2);
    g.line(BUS, YT, BX, YT, P.dark, 1.2); g.line(BUS, YB, BX, YB, P.dark, 1.2);

    // the pulse of the last key: what it carries shows in an amount, then at a destination, once it gets there
    if (!on) { inBox = 0; atDest = 0; } else {
      if (hit > T_IN) inBox = vel;
      if (hit > T_IN + T_OUT) atDest = vel;
    }
    const late = hit - T_IN, later = late - T_OUT;
    const flash = late > 0 && late < 1 ? Math.exp(-late / 0.16) : 0, landed = later > 0 && later < 1 ? Math.exp(-later / 0.09) : 0;
    const full = c.ease('ve.f', inBox, 0.05), got = c.ease('ve.d', atDest, 0.05), glow = on ? (snd > flash ? snd : flash) : 0;
    const am = c.ease('ve.a', amount / 100, 0.07), vo = c.ease('ve.v', volume / 100, 0.07);
    const ak = Math.sqrt(am < 0 ? -am : am), vk = Math.sqrt(vo < 0 ? -vo : vo);
    if (on) { pulse(g, IN_TOP, hit / T_IN, hv, P.white); pulse(g, IN_BOTTOM, hit / T_IN, hv, P.white); }

    // to the parameter
    valueBox(g, BX, TOP, BW, S, amount, 0, full * (am < 0 ? -am : am), glow, hl[0]);
    g.line(BX + BW, YT, DX, YT, P.dark, 1.2);
    if (on) pulse(g, OUT_TOP, late / T_OUT, hv * ak, g.enc(0, 'encBright'));
    // the destination is pushed as the pulse lands, and stays where the velocity holds it while the sound lasts
    const push = c.spring('ve.n', got * (am < 0 ? -ak : ak) * (1 + 0.7 * landed), 5, 0.4) * snd;
    const th = throb(c), pd = pop(c, 've.dt', dest);
    destTile(g, DX, TOP, S, dest, enc, null, push, landed * 0.5 * (ak > 0.02 ? 1 : 0) + hl[2] * 0.25, pd > th ? pd : th);
    knobTile(g, PX, TOP, S, enc, null, push, snd * (ak > 0.02 ? 1 : 0), hl[3], pop(c, 've.p', enc));
    arrow(g, PX - 1, YT, DX + S + 2, YT, P.purple);
    fit(g, destParamLabel(c, dest, enc), PX + S / 2, TOP - 10, 6.5, g.enc(3, 'encBright'), 84, hl[3] > hl[2] ? hl[3] : hl[2]);

    // to the volume
    valueBox(g, BX, BOT, BW, S, volume, 1, full * (vo < 0 ? -vo : vo), glow, hl[1]);
    arrow(g, BX + BW, YB, DX - 1, YB, P.dark);
    if (on) pulse(g, OUT_BOTTOM, late / T_OUT, hv * vk, g.enc(1, 'encBright'));
    outTile(g, DX, BOT, S, landed * 0.6 * (vk > 0.02 ? 1 : 0));
    const v = volume / 100, gain = v > 0 ? 1 - v * (1 - got) : 1 + v * got;
    glyphSpeaker(g, DX + S / 2 + 1, YB, S, P.white, P.slate, on ? gain : 1);

    lit(g, 'AMOUNT', BX + BW / 2, 73, 5.5, 0, hl[0]);
    lit(g, 'VOLUME', BX + BW / 2, 83.5, 5.5, 1, hl[1]);
    lit(g, 'DEST', DX + S / 2, 73, 5.5, 2, hl[2]);
    lit(g, DESTS[dest], DX + S / 2, 83.5, 5.5, 2, hl[2], 'center', true);
    lit(g, 'PARAMETER', PX + S / 2, 73, 5.5, 3, hl[3]);
  },

  // orange tap: next parameter
  encTap(i, c) { return i === 3 ? stepOption(c, 'param') : false; },
};
