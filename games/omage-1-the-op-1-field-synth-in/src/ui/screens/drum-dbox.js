// dbox screen: a drum machine front panel. Row 1 is oscillator 1 (pitch, waveform, envelope), row 2
// is oscillator 2 (frequency ratio, waveform, envelope). The big dial is cross modulation on its
// outer disc and the filter on its inner disc. The small keyboard marks the key played last; the
// level bars follow that hit and show the envelope length while idle.
// Every hit shoots both level bars up (into the red at the top) and lets them fall with their envelope,
// swells the envelope knobs and the big dial, flashes its rim and lights the key on the keyboard.
// Knobs, fader and pointers glide.
import { KEY_IS_BLACK, BASE_NOTE } from '../../shared/constants.js';
import { dboxRatio, dboxEnv } from '../../shared/defs/drum-dbox.js';

const ROW = 72.5, DEG = Math.PI / 180;
const DX = 246.4, DY = 69.8, DR = 25.8, DI = 9.9;
const FRACTIONS = [[1, 8], [1, 6], [1, 5], [1, 4], [1, 3], [3, 8], [2, 5], [1, 2], [3, 5], [2, 3], [3, 4], [4, 5], [1, 1]];
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const lim = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const tm = { att: 0, dec: 0 };
const pts = new Float32Array(26);
const NO_HL = [0, 0, 0, 0], EK = [['db.k0', 'db.w0', 'db.e0', 'db.i0'], ['db.k1', 'db.w1', 'db.e1', 'db.i1']];

let selKey = 7, hitAt = -Infinity;

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

function ratioText(v) {
  const r = dboxRatio(v);
  for (const [a, b] of FRACTIONS) if (Math.abs(r - a / b) < 0.012) return a + '/' + b;
  return r.toFixed(2).replace(/^0/, '');
}

function head(g, x, y, w, label, fill, ink) {
  g.rect(x, 10.7 + y, w, 9.6, fill, { fill: true, r: 1.6 });
  g.text(label, x + w / 2, 15.6 + y, { size: 6.2, color: ink, align: 'center', w: 1.15 });
}

function dots(g, cx, cy, top, left, right) {
  g.circle(cx, cy - 16.1, 0.9, top, { fill: true });
  g.circle(cx - 14.1, cy + 9.6, 0.9, left, { fill: true });
  g.circle(cx + 14.1, cy + 9.6, 0.9, right, { fill: true });
}

function waveIcon(g, kind, x, y, color) {
  if (kind === 2) g.poly([x - 4, y + 3, x - 4, y - 3, x + 4, y + 3], color, { w: 1 });
  else if (kind === 1) g.poly([x - 4, y + 3, x - 4, y - 3, x, y - 3, x, y + 3, x + 4, y + 3, x + 4, y - 3], color, { w: 1 });
  else {
    for (let i = 0; i <= 12; i++) { pts[2 * i] = x - 4 + (8 * i) / 12; pts[2 * i + 1] = y - Math.sin((i / 12) * 2 * Math.PI) * 3; }
    g.poly(pts, color, { w: 1 });
  }
}

// envelope level bar: the running hit, or the length of the envelope when nothing sounds.
// Returns the level of the running hit, 0..1.
function levelBar(g, c, r, y, on, env) {
  const P = g.pal, x = g.ctx, t = c.a.hit;
  dboxEnv(env, selKey / 23, tm);
  let L = 0;
  if (t < tm.att + tm.dec * 5) L = t < tm.att ? t / tm.att : Math.exp(-(t - tm.att) / tm.dec);
  // the bar never falls faster than the sound itself
  const lv = Math.min(1, c.a.level * 1.5) * 0.8;
  if (t < 3 && lv > L) L = lv;
  if (L < 0.03) L = 0;
  const rest = 1 + Math.round(6 * lim(Math.log((tm.att + 3 * tm.dec) / 0.06) / Math.log(5.5 / 0.06), 0, 1));
  const idle = c.ease(EK[r][3], L > 0 ? 0 : 1, L > 0 ? 0.012 : 0.16), top = L * 7.4;
  for (let i = 0; i < 7; i++) {
    const j = 6 - i, by = 25.3 + y + i * 4.8;
    g.rect(125.4, by, 6.4, 3.2, P.darker, { fill: true });
    if (j < rest && idle > 0.02) { x.globalAlpha = idle; g.rect(125.4, by, 6.4, 3.2, on ? P.white : P.slate, { fill: true }); }
    const v = top - j;
    if (v > 0.02) { x.globalAlpha = v < 1 ? v : 1; g.rect(124.6, by - 0.4, 8, 4, j >= 5 ? P.red : on ? P.white : P.light, { fill: true }); }
    x.globalAlpha = 1;
  }
  return L;
}

