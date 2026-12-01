// Vocoder screen. Left: a head in profile. The carrier waveform (blue) sits in the skull with one cycle
// drawn above it, the formant shift (ochre) is read at the mouth and moves the larynx along the throat.
// Right: the head from above, sending out one ring per band (gray count); the orange arcs around both
// heads grow with the mix. Top right: what is modulating (live input or the built-in talker) and its level.
// With sound each ring lights along its length by the energy in its band, a bright ring runs outwards from
// every note-on, the jaw drops with the level and the carrier cycle runs past. Turned values glide.
import { carrierShape } from '../../shared/defs/engine-vocoder.js';

const DEG = Math.PI / 180;
const CX = 82, CY = 70, CR = 26;        // skull of the profile head
const HX = 226, HY = 82;                // head seen from above
const NB = 20, NR = 14, TAU = Math.PI * 2;
const V = { lvl: 0, wave: 1, from: 1, mix: 1, ph: 0, gain: 1, amount: 0, liveAt: -10, scope: null };
const band = new Float32Array(NB), bandT = new Float32Array(NB), ray = new Float32Array(NR);

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const signed = (v) => (v > 0 ? '+' : '') + Math.round(v);

// one cycle pair of the carrier: runs past while it sounds, morphs from the old shape to a new one
function cycle(t) {
  let ph = t * 2 + V.ph; ph -= Math.floor(ph);
  const v = carrierShape(V.wave, ph);
  return (V.mix < 1 ? carrierShape(V.from, ph) * (1 - V.mix) + v * V.mix : v) * V.gain;
}

function level(c) {
  let pk = 0;
  const s = c.tele && c.tele.scope, dt = c.a.dt;
  if (s) for (let i = 0; i < s.length; i++) { const a = s[i] < 0 ? -s[i] : s[i]; if (a > pk) pk = a; }
  const target = Math.min(1, pk * 2.2);
  V.lvl += (target - V.lvl) * (1 - Math.exp(-dt / (target > V.lvl ? 0.022 : 0.085)));
  if (V.lvl < 0.001) V.lvl = 0;
  return V.lvl;
}

/** Energy per band from the live waveform: one probe frequency per band, low bands first. */
function analyse(c, nb, lvl) {
  const s = c.tele && c.tele.scope, dt = c.a.dt;
  if (s && s !== V.scope && s.length >= 32) {
    V.scope = s;
    const n = s.length;
    for (let k = 0; k < nb; k++) {
      const bin = 1.1 * Math.pow(22, nb > 1 ? k / (nb - 1) : 0), co = 2 * Math.cos((TAU * bin) / n);
      let s1 = 0, s2 = 0;
      for (let i = 0; i < n; i++) { const s0 = s[i] + co * s1 - s2; s2 = s1; s1 = s0; }
      const mag = (Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - co * s1 * s2)) * 2) / n;
      const e = mag * (2.6 + 5 * (k / nb));
      bandT[k] = e > 1 ? 1 : e;
    }
    for (let j = 0; j < NR; j++) { const v = s[Math.floor((j * n) / NR)]; ray[j] = Math.max(ray[j], Math.min(1, (v < 0 ? -v : v) * 3)); }
  }
  const quiet = !s || lvl < 0.004, up = 1 - Math.exp(-dt / 0.03), down = 1 - Math.exp(-dt / 0.14);
  for (let k = 0; k < NB; k++) {
    const t = quiet || k >= nb ? 0 : bandT[k];
    band[k] += (t - band[k]) * (t > band[k] ? up : down);
    if (band[k] < 0.002) band[k] = 0;
  }
  const fall = Math.exp(-dt / 0.09);
  for (let j = 0; j < NR; j++) { ray[j] *= fall; if (quiet && ray[j] < 0.01) ray[j] = 0; }
}

