// Arpeggio screen: the four values across the top, the held notes on a staff (the one that plays lights up,
// with a dot per octave it is raised), and the shift layer along the bottom.
// Motion: the playing note head hops at its note-on, the trigger pattern dot pulses on every step, values
// swell while their encoder turns, and the swing read-out leans on the delayed steps.
import { NOTE_VALUES, NOTE_BEATS, MODES, TRIGGERS } from '../../shared/defs/seq-arpeggio.js';

const DIA = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];        // staff degree of each pitch class
const SHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const STAFF_Y = 97, HALF = 4.85, STAFF_X0 = 10.5, STAFF_X1 = 309.5;
const BOTTOM_LINE = 4 * 7 + 5;                           // the bottom line is A3
const TOP = 16, BOTTOM = 141, BIG = 13;
// per note: how present it is on the staff (0..1), how lit, where it stands and where it belongs
const mk = () => ({ step: -1, at: -9, fx: 160, fl: 0, pres: new Float32Array(128), lit: new Float32Array(128), x: new Float32Array(128), to: new Float32Array(128), oct: new Uint8Array(128), want: new Uint8Array(128) });
const state = { synth: mk(), drum: mk() };

export const pick = (list, v) => list[Math.max(0, Math.min(list.length - 1, Math.round(v) || 0))];

/** Highlight of encoder i (1 just after a turn, easing to 0) for a value on the plain or the shift layer. */
export const lift = (c, i, shifted = false) => (!!c.shift === shifted ? c.hl[i] : 0);

/** HOLD badge, top right: filled while hold is on. It sits lower when the sequencer is off (its tag shows there). */
export function holdBadge(g, c, x = 274) {
  const k = g.ctx, y = c.ease('hby', c.on ? 11 : 21, 0.07), on = c.ease('hbo', c.p.hold >= 0.5 ? 1 : 0, 0.05);
  const s = 1 + 0.12 * lift(c, 3);
  k.save(); k.translate(x + 17, y + 6); k.scale(s, s); k.translate(-x - 17, -y - 6);
  g.rect(x + 0.5, y + 0.5, 33, 11, g.enc(3, 'encDim'), { r: 2 });
  if (on > 0.01) { k.globalAlpha = on; g.rect(x, y, 34, 12, g.enc(3), { fill: true, r: 2 }); k.globalAlpha = 1; }
  if (on > 0.5) g.text('HOLD', x + 17, y + 6.2, { size: 6.4, color: g.pal.bg, align: 'center', w: 1.3 });
  else g.text('HOLD', x + 17, y + 6.2, { size: 6.4, color: g.enc(3, 'encDim'), align: 'center' });
  k.restore();
}

/** Staff degree of a note above the bottom line, folded by octaves into the drawable range. */
function degree(note) {
  let d = Math.floor(note / 12) * 7 + DIA[note % 12] - BOTTOM_LINE;
  while (d < -4) d += 7;
  while (d > 12) d -= 7;
  return d;
}

// pres: 0..1 how present the note is (it sinks away when let go); on: 0..1 how lit; hop: 1 at its note-on, falling to 0
function noteHead(g, x, note, pres, on, hop, octaves) {
  const d = degree(note), y0 = STAFF_Y - d * HALF + 5 * (1 - pres), y = y0 - 6 * hop, k = g.ctx, P = g.pal, col = on > 0.4 ? P.white : P.light;
  const sx = x + 3.4 + 0.8 * on;
  k.globalAlpha = pres;
  for (let l = -2; l >= d; l -= 2) g.line(x - 6.5, STAFF_Y - l * HALF, x + 6.5, STAFF_Y - l * HALF, P.dark, 1.2);
  for (let l = 10; l <= d; l += 2) g.line(x - 6.5, STAFF_Y - l * HALF, x + 6.5, STAFF_Y - l * HALF, P.dark, 1.2);
  if (hop > 0.03) { k.globalAlpha = pres * hop; g.circle(x, y0, 5 + 8 * (1 - hop), P.white, { w: 1 }); k.globalAlpha = pres; }
  k.fillStyle = col; k.beginPath(); k.ellipse(x, y, (3.7 + 0.8 * on + hop) * pres, (2.8 + 0.6 * on + 0.7 * hop) * pres, -0.35, 0, Math.PI * 2); k.fill();
  g.line(sx, y - 1, sx, y - 1 - (16 + 2 * hop) * pres, col, 1.2 + 0.3 * on);
  if (SHARP[note % 12]) g.text('#', x - 9.5, y, { size: 6.5, color: col, align: 'center' });
  for (let i = 0; i < octaves; i++) g.circle(sx, y - 21 - 2 * hop - i * 4, 1.1, col, { fill: true });
  k.globalAlpha = 1;
}

