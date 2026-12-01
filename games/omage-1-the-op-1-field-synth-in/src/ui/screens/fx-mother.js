// Mother screen: a hall drawn in perspective. Distance (blue) pushes the far wall away and sends
// the small doll further down the hall; gate (ochre) swings the door shut in front of her; color
// (gray) tilts the row of tone bars; mix (orange) fills the meter and lets more of the red
// reflections bounce between the walls. The big doll in front carries the live signal in her apron.
// The room breathes with the reverb: a hit makes the hall and the doll swell and sends a wave front
// to the far wall and back, and everything relaxes over the decay time the distance sets. The
// small doll answers with the tail. In silence the hall is still.
import { decaySeconds } from '../../shared/defs/fx-mother.js';

const X0 = 10, Y0 = 6, X1 = 310, Y1 = 154, VX = 158, VY = 62;   // mouth of the hall, vanishing point
const NX = 10, NY = 6;                                           // wall divisions
const DX = 66, DY = 68, DW = 30, DH = 56;                        // door
const BX = 170, BTOP = 24, BH = 176;                             // big doll
// right half of the doll outline in units of its height: c1x, c1y, c2x, c2y, x, y per curve
const SEG = [
  0.084, 0, 0.135, 0.07, 0.135, 0.17,
  0.135, 0.26, 0.1, 0.28, 0.1, 0.335,
  0.1, 0.43, 0.215, 0.5, 0.215, 0.67,
  0.215, 0.83, 0.18, 0.95, 0.165, 1,
];
// reflections: depth fraction and height of the hit on the right wall, then on the left wall
const RAYS = [0.3, 34, 0.62, 96, 0.5, 78, 0.85, 30, 0.72, 112, 0.97, 70];

let breath = 0, tail = 0, call = 0, lastHit = Infinity;

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const u = (v) => (v > 0 ? (v < 99 ? v / 99 : 1) : 0);
const frac = (x) => x - Math.floor(x);
const c01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const px = (x, s) => VX + (x - VX) * s, py = (y, s) => VY + (y - VY) * s;

function dollPath(c, cx, top, h) {
  c.beginPath(); c.moveTo(cx, top);
  for (let k = 0; k < 24; k += 6) c.bezierCurveTo(cx + SEG[k] * h, top + SEG[k + 1] * h, cx + SEG[k + 2] * h, top + SEG[k + 3] * h, cx + SEG[k + 4] * h, top + SEG[k + 5] * h);
  c.lineTo(cx - SEG[22] * h, top + h);
  for (let k = 18; k >= 0; k -= 6) {
    const ex = k ? SEG[k - 2] : 0, ey = k ? SEG[k - 1] : 0;
    c.bezierCurveTo(cx - SEG[k + 2] * h, top + SEG[k + 3] * h, cx - SEG[k] * h, top + SEG[k + 1] * h, cx - ex * h, top + ey * h);
  }
  c.closePath();
}

/** Nesting doll: outline, face, kerchief knot and apron. */
function doll(g, cx, top, h, color, w, fill, blink) {
  const c = g.ctx;
  dollPath(c, cx, top, h);
  if (fill) { c.fillStyle = g.pal.bg; c.fill(); }
  c.strokeStyle = color; c.lineWidth = w; c.stroke();
  const fy = top + 0.185 * h;
  g.circle(cx, fy, 0.082 * h, color, { w });
  if (h < 60) return;
  if (blink) {
    g.line(cx - 0.043 * h, fy - 0.01 * h, cx - 0.021 * h, fy - 0.01 * h, color, w * 0.8);
    g.line(cx + 0.021 * h, fy - 0.01 * h, cx + 0.043 * h, fy - 0.01 * h, color, w * 0.8);
  } else {
    g.circle(cx - 0.032 * h, fy - 0.012 * h, 0.009 * h, color, { fill: true });
    g.circle(cx + 0.032 * h, fy - 0.012 * h, 0.009 * h, color, { fill: true });
  }
  g.arc(cx, fy + 0.012 * h, 0.034 * h, 0.2 * Math.PI, 0.8 * Math.PI, color, w * 0.8);
  g.line(cx, top + 0.285 * h, cx - 0.036 * h, top + 0.33 * h, color, w * 0.8);
  g.line(cx, top + 0.285 * h, cx + 0.036 * h, top + 0.33 * h, color, w * 0.8);
  c.beginPath(); c.ellipse(cx, top + 0.67 * h, 0.125 * h, 0.19 * h, 0, 0, Math.PI * 2);
  c.strokeStyle = color; c.lineWidth = w * 0.8; c.stroke();
}

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

