// Lettering atlas for the SIGN, INSCR and DIPINTI materials: a signed distance field of every Roman capital,
// drawn here at start-up from the strokes in glsl_glyphs.js (nothing is downloaded).
//   r  signed distance to the outline of the letter, 0.5 on the edge, +-GLYPH_SPREAD letter heights
//   g  distance to the centre lines of its strokes (for scratched, single-line letters), 0 .. 0.25 letter heights
// One cell per character, 8 x 4 cells; a cell spans -GLYPH_PAD .. 1 + GLYPH_PAD letter heights both ways.
import * as THREE from 'three';
import { glyphWidth } from '../core/text.js';
import { GLYPHS, GLYPH_ORDER } from './glsl_glyphs.js';

export const GLYPH_CELL = 80, GLYPH_PAD = 0.1, GLYPH_SPREAD = 0.12;
const SS = 2, HAIR = 0.05, THICK = 0.118, NIB = 12 * Math.PI / 180;

// strokes -> convex polygons and centre-line segments, in letter heights (the advance box is centred on x = 0.5)
function outline(ch) {
  const W = glyphWidth(ch), X = (x) => 0.5 + (x - 0.5) * W, polys = [], segs = [];
  for (const s of GLYPHS[ch] || []) {
    if (s[0] === 'l') {
      const x0 = X(s[1]), y0 = s[2], x1 = X(s[3]), y1 = s[4], w0 = s[5], w1 = s[6] ?? s[5], l = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / l, dy = (y1 - y0) / l;
      const ax = x0 - dx * w0 * 0.5, ay = y0 - dy * w0 * 0.5, bx = x1 + dx * w1 * 0.5, by = y1 + dy * w1 * 0.5;       // run on by half a width; the box clips it level
      polys.push([[ax - dy * w0 / 2, ay + dx * w0 / 2], [ax + dy * w0 / 2, ay - dx * w0 / 2], [bx + dy * w1 / 2, by - dx * w1 / 2], [bx - dy * w1 / 2, by + dx * w1 / 2]]);
      segs.push([x0, y0, x1, y1]);
    } else if (s[0] === 'a') {
      const [, cx, cy, rx, ry, a0, a1] = s, n = Math.max(4, Math.round(Math.abs(a1 - a0) / 9)), pts = [];
      for (let i = 0; i <= n; i++) {
        const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, x = X(cx) + rx * W * Math.cos(a), y = cy + ry * Math.sin(a);
        let dx = -rx * W * Math.sin(a), dy = ry * Math.cos(a); const l = Math.hypot(dx, dy); dx /= l; dy /= l;
        const w = HAIR + (THICK - HAIR) * Math.pow(Math.abs(dx * Math.sin(NIB) - dy * Math.cos(NIB)), 1.3);
        pts.push([x, y, -dy * w / 2, dx * w / 2]);
      }
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1];
        polys.push([[p[0] + p[2], p[1] + p[3]], [p[0] - p[2], p[1] - p[3]], [q[0] - q[2], q[1] - q[3]], [q[0] + q[2], q[1] + q[3]]]); segs.push([p[0], p[1], q[0], q[1]]); }
    } else if (s[0] === 'f') {
      const x = X(s[1]), y = s[2], h = s[3] / 2, u = s[4], a = h + 0.052;
      polys.push([[x - a, y], [x + a, y], [x + a, y - u * 0.026], [x + h, y - u * 0.1], [x - h, y - u * 0.1], [x - a, y - u * 0.026]]);
    } else if (s[0] === 'p') polys.push(s[1].map((p) => [X(p[0]), p[1]]));
  }
  return { polys, segs };
}
// squared Euclidean distance transform of an n x n grid (0 at features, large elsewhere), in place
function edt(f, n) {
  const g = new Float32Array(n), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), INF = 1e20;
  const line = () => {                                    // 1D transform of g into d (lower envelope of parabolas)
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      for (;;) { const p = v[k]; s = ((g[q] + q * q) - (g[p] + p * p)) / (2 * q - 2 * p); if (s > z[k] || k === 0) break; k--; }
      if (s <= z[k]) { v[0] = q; z[0] = -INF; z[1] = INF; k = 0; } else { k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + g[p]; }
  };
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) g[y] = f[y * n + x]; line(); for (let y = 0; y < n; y++) f[y * n + x] = d[y]; }
  for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n; x++) g[x] = f[o + x]; line(); for (let x = 0; x < n; x++) f[o + x] = d[x]; }
}

