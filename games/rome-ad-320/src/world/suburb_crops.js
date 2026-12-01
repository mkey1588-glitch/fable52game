// Standing crops at walking distance: wheat, barley, beans and uncut hay as a blanket at the height of the crop,
// laid over each plot where the terrain shader paints it and in its colours, with a skirt of stalks at the edges.
// Seen from the path it is a field one could wade into; its top stirs in the wind (flex). Pure.
import { fieldAt, fieldToWorld, warp, fbm2 } from './suburb_fields.js';
import { M } from '../core/mats.js';
import { TONE_A, TONE_B } from './suburb_glsl_crops.js';

const TALL = { 0: 0.95, 1: 0.85, 4: 0.7, 3: 0.55 };
const STEP = 4;

// fields: Map of the plots touching the cell (suburb_furniture.js). Returns the number of plots covered.
export function blankets(g, fields, inCell, free, heightAt) {
  let count = 0;
  for (const F of fields.values()) {
    const H = TALL[F.crop]; if (!H) continue;
    const fx0 = (F.lou - F.uoff) * F.wk + 1.3, fx1 = (F.hiu - F.uoff) * F.wk - 1.3, fy0 = F.lo * F.FH + 1.3, fy1 = F.hi * F.FH - 1.3;
    const nx = Math.max(1, Math.round((fx1 - fx0) / STEP)), ny = Math.max(1, Math.round((fy1 - fy0) / STEP)), W = nx + 1;
    if (fx1 - fx0 < 3 || fy1 - fy0 < 3) continue;
    const A = TONE_A[F.crop].map((v) => v ** 2.2), B = TONE_B[F.crop].map((v) => v ** 2.2), sign = F.hh[0] > 0.5 ? 1 : -1, P = new Array(W * (ny + 1)), id = new Int32Array(W * (ny + 1)).fill(-1); let any = false;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const fx = fx0 + (fx1 - fx0) * i / nx, fy = fy0 + (fy1 - fy0) * j / ny, p = fieldToWorld(F, fx, fy);
      if (Math.abs(p[0]) > 3100 || Math.abs(p[1]) > 3100 || !free(p[0], p[1])) continue;
      const G = fieldAt(p[0], p[1]); if (G.key !== F.key || G.eR < 7) continue;
      if (F.crop === 3 && G.fl[1] * sign - (F.hh[1] - 0.5) * 70 > -2) continue;                  // the mown part of a meadow lies bare
      const w = warp(p[0], p[1]), o = F.hh[2] * 31, big = fbm2(w[0] * 0.021 + o, w[1] * 0.021 + o), t = Math.min(1, Math.max(0, F.hh[1] * 0.8 + big * 0.5 - 0.15));
      const tone = (k) => Math.min(1, ((A[k] + (B[k] - A[k]) * t) * 1.5) ** (1 / 2.2));          // the painted tone over the straw material's own mean (two thirds); vertex tints are sRGB
      P[j * W + i] = [p[0], heightAt(p[0], p[1]), p[1], tone(0), tone(1), tone(2), big, G.fl[1], G.fl[0]];        // uv: along the rows, across them
    }
    const vert = (k, top) => {                                         // top vertices are shared; skirt vertices are made as needed
      const q = P[k]; g.tint(q[3] * (top ? 1 : 0.8), q[4] * (top ? 1 : 0.8), q[5] * (top ? 1 : 0.8));
      if (!top) { g.flex(0).ao(0.6); return g.v(q[0], q[1] - 0.15, q[2], 0, 1, 0, q[7], 0); }
      if (id[k] < 0) { g.flex(0.9).ao(1); id[k] = g.v(q[0], q[1] + H * (0.92 + 0.16 * q[6]), q[2], 0, 1, 0, q[7], q[8]); }
      return id[k];
    };
    const has = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && P[j * W + i] && P[j * W + i + 1] && P[(j + 1) * W + i] && P[(j + 1) * W + i + 1]
      && inCell((P[j * W + i][0] + P[(j + 1) * W + i + 1][0]) / 2, (P[j * W + i][2] + P[(j + 1) * W + i + 1][2]) / 2);
    g.mat(M.STRAW);                                                  // stalks along uv.x
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!has(i, j)) continue; any = true;
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1, va = vert(a, true), vb = vert(b, true), vc = vert(c, true), vd = vert(d, true);
      g.tri(va, vc, vd); g.tri(va, vd, vb);
      for (const [di, dj, p0, p1, flip] of [[-1, 0, a, c, 1], [1, 0, b, d, 0], [0, -1, a, b, 0], [0, 1, c, d, 1]]) {   // stalks where the crop ends, facing outwards
        if (has(i + di, j + dj)) continue;
        const t0 = vert(p0, true), t1 = vert(p1, true), s0 = vert(p0, false), s1 = vert(p1, false);
        if (flip) { g.tri(t0, s1, t1); g.tri(t0, s0, s1); } else { g.tri(t0, t1, s1); g.tri(t0, s1, s0); }
      }
    }
    if (any) count++;
  }
  g.flex(0).ao(1); return count;
}
