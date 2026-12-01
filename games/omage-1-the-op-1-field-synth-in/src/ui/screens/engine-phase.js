// Phase screen: two small graphs of one cycle. Left: the bent cosine (ochre, with the distortion
// level as a dashed gauge) and its copy moved by the phase shift (blue, with a marker where its
// cycle starts). Right: the ripple of the phase filter (gray gauge sets its level and how many
// turns it makes) squeezed toward the start of the cycle by the tilt (orange), with its shifted twin.
// While notes sound the curves vibrate and a marker runs along each cycle at a speed that follows the
// pitch; at note-on the curves swell for a moment. Turned values glide.
const TAU = Math.PI * 2;
const LX = 36, RX = 190, MID = 82, AH = 40, WL = 100;
const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

// frame values read by the plot functions
let fS = 0, fKnee = 0.1, fC = 1, fR = 1, fAmp = 1, fVib = 0, fPh = 0, fGain = 1;
let run = 0, vph = 0, hitAt = -Infinity;

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

function axes(g, x) {
  const D = g.pal.dark;
  g.line(x, 27, x, 138, D, 1.2);
  g.poly([x - 3, 30, x, 23, x + 3, 30], D, { fill: true });
  g.line(x, MID, x + 116, MID, D, 1.2);
  g.poly([x + 114, MID - 3, x + 121, MID, x + 114, MID + 3], D, { fill: true });
  g.circle(x, 140, 2.6, D, { fill: true });
}

// one wave of the voice: bent ramp, then the cosine
function bent(ph, knee, c) {
  let u = ph * c; if (u > 1) u = 1;
  const v = u < knee ? (0.5 * u) / knee : 0.5 + (0.5 * (u - knee)) / (1 - knee);
  return -Math.cos(TAU * v);
}

function ripple(ph, R, c) {
  let u = ph * c; if (u > 1) u = 1;
  const w = 1 - u;
  return w * w * (1 - Math.cos(TAU * R * u)) - 0.5 * w * w;
}

// vibration of a sounding curve: a ripple running along it, pinned at both ends
const wig = (t, k) => (fVib > 0 ? fVib * Math.sin(Math.PI * t) * Math.sin(TAU * (2.5 * t - fPh) + k) : 0);
const waveA = (t) => bent(t, fKnee, fC) * fGain + wig(t, 0);
const waveB = (t) => bent((t + fS) % 1, fKnee, fC) * fGain + wig(t, 2.1);
const ripA = (t) => ripple(t, fR, fC) * fAmp * fGain + wig(t, 1);
const ripB = (t) => ripple((t + fS) % 1, fR, fC) * fAmp * fGain + wig(t, 3.3);

function label(g, text, value, x, y, color, hl) {
  const tw = g.textWidth(text, 8);
  g.text(text, x - 6, y, { size: 8, color, align: 'center' });
  g.text(value, x - 6 + tw / 2 + 5, y, { size: 6 + 3 * hl, color: g.pal.white });
}

// marker riding a curve at phase u; k = 0..1 fades it in and out
function rider(g, fn, x0, u, k, color) {
  if (k <= 0.02) return;
  const x = x0 + u * WL, y = MID - fn(u) * AH;
  g.line(x, y, x, MID, g.pal.dark, 1);
  g.circle(x, y, 4.4 * k, color, { w: 1.2 });
  g.circle(x, y, 1.7 * k, g.pal.white, { fill: true });
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, hl = c.hl;
    const pv = num(p.shift, 64), pd = num(p.dist, 52), pf = num(p.filter, 22), pt = num(p.tilt, 10);
    const sv = c.ease('ph.sh', c01(pv / 99)), dv = c.ease('ph.di', c01(pd / 99)), fv = c.ease('ph.fi', c01(pf / 99)), tv = c.ease('ph.ti', c01(pt / 99));
    const s = 0.06 + 0.44 * sv, knee = Math.max(0.012, 0.5 * Math.exp(-3.9 * dv)), R = Math.exp(2.7726 * fv), cc = 1 + 3 * tv;

    // sound: how much the curves move, where the markers are
    const amt = Math.min(1, a.level * 1.8), on = amt > 0.04, mk = Math.min(1, amt * 4);
    if (newHit(a)) run = 0;                        // a new note starts at the head of the cycle
    let rate = 0.9 * Math.pow(2, (a.hitNote - 60) / 12);
    rate = rate < 0.3 ? 0.3 : rate > 3.2 ? 3.2 : rate;
    if (amt > 0.01) { run += a.dt * rate; run -= Math.floor(run); vph += a.dt * (4.5 + 2.5 * rate); vph -= Math.floor(vph); }
    fS = s; fKnee = knee; fC = cc; fR = R; fVib = 0.13 * amt; fPh = vph; fGain = 1 + 0.14 * a.kick + 0.04 * amt;
    const lw = 1.4 + 0.4 * amt + 0.7 * a.kick;

    // ── left: phase shift and distortion
    axes(g, LX);
    const dy = MID - (0.12 + 0.88 * dv) * AH;
    g.dash(LX + 3, dy, LX + 112, dy, g.enc(1, hl[1] > 0 ? 'enc' : 'encDim'), 1, 4, 3);
    g.circle(LX + 114, dy, 2.8 + 1.6 * hl[1], g.enc(1, 'encBright'), { fill: true });
    const bx = LX + (1 - s) * WL;
    g.dash(bx, MID - AH - 3, bx, MID + AH + 3, g.enc(0, hl[0] > 0 ? 'enc' : 'encDim'), 1, 3, 3);
    g.plot(waveB, LX, MID - AH, WL, AH * 2, on ? g.enc(0, 'encBright') : g.enc(0), lw, 100);
    g.plot(waveA, LX, MID - AH, WL, AH * 2, on ? g.enc(1, 'encBright') : g.enc(1), lw, 100);
    g.circle(LX, MID, 2.8, g.enc(1), { fill: true });
    g.circle(LX + WL, MID, 2.4, g.enc(1), { fill: true });
    g.circle(bx, MID, 2.8 + 1.6 * hl[0], g.enc(0, 'encBright'), { fill: true });
    rider(g, waveB, LX, run, mk, g.enc(0, 'encBright'));
    rider(g, waveA, LX, run, mk, g.enc(1, 'encBright'));
    label(g, 'PHASE', Math.round(pv), LX + 58, 13, g.enc(0, 'encBright'), hl[0]);
    label(g, 'DIST', Math.round(pd), LX + 58, 151, g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), hl[1]);

    // ── right: phase filter and tilt
    axes(g, RX);
    const lv = 0.2 + 0.8 * fv, fy = MID - lv * AH;
    g.dash(RX, fy, RX + 114, fy, P.white, 1, 4, 3);
    g.circle(RX, fy, 2.8 + 1.6 * hl[2], P.white, { fill: true });
    let top = 0.05;
    for (let i = 1; i < 64; i++) { const v = ripple(i / (64 * cc), R, cc); if (v > top) top = v; }
    fAmp = lv / top;
    g.plot(ripB, RX, MID - AH, WL, AH * 2, P.purple, 1.3, 150);
    g.plot(ripA, RX, MID - AH, WL, AH * 2, on ? g.enc(3, 'encBright') : g.enc(3), lw, 150);
    g.circle(RX + WL / cc, MID, 2.8 + 1.6 * hl[3], g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), { fill: true });
    rider(g, ripA, RX, run, mk, g.enc(3, 'encBright'));
    label(g, 'FILTER', Math.round(pf), RX + 58, 13, P.white, hl[2]);
    label(g, 'TILT', Math.round(pt), RX + 58, 151, g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), hl[3]);
  },
};