/** The hall, `depth` deep; q < 1 pulls every cross-section towards the viewer (the room swelling). */
function hall(g, depth, q) {
  const c = g.ctx, pal = g.pal, sB = 1 / (1 + depth * q);
  c.lineWidth = 1; c.strokeStyle = pal.darker; c.beginPath();
  for (let i = 0; i <= NX; i++) {
    const x = X0 + ((X1 - X0) * i) / NX, xb = px(x, sB);
    c.moveTo(x, Y0); c.lineTo(xb, py(Y0, sB)); c.lineTo(xb, py(Y1, sB)); c.lineTo(x, Y1);
  }
  for (let j = 0; j <= NY; j++) {
    const y = Y0 + ((Y1 - Y0) * j) / NY, yb = py(y, sB);
    c.moveTo(X0, y); c.lineTo(px(X0, sB), yb); c.lineTo(px(X1, sB), yb); c.lineTo(X1, y);
  }
  for (let z = 0.5; z < depth; z += 0.5) {
    const s = 1 / (1 + z * q);
    c.rect(px(X0, s), py(Y0, s), (X1 - X0) * s, (Y1 - Y0) * s);
  }
  c.stroke();
  // far wall and the four edges of the hall
  c.strokeStyle = pal.dark; c.lineWidth = 1.2; c.beginPath();
  c.rect(px(X0, sB), py(Y0, sB), (X1 - X0) * sB, (Y1 - Y0) * sB);
  c.moveTo(X0, Y0); c.lineTo(px(X0, sB), py(Y0, sB)); c.moveTo(X1, Y0); c.lineTo(px(X1, sB), py(Y0, sB));
  c.moveTo(X0, Y1); c.lineTo(px(X0, sB), py(Y1, sB)); c.moveTo(X1, Y1); c.lineTo(px(X1, sB), py(Y1, sB));
  c.stroke();
}

function door(g, shut, dU, grow, hot) {
  const c = g.ctx, pal = g.pal, col = g.enc(1);
  const edge = DX + DW * shut, sk = 5 * Math.sqrt(1 - shut * shut);
  g.rect(DX, DY, DW, DH, pal.bg, { fill: true });
  if (shut < 0.98) {
    c.save(); c.beginPath(); c.rect(edge, DY, DX + DW - edge, DH); c.clip();
    const h = (36 - 18 * dU) * (1 + grow), base = DY + DH - 3 - 9 * dU;
    g.line(DX, base, DX + DW, base, pal.darker, 1);
    doll(g, DX + DW * 0.57, base - h, h, g.enc(0, 'encBright'), 1.1, true);
    c.restore();
  }
  g.rect(DX, DY, DW, DH, col, { w: 1.4 + 0.6 * hot });
  // the leaf hangs on the left post; its free edge comes towards the viewer as it opens
  if (shut > 0.03) {
    c.beginPath(); c.moveTo(DX, DY); c.lineTo(edge, DY - sk); c.lineTo(edge, DY + DH + sk); c.lineTo(DX, DY + DH); c.closePath();
    c.fillStyle = pal.bg; c.fill(); c.strokeStyle = col; c.lineWidth = 1.4; c.stroke();
    g.line(DX, DY + DH * 0.5, edge, DY + DH * 0.5, g.enc(1, 'encDim'), 1);
    if (shut > 0.2) g.circle(edge - 3.5, DY + DH * 0.57, 1.2, col, { fill: true });
  } else g.line(DX, DY - sk, DX, DY + DH + sk, col, 1.8);
}