export function buildGlyphData() {
  const C = GLYPH_CELL, n = C * SS, span = 1 + 2 * GLYPH_PAD, px = span / n, cols = 8, rows = 4;
  const out = new Uint8Array(cols * C * rows * C * 4), ins = new Float32Array(n * n), outs = new Float32Array(n * n);
  for (let gi = 0; gi < GLYPH_ORDER.length; gi++) {
    const ch = GLYPH_ORDER[gi], { polys, segs } = outline(ch), ox = (gi % cols) * C, oy = Math.floor(gi / cols) * C;
    ins.fill(1e20); outs.fill(0);                         // ins: 0 on ink; outs: 0 off ink
    const j0 = Math.ceil((GLYPH_PAD + (ch === ',' ? -0.08 : 0)) / px - 0.5), j1 = Math.floor((GLYPH_PAD + 1) / px - 0.5);   // letters are cut level at foot and head
    for (const p of polys) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const ia = Math.max(0, Math.floor((x0 + GLYPH_PAD) / px)), ib = Math.min(n - 1, Math.ceil((x1 + GLYPH_PAD) / px)), ja = Math.max(j0, Math.floor((y0 + GLYPH_PAD) / px)), jb = Math.min(j1, Math.ceil((y1 + GLYPH_PAD) / px));
      for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) {
        const x = (i + 0.5) * px - GLYPH_PAD, y = (j + 0.5) * px - GLYPH_PAD; let pos = 0, neg = 0;
        for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c > 0) pos++; else if (c < 0) neg++; }
        if (!pos || !neg) { ins[j * n + i] = 0; outs[j * n + i] = 1e20; }
      }
    }
    edt(ins, n); edt(outs, n);
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      let sd = 0; for (let b = 0; b < SS; b++) for (let a = 0; a < SS; a++) { const k = (j * SS + b) * n + i * SS + a; sd += Math.sqrt(outs[k]) - Math.sqrt(ins[k]); }
      sd = sd / (SS * SS) * px;                           // letter heights, positive inside
      const x = (i + 0.5) * span / C - GLYPH_PAD, y = (j + 0.5) * span / C - GLYPH_PAD; let sk = 1;
      for (const s of segs) { const ex = s[2] - s[0], ey = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (y - s[1]) * ey) / (ex * ex + ey * ey + 1e-9))), ux = x - s[0] - ex * t, uy = y - s[1] - ey * t, q = ux * ux + uy * uy; if (q < sk) sk = q; }
      sk = Math.sqrt(sk);
      const o = ((oy + j) * cols * C + ox + i) * 4;
      out[o] = Math.max(0, Math.min(255, (0.5 + sd / (2 * GLYPH_SPREAD)) * 255 + 0.5)); out[o + 1] = Math.min(255, sk / 0.25 * 255 + 0.5); out[o + 3] = 255;
    }
  }
  return { data: out, width: cols * C, height: rows * C };
}
let tex = null;
export function glyphTexture() {
  if (tex) return tex;
  const g = buildGlyphData(); tex = new THREE.DataTexture(g.data, g.width, g.height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = 4; tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
  return tex;
}
// GLSL table of advance widths (letter heights) by atlas cell, in step with core/text.js
export const GLYPH_WIDTHS_GLSL = 'const float GLYW[32] = float[32](' + Array.from({ length: 32 }, (_, i) => (i < GLYPH_ORDER.length ? glyphWidth(GLYPH_ORDER[i]) : 0.64).toFixed(3)).join(', ') + ');';
