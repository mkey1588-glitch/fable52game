// Finger screen: two players (A left, B right) around a centre column with the swing slider, the step grid
// of the selected pattern, the play mode, and a one-octave keyboard that shows which key's pattern is selected.
// On the synth the players are two figures tapping with their fingers; on the drum, two drummers at their kits.
// A player lights up and moves while its pattern plays: it strikes on every note of the pattern and nods
// with the beat; its step is ringed in the grid in its colour. At rest the players wait.
//
// Blue moves the cursor (the square in the grid). Shift + a musical key puts that note on the cursor step of
// the selected pattern (again to remove it) and moves on; shift + blue erases the steps it passes.
import { STEPS, PLAY_MODES } from '../../shared/defs/seq-finger.js';
import { noteName } from '../../shared/defs/seq-hold.js';
import { BASE_NOTE } from '../../shared/constants.js';
import { holdBadge, lift } from './seq-arpeggio.js';

const GX = 127.3, GY = 31.2, GDX = 9.36, GDY = 9.68;     // step grid: 8 x 4
const KX = 128, KW = 64 / 7;                             // little keyboard
const WHITE = [0, 2, 4, 6, 7, 9, 11];                    // semitones above F of the white keys
const BLACK = [1, 3, 5, 8, 10], BLACK_AFTER = [0, 1, 2, 4, 5];
const PI = Math.PI, TAU = PI * 2;
const NOD = ['nod0', 'nod1'], REST = ['rest0', 'rest1'];

const used = new Set();                                  // keys taken for step entry, by key index
const mk = () => ({ hits: -1, t: -9, side: 0, gs: -1, gp: -1, gt: -9 });
const anim = { synth: [mk(), mk()], drum: [mk(), mk()] };
let now = 0, asked = -9;

const length = (p) => Math.max(1, Math.min(STEPS, Math.round(p.length) || 16));
const cursor = (p, len) => (((Math.round(p.cursor) || 0) % len) + len) % len;

/** 0..1 just after the player struck a note, and which hand struck. */
function pulse(st, pv) {
  if (!pv) return 0;
  if (pv.hits !== st.hits) { if (st.hits >= 0) { st.t = now; st.side ^= 1; } st.hits = pv.hits; }
  const d = (now - st.t) / 0.17;
  return d >= 0 && d < 1 ? (1 - d) * (1 - d) : 0;
}

/** How far the head is down: it nods on every beat while the player plays, and comes up to rest. */
function nod(c, e, live) {
  const amp = c.ease(NOD[e], live ? 1 : 0, 0.14), w = 0.5 + 0.5 * Math.cos(c.a.pulse(1) * TAU);
  return amp * 2.6 * w * w;
}
/** Eyes close on a hard hit, and now and then while waiting. */
const blink = (e, hit) => hit > 0.4 || (now + e * 2.3) % 5.7 < 0.1;

function hand(g, x, y, dip, cuff) {
  const P = g.pal;
  g.rect(x - 1.9, y - 18 + dip, 3.8, 15, P.light, { r: 1.9, w: 1.1 });       // index finger
  g.rect(x - 5.5, y - 5, 11, 10, P.bg, { fill: true, r: 3 });
  g.rect(x - 5.5, y - 5, 11, 10, P.light, { r: 3, w: 1.1 });                  // fist
  g.line(x - 2, y - 1.5, x - 2, y + 2, P.light, 1); g.line(x + 1.6, y - 1.5, x + 1.6, y + 2, P.light, 1);
  g.rect(x - 4.5, y + 6, 9, 4, cuff, { fill: true, r: 1.2 });
}

