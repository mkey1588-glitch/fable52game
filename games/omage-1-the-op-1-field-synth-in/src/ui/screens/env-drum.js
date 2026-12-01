// Drum envelope screen (transient shaper): attack spike, body level (gain), tail lift (release) and
// the time both take (timing, shown as the spans under the curve). On each hit a marker runs along the
// shape and the shape lights up under it, fading with the sound. Nodes glide when turned.
import { paramForEnc, formatParam, paramRange } from '../../shared/defs/util.js';

const X0 = 30, X5 = 290, YB = 116, N = 20, KD = 4;
const fall = (s) => (Math.exp(-KD * s) - Math.exp(-KD)) / (1 - Math.exp(-KD));
const swell = (s) => 1 - Math.sqrt(Math.max(0, 1 - s * s));   // quarter ellipse: flat start, steep finish
const buf = new Float32Array(2 * (N + 1));
const FALLBACK = ['ATTACK', 'GAIN', 'RELEASE', 'TIMING'], EK = ['ed.n0', 'ed.n1', 'ed.n2', 'ed.n3'];
const vals = [0, 0, 0, 0], norms = [0, 0, 0, 0], labels = ['', '', '', ''];
const live = { on: false, glow: 0 };
let hitAt = -Infinity;
// frame geometry read by shapeY()
let gX1 = 0, gX3 = 0, gWa = 1, gWr = 1, gY1 = 0, gYp = 0, gY4 = 0;

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

function stroke(g, x, w, y0, y1, fn, color, lw) {
  for (let i = 0; i <= N; i++) { const s = i / N; buf[2 * i] = x + s * w; buf[2 * i + 1] = y0 + (y1 - y0) * fn(s); }
  g.poly(buf, color, { w: lw });
}

function span(g, x0, x1, y, color, lw) {
  g.line(x0, y, x1, y, color, lw);
  g.line(x0, y - 3, x0, y + 3, color, lw);
  g.line(x1, y - 3, x1, y + 3, color, lw);
}

// height of the shape at x: spike up to the body, the body, the tail
const shapeY = (x) => (x < gX1 ? YB + (gY1 - YB) * swell((x - X0) / gWa) : x < gX3 ? gYp : YB + (gY4 - YB) * fall((x - gX3) / gWr));

// the shape from its start up to x, closed along the zero line (the spike falls back to the body at its node)
function covered(c, xe) {
  c.beginPath(); c.moveTo(X0, YB);
  const ea = Math.min(xe, gX1);
  for (let i = 0; i <= N; i++) { const x = X0 + ((ea - X0) * i) / N; c.lineTo(x, shapeY(x - 1e-4)); }
  if (xe > gX1) {
    c.lineTo(gX1, gYp); c.lineTo(Math.min(xe, gX3), gYp);
    if (xe > gX3) for (let i = 1; i <= N; i++) { const x = gX3 + ((xe - gX3) * i) / N; c.lineTo(x, shapeY(x)); }
  }
  c.lineTo(xe, YB); c.closePath();
}

function legend(g, hl, y) {
  const X = 24, W = 272;
  let size = 7, total = 4 * size * 2.5;
  for (let e = 0; e < 4; e++) total += g.textWidth(labels[e], size);
  if (total > W - 18) { size *= (W - 18) / total; total = W - 18; }
  const slot = size * 2.5, gap = (W - total) / 3;
  let x = X;
  for (let e = 0; e < 4; e++) {
    const lw = g.textWidth(labels[e], size), h = hl[e];
    g.text(labels[e], x, y, { size, color: g.enc(e, h > 0 ? 'encBright' : 'enc') });
    g.text(vals[e], x + lw + size * 0.65, y, { size: size + 3 * h, color: g.pal.white });
    x += lw + slot + gap;
  }
}