function profile(g, c, lvl) {
  const P = g.pal, x = g.ctx, ochre = g.enc(1), hl = c.hl, o = lvl * 6.5 + 1.5 * c.a.kick;
  const fv = num(c.p.formant, 0), formant = c.ease('vc.fo', fv, 0.07), mix = V.amount;
  // mix: arc behind the skull
  g.arc(CX, CY, CR + 7, 158 * DEG, 268 * DEG, P.darker, 2);
  if (mix > 0.005) g.arc(CX, CY, CR + 7, 158 * DEG, (158 + 110 * mix) * DEG, g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), 2 + hl[3]);
  // skull, face, jaw (drops with the sound), neck and shoulders
  x.strokeStyle = ochre; x.lineWidth = 1.4;
  x.beginPath();
  x.moveTo(56, 124); x.lineTo(63, 95); x.lineTo(CX + CR * Math.cos(150 * DEG), CY + CR * Math.sin(150 * DEG));
  x.arc(CX, CY, CR, 150 * DEG, 340 * DEG);
  x.lineTo(108.5, 67); x.lineTo(108, 71); x.lineTo(114, 79); x.lineTo(109.5, 81); x.lineTo(111.5, 85); x.lineTo(107, 87.5);
  x.stroke();
  x.beginPath();
  x.moveTo(107, 88.5 + o * 0.5); x.lineTo(110.5, 91 + o); x.lineTo(108, 98 + o); x.lineTo(101, 101 + o); x.lineTo(92, 97 + o * 0.4); x.lineTo(93, 124);
  x.moveTo(48, 124); x.lineTo(102, 124);
  x.stroke();
  g.arc(78, 77, 5, 50 * DEG, 320 * DEG, ochre, 1.2);
  g.line(100.5, 70, 104, 71, ochre, 1.2);
  // throat with the larynx: up for a raised formant, down for a lowered one; it swells with the voice
  g.line(78, 95, 78, 124, g.enc(1, 'encDim'), 1);
  g.circle(78, 109.5 - (formant / 12) * 11, 2.8 + 1.5 * lvl + 1.2 * hl[1], g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), { fill: true });
  // voice at the lips
  g.circle(113.5, 88 + o * 0.5, 1.6 + lvl * 2.4, g.enc(3), { fill: true });
  g.bubble(84, 60, Math.round(V.wave), 0, { r: 8.5 + 2 * hl[0], angle: -Math.PI / 2 });
  g.bubble(132 + 2 * hl[1], 89, signed(fv), 1, { r: 8.5 + 2 * hl[1], angle: Math.PI });
  // one cycle pair of the carrier
  g.line(58, 27, 110, 27, P.darker, 1);
  g.plot(cycle, 60, 19, 48, 16, g.enc(0, 'encBright'), 1.2 + 0.5 * hl[0], 96);
  g.text('WAVEFORM', 84, 9, { size: 7, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), align: 'center' });
  g.text('FORMANT', 84, 138, { size: 7, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), align: 'center' });
}

function above(g, c, lvl) {
  const P = g.pal, x = g.ctx, ochre = g.enc(1), hl = c.hl, an = c.a;
  const mv = num(c.p.mix, 0), mix = V.amount, nb = Math.max(1, Math.min(NB, Math.round(num(c.p.bands, 16))));
  const nbE = c.ease('vc.nb', nb, 0.07);          // the rings re-space smoothly when the count changes
  // rings leaving the face, one per band: each lights along its length by the energy in its band;
  // a bright ring runs outwards from every note-on
  const front = an.hit * 1.9 * nb - 0.5, ripple = an.hit < 0.8 ? 1 - an.hit / 0.8 : 0;
  for (let k = 0; k < nb; k++) {
    const r = 37 + ((k + 0.5) * 52) / nbE;
    if (r > 90) break;
    const e = band[k], d = k - front, hot = ripple > 0 && d > -1.3 && d < 1.3;
    g.arc(HX, HY, r, 8 * DEG, 58 * DEG, hot ? (ripple > 0.5 ? P.white : P.light) : hl[2] > 0 ? P.purple : P.deepPurple, hot ? 1.5 : 1);
    if (e > 0.02 && !hot) {
      const half = 25 * Math.sqrt(e);
      g.arc(HX, HY, r, (33 - half) * DEG, (33 + half) * DEG, e > 0.6 ? P.white : e > 0.3 ? P.light : P.purple, 1.3 + 0.6 * e);
    }
  }
  // rays above them follow the wave
  const rays = Math.min(nb, NR);
  for (let j = 0; j < rays; j++) {
    const a = (-8 - (40 * (j + 0.5)) / rays) * DEG, v = ray[j];
    const len = 9 + v * 24, ca = Math.cos(a), sa = Math.sin(a);
    g.line(HX + ca * 38, HY + sa * 38, HX + ca * (38 + len), HY + sa * (38 + len), v > 0.5 ? P.light : v > 0.03 ? P.purple : P.deepPurple, 1.3);
  }
  // mix: arcs closing around the head
  g.arc(HX, HY, 29, 100 * DEG, 260 * DEG, P.darker, 2);
  if (mix > 0.005) {
    const col = g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), w = 2 + hl[3];
    g.arc(HX, HY, 29, (180 - 12 - 68 * mix) * DEG, (180 + 12 + 68 * mix) * DEG, col, w);
    g.arc(HX, HY, 29, (72 - 30 * mix) * DEG, 72 * DEG, col, w);
    g.arc(HX, HY, 29, 288 * DEG, (288 + 30 * mix) * DEG, col, w);
  }
  // head: ears top and bottom, nose to the right
  x.strokeStyle = ochre; x.lineWidth = 1.4;
  x.beginPath();
  x.ellipse(HX, HY, 21, 18, 0, 14 * DEG, 346 * DEG);
  x.lineTo(HX + 27, HY); x.closePath();
  x.stroke();
  g.arc(HX - 2, HY - 18, 3.2, 180 * DEG, 360 * DEG, ochre, 1.2);
  g.arc(HX - 2, HY + 18, 3.2, 0, 180 * DEG, ochre, 1.2);
  g.circle(HX + 12, HY, 1.6 + lvl * 2.4, g.enc(3), { fill: true });
  g.bubble(HX - 6, HY, nb, 2, { r: 8.5 + 2 * hl[2], angle: 0 });
  g.text('MIX', HX, 34, { size: 7, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'center' });
  if (hl[3] > 0.02) {
    // the mix amount shows next to its label while it is turned
    x.globalAlpha = hl[3];
    g.text(Math.round(mv), HX + g.textWidth('MIX', 7) / 2 + 5, 34, { size: 6 + 3 * hl[3], color: P.white });
    x.globalAlpha = 1;
  }
  g.text('BANDS', HX, 134, { size: 7, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), align: 'center' });
}

