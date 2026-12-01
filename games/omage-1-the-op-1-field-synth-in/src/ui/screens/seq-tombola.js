// Tombola screen: the drum (gray: shape) with the notes bouncing inside, rotation speed top left
// (blue) with the manual-mode pictogram under it, heaviness (ochre) and bounciness (orange) top right.
// Ball positions and the drum angle come from the audio side about 34 times a second, stamped with the
// audio time. The screen plays them back one report behind, on the display clock, so balls and drum move
// evenly between reports whatever frame a report happens to land in. A wall lights up where a note hits
// it, the hit note flashes and throws a ring; shape, heaviness and bounciness glide when their encoders turn
// (the two numbers show only while they are being set).
import { tombolaSides, tombolaOpen } from '../../shared/defs/seq-tombola.js';

const CX = 160.5, CY = 89, RP = 46.5, BALL = 3.2, MAXB = 16, MAXW = 8, TOP = 21;
const TAU = Math.PI * 2, FRAME = 0.03, AHEAD = 1.3;       // nominal time between reports; how far a late one may be run past
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);
// k: last report taken in; T0, T1: audio time of the two reports in hand; off: audio time minus display time
const mk = () => ({
  k: -1, n: 0, T0: 0, T1: 0, off: 0, a0: 0, a1: 0, sides: 0,
  prev: new Float32Array(MAXB * 2), cur: new Float32Array(MAXB * 2),
  flash: new Float64Array(MAXB).fill(-9), wall: new Float64Array(MAXW).fill(-9),
});
const state = { synth: mk(), drum: mk() };

// take in a new report from the audio side (T: its audio time, t: display time)
function update(st, v, T, t, sides) {
  if (v.k === st.k) return;
  const b = v.b || [], n = Math.min(MAXB, b.length >> 1), first = st.k < 0 || T <= st.T1 || T - st.T1 > 0.2;
  const kept = first || n < st.n ? 0 : st.n;              // notes that carry on from the last report (new ones join at the end)
  st.k = v.k;
  for (let i = 0; i < n * 2; i++) { st.prev[i] = i < kept * 2 ? st.cur[i] : b[i]; st.cur[i] = b[i]; }
  if (n !== st.n) st.flash.fill(-9, kept);
  if (sides !== st.sides) { st.sides = sides; st.wall.fill(-9); }
  for (let i = 0; i < n; i++) {
    if (!((v.h >> i) & 1)) continue;
    st.flash[i] = t;
    // the wall the note is at: walls are counted from the corner that points up when the drum angle is 0
    let th = (Math.atan2(b[i * 2 + 1], b[i * 2]) - v.a + Math.PI / 2) % TAU;
    if (th < 0) th += TAU;
    st.wall[Math.min(sides - 1, Math.floor((th / TAU) * sides))] = t;
  }
  st.a0 = first ? v.a : st.a1; st.a1 = v.a;
  st.T0 = first ? T - FRAME : st.T1; st.T1 = T; st.n = n;
  // audio time against the display clock: a report is seen up to a frame late, so the least late one counts
  const o = T - t;
  if (first || o > st.off || st.off - o > 0.12) st.off = o; else st.off -= 0.0001;
}

// rotation speed: three quarters of a circle with an arrowhead, mirrored for the other direction
function spinIcon(g, x, y, dir, color, turn) {
  const c = g.ctx, r = 6, a0 = -2.2, a1 = 2.5;
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(dir < 0 ? -1 : 1, 1);
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke();
  const ex = r * Math.cos(a1), ey = r * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1);
  c.beginPath();
  c.moveTo(ex + tx * 5, ey + ty * 5); c.lineTo(ex + Math.cos(a1) * 3.6, ey + Math.sin(a1) * 3.6); c.lineTo(ex - Math.cos(a1) * 3.6, ey - Math.sin(a1) * 3.6);
  c.closePath(); c.fill();
  c.restore();
}