function row(g, c, r, on, blue, wave, env) {
  const P = g.pal, y = r * ROW, ink = P.bg, soft = on ? P.light : P.slate, x = g.ctx;
  const h = on ? c.hl : NO_HL, K = EK[r];
  const cb = on ? g.enc(0) : g.enc(0, 'encDim');
  head(g, 22.7, y, 43.5, r ? 'FREQ' : 'PITCH', h[0] > 0 ? g.enc(0, 'encBright') : cb, ink);
  head(g, 71, y, 46.8, r ? 'OSC 2' : 'OSC 1', on ? g.enc(1, h[1] > 0 ? 'encBright' : 'enc') : g.enc(1, 'encDim'), on ? P.white : ink);
  head(g, 122.2, y, 54.8, 'ENV', on ? P.white : P.slate, ink);

  // blue: tuning knob (row 1) / ratio knob with its scale (row 2)
  const kx = 39.4, ky = 51 + y, bv = c.ease(K[0], blue / 99, 0.07);
  if (r === 0) {
    g.text(String(Math.round(blue)), kx, 27.4 + y, { size: 4.6 + 2.6 * h[0], color: h[0] > 0 ? P.white : soft, align: 'center' });
    dots(g, kx, ky, P.light, P.dark, P.dark);
    g.text('LOW', 13, 72 + y, { size: 4.2, color: soft });
    g.text('HIGH', 66, 72 + y, { size: 4.2, color: soft, align: 'right' });
  } else {
    for (let i = 0; i < 15; i++) {
      const a = (0.75 + (1.5 * i) / 14) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), major = i === 0 || i === 7 || i === 14;
      g.line(kx + ca * 14.2, ky + sa * 14.2, kx + ca * 17.6, ky + sa * 17.6, major ? P.light : P.dark, 1);
    }
    g.text(ratioText(blue), kx, 27.4 + y, { size: 4.6 + 2.6 * h[0], color: h[0] > 0 ? P.white : soft, align: 'center' });
    g.text('1/8', 13, 72 + y, { size: 4.2, color: soft });
    g.text('1/1', 66, 72 + y, { size: 4.2, color: soft, align: 'right' });
  }
  g.dial(kx, ky, 10.9, bv, on ? g.enc(0, h[0] > 0 ? 'enc' : 'encDim') : P.navy, { scale: false, ink: on ? P.white : P.slate });
  if (!on) g.circle(kx, ky, 10.9, g.enc(0, 'encDim'), { w: 1 });
  if (h[0] > 0.02) { x.globalAlpha = h[0]; g.circle(kx, ky, 12.9, g.enc(0, 'encBright'), { w: 1.2 }); x.globalAlpha = 1; }

  // gray: envelope level bar; the hit also lights the row's number and its waveform
  const L = levelBar(g, c, r, y, on, env);
  g.rect(11.5, 10.7 + y, 9.5, 9.6, L > 0.45 ? P.white : cb, { fill: true, r: 1.6 });
  g.text(r ? '2' : '1', 16.25, 15.6 + y, { size: 6.2, color: ink, align: 'center', w: 1.15 });

  // ochre: waveform fader, sawtooth at the top, square in the middle, sine at the bottom
  const near = wave >= 75 ? 2 : wave >= 25 ? 1 : 0, wv = c.ease(K[1], lim(wave, 0, 99) / 99, 0.07);
  for (let k = 0; k < 3; k++) waveIcon(g, 2 - k, 81, 28.2 + y + k * 20.4, 2 - k === near ? (L > 0.3 ? P.white : g.enc(1, on ? 'encBright' : 'enc')) : g.enc(1, 'encDim'));
  g.line(101.4, 28.2 + y, 101.4, 70.7 + y, P.dark, 1);
  for (let i = 0; i <= 10; i++) {
    const ty = 28.2 + y + i * 4.25;
    g.line(92.6, ty, 97.8, ty, P.dark, 1); g.line(105, ty, 110.2, ty, P.dark, 1);
  }
  const hy = 70.7 + y - wv * 42.5;
  g.rect(91.4 - h[1], hy - 4.6 - 0.5 * h[1], 20 + 2 * h[1], 9.2 + h[1], on ? g.enc(1, h[1] > 0 ? 'encBright' : 'enc') : g.enc(1, 'encDim'), { fill: true, r: 1.6 });
  g.line(93.4, hy, 109.4, hy, on ? P.white : P.slate, 1);
  if (h[1] > 0.02) { x.globalAlpha = h[1]; g.text(String(Math.round(wave)), 113.6, hy, { size: 4.6, color: P.white }); x.globalAlpha = 1; }

  // gray: envelope knob, short .. long decay .. slow attack
  g.text('LONG DECAY', 135, 27.4 + y, { size: 4.2, color: soft });
  const ex = 150.4, ev = c.ease(K[2], env / 99, 0.07);
  dots(g, ex, ky, env > 40 && env < 60 ? P.light : P.dark, env <= 40 ? P.light : P.dark, env >= 60 ? P.light : P.dark);
  g.dial(ex, ky, 10.9 + 2 * L, ev, on ? P.white : P.slate, { scale: false, ink });   // the knob swells with its envelope
  if (h[2] > 0.02) {
    x.globalAlpha = h[2];
    g.circle(ex, ky, 14.2, P.white, { w: 1 });
    g.text(String(Math.round(env)), 176.6, ky, { size: 5.5, color: P.white, align: 'right' });
    x.globalAlpha = 1;
  }
  g.text('SHORT', 125.4, 72 + y, { size: 4.2, color: soft });
  g.text('ATTACK', 176.6, 72 + y, { size: 4.2, color: soft, align: 'right' });
}

