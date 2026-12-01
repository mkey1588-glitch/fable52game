// DNA screen: the strand as twelve pairs of hex digits. The run of digits being read is lit; it starts
// at the lifted ochre digit (wave number) and ends at the lifted gray one (wave modifier). The bar on
// the right is the noise level, and the blue label with its slider is the filter.
// While a note sounds the chip works: a read head runs through the lit digits (faster for higher
// notes), noise rewrites digits in orange (more of them, more often, the louder it is) and the pairs
// ride the live waveform. In silence everything freezes where it is.
import { STRAND, readLength } from '../../shared/defs/engine-dna.js';

const N = STRAND.length, COLS = N / 2;
const X0 = 84, DX = 13.2, BW = 10, BH = 11, YT = 66, YB = 96, LIFT = 9;
const HEX = '0123456789ABCDEF';
const HK = ['h0', 'h1', 'h2', 'h3'];
const lift = new Float32Array(N), hi = [0, 0, 0, 0];
const WN = 48, wav = new Float32Array(WN);
// noise clock, read head, travel of the waveform along the strand
let clock = 0, head = 0, scan = 0, lastHit = Infinity, ready = false;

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

function hash(a, b) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, ctx = g.ctx;
    const filter = Math.max(0, Math.min(99, p.filter ?? 0)), noise = Math.max(0, Math.min(99, p.noise ?? 0));
    const wave = Math.round(p.wave ?? 1), start = (((wave - 1) % N) + N) % N;
    const len = readLength(p.modifier ?? 0), last = Math.ceil(len) - 1, run = last + 1;
    for (let e = 0; e < 4; e++) hi[e] = c.ease(HK[e], c.hl[e], 0.05);

    // the sound, with a floor so the chip comes to rest
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    let pitch = (a.hitNote - 36) / 48; pitch = pitch < 0 ? 0 : pitch > 1 ? 1 : pitch;
    const on = Math.min(1, lvl * 4);
    follow(a.scope, 1 - Math.exp(-a.dt / 0.05));
    if (a.hit < lastHit) head = 0;   // a new note starts reading at the first digit
    lastHit = a.hit;
    if (lvl > 0) {
      head += a.dt * (7 + 16 * pitch) * (0.5 + 0.5 * lvl);
      clock += a.dt * (4 + 9 * lvl + 6 * pitch);
      scan = (scan + a.dt * (0.4 + 0.4 * pitch)) % 20;
    }
    if (head >= run) head %= run;

    g.text('CHIP ID', 160, 30, { size: 8, color: P.dark, align: 'center', spacing: 1 });

    // filter: label, slider and value
    const fx = 22 + c.ease('fi', filter / 99, 0.08) * 40;
    g.text('FILTER', 22, 80, { size: 8, color: g.enc(0, filter > 0 ? 'encBright' : 'enc') });
    g.line(22, 92, 62, 92, g.enc(0, 'encDim'), 1);
    g.line(22, 92, fx, 92, g.enc(0, 'encBright'), 1.5 + 0.8 * hi[0]);
    g.circle(fx, 92, 2.2 + 1.3 * hi[0], g.enc(0, 'encBright'), { fill: true });
    g.text(String(Math.round(filter)), 22, 104 + hi[0], { size: 6 + 2.2 * hi[0], color: P.white });

    // the strand
    const tick = Math.floor(clock), chance = Math.pow(noise / 99, 1.5) * (0.5 + 0.9 * lvl);
    const kl = ready ? 1 - Math.exp(-a.dt / 0.06) : 1;
    ready = true;
    for (let col = 0; col < COLS; col++) {
      const x = X0 + col * DX;
      const sway = lvl > 0 ? at(scan + col * 0.045) * lvl * 5 : 0;
      let yT = YT + sway, yB = YB + sway;
      for (let row = 0; row < 2; row++) {
        const idx = col * 2 + row, off = (idx - start + N) % N;
        // the digits that open and close the run lift out of the row; a new note bumps the first
        lift[idx] += ((off === 0 || off === last ? 1 : 0) - lift[idx]) * kl;
        const up = LIFT * lift[idx] + (off === 0 ? 3 * a.kick : 0);
        if (row === 0) yT -= up; else yB += up;
      }
      g.line(x, yT, x, yB, P.dark, 1);
      for (let row = 0; row < 2; row++) {
        const idx = col * 2 + row, off = (idx - start + N) % N;
        const isStart = off === 0, isEnd = off === last && !isStart, inside = off <= last;
        const y = row === 0 ? yT : yB;
        const mutated = inside && !isStart && !isEnd && hash(tick, idx) < chance * 0.8;
        let digit = STRAND[idx], fill = null, ink = P.dark;
        if (mutated) { digit = Math.floor(hash(tick + 7, idx) * 16); fill = g.enc(3); ink = P.white; }
        else if (isStart) { fill = g.enc(1); ink = P.white; }
        else if (isEnd) { fill = g.enc(2); ink = '#000'; }
        else if (inside) { fill = g.enc(0, filter > 66 ? 'enc' : 'encDim'); ink = P.white; }
        if (fill) g.rect(x - BW / 2, y - BH / 2, BW, BH, fill, { fill: true });
        else g.rect(x - BW / 2, y - BH / 2, BW, BH, P.darker, { fill: true });
        // read head: the digit being read lights up, with a short tail behind it
        if (inside && on > 0) {
          const back = (head - off + run) % run, glow = back < 2.6 ? (1 - back / 2.6) * on : 0;
          if (glow > 0.03) {
            ctx.globalAlpha = glow; g.rect(x - BW / 2, y - BH / 2, BW, BH, P.white, { fill: true }); ctx.globalAlpha = 1;
            if (glow > 0.45) ink = '#000';
          }
        }
        g.text(HEX[digit], x, y, { size: 7, color: ink, align: 'center' });
      }
      // the pair that opens the run hangs a marker under its digit
      const o0 = (col * 2 - start + N) % N, o1 = (col * 2 + 1 - start + N) % N;
      if (o0 === 0 || o1 === 0) g.circle(x, (YT + YB) / 2 + sway, 2.6 + 1.6 * a.kick, P.dark, { fill: true });
    }

    // wave number and modifier read-outs
    g.bubble(256, 62, String(wave), 1, { r: 8 + 1.6 * hi[1], angle: g.knobAngle(c.ease('wn', (wave - 1) / (N - 1), 0.08)) });
    g.bubble(256, 100, String(Math.round(p.modifier ?? 0)), 2, { r: 8 + 1.6 * hi[2], angle: g.knobAngle(c.ease('wm', (p.modifier ?? 0) / 99, 0.08)) });

    // noise level
    const y0 = 58, y1 = 108, nz = c.ease('nz', noise / 99, 0.08), yn = y1 - nz * (y1 - y0);
    g.line(292, y0, 292, y1, P.purple, 1.5);
    if (nz > 0.002) g.line(292, yn, 292, y1, g.enc(3, hi[3] > 0.5 ? 'encBright' : 'enc'), 1.8 + 1.4 * hi[3]);
    g.text(String(Math.round(noise)), 292, 118 + hi[3], { size: 6 + 2.2 * hi[3], color: g.enc(3, 'encBright'), align: 'center' });
  },
};
