// Voltage screen. A wire from the plus to the minus terminal carries the signal: the raw oscillators
// as a purple shadow and, on top in gray, what the phase filter lets through (the ring on the minus
// terminal is the filter setting). The ground lead (ochre) gets rougher with ground noise. Below:
// selector knobs for modulation (blue) and detune (orange) and a meter with a needle for each.
// While notes sound the wire carries the live output (held steady like a triggered scope, the shadow
// trailing behind it), the needles swing up with the level and sparks jump off the terminals at note-on.
// In silence the picture drifts slowly; turned values glide and the needles swing over to them.
import { syncRatio, foldAmount } from '../../shared/defs/engine-voltage.js';

const TAU = Math.PI * 2, NPT = 96;
const WY = 30, PX = 58, MX = 262, TR = 8, WX0 = 92, WX1 = 228, WAMP = 15;
const GY = 62, GX0 = 206;
const KY = 116, KBX = 70, KOX = 250;
const BX = 124, BY = 80, BW = 72, BH = 70, PVX = 185, PVY = 139, SA0 = 1.07 * Math.PI, SA1 = 1.5 * Math.PI;
const SCALE = ['12', '48', '110', '240', '400'];

const pre = new Float32Array(NPT), raw = new Float32Array(NPT), tgt = new Float32Array(NPT), cur = new Float32Array(NPT), ghost = new Float32Array(NPT);
const win = new Float32Array(NPT);
for (let j = 0; j < NPT; j++) win[j] = Math.pow(0.5 - 0.5 * Math.cos((TAU * j) / (NPT - 1)), 0.6);
let lastScope = null, live = 0, gain = 1, pkSlow = 0, pkFast = 0, pkNow = 0, vt = 0, hitAt = -Infinity, sparkSeed = 1;

const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
function hash(n) {
  n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13;
  n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
  return (n & 0xffff) / 32768 - 1;
}
// slow wander, -1..1
const wander = (t, k) => 0.5 * Math.sin(t * 1.3 + k) + 0.3 * Math.sin(t * 2.9 + 2.3 * k) + 0.2 * Math.sin(t * 5.3 + 4.1 * k);
// noise that crawls instead of jumping: hash values blended from one step of f to the next
function crawl(n, f) {
  const i = Math.floor(f), q = f - i, e = q * q * (3 - 2 * q);
  return hash(n + i * 131) * (1 - e) + hash(n + (i + 1) * 131) * e;
}

// sparks flying off a terminal: k runs 1 -> 0 after the note-on
function sparks(g, cx, cy, n, k, seed, color) {
  if (k < 0.03) return;
  const x = g.ctx, out = 1 - k;
  x.strokeStyle = color; x.lineWidth = 0.9 + 0.9 * k; x.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n + 1.1 * hash(seed + i * 17), len = (4 + 3 * hash(seed + i * 5 + 3)) * (0.4 + 0.6 * k);
    const r0 = TR + 2.5 + out * (9 + 4 * hash(seed + i * 29)), ca = Math.cos(a), sa = Math.sin(a), kink = 1.6 * hash(seed + i * 41);
    x.moveTo(cx + ca * r0, cy + sa * r0);
    x.lineTo(cx + ca * (r0 + len * 0.5) - sa * kink, cy + sa * (r0 + len * 0.5) + ca * kink);
    x.lineTo(cx + ca * (r0 + len), cy + sa * (r0 + len));
  }
  x.stroke();
}

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

// rotary selector: disc with a pointer tab and a paddle on the far side
function knob(g, cx, cy, v, col) {
  const P = g.pal, x = g.ctx, a = g.knobAngle(v), ca = Math.cos(a), sa = Math.sin(a);
  for (let k = 0; k <= 10; k++) {
    const b = g.knobAngle(k / 10);
    g.circle(cx + Math.cos(b) * 24.5, cy + Math.sin(b) * 24.5, 0.9, k / 10 <= v + 0.005 ? col : P.dark, { fill: true });
  }
  x.save(); x.translate(cx, cy); x.rotate(a);
  x.fillStyle = col;
  x.fillRect(-21, -4, 14, 8);
  x.fillRect(9, -3.6, 7, 7.2);
  x.restore();
  g.circle(cx, cy, 11.5, col, { fill: true });
  g.circle(cx, cy, 3.4, P.bg, { fill: true });
  g.poly([cx + ca * 15.2, cy + sa * 15.2, cx + ca * 11.4 - sa * 2.3, cy + sa * 11.4 + ca * 2.3, cx + ca * 11.4 + sa * 2.3, cy + sa * 11.4 - ca * 2.3], P.white, { fill: true });
}

function caption(g, label, value, cx, y, col, hl) {
  const vs = 6 + 3 * hl, lw = g.textWidth(label, 6), vw = g.textWidth(value, vs), x0 = cx - (lw + 4 + vw) / 2;
  g.text(label, x0, y, { size: 6, color: col });
  g.text(value, x0 + lw + 4, y, { size: vs, color: g.pal.white });
}

