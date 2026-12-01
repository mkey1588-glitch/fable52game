// Digital screen: a constellation of linked nodes. The three blue nodes fold in and out with the wave
// shaper, the ochre node steps outwards with the octave, the pale node slides with detune / ring and
// the red node pulls the whole figure onto a coarser grid (and its links into stairs) with digitalness.
// The figure rides the live waveform: nodes breathe and the links shimmer with the level, and it
// snaps taut when the sound stops. Touching or turning an encoder slides in a pop-up with the
// parameter name, value and a knob, and pings the nodes that encoder moves.
import { paramForEnc, formatParam, norm } from '../../shared/defs/util.js';

const NAMES = [['WAVE', 'SHAPER'], ['OCTAVE'], ['DETUNE', 'RING MOD'], ['DIGITAL', 'NESS']];
// nodes: 0..2 blue, 3 pale, 4 ochre, 5 red
const LINKS = [3, 0, 0, 1, 1, 2, 2, 5, 5, 3, 5, 4, 4, 1];
const NODE_ENC = [0, 0, 0, 2, 1, 3];
const BLUE = [104, 64, -0.85, -0.5, 100, 108, -0.9, 0.42, 136, 124, 0.12, 1];   // x, y, direction of travel
const FOLD = [0.45, 0.8, 1.15];
const HK = ['h0', 'h1', 'h2', 'h3'], PK = ['k0', 'k1', 'k2', 'k3'];
const pts = new Float32Array(12), hi = [0, 0, 0, 0];
const WN = 48, wav = new Float32Array(WN);
const lastVal = [null, null, null, null];
const pop = { enc: -1, until: 0, pending: -1, since: 0 };
let scan = 0;

// Live waveform: the stretch after the first rising zero crossing, scaled to peak 1 and low-passed
// so the picture changes smoothly between telemetry frames.
function follow(sc, k) {
  if (!sc || sc.length < WN * 2) { for (let i = 0; i < WN; i++) wav[i] -= wav[i] * k; return; }
  const n = sc.length;
  let z = 0, pk = 1e-4;
  for (let i = 1; i < n - WN; i++) if (sc[i - 1] < 0 && sc[i] >= 0) { z = i; break; }
  for (let i = 0; i < n; i++) { const v = sc[i] < 0 ? -sc[i] : sc[i]; if (v > pk) pk = v; }
  for (let i = 0; i < WN; i++) wav[i] += (sc[z + i] / pk - wav[i]) * k;
}

// waveform at a position that sweeps to and fro through the stretch, so there is no seam
function at(x) {
  x -= Math.floor(x);
  const f = (x < 0.5 ? x * 2 : 2 - x * 2) * (WN - 1), i = f | 0;
  return i >= WN - 1 ? wav[WN - 1] : wav[i] + (wav[i + 1] - wav[i]) * (f - i);
}

function layout(c, lvl, kick) {
  const p = c.p;
  const sh = c.ease('sh', p.shaper / 99, 0.09), r = c.ease('rg', p.ring / 99, 0.09), d = c.ease('dg', p.digital / 99, 0.09);
  const oct = c.ease('oc', Math.round(p.octave), 0.1);
  const index = 0.05 + 9.5 * Math.pow(sh, 1.25);
  for (let k = 0; k < 3; k++) {
    const travel = Math.sin(index * FOLD[k]) * 13 + sh * 7;
    pts[k * 2] = BLUE[k * 4] + BLUE[k * 4 + 2] * travel;
    pts[k * 2 + 1] = BLUE[k * 4 + 1] + BLUE[k * 4 + 3] * travel;
  }
  const rx = Math.max(0, Math.min(1, (r - 0.45) / 0.5)), det = r <= 0.5 ? Math.pow(r * 2, 1.5) : 1 - 0.9 * ((r - 0.5) * 2);
  pts[6] = 110 + 44 * r; pts[7] = 38 - 12 * rx + 8 * det;
  pts[8] = 176 + (oct + 2) * 13; pts[9] = 72 - (oct + 2) * 8;
  pts[10] = 146 + 26 * d; pts[11] = 86 + 22 * d;
  // the sound moves the figure: it swells a little and every node rides the waveform
  if (lvl > 0 || kick > 0.01) {
    const grow = 0.05 * lvl + 0.05 * kick;
    for (let k = 0; k < 6; k++) {
      const a = at(scan + k * 0.137) * lvl * 6;
      pts[k * 2] += (pts[k * 2] - 132) * grow + (k & 1 ? a : -a * 0.5);
      pts[k * 2 + 1] += (pts[k * 2 + 1] - 84) * grow + (k & 1 ? a * 0.5 : a);
    }
  }
  // coarser grid with digitalness
  const cell = 1 + 13 * Math.pow(d, 1.5);
  if (cell > 1.2) for (let i = 0; i < 12; i++) pts[i] = Math.round(pts[i] / cell) * cell;
  return d;
}

// links: straight (or stairs with digitalness) when silent; with sound the waveform runs along them
function links(g, d, lvl) {
  const c = g.ctx, stairs = d < 0.03 ? 0 : Math.round(2 + 14 * (1 - d)), amp = lvl * lvl * 4.2;
  const steps = stairs || (amp > 0.05 ? 14 : 0);
  c.strokeStyle = g.pal.purple; c.lineWidth = 1.4; c.beginPath();
  for (let i = 0; i < LINKS.length; i += 2) {
    const x0 = pts[LINKS[i] * 2], y0 = pts[LINKS[i] * 2 + 1], x1 = pts[LINKS[i + 1] * 2], y1 = pts[LINKS[i + 1] * 2 + 1];
    c.moveTo(x0, y0);
    if (!steps) { c.lineTo(x1, y1); continue; }
    const dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const w = amp > 0.05 && s < steps ? Math.sin(Math.PI * u) * amp * at(scan * 1.7 + i * 0.105 + u * 0.45) : 0;
      const x = x0 + dx * u + nx * w;
      if (stairs) { c.lineTo(x, y0 + (dy * (s - 1)) / steps + ny * w); c.lineTo(x, y0 + dy * u + ny * w); }
      else c.lineTo(x, y0 + dy * u + ny * w);
    }
  }
  c.stroke();
}