// 0 at the bottom, 1 to 7 from the lower left over the top to the lower right
const scalePos = (v) => (lim(v, 0, 99) * 7) / 99;
const scaleAngle = (s) => ((s <= 1 ? -180 + 60 * s : -120 + 40 * (s - 1)) - 90) * DEG;

function dial(g, c, sh, mode, filter) {
  const P = g.pal, x = g.ctx, h = c.hl[3], or = g.enc(3, h > 0 ? 'encBright' : 'enc'), dim = g.enc(3, 'encDim');
  g.text('MODE', 187, 16, { size: 7.4, color: sh ? P.slate : P.white });
  g.text('FILTER', 304, 16, { size: 7.4, color: sh ? P.white : P.slate, align: 'right' });
  for (let d = -160; d <= 120; d += 10) {
    const a = (d - 90) * DEG, ca = Math.cos(a), sa = Math.sin(a), low = d < -120, major = !low && d % 40 === 0;
    const r0 = low ? 31 : 28.6, r1 = low ? 33.6 : major ? 36.8 : 34.6;
    g.line(DX + ca * r0, DY + sa * r0, DX + ca * r1, DY + sa * r1, major || low ? P.light : P.dark, 1);
  }
  const s = scalePos(sh ? filter : mode), at = Math.round(s);
  g.text('0', DX, 103.8, { size: 6, color: at === 0 ? or : P.light, align: 'center' });
  for (let k = 1; k <= 7; k++) {
    const a = (-120 + 40 * (k - 1) - 90) * DEG, bx = DX + Math.cos(a) * 48.5, by = DY + Math.sin(a) * 48.5, hit = at === k;
    g.rect(bx - 5.9, by - 6, 11.8, 12, hit ? or : P.darker, { fill: true, r: 2 });
    g.text(String(k), bx, by + 0.2, { size: 6.4, color: hit ? P.bg : or, align: 'center', w: 1.15 });
  }
  // the pointers glide to their values
  const am = scaleAngle(scalePos(c.ease('db.md', mode, 0.08))), af = scaleAngle(scalePos(c.ease('db.fl', filter, 0.08)));
  const cm = Math.cos(am), sm = Math.sin(am), cf = Math.cos(af), sf = Math.sin(af);
  // the lit disc swells with the level of the hit and its rim flashes
  const k = c.a.kick, lv = Math.min(1, c.a.level * 1.7), ro = DR + (sh ? 0 : 2.4 * lv), ri = DI + (sh ? 1.8 * lv : 0);
  if (!sh) {
    g.circle(DX, DY, ro, or, { fill: true });
    g.circle(DX, DY, ri, P.darker, { fill: true });
    g.line(DX + cm * (ri + 0.5), DY + sm * (ri + 0.5), DX + cm * (ro - 0.8), DY + sm * (ro - 0.8), P.white, 1.5 + 0.8 * h);
    if (h < 0.98) { x.globalAlpha = 1 - h; g.line(DX, DY, DX + cf * (ri - 1.5), DY + sf * (ri - 1.5), dim, 1.3); x.globalAlpha = 1; }
  } else {
    g.circle(DX, DY, ro, P.darker, { fill: true });
    g.circle(DX, DY, ro, dim, { w: 1 });
    g.line(DX + cm * (ri + 1.5), DY + sm * (ri + 1.5), DX + cm * (ro - 1.5), DY + sm * (ro - 1.5), dim, 1.3);
    g.circle(DX, DY, ri, or, { fill: true });
    if (h < 0.98) { x.globalAlpha = 1 - h; g.line(DX, DY, DX + cf * (ri - 0.8), DY + sf * (ri - 0.8), P.white, 1.5); x.globalAlpha = 1; }
  }
  if (h > 0.02) {
    // the value shows on the hub while the dial is turned
    x.globalAlpha = h;
    g.text(String(Math.round(sh ? filter : mode)), DX, DY + 0.2, { size: 6.4, color: sh ? P.bg : P.white, align: 'center', w: 1.15 });
    x.globalAlpha = 1;
  }
  if (k > 0.03) { x.globalAlpha = k; g.circle(DX, DY, (sh ? ri : ro) - 1.6, P.white, { w: 1 + 2.2 * k }); x.globalAlpha = 1; }
}

