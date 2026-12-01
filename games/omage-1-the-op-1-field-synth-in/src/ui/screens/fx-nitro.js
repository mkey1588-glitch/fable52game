// Nitro screen: the view from a driving seat. The ridge on the horizon is the filter's response:
// its left slope is the low cut (blue), its right slope the high cut (orange), and the peaks grow
// with the resonance. Two gauges repeat the cutoffs, the cluster on the dash shows how far the
// input level pushes them (ochre), and the lever sets Q (gray). The gauge needles ride the input
// level like real needles (a tick outside the scale stays where each cutoff is set), the ridge
// slides with them, its peaks throb with every hit, and the road runs only while there is sound.
import { lowsHz, highsHz, resonance, FOLLOW_OCT } from '../../shared/defs/fx-nitro.js';

const HX0 = 92, HX1 = 228, HY = 66, HTOP = 20;      // ridge box, horizon
const F0 = 16, F1 = 20000, LOGR = Math.log(F1 / F0);
const N = 68;
const ys = new Float32Array(N + 1), ghost = new Float32Array(N + 1);
const GA0 = Math.PI * 1.15, GA1 = Math.PI * 1.85;
let road = 0, drive = 0, thr = 0;

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const c01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const fx = (hz) => HX0 + (HX1 - HX0) * c01(Math.log(hz / F0) / LOGR);

/** Response of the low cut and high cut in series, as heights above the horizon. */
function ridge(out, fh, fl, qh, ql) {
  const ih = 1 / (qh * qh), il = 1 / (ql * ql);
  for (let i = 0; i <= N; i++) {
    const f = F0 * Math.exp((LOGR * i) / N);
    let r = f / fh; r *= r;
    const hp = (r * r) / ((1 - r) * (1 - r) + r * ih);
    r = f / fl; r *= r;
    const lp = 1 / ((1 - r) * (1 - r) + r * il);
    const db = 4.3429448 * Math.log(hp * lp + 1e-9);
    out[i] = HY - c01((db + 36) / 62) * (HY - HTOP);
  }
}

function trace(c, arr, i0, i1) {
  const dx = (HX1 - HX0) / N;
  c.beginPath(); c.moveTo(HX0 + i0 * dx, arr[i0]);
  for (let i = i0 + 1; i <= i1; i++) c.lineTo(HX0 + i * dx, arr[i]);
}

/** Tick arc with a needle in the encoder colour at the live value and a tick outside at the set value. */
function gauge(g, cx, cy, r, v01, live01, e, h) {
  const pal = g.pal;
  for (let i = 0; i <= 12; i++) {
    const a = GA0 + ((GA1 - GA0) * i) / 12, ca = Math.cos(a), sa = Math.sin(a), big = i % 6 === 0, r0 = r - (big ? 7 : 4);
    g.line(cx + ca * r0, cy + sa * r0, cx + ca * r, cy + sa * r, big ? pal.light : pal.slate, big ? 1.4 : 1);
  }
  let a = GA0 + (GA1 - GA0) * c01(v01);
  g.line(cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), cx + Math.cos(a) * (r + 5.5 + 1.5 * h), cy + Math.sin(a) * (r + 5.5 + 1.5 * h), h > 0 ? pal.white : pal.light, 1.2 + 0.6 * h);
  a = GA0 + (GA1 - GA0) * (live01 < -0.04 ? -0.04 : live01 > 1.04 ? 1.04 : live01);
  g.line(cx, cy, cx + Math.cos(a) * (r + 3), cy + Math.sin(a) * (r + 3), g.enc(e, 'encBright'), 2);
  g.circle(cx, cy, 2.2 + 0.8 * h, g.enc(e, 'encBright'), { fill: true });
}

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

function smallDial(g, cx, cy, r, v01, color) {
  const pal = g.pal, a0 = 0.8 * Math.PI, sw = 1.4 * Math.PI;
  for (let i = 0; i <= 8; i++) {
    const a = a0 + (sw * i) / 8, ca = Math.cos(a), sa = Math.sin(a);
    g.line(cx + ca * (r - 2.5), cy + sa * (r - 2.5), cx + ca * r, cy + sa * r, pal.slate, 1);
  }
  const a = a0 + sw * c01(v01);
  g.line(cx, cy, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), color, 1.6);
  g.circle(cx, cy, 1.5, color, { fill: true });
}