// manual mode: an encoder seen from the side and a pointing hand
function manualIcon(g, x, y, on, push) {
  const P = g.pal, c = g.ctx, blue = g.enc(0, on ? 'encBright' : 'encDim');
  g.rect(x - 5.5, y + 3, 11, 3, on ? P.white : P.dark, { fill: true, r: 1.5 });
  g.rect(x - 3.6, y - 3, 7.2, 6.5, on ? P.light : P.dark, { fill: true, r: 1 });
  g.rect(x - 3, y - 6, 6, 4, blue, { fill: true, r: 1.6 });
  c.save(); c.translate(x + 17 - 2.5 * push, y + 1.5 + 1.5 * push); c.rotate(-0.85);
  c.strokeStyle = blue; c.fillStyle = on ? P.navy : P.bg; c.lineWidth = 1.2; c.lineJoin = 'round';
  c.beginPath();                                   // finger, knuckles, cuff
  c.moveTo(-1.4, 0); c.lineTo(-1.4, -7.5); c.arc(0, -7.5, 1.4, Math.PI, 0); c.lineTo(1.4, -1.5);
  c.lineTo(4.6, -1.5); c.arc(4.6, 0, 1.5, -Math.PI / 2, Math.PI / 2 - 0.6); c.lineTo(4.2, 5.5); c.lineTo(-3.6, 5.5); c.lineTo(-4.4, 1.2);
  c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(1.4, -1.5); c.lineTo(1.4, 1.2); c.moveTo(3.2, -1.5); c.lineTo(3.2, 1); c.stroke();
  c.restore();
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p || {}, a = c.a, v = c.view && Array.isArray(c.view.b) ? c.view : null, x = g.ctx, st = state[c.inst] || state.synth, t = c.t;
    const speed = Math.round(num(p.speed, 2)), manual = p.manual >= 0.5, sh = !!c.shift;
    const heavy = c.ease('heavy', Math.max(0, Math.min(99, num(p.heavy, 50))) / 99, 0.09), bounce = c.ease('bounce', Math.max(0, Math.min(99, num(p.bounce, 60))) / 99, 0.09);
    const h0 = sh ? 0 : c.hl[0], m0 = sh ? c.hl[0] : 0, h1 = c.hl[1], h2 = c.hl[2], h3 = c.hl[3];
    const sides = tombolaSides(num(p.shape, 20)), keep = c.ease('keep', 1 - tombolaOpen(num(p.shape, 20)), 0.07);

    // drum angle and how far playback is between the two reports in hand (it runs one report behind)
    let ang = st.a1, u = 1;
    if (v) {
      update(st, v, c.tele && c.tele.time > 0 ? c.tele.time : st.T1 + FRAME, t, sides);
      const gap = Math.max(0.012, st.T1 - st.T0);
      u = Math.max(0, Math.min(AHEAD, (t + st.off - Math.min(gap, 0.05) - st.T0) / gap));
      let da = st.a1 - st.a0;
      if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
      ang = st.a0 + da * u;
    } else st.k = -1;                                   // sequencer off: the drum stands still where it was

    // rotation speed and manual mode (blue): the arrow turns with the drum and twists as the encoder is turned
    spinIcon(g, 20, TOP, speed, g.enc(0, manual ? 'encDim' : 'encBright'), ang + 0.6 * h0 * a.dir[0]);
    g.bigNumber(String(Math.abs(speed)), 31, TOP, 13 * (1 + 0.18 * h0), manual ? P.slate : P.white, { align: 'left', w: 1.1 + 0.5 * h0 });
    manualIcon(g, 20, 37, manual || sh, m0);

    // heaviness: the heavier, the bigger the weight in the disc
    g.text('G-FORCE', 209 - 2 * h1, TOP, { size: 6.5, color: g.enc(1, h1 > 0.3 ? 'encBright' : 'enc'), align: 'right' });
    g.circle(219, TOP, 6.4 + 1.4 * h1, '#3a332b', { fill: true });
    if (h1 > 0.02) { x.globalAlpha = h1; g.circle(219, TOP, 6.4 + 1.4 * h1, g.enc(1, 'encBright'), { w: 1.1 }); x.globalAlpha = 1; }
    g.circle(219, TOP, 1 + 4.2 * heavy + 0.8 * h1, P.white, { fill: true });
    if (h1 > 0.02) { x.globalAlpha = h1; g.text(String(Math.round(num(p.heavy, 50))), 209, TOP + 10.5, { size: 5.5, color: g.enc(1, 'encBright'), align: 'right' }); x.globalAlpha = 1; }
    // bounciness: wedge filling from the left
    g.text('BOUNCE', 276, TOP, { size: 6.5, color: g.enc(3, h3 > 0.3 ? 'encBright' : 'enc'), align: 'right' });
    const wx = 281, ww = 26, wy = TOP + 5, wh = 10 + 2 * h3;
    g.poly([wx, wy, wx + ww, wy, wx + ww, wy - wh], P.deepPurple, { fill: true });
    if (bounce > 0.01) g.poly([wx, wy, wx + ww * bounce, wy, wx + ww * bounce, wy - wh * bounce], g.enc(3, h3 > 0.3 ? 'encBright' : 'enc'), { fill: true });
    if (h3 > 0.02) {
      x.globalAlpha = h3;
      g.poly([wx, wy, wx + ww, wy, wx + ww, wy - wh], g.enc(3, 'encBright'), { closed: true, w: 1 });
      g.text(String(Math.round(num(p.bounce, 60))), 276, TOP + 10.5, { size: 5.5, color: g.enc(3, 'encBright'), align: 'right' });
      x.globalAlpha = 1;
    }

    // drum: every wall on its own, so one that was just hit can light up
    const base = g.enc(2, h2 > 0.3 ? 'encBright' : 'enc');
    for (let pass = 0; pass < 2; pass++) {
      for (let w = 0; w < sides; w++) {
        const f = Math.max(0, 1 - (t - st.wall[w]) / 0.28);
        if (pass === 1 && f <= 0) continue;
        const a0 = ang - Math.PI / 2 + (w * TAU) / sides, a1 = a0 + TAU / sides;
        const ax = Math.cos(a0), ay = Math.sin(a0), bx = Math.cos(a1), by = Math.sin(a1), mx = (ax + bx) / 2, my = (ay + by) / 2;
        if (pass === 0 && !w) x.beginPath();
        x.moveTo(CX + (mx + (ax - mx) * keep) * RP, CY + (my + (ay - my) * keep) * RP);
        x.lineTo(CX + (mx + (bx - mx) * keep) * RP, CY + (my + (by - my) * keep) * RP);
        if (pass === 1) { x.globalAlpha = f * f; x.strokeStyle = P.white; x.lineWidth = 1.8 + 2.4 * f; x.stroke(); x.beginPath(); }
      }
      if (pass === 0) { x.strokeStyle = base; x.lineWidth = 1.8 + 0.7 * h2; x.lineJoin = 'round'; x.stroke(); x.beginPath(); }
    }
    x.globalAlpha = 1;

    // notes
    const stored = c.data && Array.isArray(c.data.notes) ? Math.min(MAXB, c.data.notes.length) : 0;
    if (v || (st.n > 0 && st.n === stored)) {
      for (let i = 0; i < st.n; i++) {
        const bx = CX + (st.prev[i * 2] + (st.cur[i * 2] - st.prev[i * 2]) * u) * RP, by = CY + (st.prev[i * 2 + 1] + (st.cur[i * 2 + 1] - st.prev[i * 2 + 1]) * u) * RP;
        const f = Math.max(0, 1 - (t - st.flash[i]) / 0.2);
        g.circle(bx, by, BALL + 1.5 * f, f > 0.05 ? g.enc(0, 'encBright') : g.enc(0), { fill: true });
        if (f > 0.03) { x.globalAlpha = f; g.circle(bx, by, BALL + 2 + 8 * (1 - f), g.enc(0, 'encBright'), { w: 1.1 }); x.globalAlpha = 1; }
      }
    } else {
      // nothing seen from the audio side yet: the stored notes wait in the middle
      for (let i = 0; i < stored; i++) g.circle(CX + ((i % 4) - 1.5) * 0.17 * RP, CY + (((i / 4) | 0) - 1.5) * 0.17 * RP, BALL, g.enc(0), { fill: true });
    }
  },

  enc(i, ticks, c) {
    if (i !== 0) return false;
    if (c.shift) {
      // manual mode: the drum stops turning by itself and follows the encoder
      if (!(c.p.manual >= 0.5)) c.setParam('manual', 1);
      c.send('turn', { d: ticks });
      return true;
    }
    if (c.p.manual >= 0.5) c.setParam('manual', 0);   // back to automatic rotation, then change the speed
    return false;
  },
};
