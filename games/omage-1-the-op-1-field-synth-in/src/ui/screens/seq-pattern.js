// Pattern screen: a lattice of 16 step lines; notes are dots on the lines (low keys at the bottom,
// one key every half row). Slate = the section that plays, plum = the rest of the grid.
// Blue line = cursor, cream marker above the grid = the step that is playing.
// Motion: the playhead sweeps the section in tempo (its place is worked out from the beat, as the audio
// side does), notes flash as it fires them, the rows of sounding keys light up and hum with the level,
// and the cursor and the section glide when their encoders turn.
import { BASE_NOTE, NUM_KEYS } from '../../shared/constants.js';

const STEPS = 16, GX = 35, GY = 38, GW = 250, GH = 105, CW = GW / STEPS, LINES = 13, RH = GH / (LINES - 1);
const TAU = Math.PI * 2, TOP = 21.3;
const SWING = 0.66;        // delay of the odd 16ths at swing 100, in steps (as on the audio side)
const MODES = ['FWD', 'REV', 'PING', 'RND'];
const wrap = (v, n) => (((v | 0) % n) + n) % n;
const int = (v, lo, hi, d) => (typeof v === 'number' && v === v ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
const rowY = (r) => GY + GH - r * RH * 0.5;
// trig: when each step last fired; cur, sec: gliding cursor and section start (in steps, around the circle)
const mk = () => ({ step: -1, row: 0, trig: new Float64Array(STEPS).fill(-9), cur: -1, sec: -1, head: 0, way: 1 });
const anim = { synth: mk(), drum: mk() };

/** Grid step played by 16th number k, or -1 when it cannot be told from the clock (random). */
function stepOf(k, len, start, mode) {
  const m = ((k % len) + len) % len;
  let pos = m;
  if (mode === 1) pos = len - 1 - m;
  else if (mode === 2) { const per = len > 1 ? 2 * len - 2 : 1, q = ((k % per) + per) % per; pos = q < len ? q : per - q; }
  else if (mode === 3) return -1;
  return (start + pos) % STEPS;
}

/** Move `from` towards `to` the short way round a circle of n; returns the new value in 0..n. */
function turnTo(from, to, n, k) {
  if (from < 0) return to;
  let d = (((to - from) % n) + n) % n;
  if (d > n / 2) d -= n;
  if (Math.abs(d) < 0.004) return to;
  const v = from + d * k;
  return v < 0 ? v + n : v >= n ? v - n : v;
}

// part of the lattice between steps s0 and s1 (fractions allowed while the section glides)
function lattice(x, s0, s1, color) {
  if (s1 - s0 < 0.01) return;
  const x0 = GX + s0 * CW, x1 = GX + s1 * CW;
  x.beginPath();
  for (let r = 0; r < LINES; r++) { const y = GY + r * RH; x.moveTo(x0, y); x.lineTo(x1, y); }
  for (let i = Math.ceil(s0 - 0.001); i <= s1 + 0.001; i++) { x.moveTo(GX + i * CW, GY); x.lineTo(GX + i * CW, GY + GH); }
  x.strokeStyle = color; x.lineWidth = 1; x.stroke();
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p || {}, v = c.view, a = c.a, x = g.ctx, st = anim[c.inst] || anim.synth, t = c.t;
    const len = int(p.length, 1, STEPS, STEPS), start = int(p.start, 0, 15, 0), cur = int(p.cursor, 0, 15, 0), mode = int(p.mode, 0, 3, 0);
    const hold = p.hold >= 0.5, run = !!(v && v.run), step = run ? v.step : -1, sh = !!c.shift;
    const active = (s) => wrap(s - start, STEPS) < len;
    if (step !== st.step) { st.step = step; if (step >= 0) st.trig[step] = t; }
    if (v && typeof v.row === 'number') st.row = v.row;
    const h0 = c.hl[0], h1 = sh ? 0 : c.hl[1], h2 = sh ? 0 : c.hl[2], h3 = sh ? 0 : c.hl[3], r3 = sh ? c.hl[3] : 0;

    // top row: erase (blue, shift), swing (ochre), length (gray), play mode + hold (orange)
    g.rect(12, 15.5, 40, 11.5, g.enc(0, sh ? 'encBright' : 'encDim'), { fill: true, r: 2 });
    g.text('ERASE', 32, TOP, { size: 6.5, color: sh ? P.white : P.light, align: 'center' });
    g.bigNumber(`${int(p.swing, 0, 99, 0)} %`, 103, TOP, 11 * (1 + 0.18 * h1), g.enc(1, 'encBright'), { w: 1.1 + 0.5 * h1 });
    g.text(String(len), 170, TOP, { size: 9 * (1 + 0.2 * h2), color: g.enc(2, h2 > 0.3 ? 'encBright' : 'enc'), align: 'right', w: 1 + 0.4 * h2 });
    g.text('STEPS', 174, TOP + 1.5, { size: 5, color: P.slate });
    g.text(MODES[mode], 267, TOP, { size: 6 + 1.6 * r3, color: g.enc(3, sh ? (r3 > 0.3 ? 'encBright' : 'enc') : 'encDim'), align: 'right' });
    const lit = c.ease('hold', hold ? 1 : 0, 0.05), pop = 1 + 0.12 * h3;
    x.save(); x.translate(291, TOP); x.scale(pop, pop); x.translate(-291, -TOP);
    g.rect(274.5, 16, 33, 10.5, g.enc(3, 'encDim'), { r: 2 });
    if (lit > 0.01) { x.globalAlpha = lit; g.rect(274, 15.5, 34, 11.5, g.enc(3), { fill: true, r: 2 }); x.globalAlpha = 1; }
    if (lit > 0.5) g.text('HOLD', 291, TOP, { size: 6.5, color: P.bg, align: 'center', w: 1.2 });
    else g.text('HOLD', 291, TOP, { size: 6.5, color: g.enc(3, 'encDim'), align: 'center' });
    x.restore();

    // lattice: plum outside the section, slate inside; the section glides when it is moved or resized
    const glide = 1 - Math.exp(-a.dt / 0.05);
    st.sec = turnTo(st.sec, start, STEPS, glide);
    const s0 = st.sec, s1 = s0 + c.ease('len', len, 0.05);
    if (s1 <= STEPS) { lattice(x, 0, s0, P.purple); lattice(x, s1, STEPS, P.purple); lattice(x, s0, s1, P.slate); }
    else { lattice(x, s1 - STEPS, s0, P.purple); lattice(x, s0, STEPS, P.slate); lattice(x, 0, s1 - STEPS, P.slate); }
    // beat lines every four steps
    for (let i = 4; i < STEPS; i += 4) if (active(i) || active(i - 1)) g.line(GX + i * CW, GY, GX + i * CW, GY + GH, P.white, 1.2);

    // rows of the keys that sound: lit across the grid and humming like strings, as far as the sound is loud
    const ns = a.notes, lv = Math.min(1, a.level * 1.6);
    if (ns && ns.length && lv > 0.02) {
      const hum = Math.sin(a.t * 40) * 1.5 * lv;
      x.beginPath();
      for (let i = 0; i < ns.length && i < 8; i++) {
        const y = rowY(wrap(ns[i] - BASE_NOTE, NUM_KEYS)), d = i & 1 ? -hum : hum;
        x.moveTo(GX, y);
        for (let s = 1; s <= 24; s++) x.lineTo(GX + (GW * s) / 24, y + d * Math.sin((s / 8) * Math.PI));
      }
      x.globalAlpha = 0.15 + 0.85 * lv; x.strokeStyle = P.white; x.lineWidth = 1 + 0.8 * lv; x.stroke(); x.globalAlpha = 1;
    }

    // playhead: where the clock is between this step and the next (forward, reverse and ping-pong follow
    // the beat; a random pattern hops)
    if (run) {
      const sw = Math.min(99, Math.max(0, +p.swing || 0)) * 0.01 * SWING, b = a.beat * 4, kb = Math.floor(b), fr = b - kb;
      let k = kb, u;
      if (kb & 1) { if (fr < sw) { k = kb - 1; u = (1 + fr) / (1 + sw); } else u = (fr - sw) / (1 - sw); } else u = fr / (1 + sw);
      const now = stepOf(k, len, start, mode);
      if (now < 0) { st.way = 0; st.head = step >= 0 ? step : st.head; }
      else {
        let d = mode === 0 ? 1 : mode === 1 ? -1 : stepOf(k + 1, len, start, mode) - now;
        if (d > 8) d -= STEPS; else if (d < -8) d += STEPS;
        st.way = d > 0 ? 1 : d < 0 ? -1 : 0; st.head = now + st.way * u;
      }
    }
    const show = c.ease('head', run ? 1 : 0, 0.09);
    if (show > 0.02) {
      const hs = st.way ? st.head : c.ease('hop', st.head, 0.03), hx = GX + hs * CW, tail = Math.max(GX, Math.min(GX + GW, hx - st.way * CW));
      x.globalAlpha = 0.1 * show; x.fillStyle = P.white; x.fillRect(Math.min(hx, tail), GY, Math.abs(hx - tail), GH);
      x.globalAlpha = show;
      g.line(hx, GY - 2.5, hx, GY + GH + 2.5, P.white, 1.3);
      g.poly([hx - 3, GY - 7.5, hx + 3, GY - 7.5, hx, GY - 3], P.white, { fill: true });
      x.globalAlpha = 1;
    }

    // cursor: glides from step to step (the short way round)
    st.cur = turnTo(st.cur, cur, STEPS, 1 - Math.exp(-a.dt / 0.04));
    const cx = GX + st.cur * CW;
    g.line(cx, GY - 2.5 - 2 * h0, cx, GY + GH + 2.5 + 2 * h0, g.enc(0, 'encBright'), 2 + 1.2 * h0 + (run ? 0 : a.kick));

    // last key played: the marker glides to its row and kicks when that key sounds
    const row = wrap(st.row, NUM_KEYS), ry = c.ease('row', rowY(row), 0.035), mk = 1 + (wrap(a.hitNote - BASE_NOTE, NUM_KEYS) === row ? 0.5 * a.kick : 0);
    g.poly([GX - 5.5 - 5.5 * mk, ry - 3.2 * mk, GX - 5.5 - 5.5 * mk, ry + 3.2 * mk, GX - 5.5, ry], P.white, { fill: true });

    // notes: cream outside the section, ochre inside, bright on the playing step. A note flashes when the
    // playhead fires it, and when a key puts it on the cursor step.
    const steps = c.data && Array.isArray(c.data.steps) ? c.data.steps : null;
    if (!steps) return;
    const put = !run && a.hit < 0.5 ? Math.exp(-a.hit / 0.1) : 0;
    for (let pass = 0; pass < 4; pass++) {
      let any = false;
      x.beginPath();
      for (let s = 0; s < STEPS; s++) {
        const n = steps[s];
        if (!Array.isArray(n) || !n.length) continue;
        const age = (t - st.trig[s]) / 0.22, f = Math.max(age >= 0 && age < 1 ? (1 - age) * (1 - age) : 0, s === cur ? put : 0);
        if (pass === 3 ? f < 0.03 : (s === step ? 2 : active(s) ? 1 : 0) !== pass) continue;
        const px = GX + s * CW, r = pass === 3 ? 3.4 + 6 * (1 - f) : 2.4 + 2.2 * f;
        if (pass === 3) x.globalAlpha = f;
        for (let i = 0; i < n.length && i < 8; i++) {
          const y = rowY(wrap(n[i] - BASE_NOTE, NUM_KEYS));
          x.moveTo(px + r, y); x.arc(px, y, r, 0, TAU); any = true;
        }
        if (pass === 3) { x.strokeStyle = g.enc(1, 'encBright'); x.lineWidth = 1; x.stroke(); x.beginPath(); }
      }
      if (any && pass < 3) { x.fillStyle = pass === 0 ? P.white : g.enc(1, pass === 2 ? 'encBright' : 'enc'); x.fill(); }
    }
    x.globalAlpha = 1;
  },

  enc(i, ticks, c) {
    if (i === 0) {
      // move the cursor; with shift it erases what it passes, with keys held it paints them
      const from = int(c.p.cursor, 0, 15, 0);
      c.send('cursor', { from, d: ticks, erase: !!c.shift });
      c.setParam('cursor', wrap(from + ticks, STEPS));
      return true;
    }
    if (i === 1 && c.shift) {
      c.send('offset', { d: ticks, start: int(c.p.start, 0, 15, 0), length: int(c.p.length, 1, STEPS, STEPS) });
      return true;
    }
    return false;
  },
};