// what a rest does: PAUSE holds the line, SKIP hops over the next note
function restIcon(g, x, y, skip, col, w) {
  g.line(x, y + 5, x + 8, y + 5, col, w);
  if (skip > 0.5) {
    g.arc(x + 15, y + 5, 7, Math.PI, Math.PI * 2, col, w);
    g.poly([x + 19.5, y + 2.2, x + 22, y + 5.4, x + 24.6, y + 2], col, { w });
    g.circle(x + 15, y + 4.2 - 9 * (1 - skip), 1.5, col, { fill: true });
  } else {
    const h = 10 * (1 - skip * 2);
    g.rect(x + 10.5, y + 5 - h, 3, h, col, { fill: true }); g.rect(x + 16.5, y + 5 - h, 3, h, col, { fill: true });
  }
  g.line(x + 22, y + 5, x + 30, y + 5, col, w);
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, sh = c.shift, a = c.a, k = g.ctx, st = state[c.inst] || state.synth;
    const v = c.view && c.view.notes ? c.view : null;       // (a view of another sequencer can linger for a frame)
    const h0 = lift(c, 0), h1 = lift(c, 1), h2 = lift(c, 2);

    // top row: note value, trigger mode, trigger pattern, hold
    g.text(pick(NOTE_VALUES, p.value), 22, TOP, { size: BIG * (1 + 0.16 * h0), color: g.enc(0, 'encBright'), w: 1.3 + 0.5 * h0 });
    g.text(pick(MODES, p.mode), 103, TOP, { size: BIG * (1 + 0.16 * h1), color: g.enc(1, h1 > 0.3 ? 'encBright' : 'enc'), w: 1.3 + 0.5 * h1 });
    const pat = pick(TRIGGERS, p.pattern), run = v && v.step >= 0, at = run ? v.step : 0;
    if ((run ? v.step : -1) !== st.step) { st.step = run ? v.step : -1; st.at = c.t; }
    const age = Math.min(c.t - st.at, a.hit), beat = run && age < 0.5 ? Math.exp(-age / 0.08) : 0;   // 1 as a step starts
    for (let i = 0; i < pat.length; i++) {
      const x = 195 + i * 7.6, cur = i === at, col = cur ? P.white : h2 > 0.3 ? P.light : P.slate, b = cur ? beat : 0;
      if (pat[i] === 'x') g.circle(x, TOP, 2.9 + 1.3 * b + 0.5 * h2, col, { fill: true }); else g.line(x - 2.4 - b, TOP, x + 2.4 + b, TOP, col, 1.5 + b);
      if (b > 0.04) { k.globalAlpha = b; g.circle(x, TOP, 3.6 + 4 * (1 - b), P.white, { w: 1 }); k.globalAlpha = 1; }
    }
    holdBadge(g, c);

    // staff with the notes of the arpeggio, lowest first; the one that sounds is lit and hops at its note-on.
    // The note plucks the staff line it sits on: the line swings like a string and hums with the level.
    const ns = v ? v.notes : null, any = !!(ns && ns.length), dx = any ? Math.min(18, 236 / ns.length) : 18;
    let hit = false;
    for (let i = 0; any && i < ns.length && !hit; i++) {
      if (v.cur !== ns[i] && v.cur !== -2) continue;
      hit = true; st.fx = 66 + i * dx; st.fl = Math.max(0, Math.min(4, Math.floor(degree(ns[i]) / 2)));
    }
    const hum = c.ease('hum', any ? a.level : 0, 0.05);
    const flex = c.spring('flex', hit ? a.kick * (0.5 + a.hitVel) : 0, 9, 0.2) * 4 + hum * Math.sin(a.t * 41) * 0.9;
    for (let i = 0; i < 5; i++) {
      const y = STAFF_Y - i * 2 * HALF;
      if (i !== st.fl || Math.abs(flex) < 0.04) { g.line(STAFF_X0, y, STAFF_X1, y, P.dark, 1.2); continue; }
      k.strokeStyle = P.dark; k.lineWidth = 1.2; k.beginPath(); k.moveTo(STAFF_X0, y);
      for (let s = 1; s < 12; s++) k.lineTo(STAFF_X0 + (st.fx - STAFF_X0) * (s / 12), y + flex * Math.sin((s / 12) * Math.PI / 2));
      for (let s = 12; s > 0; s--) k.lineTo(STAFF_X1 - (STAFF_X1 - st.fx) * (s / 12), y + flex * Math.sin((s / 12) * Math.PI / 2));
      k.lineTo(STAFF_X1, y); k.stroke();
    }
    // notes come in at once, glide when the chord changes and sink away when they are let go
    const pres = st.pres, lit = st.lit, px = st.x, to = st.to, want = st.want, hop = a.hit < 0.6 ? Math.exp(-a.hit / 0.09) : 0;
    const kIn = 1 - Math.exp(-a.dt / 0.02), kOut = 1 - Math.exp(-a.dt / 0.07), kLit = 1 - Math.exp(-a.dt / 0.1), kX = 1 - Math.exp(-a.dt / 0.05);
    want.fill(0);
    for (let i = 0; any && i < ns.length; i++) {
      const n = ns[i] & 127, on = v.cur === n || v.cur === -2;
      want[n] = 1; to[n] = 66 + i * dx;
      if (pres[n] <= 0) px[n] = to[n];
      lit[n] = on ? 1 : lit[n] * (1 - kLit);
      st.oct[n] = on && v.sound >= 0 ? Math.max(0, Math.min(3, Math.round((v.sound - (v.cur === -2 ? ns[0] : n)) / 12))) : 0;
    }
    for (let n = 0; n < 128; n++) {
      if (want[n]) pres[n] = pres[n] > 0.97 ? 1 : pres[n] + (1 - pres[n]) * kIn;
      else if (pres[n] > 0) { pres[n] -= pres[n] * kOut + 0.004; lit[n] = 0; st.oct[n] = 0; }
      if (pres[n] <= 0.02) { if (!want[n]) pres[n] = 0; continue; }
      px[n] += (to[n] - px[n]) * kX;
      noteHead(g, px[n], n, pres[n], lit[n], lit[n] >= 1 ? hop : 0, st.oct[n]);
    }

    // bottom row: the shift layer (brighter while shift is held)
    const s0 = lift(c, 0, true), s1 = lift(c, 1, true), s2 = lift(c, 2, true), s3 = lift(c, 3, true);
    const len = String(Math.round(p.length)), ls = BIG * (1 + 0.16 * s0);
    g.text(len, 22, BOTTOM, { size: ls, color: g.enc(0, sh ? 'encBright' : 'enc'), w: 1.3 + 0.5 * s0 });
    const lx = 22 + g.textWidth(len, ls) + 5, lc = g.enc(0, sh ? 'enc' : 'encDim');
    g.text('NOTE', lx, BOTTOM - 3.7, { size: 5, color: lc, w: 1.1 });
    g.text('LENGTH', lx, BOTTOM + 3.9, { size: 5, color: lc, w: 1.1 });
    const tc = g.enc(1, s1 > 0.3 ? 'encBright' : sh ? 'enc' : 'encDim'), tx = 94 + g.textWidth('TYPE', BIG) + 4, tb = 7 + 1.6 * s1;
    g.text('TYPE', 94, BOTTOM, { size: BIG, color: tc, w: 1.3 });
    g.rect(tx + 7 - tb, BOTTOM - tb, tb * 2, tb * 2, tc, { r: 3.5, w: 1.2 + 0.5 * s1 });
    g.text(String(Math.round(p.type)), tx + 7, BOTTOM, { size: 7 + 1.5 * s1, color: tc, align: 'center' });
    restIcon(g, 192, BOTTOM, c.ease('rest', p.rest >= 0.5 ? 1 : 0, 0.06), g.enc(2, s2 > 0.3 ? 'encBright' : sh ? 'enc' : 'encDim'), 1.3 + 0.5 * s2);

    // swing: the read-out leans over on the delayed (every second) steps, as far as they are late
    const sw = Math.round(p.swing), sc = sh ? g.enc(3) : P.purple, str = `${sw}%`, ss = BIG * (1 + 0.16 * s3);
    let late = 0;
    if (run && sw > 50) {
      const f = a.beat / (2 * (NOTE_BEATS[Math.round(p.value)] || 0.5));
      late = f - Math.floor(f) >= sw / 100 ? (sw - 50) / 25 : 0;
    }
    const lean = c.spring('lean', late, 7, 0.5);
    k.save(); k.transform(1, 0, -0.5 * lean, 1, 0.5 * lean * (BOTTOM + BIG / 2), 0);
    g.text(str, 308, BOTTOM, { size: ss, color: sc, align: 'right', w: 1.3 + 0.5 * s3 });
    g.text('SWING', 308 - g.textWidth(str, ss) - 4, BOTTOM - 3.7, { size: 5, color: sc, align: 'right', w: 1.2 });
    k.restore();
  },
};
