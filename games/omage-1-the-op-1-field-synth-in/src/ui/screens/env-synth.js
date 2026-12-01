// Synth envelope screen: attack, decay, sustain and release as one curve with a node per stage.
// On every note a marker runs along the curve in the envelope's own time: up the attack, down the decay,
// along the plateau while a key is down and down the release when it is let go; the part it has covered
// is lit. Nodes glide when turned. While shift is held: the play mode page.
import { paramForEnc, formatParam, paramRange } from '../../shared/defs/util.js';

const X0 = 32, YB = 128, YT = 32, H = YB - YT;
const MIN_W = 4, SEG_W = 62, SUS_W = 62, N = 20;
const KA = 3, KD = 4.6;
const rise = (s) => (1 - Math.exp(-KA * s)) / (1 - Math.exp(-KA));        // 0 -> 1, easing into the top
const fall = (s) => (Math.exp(-KD * s) - Math.exp(-KD)) / (1 - Math.exp(-KD)); // 1 -> 0, settling
const climb = (s) => 1 - rise(s);
const buf = new Float32Array(2 * (N + 1));
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const LABELS = ['ATTACK', 'DECAY', 'SUSTAIN', 'RELEASE'], shown = [0, 0, 0, 0];
const PK = ['es.pm0', 'es.pm1', 'es.pm2', 'es.pm3'];
const seg = (v) => MIN_W + (Math.max(0, Math.min(99, v)) / 99) * SEG_W;
// stage times as the voice runs them (0..99 -> seconds)
const envTime = (v) => { const x = Math.max(0, Math.min(99, v)) / 99; return 0.001 + 12 * x * x * x; };

// marker: position on the curve (0..1 attack, ..2 decay, ..3 plateau, ..4 release), -1 = hidden
const live = { q: -1, gate: false, rel: 0, done: 0 };
let hitAt = -Infinity;
// frame geometry read by the path helpers
let gWa = 0, gWd = 0, gWr = 0, gXa = 0, gXd = 0, gXs = 0, gYs = 0, qx = 0, qy = 0;

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

function stroke(g, x, w, y0, y1, fn, color, lw) {
  for (let i = 0; i <= N; i++) { const s = i / N; buf[2 * i] = x + s * w; buf[2 * i + 1] = y1 + (y0 - y1) * fn(s); }
  g.poly(buf, color, { w: lw });
}

// point at curve position q -> qx, qy
function at(q) {
  if (q <= 1) { qx = X0 + q * gWa; qy = YB - H * rise(q); }
  else if (q <= 2) { qx = gXa + (q - 1) * gWd; qy = gYs + (YT - gYs) * fall(q - 1); }
  else if (q <= 3) { qx = gXd + (q - 2) * SUS_W; qy = gYs; }
  else { const s = q > 4 ? 1 : q - 3; qx = gXs + s * gWr; qy = YB + (gYs - YB) * fall(s); }
}

// the curve from its start up to position q, closed along the base line
function covered(x, q) {
  x.beginPath(); x.moveTo(X0, YB);
  const stages = Math.min(3, Math.floor(q));
  for (let k = 0; k <= stages; k++) {
    const end = Math.min(1, q - k);
    if (k === 2) { at(2 + end); x.lineTo(qx, qy); continue; }
    for (let i = 0; i <= N; i++) { at(k + (i / N) * end); x.lineTo(qx, qy); }
  }
  x.lineTo(qx, YB); x.closePath();
}

function legend(g, values, hl, y) {
  const X = 24, W = 272, size = 7;
  let total = 4 * size * 2.5;
  for (let e = 0; e < 4; e++) total += g.textWidth(LABELS[e], size);
  const slot = size * 2.5, gap = (W - total) / 3;
  let x = X;
  for (let e = 0; e < 4; e++) {
    const lw = g.textWidth(LABELS[e], size), h = hl[e];
    g.text(LABELS[e], x, y, { size, color: g.enc(e, h > 0 ? 'encBright' : 'enc') });
    g.text(values[e], x + lw + size * 0.65, y, { size: size + 3 * h, color: g.pal.white });
    x += lw + slot + gap;
  }
}

function drawPlayMode(g, c) {
  const P = g.pal, X = 30, XV = 184, X1 = 290;
  for (let e = 0; e < 4; e++) {
    const p = paramForEnc(c.def, e, true);
    if (!p) continue;
    const h = c.hl[e], y = 30 + e * 30, col = g.enc(e, h > 0 ? 'encBright' : 'enc'), [lo, hi] = paramRange(p);
    const v = num(c.p[p.id], p.def ?? lo), n = c.ease(PK[e], hi > lo ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : 0, 0.07);
    let txt = formatParam(p, v);
    if (p.id === 'bend') txt = `${Math.round(v)} SEMITONE${Math.round(v) === 1 ? '' : 'S'}`;
    let size = 11;
    const lw = g.textWidth(p.label, size), vw = g.textWidth(txt, size);
    if (lw > XV - X - 10) size *= (XV - X - 10) / lw;
    g.text(p.label, X, y, { size, color: col });
    g.text(txt, XV, y, { size: (vw > 316 - XV ? (11 * (316 - XV)) / vw : 11) * (1 + 0.12 * h), color: h > 0 ? P.white : col });
    // value rule under the row: one segment per step for short ranges, a level line otherwise
    const my = y + 12, steps = p.options ? p.options.length : hi - lo + 1;
    if (p.options || steps <= 16) {
      const gap = 4, w = (X1 - X - gap * (steps - 1)) / steps, at = Math.round(v - lo);
      for (let i = 0; i < steps; i++) {
        const on = p.options ? i === at : i <= at;
        g.line(X + i * (w + gap), my, X + i * (w + gap) + w, my, on ? col : P.darker, on ? 1.5 + h : 1);
      }
    } else {
      const x = X + (X1 - X) * n;
      g.line(X, my, X1, my, P.darker, 1);
      g.line(X, my, x, my, col, 1.5 + 0.6 * h);
      g.line(x, my - 3 - 2 * h, x, my + 3 + 2 * h, col, 1.5 + 0.6 * h);
    }
  }
}

