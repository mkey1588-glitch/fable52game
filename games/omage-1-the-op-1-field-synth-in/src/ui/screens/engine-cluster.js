// Cluster screen: four value badges with dial tails over four strings, one per encoder. The strings
// lie flat until a note sounds; then ripples travel along them, as tall as the sound is loud, and die
// away with it. Every string is a bundle with one strand per wave, spread pulls strings and strands
// apart, and with unitor neighbouring strands beat against each other. Each string also carries its
// encoder's packet: blue one ripple per wave, ochre leaning with the wave envelope, gray widening
// with spread, orange splitting into its unitor twin. Turning an encoder plucks its string.
import { paramForEnc, formatParam, norm } from '../../shared/defs/util.js';

const BX = [77, 132, 188, 242], BY = 34;
const TAU = Math.PI * 2;
const X0 = 10, X1 = 310, RIGHT = 222;
const OFF = [0, 11, 25, 44], AMP = [3.2, 5.2, 6.6, 8.5], SPEED = [1.6, 1.3, 1, 0.8];
const NK = ['n0', 'n1', 'n2', 'n3'], HK = ['h0', 'h1', 'h2', 'h3'];
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const act = [0, 0, 0, 0];
// travel of the ripples, drift between the strands of a bundle, beat between neighbours
let phase = 0, drift = 0, beat = 0;

function badge(g, x, y, text, enc, n, r) {
  // tail on the rim works as a dial pointer over a 270 degree sweep
  const a = (135 + 270 * n) * (Math.PI / 180);
  const ca = Math.cos(a), sa = Math.sin(a), c = g.ctx;
  c.fillStyle = g.enc(enc); c.beginPath();
  c.moveTo(x + ca * (r + 4.5), y + sa * (r + 4.5));
  c.lineTo(x + ca * (r - 2) - sa * 4, y + sa * (r - 2) + ca * 4);
  c.lineTo(x + ca * (r - 2) + sa * 4, y + sa * (r - 2) - ca * 4);
  c.closePath(); c.fill();
  g.bubble(x, y, text, enc, { r, size: r * 0.8 });
}

// One strand: flat, a ripple packet between xa and xb, flat again.
function strand(g, y, color, lw, xa, xb, amp, cycles, rise, ph) {
  const c = g.ctx;
  c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); c.moveTo(X0, y);
  if (amp > 0.04 && xb - xa > 4) {
    const a = xa < X0 ? X0 : xa, b = xb > X1 ? X1 : xb, n = Math.max(8, Math.ceil((b - a) / 2.2)), span = xb - xa;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n, u = (x - xa) / span;
      const e = smooth(u / rise) * smooth((1 - u) / 0.16);
      c.lineTo(x, y - amp * e * (Math.sin(TAU * (cycles * u - ph)) * 0.78 + Math.sin(TAU * (cycles * 1.9 * u - ph * 1.7 + 0.2)) * 0.22 * u));
    }
  }
  c.lineTo(X1, y); c.stroke();
}

export default {
  draw(g, c) {
    const def = c.def, p = c.p, a = c.a, ctx = g.ctx;
    // the sound, with a floor so the strings come to rest
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    const sound = Math.max(lvl, a.kick * 0.6);

    let busy = sound;
    for (let e = 0; e < 4; e++) {
      const d = paramForEnc(def, e, false), h = c.ease(HK[e], c.hl[e], 0.05);
      // a turned encoder plucks its own string
      act[e] = Math.max(sound, h * 0.62);
      if (act[e] > busy) busy = act[e];
      badge(g, BX[e], BY, formatParam(d, p[d.id]), e, c.ease(NK[e], norm(d, p[d.id]), 0.07), 10 + 1.6 * h);
      g.text(d.label, BX[e], BY + 22 + 1.2 * h, { size: 7, color: g.enc(e), align: 'center' });
      if (h > 0.02) { ctx.globalAlpha = h; g.text(d.label, BX[e], BY + 22 + 1.2 * h, { size: 7, color: g.enc(e, 'encBright'), align: 'center' }); ctx.globalAlpha = 1; }
    }

    const wv = c.ease('wv', Math.round(p.waves), 0.09), w = c.ease('we', p.waveEnv / 99, 0.09);
    const s = c.ease('sp', p.spread / 99, 0.09), u = c.ease('un', p.unitor / 99, 0.09);
    // higher notes run faster; nothing moves once the strings are at rest
    let pitch = (a.hitNote - 36) / 48; pitch = pitch < 0 ? 0 : pitch > 1 ? 1 : pitch;
    const run = a.dt * (0.75 + 0.9 * pitch) * Math.min(1, busy * 3) * (lvl > 0.02 ? 1 : 0.45);
    phase = (phase + run) % 100; drift = (drift + run * 0.07 * (0.3 + s)) % 100; beat = (beat + run * (0.5 + 1.9 * u)) % 1;
    const throb = Math.sin(TAU * beat) * 0.5 * u;
    const gap = 1.3 + 2.6 * s, k = 0.68 + 0.8 * s;

    for (let i = 0; i < 4; i++) {
      const y = 80 + OFF[i] * k, live = act[i], ph = phase * SPEED[i];
      // packet of this string
      let xa = RIGHT - 150, xb = RIGHT + 8, cycles = 3.5, rise = 0.25;
      if (i === 0) { xa = RIGHT - 16 - wv * 13; xb = RIGHT; cycles = wv; }
      else if (i === 1) { xa = RIGHT - 100; xb = RIGHT + 2; rise = 0.06 + 0.86 * w; }
      else if (i === 2) { xa = RIGHT - 34 - 170 * s; xb = RIGHT + 4 + 60 * s; }
      const amp = AMP[i] * 1.3 * live;
      // the other waves of the bundle fan out around the string while it moves
      const fan = smooth(live * 1.6);
      if (fan > 0.02) {
        for (let j = 1; j < 6; j++) {
          const here = wv - j;
          if (here <= 0.02) break;
          const side = j & 1 ? -1 : 1, rank = (j + 1) >> 1, pr = here > 1 ? 1 : here;
          const q = (i + j) & 1 ? -1 : 1;
          strand(g, y + side * rank * gap * pr * fan, g.enc(i, 'encDim'), 1, xa, xb, amp * (0.9 - 0.08 * rank) * (1 + q * throb), cycles, rise, ph + side * rank * (drift + 0.09));
        }
      }
      // orange: the twin separates from the string as unitor rises
      if (i === 3 && u > 0.005) strand(g, y + 3.5 * u, g.enc(3, 'encDim'), 1.2, xa, xb, (AMP[3] + 2 * u) * 1.3 * live * (1 + throb), cycles, rise, ph + 0.22 * u);
      strand(g, y, g.enc(i), i === 3 ? 1.5 : 1.4, xa, xb, amp * (1 + (i & 1 ? -1 : 1) * throb), cycles, rise, ph);
    }
  },
};