function popup(g, c, enc, slide) {
  const def = c.def, p = c.p;
  const d = paramForEnc(def, enc, false);
  const x = 252 + (1 - slide) * 70, y = 10, w = 58, h = 140;
  const cx = g.ctx;
  g.rect(x, y, w, h, g.pal.white, { fill: true, r: 5 });
  // name plate
  g.rect(x + 4, y + 4, w - 8, 40, g.enc(enc, enc === 2 ? 'enc' : 'encDim'), { fill: true, r: 3 });
  const lines = NAMES[enc], ink = enc === 2 ? '#000' : g.pal.white;
  let size = 7.5;
  for (const s of lines) size = Math.min(size, (7.5 * (w - 14)) / g.textWidth(s, 7.5));
  for (let i = 0; i < lines.length; i++) g.text(lines[i], x + w / 2, y + 24 + (i - (lines.length - 1) / 2) * (size * 1.7), { size, color: ink, align: 'center', w: 1.4 });
  // value
  g.rect(x + 4, y + 48, w - 8, 28, '#000', { fill: true, r: 3 });
  g.text(formatParam(d, p[d.id]), x + w / 2, y + 62, { size: 15, color: g.pal.white, align: 'center' });
  // the encoder, seen from the front and slightly above
  const kx = x + w / 2, ky = y + 112;
  cx.fillStyle = g.pal.slate; cx.beginPath(); cx.ellipse(kx, ky + 12, 22, 8, 0, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = g.pal.white; cx.beginPath(); cx.ellipse(kx, ky + 10, 22, 8, 0, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = g.pal.light;
  cx.beginPath(); cx.ellipse(kx, ky + 8, 13, 5, 0, 0, Math.PI * 2); cx.fill();
  cx.fillRect(kx - 13, ky - 12, 26, 20);
  cx.beginPath(); cx.ellipse(kx, ky - 12, 13, 5, 0, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = g.enc(enc, 'encDim'); cx.beginPath(); cx.ellipse(kx, ky - 12, 10.5, 4, 0, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = g.enc(enc, enc === 2 ? 'encBright' : 'enc'); cx.beginPath(); cx.ellipse(kx, ky - 13.5, 10.5, 4, 0, 0, Math.PI * 2); cx.fill();
  // pointer on the cap follows the value over 270 degrees
  const a = (135 + 270 * c.ease(PK[enc], norm(d, p[d.id]), 0.07)) * (Math.PI / 180);
  g.line(kx, ky - 13.5, kx + Math.cos(a) * 8.5, ky - 13.5 + Math.sin(a) * 3.2, enc === 2 ? '#000' : g.pal.white, 1.3);
}

export default {
  draw(g, c) {
    const def = c.def, p = c.p;
    // a tap or a change of value calls the pop-up
    if (pop.pending >= 0) {
      if (pop.enc !== pop.pending || c.t > pop.until) pop.since = c.t;
      pop.enc = pop.pending; pop.until = c.t + 1.8; pop.pending = -1;
    }
    for (let e = 0; e < 4; e++) {
      const d = paramForEnc(def, e, false), v = p[d.id];
      if (lastVal[e] !== null && lastVal[e] !== v) {
        if (pop.enc !== e || c.t > pop.until) pop.since = c.t;
        pop.enc = e; pop.until = c.t + 1.4;
      }
      lastVal[e] = v;
    }

    // the sound: level with a floor, so the figure comes to rest
    const a = c.a;
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    follow(a.scope, 1 - Math.exp(-a.dt / 0.05));
    let pitch = (a.hitNote - 36) / 48; pitch = pitch < 0 ? 0 : pitch > 1 ? 1 : pitch;
    if (lvl > 0) scan = (scan + a.dt * (0.5 + 0.45 * pitch)) % 20;

    const d = layout(c, lvl, a.kick);
    links(g, d, lvl);
    const ctx = g.ctx;
    for (let e = 0; e < 4; e++) hi[e] = c.ease(HK[e], c.hl[e], 0.05);
    for (let k = 0; k < 6; k++) {
      const e = NODE_ENC[k], h = hi[e], x = pts[k * 2], y = pts[k * 2 + 1];
      // a turned encoder pings its nodes: a ring that opens and fades
      const ring = c.hl[e];
      if (ring > 0.02) { ctx.globalAlpha = ring; g.circle(x, y, 5.2 + 5 * (1 - ring), k === 3 ? g.pal.white : g.enc(e, 'encBright'), { w: 1.2 }); ctx.globalAlpha = 1; }
      g.circle(x, y, 3.4 + 1.5 * a.kick + 0.9 * h, k === 3 ? g.pal.white : g.enc(e), { fill: true });
    }

    if (pop.enc >= 0 && c.t <= pop.until + 0.15) {
      const slide = Math.min(1, (c.t - pop.since) / 0.12, Math.max(0, (pop.until + 0.15 - c.t) / 0.15));
      popup(g, c, pop.enc, slide < 0 ? 0 : slide);
    }
  },
  encTap(i) { pop.pending = i; return true; },
};