export default {
  draw(g, c) {
    const P = g.pal, def = c.def, p = c.p || {}, an = c.a, hl = c.hl, x = g.ctx;
    for (let e = 0; e < 4; e++) {
      const d = def ? paramForEnc(def, e, false) : null;
      if (!d) { vals[e] = ''; norms[e] = 0; labels[e] = FALLBACK[e]; continue; }
      const [lo, hi] = paramRange(d), raw = p[d.id];
      const v = typeof raw === 'number' && Number.isFinite(raw) ? raw : (d.def ?? lo);
      vals[e] = formatParam(d, v); labels[e] = d.label;
      // nodes glide to their values
      norms[e] = c.ease(EK[e], hi > lo ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : 0);
    }
    const a = norms[0], gn = norms[1], rn = norms[2], tn = norms[3];
    const wa = 16 + 44 * tn, wr = 46 + 74 * tn, x1 = X0 + wa, x3 = X5 - wr;
    const yp = YB - (5 + 33 * gn), y1 = yp - (6 + 46 * a), y4 = yp - (4 + 36 * rn);
    gX1 = x1; gX3 = x3; gWa = wa; gWr = wr; gY1 = y1; gYp = yp; gY4 = y4;

    // a hit: the marker crosses the shape, quickly over the spike, then on at an even pace
    const active = !c.tele || c.tele.active === c.inst;
    if (newHit(an) && active) live.on = true;
    const ta = 0.05 + 0.09 * tn, tb = 0.3 + 0.5 * tn, el = an.hit;
    let mx = -1;
    if (live.on) {
      if (el < ta) mx = X0 + (el / ta) * wa;
      else if (el < ta + tb) mx = x1 + ((el - ta) / tb) * (X5 - x1);
      else live.on = false;
    }
    // the shape glows with the hit and fades with the sound
    const lv = Math.min(1, an.level * 1.8), target = live.on ? Math.max(lv, 0.35) : el < 2 ? lv : 0;
    live.glow += (target - live.glow) * (1 - Math.exp(-an.dt / (target > live.glow ? 0.02 : 0.12)));
    if (live.glow < 0.004) live.glow = 0;
    const glow = live.glow;
    if (glow > 0) {
      covered(x, mx >= 0 ? mx : X5);
      x.globalAlpha = 0.26 * glow; x.fillStyle = P.light; x.fill(); x.globalAlpha = 1;
    }

    // zero line and drops
    g.dash(X0, YB, X5, YB, P.dark, 1, 7, 3);
    g.line(x1, y1, x1, YB, P.darker, 1);
    g.line(x3, y4, x3, YB, P.darker, 1);

    // body level
    g.line(x1, yp, x3, yp, g.enc(1, hl[1] > 0 || (mx >= x1 && mx < x3) ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[1]);
    // attack spike: it jumps with the hit
    stroke(g, X0, wa, YB, y1, swell, g.enc(0, hl[0] > 0 || an.kick > 0.2 ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[0] + 1.2 * an.kick);
    // tail
    stroke(g, x3, wr, YB, y4, fall, g.enc(2, hl[2] > 0 || mx >= x3 ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[2]);
    // timing spans
    span(g, X0, x1, YB + 12, g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), 1.2 + 0.7 * hl[3]);
    span(g, x3, X5, YB + 12, g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), 1.2 + 0.7 * hl[3]);

    g.circle(X0, YB, 3.2, g.enc(0), { fill: true });
    g.circle(x1, y1, 3.2 + 2 * hl[0] + 1.5 * an.kick, g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(x1, yp, 3.2 + 2 * hl[1], g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(x3, yp, 3.2 + 2 * hl[1], g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(x3, y4, 3.2 + 2 * hl[2], g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(X5, YB, 3.2, g.enc(2), { fill: true });

    if (mx >= 0) {
      const y = shapeY(mx);
      g.line(mx, y, mx, YB, P.light, 1);
      g.circle(mx, y, 4.6 + 4 * an.kick, P.white, { w: 1.2 + an.kick });
      g.circle(mx, y, 1.8, P.white, { fill: true });
    }

    legend(g, hl, 12);
  },
};