function needle(g, frac, len, col) {
  const f = frac < -0.03 ? -0.03 : frac > 1.03 ? 1.03 : frac, a = SA0 + (SA1 - SA0) * f;
  g.line(PVX, PVY, PVX + Math.cos(a) * len, PVY + Math.sin(a) * len, col, 1.6);
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, x = g.ctx, tele = c.tele, an = c.a, hl = c.hl, dt = an.dt;
    const vm = num(p.mod, 30), vg = num(p.ground, 14), vp = num(p.phase, 62), vd = num(p.detune, 22);
    const m = c.ease('vo.m', c01(vm / 99)), gn = c.ease('vo.g', c01(vg / 99)), ph = c.ease('vo.p', c01(vp / 99)), de = c.ease('vo.d', c01(vd / 99));
    const dirt = gn * Math.sqrt(gn);

    // live output: pick the stretch after a rising zero crossing so successive frames line up
    const scope = tele && tele.scope;
    if (scope && scope.length >= NPT && scope !== lastScope) {
      lastScope = scope;
      let i0 = 0, pk = 0;
      for (let i = 1; i < 32; i++) if (scope[i - 1] <= 0 && scope[i] > 0) { i0 = i; break; }
      for (let j = 0; j < NPT; j++) {
        const f = i0 + (j * 63) / (NPT - 1), k = Math.floor(f), q = f - k, v = scope[k] + (scope[k + 1 < NPT ? k + 1 : k] - scope[k]) * q;
        tgt[j] = v;
        if (v > pk) pk = v; else if (-v > pk) pk = -v;
      }
      pkNow = pk;
    }
    if (!scope) pkNow = 0;
    const sounding = pkNow > 0.004 && an.level > 0.003;
    live += ((sounding ? 1 : 0) - live) * (1 - Math.exp(-dt / 0.1));
    if (live < 0.001) live = 0;
    // size on the wire: relative to the recent peak, so a note shrinks as it dies but a held one stays readable
    pkSlow = pkNow > pkSlow ? pkNow : pkSlow + (pkNow - pkSlow) * (1 - Math.exp(-dt / 1.2));
    pkFast += (pkNow - pkFast) * (1 - Math.exp(-dt / 0.08));
    const ref = 0.4 * pkSlow + 0.6 * pkFast;
    gain += (1.05 / (ref > 0.15 ? ref : 0.15) - gain) * (1 - Math.exp(-dt / 0.05));
    const kt = 1 - Math.exp(-dt / 0.018), kg = 1 - Math.exp(-dt / 0.11);
    for (let j = 0; j < NPT; j++) { cur[j] += ((sounding ? tgt[j] : 0) - cur[j]) * kt; ghost[j] += (cur[j] - ghost[j]) * kg; }

    // the picture's own clock: slow in silence, full speed with sound or while an encoder is turned
    const turning = Math.max(hl[0], hl[1], hl[2], hl[3]), act = Math.max(0.05, live, 0.7 * turning);
    vt += dt * act;
    const t = vt, nf = t * 7;
    if (newHit(an)) sparkSeed = (sparkSeed * 7 + 13) % 9973;
    const lvN = Math.min(1, an.level * 1.25);

    // what the settings do to a few cycles: synced saw pair, fold, supply dirt, then the filter
    if (live < 0.995) {
      const ratio = syncRatio(m * 99), fd = foldAmount(m * 99), fk = 0.25 + 0.7 * fd, fw = fd * 3 > 1 ? 1 : fd * 3;
      const k = 0.05 + 0.95 * ph * ph, slide = t * (0.12 + 0.5 * de), sag = 1 + 0.02 * de * wander(t, 1);
      let z = 0;
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < NPT; j++) {
          const a = (j / NPT) * 3.2 * sag + t * 0.3, b = a * (1 + 0.05 * de) + slide;
          let s1 = (a - Math.floor(a)) * ratio; s1 -= Math.floor(s1);
          let s2 = (b - Math.floor(b)) * ratio * (1 + 0.04 * de); s2 -= Math.floor(s2);
          let v = s1 + s2 - 1;
          if (fw > 0) v += fw * (0.9 * Math.sin(TAU * v * fk) - v);
          v = v * (1 - 0.3 * dirt * (1 + Math.sin(j * 0.21 + t * 9))) + 0.5 * dirt * crawl(j * 7, nf);
          z += k * (v - z);
          if (pass) { raw[j] = v; pre[j] = z; }
        }
      }
    }

    // the wire and what it carries
    const wire = g.enc(2, 'encBright');
    g.line(PX + TR, WY, WX0, WY, wire, 1.3); g.line(WX1, WY, MX - TR, WY, wire, 1.3);
    x.lineJoin = 'round'; x.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      x.beginPath();
      for (let j = 0; j < NPT; j++) {
        let v = pass ? pre[j] * 0.95 * (1 - live) + cur[j] * gain * live : raw[j] * 1.2 * (1 - live) + ghost[j] * gain * 1.3 * live;
        v *= win[j]; v = v > 1.15 ? 1.15 : v < -1.15 ? -1.15 : v;
        const px = WX0 + ((WX1 - WX0) * j) / (NPT - 1), py = WY - v * WAMP;
        if (j) x.lineTo(px, py); else x.moveTo(px, py);
      }
      x.strokeStyle = pass ? wire : P.purple; x.lineWidth = pass ? 1.3 + 0.9 * an.kick : 1.2; x.stroke();
    }
    // terminals; sparks at note-on
    g.circle(PX, WY, TR + 1.5 * an.kick, g.enc(3, an.kick > 0.3 ? 'encBright' : 'enc'), { fill: true });
    g.line(PX - 4.5, WY, PX + 4.5, WY, P.bg, 1.5); g.line(PX, WY - 4.5, PX, WY + 4.5, P.bg, 1.5);
    g.circle(MX, WY, TR, g.enc(2, 'encDim'), { fill: true });
    g.line(MX - 4.5, WY, MX + 4.5, WY, P.bg, 1.5);
    sparks(g, PX, WY, 7, an.kick, sparkSeed, P.white);
    sparks(g, MX, WY, 4, an.kick, sparkSeed + 400, g.enc(3, 'encBright'));
    // gray: phase filter ring on the minus terminal
    g.arc(MX, WY, 12, 0.75 * Math.PI, 2.25 * Math.PI, P.darker, 2);
    if (ph > 0.004) g.arc(MX, WY, 12, 0.75 * Math.PI, g.knobAngle(ph), g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), 2 + hl[2]);
    g.text('PHASE', 281, WY - 5, { size: 6, color: g.enc(2) });
    g.text(Math.round(vp), 281, WY + 6 + hl[2], { size: 7 + 3 * hl[2], color: P.white });

    // ochre: ground lead, rougher and brighter with more noise; it crackles with the sound
    const och = g.enc(1, hl[1] > 0 || gn > 0.66 ? 'encBright' : gn > 0.25 ? 'enc' : 'encDim'), rough = 3.4 * Math.pow(gn, 0.8) * (1 + 0.8 * lvN * live);
    x.beginPath(); x.moveTo(MX, WY + TR);
    for (let k = 1; k < 5; k++) x.lineTo(MX + rough * crawl(k * 53, nf), WY + TR + ((GY - WY - TR) * k) / 5);
    x.lineTo(MX, GY);
    for (let k = 1; k < 14; k++) x.lineTo(MX - ((MX - GX0) * k) / 14, GY + rough * crawl(k * 29 + 700, nf));
    x.lineTo(GX0, GY);
    x.strokeStyle = och; x.lineWidth = 1.3; x.stroke();
    g.line(GX0, GY - 4, GX0, GY + 4, och, 1.3);
    g.text('GROUND NOISE', GX0 - 6, GY, { size: 8, color: och, align: 'right' });
    g.text(Math.round(vg), GX0 - 12 - g.textWidth('GROUND NOISE', 8), GY, { size: 7 + 3 * hl[1], color: P.white, align: 'right' });

    // blue and orange: selectors
    g.text('AMPERE', KBX, 84, { size: 8, color: g.enc(0, 'encBright'), align: 'center' });
    knob(g, KBX, KY, m, g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'));
    caption(g, 'MOD', Math.round(vm), KBX, 152, g.enc(0, 'encBright'), hl[0]);
    g.text('VOLT', KOX, 84, { size: 8, color: g.enc(3), align: 'center' });
    knob(g, KOX, KY, de, g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'));
    caption(g, 'DETUNE', Math.round(vd), KOX, 152, g.enc(3), hl[3]);

    // meter: one needle per selector. They rest on the setting, swing up with the level and overshoot.
    g.rect(BX, BY, BW, BH, P.dark, { r: 3, w: 2.4 });
    g.text('V', BX + 9, BY + 10, { size: 8, color: P.white });
    for (let k = 0; k <= 16; k++) {
      const a = SA0 + ((SA1 - SA0) * k) / 16, major = k % 4 === 0, r0 = major ? 46 : 48.5, r1 = major ? 53 : 51.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      g.line(PVX + ca * r0, PVY + sa * r0, PVX + ca * r1, PVY + sa * r1, major ? P.white : P.light, 1);
      if (major) g.text(SCALE[k >> 2], PVX + ca * 38.5 + (k === 16 ? 2 : 0), PVY + sa * 38.5, { size: 4.6, color: P.light, align: 'center' });
    }
    const tm = c01(vm / 99), td = c01(vd / 99), shake = 0.012 * dirt * live * wander(t * 11, 5);
    const n1 = c.spring('vo.n1', tm + (1 - tm) * 0.5 * lvN + 0.1 * an.kick, 3.4, 0.3);
    const n2 = c.spring('vo.n2', td + (1 - td) * 0.34 * lvN + 0.06 * an.kick, 5.2, 0.24);
    needle(g, n1 + (0.006 + 0.02 * gn) * wander(t, 0.7) + shake, 51, g.enc(0, 'encBright'));
    needle(g, n2 + (0.008 + 0.03 * de + 0.02 * gn) * wander(t * 1.4, 3.1) - shake, 42, g.enc(3));
    g.circle(PVX, PVY, 2.6, g.enc(3), { fill: true });
  },
};