// synth player: a figure with headphones, one hand each side; the hands take turns tapping
function person(g, c, cx, e, pv, st) {
  const P = g.pal, k = g.ctx, on = !!(pv && pv.on), hit = pulse(st, pv), quiet = !!(pv && pv.mute), live = on && !quiet;
  const col = g.enc(e, on ? 'enc' : 'encDim'), bright = g.enc(e, on ? 'encBright' : 'enc'), hy = nod(c, e, live);
  g.line(cx - 4, 79 + hy, cx - 5, 87, P.light, 1.2); g.line(cx + 4, 79 + hy, cx + 5, 87, P.light, 1.2);
  g.poly([cx - 22, 117, cx - 25, 97, cx - 15, 90, cx - 6, 86, cx, 93, cx + 6, 86, cx + 15, 90, cx + 25, 97, cx + 22, 117], col, { fill: true });
  g.poly([cx - 6, 86, cx, 97, cx + 6, 86], P.bg, { w: 1.4 });
  g.line(cx, 97, cx, 117, P.bg, 1.1);
  g.rect(cx - 17, 101, 9, 8, P.bg, { r: 1.2, w: 1 }); g.rect(cx + 8, 101, 9, 8, P.bg, { r: 1.2, w: 1 });
  k.strokeStyle = P.light; k.lineWidth = 1.3; k.beginPath(); k.ellipse(cx, 67 + hy, 11.5, 13.5, 0, 0, TAU); k.stroke();
  g.arc(cx, 65 + hy, 15.5, PI * 1.1, PI * 1.9, P.light, 1.6);
  g.rect(cx - 18.5, 60 + hy, 5.5, 12, bright, { fill: true, r: 2.2 }); g.rect(cx + 13, 60 + hy, 5.5, 12, bright, { fill: true, r: 2.2 });
  if (blink(e, hit)) { g.line(cx - 6.2, 65 + hy, cx - 2.8, 65 + hy, P.white, 1.3); g.line(cx + 2.8, 65 + hy, cx + 6.2, 65 + hy, P.white, 1.3); }
  else { g.circle(cx - 4.5, 65 + hy, 1.7, P.white, { fill: true }); g.circle(cx + 4.5, 65 + hy, 1.7, P.white, { fill: true }); }
  if (hit > 0) g.circle(cx, 74 + hy, 1.4 + hit, P.red, { w: 1.2 });
  else g.line(cx - 3, 74 + hy, cx + 3, (quiet ? 75.5 : 74) + hy, P.red, 1.3);
  // hands: up and ready while playing, lowered while waiting; the striking finger comes down
  const rest = c.ease(REST[e], live ? 0 : 4, 0.09);
  hand(g, cx - 37, 101 + rest + (st.side === 0 ? hit * 1.5 : 0), st.side === 0 ? hit * 5.5 : 0, bright);
  hand(g, cx + 37, 101 + rest + (st.side === 1 ? hit * 1.5 : 0), st.side === 1 ? hit * 5.5 : 0, bright);
  // one dash per key of the octave: the key being played drops; then the name bar
  const slot = on ? pv.slot % 12 : -1;
  for (let i = 0; i < 12; i++) { const x = cx - 44.3 + i * 7.6, y = i === slot ? 125.5 + (live ? hit * 1.5 : 0) : 123; g.line(x, y, x + 5, y, P.white, 1.2); }
  g.rect(cx - 45, 129, 90, 16, on ? col : P.dark, { fill: true, r: 1.5 });
  g.text(e ? 'B' : 'A', cx, 137.2, { size: 9, color: on ? P.white : P.bg, align: 'center', w: 1.4 });
}

function bell(g, x, y, col, swing) {
  const k = g.ctx;
  k.save(); k.translate(x, y - 10); k.rotate(swing);
  g.line(0, 0, 0, 4, col, 1.8);
  g.poly([-2.4, 4, 2.4, 4, 3.6, 12, 6.2, 18, -6.2, 18, -3.6, 12], col, { fill: true });
  g.circle(0, 20, 1.4, col, { fill: true });
  k.restore();
}