// the key played last stays marked; keys light while they are down and flash when hit
function keyboard(g, c) {
  const P = g.pal, x0 = 191, y0 = 119, kw = 7.98, h = 25.5, an = c.a, k = an.kick, notes = an.notes;
  const mark = g.enc(0, k > 0.2 ? 'encBright' : 'enc'), lit = g.enc(0, 'encBright');
  let wi = 0;
  for (let i = 0; i < 24; i++) {
    if (KEY_IS_BLACK[i]) continue;
    const sel = i === selKey, down = notes.indexOf(BASE_NOTE + i) >= 0, pop = sel ? 2.5 * k : 0;
    g.rect(x0 + wi * kw + 0.4, y0 - pop, kw - 0.8, h + pop, sel ? (k > 0.55 ? P.white : down ? lit : mark) : down ? lit : P.light, { fill: true, r: 1 });
    wi++;
  }
  wi = 0;
  for (let i = 0; i < 24; i++) {
    if (!KEY_IS_BLACK[i]) { wi++; continue; }
    const bx = x0 + wi * kw, sel = i === selKey, down = notes.indexOf(BASE_NOTE + i) >= 0;
    g.rect(bx - 2.5, y0 - 0.6, 5, h * 0.6, P.bg, { fill: true });
    if (sel || down) g.rect(bx - 1.6, y0, 3.2, h * 0.6 - 1.6, sel ? (k > 0.55 ? P.white : down ? lit : mark) : lit, { fill: true });
  }
}

export default {
  draw(g, c) {
    const p = c.p || {}, sh = !!c.shift, an = c.a;
    // hits that did not come from the keys (sequencer) move the mark as well
    if (newHit(an)) { const k = an.hitNote - BASE_NOTE; if (k >= 0 && k < 24) selKey = k; }
    row(g, c, 0, !sh, num(p.pitch, 50), num(p.wave1, 30), num(p.env1, 22));
    row(g, c, 1, sh, num(p.freq2, 50), num(p.wave2, 53), num(p.env2, 26));
    dial(g, c, sh, num(p.xmod, 57), num(p.filter, 57));
    keyboard(g, c);
  },
  // remember the key that was hit; the note itself is played as usual
  note(index, down) {
    if (down && index >= 0 && index < 24) selKey = index;
    return false;
  },
};