export default {
  draw(g, c) {
    const p = c.p || {}, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, dt = a.dt;
    const lows = num(p.lows, 10), follow = num(p.follow, 40), fb = num(p.feedback, 50), highs = num(p.highs, 60);
    // the drawing glides to the set values; the needles get there like needles
    const lowsE = c.spring('ni.lo', lows, 5, 0.62), highsE = c.spring('ni.hi', highs, 5, 0.62), fbE = c.ease('ni.fb', fb, 0.08);
    const fbU = c01(fbE / 99), foU = c01(c.spring('ni.fo', follow, 5, 0.62) / 99);
    // envelope follower: the input level, with the lag and overshoot of a needle
    const lv = c01((c.mod === 'master' ? Math.max(a.level, a.out) : a.level) * 1.8);
    const push = c.spring('ni.p', foU * lv, 4.2, 0.48), oct = FOLLOW_OCT * push;
    // resonance: the peaks jump at a hit and pulse while the sound lasts, more with more Q
    thr += dt * (4 + 3 * fbU); thr -= Math.floor(thr);
    const throb = fbU * (0.9 * c.spring('ni.q', a.kick, 5, 0.3) + lv * (0.22 + 0.2 * Math.sin(thr * 6.2832)));
    const q0 = resonance(fbE), q = 0.7 + (q0 - 0.7) * Math.max(0.3, 1 + 4 * throb);
    const qh = 0.7 + (q - 0.7) * c01(lowsE / 12), ql = 0.7 + (q - 0.7) * c01((99 - highsE) / 8);
    const top = 21000, fh0 = lowsHz(lowsE), fl0 = highsHz(highsE);
    const fh = Math.min(top, fh0 * Math.pow(2, oct * 0.5)), fl = Math.min(top, fl0 * Math.pow(2, oct));
    // the road: gets going with the sound and coasts to a stop after it
    const go = lv > 0.02 ? 0.35 + 0.65 * lv : 0;
    drive += (go - drive) * (1 - Math.exp(-dt / (go > drive ? 0.15 : 0.6)));
    if (drive < 0.004 && !go) drive = 0;
    road += dt * (0.5 + 1.8 * fbU) * drive; road -= Math.floor(road);

    // windscreen
    g.poly([8, 16, 66, 5, 254, 5, 312, 16], pal.dark, { w: 1.3 });
    g.line(8, 16, 5, 104, pal.darker, 1.2); g.line(312, 16, 315, 104, pal.darker, 1.2);
    g.line(78, HY, 242, HY, pal.dark, 1);

    // ridge: where it rests (dim) and where the input level has pushed it
    ridge(ys, fh, fl, qh, ql);
    if (oct > 0.03 || oct < -0.03) {
      ridge(ghost, fh0, fl0, qh, ql);
      trace(ctx, ghost, 0, N); ctx.strokeStyle = pal.dark; ctx.lineWidth = 1; ctx.stroke();
    }
    trace(ctx, ys, 0, N); ctx.lineTo(HX1, HY); ctx.lineTo(HX0, HY); ctx.closePath(); ctx.fillStyle = pal.navy; ctx.fill();
    let mid = Math.round((N * Math.log(Math.sqrt(fh * fl) / F0)) / LOGR); if (mid < 1) mid = 1; else if (mid > N - 1) mid = N - 1;
    ctx.lineWidth = 1.6;
    trace(ctx, ys, 0, mid); ctx.strokeStyle = g.enc(0, 'encBright'); ctx.stroke();
    trace(ctx, ys, mid, N); ctx.strokeStyle = g.enc(3); ctx.stroke();
    g.line(fx(fh), HY + 2, fx(fh), HY + 6, g.enc(0, 'encBright'), 1.6);
    g.line(fx(fl), HY + 2, fx(fl), HY + 6, g.enc(3), 1.6);

    // road: the harder the drive, the faster it runs
    g.line(160, HY, 100, 105, pal.dark, 1); g.line(160, HY, 220, 105, pal.dark, 1);
    const ph = road;
    for (let k = 0; k < 5; k++) {
      const z0 = (k + ph) / 5, z1 = Math.min(1, z0 + 0.09);
      g.line(160, HY + 39 * z0 * z0, 160, HY + 39 * z1 * z1, pal.light, 0.8 + 1.4 * z0);
      const yy = HY + 39 * z0 * z0, xo = 9 + 68 * z0 * z0, hh = 1.5 + 6 * z0 * z0;
      g.line(160 - xo, yy, 160 - xo, yy - hh, g.enc(0), 1.2);
      g.line(160 + xo, yy, 160 + xo, yy - hh, g.enc(3, 'encDim'), 1.2);
    }

    // cutoffs
    g.text('LOWS', 24, 21, { size: 9, color: g.enc(0, 'encBright') });
    gauge(g, 48, 66, 24, lows / 99, (lowsE + (oct * 0.5 * 99) / 9.3) / 99, 0, hl[0]);
    readout(g, String(Math.round(lows)), 48, 78 + hl[0], 7 * (1 + 0.15 * hl[0]), pal.light, pal.white, hl[0], 'center');
    g.text('HIGHS', 296, 21, { size: 9, color: g.enc(3), align: 'right' });
    gauge(g, 272, 66, 24, highs / 99, (highsE + (oct * 99) / 8.3) / 99, 3, hl[3]);
    readout(g, String(Math.round(highs)), 272, 78 + hl[3], 7 * (1 + 0.15 * hl[3]), pal.light, pal.white, hl[3], 'center');

    // dash
    g.rect(0, 104, 320, 56, pal.bg, { fill: true });
    g.poly([8, 105, 128, 105, 138, 111, 182, 111, 192, 105, 312, 105], pal.purple, { w: 1.3 });
    g.poly([8, 108, 126, 108, 136, 114, 184, 114, 194, 108, 312, 108], pal.deepPurple, { w: 1.2 });

    // follow cluster: amount, live level, and how far the cutoffs are being pushed
    g.rect(14, 113, 104, 32, pal.dark, { r: 14, w: 1.2 });
    smallDial(g, 36, 130, 10, foU, g.enc(1, 'encBright'));
    smallDial(g, 96, 130, 10, push, pal.light);
    const reach = Math.round(foU * 8), on = Math.round(push * 8);
    for (let i = 0; i < 8; i++) {
      const y = 142 - i * 3.5;
      g.line(59, y, 73, y, i < on ? g.enc(1, 'encBright') : i < reach ? g.enc(1, 'encDim') : pal.darker, 1.8);
    }
    const fw = g.textWidth('FREQ FOLLOW', 6.5);
    g.text('FREQ FOLLOW', 16, 153, { size: 6.5, color: g.enc(1, 'encBright') });
    readout(g, String(Math.round(follow)), 16 + fw + 5, 153, 6.5 * (1 + 0.15 * hl[1]), pal.light, pal.white, hl[1]);

    // feedback: segment row, Q read-out, and the lever
    const seg = Math.round(fbU * 16);
    for (let i = 0; i < 16; i++) g.rect(206 + i * 6, 116, 4, 5, i < seg ? g.enc(2, 'encBright') : pal.darker, { fill: true });
    g.text('Q ' + resonance(fb).toFixed(1), 206, 135, { size: 7, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(fb)), 302, 135, 13, pal.light, pal.white, hl[2], 'right');
    g.text('FEEDBACK', 302, 153, { size: 6.5, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), align: 'right' });

    const ky = 133 - 30 * fbU;
    g.rect(156.5, 100, 7, 46, pal.dark, { r: 3.5, w: 1.2 });
    g.poly([147, 158, 152, 143, 168, 143, 173, 158], pal.dark, { w: 1.2 });
    g.line(158.6, ky, 158.6, 146, g.enc(2), 1.2); g.line(161.4, ky, 161.4, 146, g.enc(2), 1.2);
    g.circle(160, ky, 10 + 1.2 * hl[2], g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.text('Q', 160, ky, { size: 9, color: pal.bg, align: 'center', w: 1.5 });
  },
};
