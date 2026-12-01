// Tremolo lfo screen: one clock feeds a pitch amount and a volume amount; the envelope fades both and
// the shape tile shows the waveform as the volume hears it. The hand of the clock goes round once per
// cycle and the shape draws itself with it; while the instrument sounds the two amounts swing with the
// lfo, together or against each other as their signs say, and the note and the speaker follow.
import {
  num, signed, live, running, sounding, pop, arrow, pointer, tag, lit, valueBox, discTile, outTile, fadeTile, wave, flow,
  glyphNote, glyphSpeaker, stepOption,
} from './lfo-value.js';
import { TREMOLO_SHAPES, tremoloShape, tremoloHz } from '../../shared/defs/lfo-tremolo.js';
import { fadeSeconds } from '../../shared/defs/lfo-value.js';

const TAU = Math.PI * 2;
const S = 38, CX = 33, CY = 59, BUS = 92, BX = 115, BW = 51, TOP = 27, BOT = 91, EX = 185, DX = 241;
const YT = TOP + S / 2, YB = BOT + S / 2, MID = CY + S / 2;
// connectors, from the clock outwards
const TO_BUS = [CX + S + 2, MID, BUS - 3, MID];
const TO_PITCH = [BUS, MID, BUS, YT, BX, YT], TO_VOLUME = [BUS, MID, BUS, YB, BX, YB];
const PITCH_A = [BX + BW, YT, EX, YT], PITCH_B = [EX + S, YT, DX, YT];
const VOLUME_A = [BX + BW, YB, EX, YB], VOLUME_B = [EX + S, YB, DX, YB];