export default {
  draw(g, c) {
    const p = c.p || {}, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, t = c.t || 0, dt = a.dt;
    const distance = num(p.distance, 48), gate = num(p.gate, 0), color = num(p.color, 50), mix = num(p.mix, 35);
    const dU = c.ease('mo.d', u(distance), 0.12), cU = c.ease('mo.c', u(color), 0.09), mU = c.ease('mo.m', u(mix), 0.09);
    const gU = c01(c.spring('mo.g', u(gate), 3.2, 0.62));
    const depth = 0.6 + 4.6 * dU;

    // the room: fills at once with the sound and empties over the decay time
    const lv = c01(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);
    const fall = Math.max(0.18, decaySeconds(distance) / 5);
    breath = lv > breath ? breath + (lv - breath) * (1 - Math.exp(-dt / 0.03)) : breath * Math.exp(-dt / fall);
    if (breath < 0.003) breath = 0;
    tail += (breath - tail) * (1 - Math.exp(-dt / 0.18));          // what comes back lags behind
    if (tail < 0.003 && breath === 0) tail = 0;
    const bump = c.spring('mo.b', a.kick, 3.6, 0.38);              // a hit overshoots and settles
    const swell = c01(breath * 0.9 + 0.5 * bump);
    if (a.hit < lastHit - 1e-4 && tail < 0.05) call = 0;           // a new call starts at her head
    lastHit = a.hit;
    if (breath > 0) call += dt * 0.7; if (call > 64) call -= 64;

    hall(g, depth, 1 - 0.2 * swell);

    // a wave front runs down the hall at every hit and comes back fainter; the longer the hall
    // the longer the trip
    const trip = 0.45 + 1.5 * dU, run = a.hit / trip;
    if (run < 2) {
      const pos = run < 1 ? run : 2 - run, sw = 1 / (1 + depth * pos);
      ctx.globalAlpha = (run < 1 ? 1 - 0.55 * run : 0.45 * (2 - run)) * (0.35 + 0.65 * c01(breath * 2));
      g.rect(px(X0, sw), py(Y0, sw), (X1 - X0) * sw, (Y1 - Y0) * sw, g.enc(0, run < 1 ? 'encBright' : 'enc'), { w: run < 1 ? 1.2 + a.kick : 1 });
      ctx.globalAlpha = 1;
    }

    // reflections: head -> right wall -> left wall, more of them as the mix goes wet; a spark
    // rides along each one after a hit
    const bh = BH * (1 + 0.05 * swell), btop = BTOP - (bh - BH) * 0.4;
    const hx = BX + 0.135 * bh + 4, hy = btop + 0.17 * bh, red = g.enc(3, hl[3] > 0 ? 'encBright' : 'enc');
    for (let k = 0; k < 3; k++) {
      let al = mU * 3 - k; if (al <= 0.02) break; if (al > 1) al = 1;
      const s1 = 1 / (1 + depth * RAYS[k * 4]), s2 = 1 / (1 + depth * RAYS[k * 4 + 2]);
      const wx = px(X1, s1), wy = py(RAYS[k * 4 + 1], s1), lx = px(X0, s2), ly = py(RAYS[k * 4 + 3], s2);
      ctx.globalAlpha = al * c01(0.4 + 0.6 * c01(tail * 2) + 0.3 * hl[3]);
      g.line(hx, hy, wx, wy, red, 1); g.line(wx, wy, lx, ly, red, 1);
      g.circle(wx, wy, 1.4 + 1.2 * c01(tail * 2), red, { fill: true });
      const q = (a.hit - k * 0.11) / (0.45 + dU);
      if (q > 0 && q < 2) {
        ctx.globalAlpha = al;
        if (q < 1) g.circle(hx + (wx - hx) * q, hy + (wy - hy) * q, 1.8, red, { fill: true });
        else g.circle(wx + (lx - wx) * (q - 1), wy + (ly - wy) * (q - 1), 1.6 * (2 - q) + 0.4, red, { fill: true });
      }
    }
    ctx.globalAlpha = 1;

    // the small doll down the hall grows with what comes back
    door(g, gU, dU, 0.14 * c01(tail * 1.6), hl[1]);

    // the call: arcs leaving both sides of the head while the room sounds
    if (breath > 0.004) {
      const hr = 0.135 * bh, loud = c01(breath * 1.8);
      for (let k = 0; k < 3; k++) {
        const q = call - k / 3;
        if (q < 0) continue;
        const f = frac(q), r = hr + 5 + 26 * f;
        ctx.globalAlpha = (1 - f) * loud;
        g.arc(BX, hy, r, -0.42, 0.42, red, 1.3);
        g.arc(BX, hy, r, Math.PI - 0.42, Math.PI + 0.42, red, 1.3);
      }
      ctx.globalAlpha = 1;
    }

    const b1 = t % 5.3, b2 = t % 12.7;
    doll(g, BX, btop, bh, g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), 1.5 + 0.5 * a.kick, true, b1 < 0.12 || (b2 > 6 && b2 < 6.11));
    const sc = a.scope;
    g.wave(sc && sc.length ? sc : null, BX - 0.1 * bh, btop + 0.6 * bh, 0.2 * bh, 0.13 * bh, g.enc(0, 'encBright'), { gain: 2.5 });

    // distance
    g.text('DISTANCE', 20, 16, { size: 7.5, color: g.enc(0, 'encBright') });
    readout(g, String(Math.round(distance)), 19, 37, 20, pal.light, pal.white, hl[0]);
    g.text(decaySeconds(distance).toFixed(1) + ' S', 20, 54 + hl[0], { size: 5.5, color: hl[0] > 0 ? pal.light : pal.slate });

    // gate
    const gl = g.textWidth('GATE', 7.5);
    g.text('GATE', DX - 6, 141, { size: 7.5, color: g.enc(1, 'encBright') });
    readout(g, gate >= 0.5 ? String(Math.round(gate)) : 'OPEN', DX - 6 + gl + 5, 141, 7.5, pal.light, pal.white, hl[1]);

    // color: nine bands from low to high; dark rooms lose the top, bright rooms the bottom.
    // The bands dance a little with the tail.
    for (let i = 0; i < 9; i++) {
      const q = i / 8, lev = cU < 0.5 ? 1 - (1 - 2 * cU) * q : 1 - (2 * cU - 1) * (1 - q);
      const h = 2.5 + 14 * lev + 3 * lev * c01(tail * 2) * (0.5 + 0.5 * Math.sin(call * 9 + i * 1.9));
      g.rect(224 + i * 5.5, 138 - h, 3, h, lev > 0.5 ? g.enc(2, hl[2] > 0 ? 'encBright' : 'enc') : pal.slate, { fill: true });
    }
    const cl = g.textWidth('COLOR', 7.5);
    g.text('COLOR', 224, 148, { size: 7.5, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(color)), 224 + cl + 5, 148, 7.5, pal.light, pal.white, hl[2]);

    // mix
    g.text('MIX', 302, 97, { size: 7.5, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    const lit = mU * 12;
    for (let i = 0; i < 12; i++) {
      const y = 150 - i * 4, on = i < Math.round(lit);
      g.line(288, y, 302, y, on ? g.enc(3) : pal.light, on ? 1.8 : 1.1);
    }
  },
};