export default {
  draw(g, c) {
    if (c.shift && c.def && paramForEnc(c.def, 0, true)) { drawPlayMode(g, c); return; }
    const P = g.pal, p = c.p, x = g.ctx, an = c.a, hl = c.hl;
    const av = num(p.attack, 2), dv = num(p.decay, 40), sv = Math.max(0, Math.min(99, num(p.sustain, 70))), rv = num(p.release, 30);
    // nodes glide to their values
    const wa = c.ease('es.wa', seg(av)), wd = c.ease('es.wd', seg(dv)), s = c.ease('es.su', sv / 99), wr = c.ease('es.wr', seg(rv));
    const xa = X0 + wa, xd = xa + wd, xs = xd + SUS_W, xr = xs + wr, ys = YB - H * s;
    gWa = wa; gWd = wd; gWr = wr; gXa = xa; gXd = xd; gXs = xs; gYs = ys;

    // where the newest voice is in its envelope, by the clock; the smoothed position runs along the curve
    const active = !c.tele || c.tele.active === c.inst;
    if (newHit(an) && active) { live.q = 0; live.gate = true; live.rel = 0; live.done = 0; }
    let q = live.q, show = 1;
    if (q >= 0) {
      const ta = envTime(av), td = envTime(dv), tr = envTime(rv), el = an.hit;
      const down = an.notes.length > 0 || el < 0.12;
      if (live.gate && !down) { live.gate = false; live.rel = an.t; }
      let to;
      if (live.gate) to = el < ta ? el / ta : el < ta + td ? 1 + (el - ta) / td : 2 + 0.94 * (1 - Math.exp(-(el - ta - td) / 1.2));
      else to = 3 + Math.min(1, (an.t - live.rel) / tr);
      q += (to - q) * (1 - Math.exp(-an.dt / 0.035));
      if (to - q < 0.002) q = to;
      // done when the release has run out, or the voice has gone quiet: the marker fades where it is
      if (!live.gate && !live.done && (q >= 3.999 || (an.env < 0.004 && an.t - live.rel > 0.25))) live.done = an.t;
      if (live.done) { show = 1 - (an.t - live.done) / 0.22; if (show <= 0) q = -1; }
      live.q = q;
    }

    // the part of the envelope the note has covered
    if (q >= 0) {
      covered(x, q);
      x.globalAlpha = (0.16 + 0.1 * an.env) * show; x.fillStyle = P.light; x.fill(); x.globalAlpha = 1;
    }

    // guides
    g.line(X0, YB, 296, YB, P.darker, 1);
    g.line(xa, YT, xa, YB, hl[0] > 0 ? P.dark : P.darker, 1);
    g.line(xd, ys, xd, YB, hl[1] > 0 ? P.dark : P.darker, 1);
    g.line(xs, ys, xs, YB, hl[2] > 0 ? P.dark : P.darker, 1);
    g.dash(X0, YT, 296, YT, P.navy, 1, 2, 4);

    // the four stages, each in its encoder colour; the one the marker is on is lit
    const st = q < 0 ? -1 : Math.min(3, Math.floor(q));
    stroke(g, X0, wa, YB, YT, climb, g.enc(0, st === 0 || hl[0] > 0 ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[0]);
    stroke(g, xa, wd, YT, ys, fall, g.enc(1, st === 1 || hl[1] > 0 ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[1]);
    g.line(xd, ys, xs, ys, g.enc(2, st === 2 || hl[2] > 0 ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[2]);
    stroke(g, xs, wr, ys, YB, fall, g.enc(3, st === 3 || hl[3] > 0 ? 'encBright' : 'enc'), 1.5 + 0.7 * hl[3]);
    g.circle(X0, YB, 2.2, g.enc(0), { fill: true });
    g.circle(xa, YT, 3.2 + 2 * hl[0], g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(xd, ys, 3.2 + 2 * hl[1], g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(xs, ys, 3.2 + 2 * hl[2], g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.circle(xr, YB, 3.2 + 2 * hl[3], g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), { fill: true });

    // marker
    if (q >= 0) {
      at(q);
      x.globalAlpha = show;
      g.line(qx, qy, qx, YB, P.light, 1);
      g.circle(qx, qy, 4.6 + 4 * an.kick, P.white, { w: 1.2 + an.kick });
      g.circle(qx, qy, 1.8, P.white, { fill: true });
      x.globalAlpha = 1;
    }

    shown[0] = Math.round(av); shown[1] = Math.round(dv); shown[2] = Math.round(sv); shown[3] = Math.round(rv);
    legend(g, shown, hl, 12);
  },
};