/** Modulator source in the corner: microphone for a live input, a little speaking box for the built-in talker. */
function source(g, c, lvl) {
  const P = g.pal, inp = c.tele ? num(c.tele.input, 0) : 0;
  if (inp > 2e-5) V.liveAt = c.t;
  const live = c.t - V.liveAt < 4 && c.t >= V.liveAt, col = P.purple, x0 = 286, y0 = 12;
  if (live) {
    g.rect(x0 + 3, y0, 7, 12, col, { r: 3.5, w: 1.2 });
    g.arc(x0 + 6.5, y0 + 8, 6.5, 0.1 * Math.PI, 0.9 * Math.PI, col, 1.2);
    g.line(x0 + 6.5, y0 + 14.5, x0 + 6.5, y0 + 19, col, 1.2); g.line(x0 + 3, y0 + 19, x0 + 10, y0 + 19, col, 1.2);
  } else {
    g.rect(x0, y0 + 3, 13, 16, col, { r: 2, w: 1.2 });
    g.line(x0 + 2, y0 + 3, x0 + 9, y0 - 3, col, 1.2);
    for (let j = 0; j < 9; j++) g.circle(x0 + 3.5 + (j % 3) * 3, y0 + 9 + Math.floor(j / 3) * 3, 0.8, col, { fill: true });
    g.line(x0 + 3, y0 + 6, x0 + 10, y0 + 6, col, 1);
  }
  const v = live ? Math.min(1, Math.sqrt(inp)) : c.tele ? lvl : 0;
  g.line(x0 + 18, y0 + 19, x0 + 18, y0 - 3, P.deepPurple, 1.4);
  if (v > 0.01) g.line(x0 + 18, y0 + 19, x0 + 18, y0 + 19 - 22 * v, g.enc(3), 1.6);
}

export default {
  draw(g, c) {
    const an = c.a, w = Math.max(1, Math.min(8, num(c.p.waveform, 1)));
    if (w !== V.wave) { V.from = V.wave; V.wave = w; V.mix = 0; }
    if (V.mix < 1) { V.mix += an.dt / 0.16; if (V.mix > 1) V.mix = 1; }
    const lvl = level(c);
    // the carrier runs past at a speed that follows the pitch, and swells a little with the level
    if (lvl > 0.01) {
      let sp = 0.8 * Math.pow(2, (an.hitNote - 60) / 12);
      sp = sp < 0.3 ? 0.3 : sp > 2.5 ? 2.5 : sp;
      V.ph += an.dt * sp * Math.min(1, lvl * 4); V.ph -= Math.floor(V.ph);
    }
    V.gain = 1 + 0.3 * lvl + 0.15 * an.kick;
    V.amount = c.ease('vc.mx', num(c.p.mix, 0) / 99);     // mix arcs glide
    analyse(c, Math.max(1, Math.min(NB, Math.round(num(c.p.bands, 16)))), lvl);
    profile(g, c, lvl);
    above(g, c, lvl);
    source(g, c, lvl);
  },
};