let ph = 0, lastHit = Infinity, quiet = true, peak = 0;

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, hl = c.hl, ctx = g.ctx;
    const speed = num(p.speed, 64), fine = num(p.fine, 0), pitch = num(p.pitch, 12), volume = num(p.volume, 40);
    const env = num(p.envelope, 0), shape = num(p.shape, 0) | 0;
    const on = running(c), snd = on ? sounding(c) : 0, blue = g.enc(0, 'encBright'), orange = g.enc(3, 'encBright');
    const cx = CX + S / 2, r = S * 0.43;

    // one turn of the hand per cycle, from the top when a key is played into silence (as the lfo does).
    // A rate too fast to follow is shown at a sub-multiple.
    const hz = tremoloHz(speed, fine);
    let shown = hz;
    while (shown > 6) shown /= 2;
    if (on) {
      if (a.hit < lastHit - 1e-4 && quiet) ph = 0;
      ph += shown * a.dt; ph -= Math.floor(ph);
    }
    lastHit = a.hit; quiet = !(c.tele && c.tele.env > 0.002);
    // the swing: the lfo itself, or the shape at the shown rate and the depth last seen
    const real = live(c), mag = real < 0 ? -real : real;
    peak = mag > peak ? mag : peak * Math.exp(-a.dt / 0.4);
    const lv = !on ? 0 : shown < hz ? c.ease('tr.s', tremoloShape(shape, ph) * peak, 0.025) : real;

    // clock
    discTile(g, CX, CY, S, 0, hl[0] * 0.6);
    for (let i = 0; i <= 6; i++) {
      const t = g.knobAngle(i / 6), ca = Math.cos(t), sa = Math.sin(t);
      g.line(cx + ca * (r - 5), MID + sa * (r - 5), cx + ca * (r - 2.5), MID + sa * (r - 2.5), g.enc(0), 1.2);
    }
    // the speed setting on the scale
    const st = g.knobAngle(c.spring('tr.sp', speed / 99, 5, 0.6));
    g.circle(cx + Math.cos(st) * (r - 3.75), MID + Math.sin(st) * (r - 3.75), 1.6 + 0.7 * hl[0], P.white, { fill: true });
    const ha = TAU * ph - Math.PI / 2;
    g.line(cx, MID, cx + Math.cos(ha) * (r - 7.5), MID + Math.sin(ha) * (r - 7.5), blue, 1.5);
    g.circle(cx, MID, 2, blue, { fill: true });
    lit(g, String(speed), cx, MID + r - 4.5, 4.8 * (1 + 0.4 * hl[0]), 0, hl[0], 'center', true);
    lit(g, 'SPEED', cx, CY + S + 11, 6.5, 0, hl[0]);
    pointer(g, cx, CY + S + 25, g.enc(0));
    tag(g, cx, CY + S + 33, TREMOLO_SHAPES[shape] || '', blue, P.bg, S + 6, 6, pop(c, 'tr.sh', shape));
    if (c.shift || fine) lit(g, 'FINE ' + signed(fine), cx, CY + S + 46, 5, 0, c.shift ? hl[0] : 0, 'center', true);

    arrow(g, CX + S + 2, MID, BUS, MID, P.dark);
    g.line(BUS, YT, BUS, YB, P.dark, 1.2);
    g.line(BUS, YT, BX, YT, P.dark, 1.2); g.line(BUS, YB, BX, YB, P.dark, 1.2);
    const lvl = 0.5 + 0.5 * lv;
    flow(g, c.t, TO_BUS, lvl, blue, snd);

    // pitch: small amounts still have to show
    const pe = c.ease('tr.p', pitch / 100, 0.07), ps = pe < 0 ? -Math.sqrt(-pe) : Math.sqrt(pe), pm = ps < 0 ? -ps : ps;
    const sp = lv * ps, kick = a.kick * 0.5;
    if (pm > 0.02) flow(g, c.t, TO_PITCH, lvl, g.enc(1, 'encBright'), snd);
    valueBox(g, BX, TOP, BW, S, pitch, 1, 0.5 + 0.5 * sp, snd, hl[1]);
    g.line(BX + BW, YT, EX, YT, P.dark, 1.2);
    const fu = env ? a.hit / fadeSeconds(env) : -1, es = c.ease('tr.e', env, 0.08), eh = c.shift ? 0 : hl[3];
    fadeTile(g, EX, TOP, S, env, orange, es, fu, snd, eh);
    g.line(EX + S, YT, DX, YT, P.dark, 1.2);
    if (pm > 0.02) {
      flow(g, c.t, PITCH_A, pm * (0.5 + 0.5 * sp / pm), g.enc(1, 'encBright'), snd);
      flow(g, c.t, PITCH_B, pm * (0.5 + 0.5 * sp / pm), g.enc(1, 'encBright'), snd);
    }
    outTile(g, DX, TOP, S, kick);
    glyphNote(g, DX + S / 2, YT + 1, S, P.white, -sp * 5.5 * snd);

    // volume
    const ve = c.ease('tr.v', volume / 100, 0.07), vs = ve < 0 ? -Math.sqrt(-ve) : Math.sqrt(ve), vm = vs < 0 ? -vs : vs;
    const sv = lv * vs;
    if (vm > 0.02) flow(g, c.t, TO_VOLUME, lvl, g.enc(2, 'encBright'), snd);
    valueBox(g, BX, BOT, BW, S, volume, 2, 0.5 + 0.5 * sv, snd, hl[2]);
    g.line(BX + BW, YB, EX, YB, P.dark, 1.2);
    g.rect(EX, BOT, S, S, P.purple, { r: 6, w: 1.3 });
    const sh = c.shift ? hl[3] : 0;
    if (sh > 0.01) { ctx.globalAlpha = sh; g.rect(EX, BOT, S, S, orange, { r: 6, w: 1.3 + 0.5 * sh }); ctx.globalAlpha = 1; }
    // the shape draws itself with the hand: what lies ahead of the marker is dim while the lfo is heard
    const wx = EX + 7, wy = BOT + 9, ww = S - 14, wh = S - 18, flip = volume < 0, ink = c.shift ? orange : P.light;
    if (snd > 0.01) {
      wave(g, tremoloShape, shape, wx, wy, ww, wh, 1, P.slate, 1.4, flip);
      ctx.globalAlpha = 1 - snd;
      wave(g, tremoloShape, shape, wx, wy, ww, wh, 1, ink, 1.4, flip);
      ctx.globalAlpha = 1;
      ctx.save(); ctx.beginPath(); ctx.rect(wx - 2, BOT, ph * ww + 2, S); ctx.clip();
      wave(g, tremoloShape, shape, wx, wy, ww, wh, 1, ink, 1.4, flip);
      ctx.restore();
    } else wave(g, tremoloShape, shape, wx, wy, ww, wh, 1, ink, 1.4, flip);
    if (on) g.circle(wx + ph * ww, wy + wh / 2 - (flip ? -1 : 1) * tremoloShape(shape, ph) * (wh / 2), 1.7, P.white, { fill: true });
    g.line(EX + S, YB, DX, YB, P.dark, 1.2);
    if (vm > 0.02) {
      flow(g, c.t, VOLUME_A, vm * (0.5 + 0.5 * sv / vm), g.enc(2, 'encBright'), snd);
      flow(g, c.t, VOLUME_B, vm * (0.5 + 0.5 * sv / vm), g.enc(2, 'encBright'), snd);
    }
    outTile(g, DX, BOT, S, kick);
    const v = volume / 100, depth = v < 0 ? -v : v, gain = 1 - depth * 0.5 * (1 - (v < 0 ? -lv : lv));
    glyphSpeaker(g, DX + S / 2 + 1, YB, S, P.white, P.slate, 1 - (1 - gain) * snd);

    // the envelope shapes both paths
    g.line(EX + S / 2, TOP + S, EX + S / 2, TOP + S + 6, P.purple, 1.3);
    g.line(EX + S / 2, BOT - 6, EX + S / 2, BOT, P.purple, 1.3);
    lit(g, 'PITCH', BX + BW / 2, 73, 5.5, 1, hl[1]);
    lit(g, 'VOLUME', BX + BW / 2, 83.5, 5.5, 2, hl[2]);
    lit(g, 'ENVELOPE', EX + S / 2, 78, 5.5, 3, eh);
    g.text('DEST', DX + S / 2, 78, { size: 5.5, color: P.slate, align: 'center' });
  },

  // blue tap: next shape (same as shift + orange)
  encTap(i, c) { return i === 0 ? stepOption(c, 'shape') : false; },
};