// drum player: a cat at a small kit; the sticks take turns coming down
function drummer(g, c, cx, e, pv, st) {
  const P = g.pal, k = g.ctx, on = !!(pv && pv.on), hit = pulse(st, pv), quiet = !!(pv && pv.mute);
  const brass = g.enc(1, on ? 'enc' : 'encDim'), live = on && !quiet;
  bell(g, cx - 42, 38, on ? g.enc(1) : P.dark, live ? Math.sin(now * 22) * 0.3 * hit : 0);
  g.text(e ? 'B' : 'A', cx - 30, 31, { size: 6, color: on ? P.white : P.dark, w: 1.2 });
  // stands, cymbal, hi-hat
  g.line(cx - 31, 97, cx - 31, 150, P.light, 1.1); g.poly([cx - 37, 153, cx - 31, 149, cx - 25, 153], P.light, { w: 1.1 });
  g.line(cx + 32, 108, cx + 32, 150, P.light, 1.1); g.poly([cx + 26, 153, cx + 32, 149, cx + 38, 153], P.light, { w: 1.1 });
  k.fillStyle = brass;
  k.beginPath(); k.ellipse(cx - 31, 96, 12, 3.2, live && st.side === 0 ? -0.12 * hit : -0.05, 0, PI * 2); k.fill();
  k.beginPath(); k.ellipse(cx + 32, 107.5 - (live ? hit : 0), 9, 1.9, 0, 0, PI * 2); k.fill();
  k.beginPath(); k.ellipse(cx + 32, 110.5, 9, 1.9, 0, 0, PI * 2); k.fill();
  // toms and bass drum
  g.line(cx + 1, 107, cx + 1, 120, P.light, 1.1); g.line(cx - 4, 109, cx + 6, 109, P.light, 1.1);
  g.rect(cx - 19, 102, 14, 10, P.slate, { fill: true, r: 2.5 }); g.rect(cx + 7, 102, 14, 10, P.slate, { fill: true, r: 2.5 });
  g.circle(cx - 1, 133, 15, P.slate, { fill: true });
  g.circle(cx + 2, 133, 14, P.dark, { fill: true });
  if (live && hit > 0) for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.62, r0 = 3 + 3 * (1 - hit), r1 = r0 + 3.5; g.line(cx + 2 + Math.cos(a) * r0, 133 + Math.sin(a) * r0, cx + 2 + Math.cos(a) * r1, 133 + Math.sin(a) * r1, P.light, 1.1); }
  // the cat: its head nods with the beat
  k.save(); k.translate(0, nod(c, e, live));
  g.poly([cx - 11.5, 68, cx - 13, 56, cx - 4.5, 62.5], P.light, { w: 1.3 }); g.poly([cx + 11.5, 68, cx + 13, 56, cx + 4.5, 62.5], P.light, { w: 1.3 });
  g.circle(cx, 75, 13, P.bg, { fill: true }); g.circle(cx, 75, 13, P.light, { w: 1.3 });
  if (blink(e, live ? hit : 0)) { g.line(cx - 7.3, 73.4, cx - 2.7, 73.4, P.white, 1.3); g.line(cx + 2.7, 73.4, cx + 7.3, 73.4, P.white, 1.3); }
  else {
    g.circle(cx - 5, 73, 2.5, P.white, { fill: true }); g.circle(cx + 5, 73, 2.5, P.white, { fill: true });
    g.circle(cx - 5 + (e ? 0.7 : -0.7), 73.3, 1, P.bg, { fill: true }); g.circle(cx + 5 + (e ? 0.7 : -0.7), 73.3, 1, P.bg, { fill: true });
  }
  g.poly([cx - 1.6, 78, cx + 1.6, 78, cx, 80], brass, { fill: true });
  if (live && hit > 0) g.circle(cx, 83, 1 + hit, P.red, { w: 1.1 }); else g.line(cx - 2.2, 83, cx + 2.2, 83, P.red, 1.2);
  g.line(cx - 9, 79, cx - 16, 78, P.light, 0.9); g.line(cx - 9, 81, cx - 16, 82.5, P.light, 0.9);
  g.line(cx + 9, 79, cx + 16, 78, P.light, 0.9); g.line(cx + 9, 81, cx + 16, 82.5, P.light, 0.9);
  k.restore();
  // paws and sticks: up and out when raised, down on the toms when striking
  for (let s = -1; s <= 1; s += 2) {
    const h = live && st.side === (s < 0 ? 0 : 1) ? hit : 0, px = cx + s * 23, py = 91 + h * 3;
    const tx = cx + s * (36 - 22 * h), ty = 70 + 30 * h;
    g.line(px, py, tx, ty, brass, 1.7);
    g.circle(px, py, 3.8, P.bg, { fill: true }); g.circle(px, py, 3.8, P.light, { w: 1.2 });
  }
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, sh = c.shift, drum = c.inst === 'drum';
    const v = c.view && c.view.a ? c.view : null;           // (a view of another sequencer can linger for a frame)
    now = c.t;
    if (v && v.drum !== drum && now - asked > 1) { asked = now; c.send('init'); }
    const len = length(p), cur = cursor(p, len), st = anim[drum ? 'drum' : 'synth'];
    const a = v ? v.a : null, b = v ? v.b : null, sel = v ? v.sel : 0;

    // top row: erase (shift + blue), what lies under the cursor, swing, hold
    const k = g.ctx, h0 = lift(c, 0), e0 = lift(c, 0, true), h1 = lift(c, 1), h2 = lift(c, 2), r3 = lift(c, 3, true);
    g.rect(12, 11, 41, 12, g.enc(0, sh ? (e0 > 0.3 ? 'encBright' : 'enc') : 'encDim'), { fill: true, r: 2 });
    g.text('ERASE', 32.5, 17.2, { size: 6.2, color: P.white, align: 'center', w: 1.2 });
    let cell = String(cur + 1);
    if (v && v.cell) for (let i = 0; i < v.cell.length && i < 2; i++) cell += ' ' + (drum ? 'K' + (v.cell[i] - BASE_NOTE + 1) : noteName(v.cell[i]));
    if (v && v.cell && v.cell.length > 2) cell += ' +';
    g.text(cell, 59, 17.2, { size: 5 + 1.2 * h0, color: g.enc(0, 'encBright'), w: 1.1 });
    g.line(123, 17, 197, 17, g.enc(1, 'encDim'), 1.2); g.line(160, 14.5, 160, 19.5, g.enc(1, 'encDim'), 1);
    const swx = c.ease('swing', 123 + ((Math.max(25, Math.min(75, p.swing)) - 25) / 50) * 74, 0.06);
    g.circle(swx, 17, 3.6 + 1.3 * h1, g.enc(1, h1 > 0.3 ? 'encBright' : 'enc'), { fill: true });
    if (h1 > 0.02) { k.globalAlpha = h1; g.text(`${Math.round(p.swing)}%`, Math.max(131, Math.min(189, swx)), 7, { size: 4.6, color: g.enc(1, 'encBright'), align: 'center' }); k.globalAlpha = 1; }
    holdBadge(g, c);

    // step grid of the selected pattern: each player's running step is ringed, pulsing as it arrives
    const mask = v ? v.mask : 0;
    const sa = a && a.on && a.slot === sel ? a.step : -1, sb = b && b.on && b.slot === sel ? b.step : -1;
    for (let e = 0; e < 2; e++) { const q = st[e], s = e ? sb : sa; if (s !== q.gs) { q.gp = q.gs; q.gs = s; q.gt = now; } }
    for (let i = 0; i < STEPS; i++) {
      const x = GX + (i & 7) * GDX, y = GY + (i >> 3) * GDY, has = (mask >>> i) & 1;
      let pu = 0;
      if (i === sa) pu = Math.exp(-(now - st[0].gt) / 0.07);
      if (i === sb) pu = Math.max(pu, Math.exp(-(now - st[1].gt) / 0.07));
      g.circle(x, y, 3.1 + (has ? 0.9 * pu : 0), i >= len ? P.darker : has ? P.white : P.dark, { fill: true });
      for (let e = 0; e < 2; e++) {
        const q = st[e], pc = g.enc(e, 'encBright');
        if (i === q.gs) { if (has) g.circle(x, y, 4.4 + 2 * pu, pc, { w: 1.3 }); else g.circle(x, y, 1.4 + 1.2 * pu, pc, { fill: true }); }
        else if (i === q.gp && now - q.gt < 0.13) { k.globalAlpha = 1 - (now - q.gt) / 0.13; g.circle(x, y, has ? 4.4 : 1.4, pc, has ? { w: 1.3 } : { fill: true }); k.globalAlpha = 1; }
      }
    }
    // pattern length (gray): a bar closes the pattern after its last step; the number shows while it is turned
    if (h2 > 0.02) {
      const ex = GX + ((len - 1) & 7) * GDX + GDX / 2, ey = GY + ((len - 1) >> 3) * GDY;
      k.globalAlpha = h2;
      g.line(ex, ey - 4.2, ex, ey + 4.2, g.enc(2, 'encBright'), 1.3);
      g.text(String(len), 199, GY + 1.5 * GDY, { size: 6, color: g.enc(2, 'encBright'), w: 1.2 });
      k.globalAlpha = 1;
    }
    // cursor: glides from step to step
    const qx = c.ease('cx', GX + (cur & 7) * GDX, 0.04), qy = c.ease('cy', GY + (cur >> 3) * GDY, 0.04), qr = 4.7 + 0.9 * Math.max(h0, e0);
    g.rect(qx - qr, qy - qr, qr * 2, qr * 2, g.enc(0, 'encBright'), { r: 2.2, w: 1.1 + 0.5 * Math.max(h0, e0) });

    // play mode: a plus when the patterns join, a single bar with swap arrows when the newest replaces
    const mode = p.mode >= 0.5 ? 1 : 0, oc = g.enc(3), ms = 1 + 0.1 * r3;
    k.save(); k.translate(160, 88); k.scale(ms, ms); k.translate(-160, -88);
    if (mode) {
      g.rect(141, 81.5, 38, 13, oc, { w: 1.4 });
      g.line(150, 74, 168, 74, oc, 1.2); g.poly([164.5, 71, 168.5, 74, 164.5, 77], oc, { w: 1.2 });
      g.line(152, 102, 170, 102, oc, 1.2); g.poly([155.5, 99, 151.5, 102, 155.5, 105], oc, { w: 1.2 });
    } else {
      g.poly([153.5, 69, 166.5, 69, 166.5, 81.5, 179, 81.5, 179, 94.5, 166.5, 94.5, 166.5, 107, 153.5, 107, 153.5, 94.5, 141, 94.5, 141, 81.5, 153.5, 81.5], oc, { closed: true, w: 1.4 });
    }
    g.text(PLAY_MODES[mode], 160, 88.2, { size: mode ? 4.8 : 6, color: P.white, align: 'center', w: 1.1 });
    k.restore();

    // octave each player is on
    const oa = a && a.on ? a.oct : 0, ob = b && b.on ? b.oct : 0;
    g.text((oa > 0 ? '+' : '') + oa, 129, 114, { size: 6, color: a && a.on ? g.enc(0, 'encBright') : P.dark, w: 1.2 });
    g.text((ob > 0 ? '+' : '') + ob, 191, 114, { size: 6, color: b && b.on ? g.enc(1, 'encBright') : P.dark, align: 'right', w: 1.2 });

    // one octave of keys: the selected pattern's key is filled; the side dots tell which octave it was played in
    const sk = sel % 12, so = v ? v.oct : 0;
    g.rect(KX + KW * 0.5, 120, KW * 3, 10, P.light, { fill: true, r: 1.5 }); g.rect(KX + KW * 4.5, 120, KW * 2, 10, P.light, { fill: true, r: 1.5 });
    for (let i = 0; i < 5; i++) {
      const x = KX + (BLACK_AFTER[i] + 1) * KW;
      g.circle(x, 125, 3.4, P.bg, { fill: true });
      if (BLACK[i] === sk) g.circle(x, 125, 2.1, P.white, { fill: true });
    }
    for (let i = 0; i < 7; i++) {
      const x = KX + i * KW;
      g.rect(x + 0.4, 132, KW - 0.8, 18, P.light, { fill: true, r: 1.5 });
      g.rect(x + 2.4, 134.2, KW - 4.8, 13.6, P.white, WHITE[i] === sk ? { fill: true, r: 2.1 } : { r: 2.1, w: 1 });
    }
    g.circle(119, 141, 2.6, (drum ? so === 0 : so < 0) ? P.white : P.slate, { fill: true });
    g.circle(201, 141, 2.6, (drum ? so > 0 : so > 0) ? P.white : P.slate, { fill: true });

    if (drum) { drummer(g, c, 62, 0, a, st[0]); drummer(g, c, 258, 1, b, st[1]); }
    else { person(g, c, 62, 0, a, st[0]); person(g, c, 258, 1, b, st[1]); }
  },

  enc(i, ticks, c) {
    if (i !== 0) return false;
    const len = length(c.p);
    let cur = cursor(c.p, len);
    if (c.shift) {
      const dir = ticks > 0 ? 1 : -1;
      for (let k = Math.min(STEPS, Math.abs(Math.round(ticks))); k > 0; k--) {
        if (c.on) c.send('erase', { step: cur });
        cur = (cur + dir + len) % len;
      }
    } else cur = (((cur + Math.round(ticks)) % len) + len) % len;
    c.setParam('cursor', cur);
    return true;
  },

  note(index, down, c) {
    if (!down) return used.delete(index);
    if (!c.shift || !c.on) return false;
    const len = length(c.p), cur = cursor(c.p, len);
    const oct = c.inst === 'synth' && c.state && c.state.octave ? c.state.octave.synth || 0 : 0;
    c.send('put', { step: cur, note: BASE_NOTE + index + 12 * oct });
    c.setParam('cursor', (cur + 1) % len);
    used.add(index);
    return true;
  },
};
