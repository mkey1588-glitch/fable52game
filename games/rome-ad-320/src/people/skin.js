// SkinGeo: builder for skinned figure parts (body, garments, hair, gear). Pure; runs in workers and Node.
// Vertex: position, normal, uv, up to four bone weights, a material class with a colour slot, and "sway"
// (how freely cloth or hair moves: 0 = follows the bones, 1 = a free hem).
// Model space as in skeleton.js: +y up, +z forward, +x the figure's left, rest pose, metres.
import { B, REST } from './skeleton.js';

export const CLS = { SKIN: 0, CLOTH: 1, HAIR: 2, LEATHER: 3, METAL: 4, EYE: 5, WOOD: 6, MOUTH: 7, FUR: 8, STRAW: 9 };
// Colour slots of a figure's look (see figures.js): each vertex takes its tint from one of them.
export const SLOT = { SKIN: 0, GARMENT: 1, SECOND: 2, HAIR: 3, LEATHER: 4, TRIM: 5, EYE: 6, METAL: 7, THIRD: 8, LIPS: 9 };

export class SkinGeo {
  constructor() { this.pos = []; this.nrm = []; this.uv = []; this.sk = []; this.mt = []; this.sw = []; this.idx = []; this.cls = 0; this.slot = 0; this.pa = 0; this.pb = 0; this.swayV = 0; }
  get nv() { return this.pos.length / 3; }
  // material class, colour slot, two free parameters (0..255) read by the class's shading (e.g. garment zone)
  mat(cls, slot, a = 0, b = 0) { this.cls = cls; this.slot = slot; this.pa = a; this.pb = b; return this; }
  sway(w) { this.swayV = Math.max(0, Math.min(1, w)); return this; }
  // skin: [bone, weight, bone, weight, ...] (up to four pairs; need not be normalised)
  v(x, y, z, nx, ny, nz, u, w, skin) {
    if (skin.length > 8) skin = top4(skin);
    this.pos.push(x, y, z); this.nrm.push(nx, ny, nz); this.uv.push(u, w); this.sw.push(this.swayV); this.mt.push(this.cls, this.slot, this.pa, this.pb);
    let t = 0; for (let i = 1; i < skin.length; i += 2) t += skin[i]; t = t || 1;
    for (let i = 0; i < 4; i++) this.sk.push(i * 2 < skin.length ? skin[i * 2] : 0, i * 2 < skin.length ? skin[i * 2 + 1] / t : 0);
    return this.pos.length / 3 - 1;
  }
  tri(a, b, c) { this.idx.push(a, b, c); return this; }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); return this; }
  // Surface lofted through rings, bottom to top or along any axis.
  // ring: { c: [x,y,z] centre, rx, rz radii, ax: [x,y,z] unit axis the ring is perpendicular to (default +y), fwd: [x,y,z] where angle 0 points (default +z),
  //         f(a) -> radius factor at angle a (optional shape), sk(a, x, y, z) -> skin array or sk: skin array, v: uv.v (default: distance along) }
  // o: { a0, a1 (partial sweep, radians; angle 0 = fwd, increasing towards the figure's left), u0, u1 (uv.u range), flip, cap0, cap1 (close the ends), sway: [s per ring] }
  loft(rings, segs, o = {}) {
    const a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2, closed = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6, cols = segs + 1, base = [];
    const u0 = o.u0 ?? 0, u1 = o.u1 ?? 1; let dist = 0;
    rings.forEach((r, i) => {
      if (i > 0) { const q = rings[i - 1]; dist += Math.hypot(r.c[0] - q.c[0], r.c[1] - q.c[1], r.c[2] - q.c[2]); }
      const ax = r.ax || [0, 1, 0], fw = r.fwd || [0, 0, 1], lf = [ax[1] * fw[2] - ax[2] * fw[1], ax[2] * fw[0] - ax[0] * fw[2], ax[0] * fw[1] - ax[1] * fw[0]];   // left = axis x forward
      if (o.sway) this.swayV = o.sway[i];
      base.push(this.nv);
      for (let s = 0; s < cols; s++) {
        const a = a0 + (a1 - a0) * s / segs, k = r.f ? r.f(a) : 1, ca = Math.cos(a) * r.rz * k, sa = Math.sin(a) * r.rx * k;
        const x = r.c[0] + fw[0] * ca + lf[0] * sa, y = r.c[1] + fw[1] * ca + lf[1] * sa, z = r.c[2] + fw[2] * ca + lf[2] * sa;
        const skin = typeof r.sk === 'function' ? r.sk(a, x, y, z) : r.sk;
        this.v(x, y, z, 0, 0, 0, u0 + (u1 - u0) * s / segs, r.v ?? dist, skin);
      }
    });
    // faces look outwards whichever way the rings run along their axis; o.flip turns them inside out
    const R0 = rings[0], R1 = rings[rings.length - 1], ax0 = R0.ax || [0, 1, 0], along = (R1.c[0] - R0.c[0]) * ax0[0] + (R1.c[1] - R0.c[1]) * ax0[1] + (R1.c[2] - R0.c[2]) * ax0[2] >= 0, out = along !== !!o.flip;
    for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < segs; s++) {
      const a = base[i] + s, b = a + 1, c = base[i + 1] + s, d = c + 1;
      if (out) this.idx.push(a, b, d, a, d, c); else this.idx.push(a, d, b, a, c, d);
    }
    for (const [on, i, end] of [[o.cap0, 0, false], [o.cap1, rings.length - 1, true]]) {
      if (!on) continue; const r = rings[i], skin = typeof r.sk === 'function' ? r.sk(0, r.c[0], r.c[1], r.c[2]) : r.sk, c = this.v(r.c[0], r.c[1], r.c[2], 0, 0, 0, 0.5, r.v ?? (i ? dist : 0), skin);
      const plus = (end === along) !== !!o.flip;                       // does this cap face along +axis?
      for (let s = 0; s < segs; s++) { const a = base[i] + s, b = a + 1; if (plus) this.idx.push(c, a, b); else this.idx.push(c, b, a); }
    }
    this._seams = this._seams || []; if (closed) for (let i = 0; i < rings.length; i++) this._seams.push([base[i], base[i] + segs]);
    return base;
  }
  // Smooth normals from the triangles (area weighted); vertices at the same place share a normal when smooth = true.
  normals(smooth = true) {
    const n = this.nv, N = new Float64Array(n * 3), P = this.pos, I = this.idx;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], fx = P[c] - P[a], fy = P[c + 1] - P[a + 1], fz = P[c + 2] - P[a + 2];
      const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
      for (const k of [a, b, c]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; }
    }
    if (smooth) {
      const map = new Map();
      for (let i = 0; i < n; i++) { const key = Math.round(P[i * 3] * 2000) + ',' + Math.round(P[i * 3 + 1] * 2000) + ',' + Math.round(P[i * 3 + 2] * 2000); let g = map.get(key); if (!g) map.set(key, g = []); g.push(i); }
      for (const g of map.values()) { if (g.length < 2) continue; let x = 0, y = 0, z = 0; for (const i of g) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; } for (const i of g) { N[i * 3] = x; N[i * 3 + 1] = y; N[i * 3 + 2] = z; } }
    }
    for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; this.nrm[i * 3] = N[i * 3] / l; this.nrm[i * 3 + 1] = N[i * 3 + 1] / l; this.nrm[i * 3 + 2] = N[i * 3 + 2] / l; }
    return this;
  }
  // Append a mirrored copy across x = 0 with left and right bones exchanged (build one side, call once).
  mirror(from = 0) {
    const n = this.nv, m = n - from, map = MIRROR_BONE;
    for (let i = from; i < n; i++) {
      this.pos.push(-this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); this.nrm.push(-this.nrm[i * 3], this.nrm[i * 3 + 1], this.nrm[i * 3 + 2]);
      this.uv.push(this.uv[i * 2], this.uv[i * 2 + 1]); this.sw.push(this.sw[i]); for (let k = 0; k < 4; k++) this.mt.push(this.mt[i * 4 + k]);
      for (let k = 0; k < 4; k++) this.sk.push(map[this.sk[i * 8 + k * 2]], this.sk[i * 8 + k * 2 + 1]);
    }
    const I = this.idx, ni = I.length;
    for (let t = 0; t < ni; t += 3) { if (I[t] < from) continue; this.idx.push(I[t] + m, I[t + 2] + m, I[t + 1] + m); }
    return this;
  }
  // Append another SkinGeo.
  add(o) {
    const b = this.nv; for (const k of ['pos', 'nrm', 'uv', 'sk', 'mt', 'sw']) for (const v of o[k]) this[k].push(v);
    for (const i of o.idx) this.idx.push(i + b); return this;
  }
  finish() {
    const n = this.nv, nrm = new Int8Array(n * 4), skinI = new Uint8Array(n * 4), skinW = new Uint8Array(n * 4);
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const l = Math.hypot(this.nrm[i * 3], this.nrm[i * 3 + 1], this.nrm[i * 3 + 2]) || 1;
      nrm[i * 4] = this.nrm[i * 3] / l * 127; nrm[i * 4 + 1] = this.nrm[i * 3 + 1] / l * 127; nrm[i * 4 + 2] = this.nrm[i * 3 + 2] / l * 127; nrm[i * 4 + 3] = this.sw[i] * 127;
      let t = 0; const w = [0, 0, 0, 0]; for (let k = 0; k < 4; k++) { skinI[i * 4 + k] = this.sk[i * 8 + k * 2]; w[k] = Math.round(this.sk[i * 8 + k * 2 + 1] * 255); t += w[k]; }
      let big = 0; for (let k = 1; k < 4; k++) if (w[k] > w[big]) big = k; w[big] += 255 - t; for (let k = 0; k < 4; k++) skinW[i * 4 + k] = w[k];   // weights sum to exactly 255
      const x = this.pos[i * 3], y = this.pos[i * 3 + 1], z = this.pos[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    return { pos: new Float32Array(this.pos), nrm, uv: new Float32Array(this.uv), skinI, skinW, mat: new Uint8Array(this.mt),
      idx: n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), nv: n, ni: this.idx.length, bounds: [x0, y0, z0, x1, y1, z1] };
  }
}
const MIRROR_BONE = []; { const pairs = [['LUA', 'RUA'], ['LFA', 'RFA'], ['LTH', 'RTH'], ['LSH', 'RSH'], ['LFT', 'RFT'], ['LCLAV', 'RCLAV'], ['LHAND', 'RHAND'], ['LFING', 'RFING'], ['LFING2', 'RFING2'], ['LTHUMB', 'RTHUMB'], ['LTOE', 'RTOE']];
  for (const k in B) MIRROR_BONE[B[k]] = B[k]; for (const [a, b] of pairs) { MIRROR_BONE[B[a]] = B[b]; MIRROR_BONE[B[b]] = B[a]; } }

// ---- automatic weights ----------------------------------------------------------------------------------
// One rule for body and clothes, so that a sleeve bends exactly where the arm inside it bends.
// region: 'torso' | 'skirt' (cloth below the waist: follows both thighs) | 'armL' | 'armR' | 'legL' | 'legR' | 'head'
// Returns a skin array [bone, weight, ...] for a rest-pose point.
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function chain(y, joints) {                           // joints: [[bone, yJoint, band], ...] from the top down; the bone at index i owns the span below its joint
  for (let i = joints.length - 1; i >= 0; i--) {
    const [b, yj, band] = joints[i];
    if (y <= yj + band) { if (i === 0 || y < yj - band) return [b, 1]; const t = 0.5 + (yj - y) / (2 * band); return [joints[i - 1][0], 1 - t, b, t]; }
  }
  return [joints[0][0], 1];
}
const scale = (w, k) => { const o = []; for (let i = 0; i < w.length; i += 2) if (w[i + 1] * k > 0.004) o.push(w[i], w[i + 1] * k); return o; };
export function autoSkin(region, x, y, z) {
  const L = x >= 0;
  if (region === 'head') return chain(y, [[B.HEAD, 9, 0.01], [B.NECK, REST[B.HEAD][1], 0.035], [B.CHEST, REST[B.NECK][1], 0.03]]);
  if (region === 'armL' || region === 'armR') {
    const l = region === 'armL', J = (n) => B[(l ? 'L' : 'R') + n];
    const w = chain(y, [[J('UA'), 9, 0.01], [J('FA'), REST[B.LFA][1], 0.05], [J('HAND'), REST[B.LHAND][1], 0.022], [J('FING'), REST[B.LFING][1], 0.012], [J('FING2'), REST[B.LFING2][1], 0.01]]);
    const k = sm(1.345, 1.445, y) * (1 - sm(0.2, 0.25, Math.abs(x)));                 // the top of the arm hangs from the collar bone and the chest
    return k > 0 ? scale(w, 1 - k * 0.75).concat([J('CLAV'), k * 0.45, B.CHEST, k * 0.3]) : w;
  }
  if (region === 'legL' || region === 'legR') {
    const l = region === 'legL', J = (n) => B[(l ? 'L' : 'R') + n];
    let w;
    if (y < 0.05 && z > 0.07) { const t = sm(0.085, 0.125, z); w = [J('FT'), 1 - t, J('TOE'), t]; }
    else w = chain(y, [[J('TH'), 9, 0.01], [J('SH'), REST[B.LSH][1], 0.07], [J('FT'), REST[B.LFT][1] + 0.02, 0.035]]);
    const k = sm(0.84, 0.97, y); return k > 0 ? scale(w, 1 - k).concat([B.PELVIS, k]) : w;
  }
  const torso = chain(y, [[B.HEAD, 9, 0.01], [B.NECK, REST[B.HEAD][1], 0.035], [B.CHEST, REST[B.NECK][1], 0.03], [B.SPINE, REST[B.CHEST][1], 0.07], [B.PELVIS, REST[B.SPINE][1], 0.05]]);
  if (region === 'skirt' && y < 0.93) {               // below the hips cloth follows the two thighs, then the shins
    const t = sm(-0.05, 0.05, x), k = sm(0.93, 0.78, y), lo = sm(0.56, 0.42, y) * 0.85;
    return scale(torso, 1 - k).concat([B.LTH, k * t * (1 - lo), B.RTH, k * (1 - t) * (1 - lo), B.LSH, k * t * lo, B.RSH, k * (1 - t) * lo]);
  }
  const ax = Math.abs(x), k = sm(0.125, 0.2, ax) * sm(1.3, 1.37, y);                  // shoulders: towards the collar bone and upper arm
  if (k > 0) return scale(torso, 1 - k * 0.8).concat([L ? B.LCLAV : B.RCLAV, k * 0.5, L ? B.LUA : B.RUA, k * 0.3]);
  return torso;
}
// Keep the four largest weights.
export function top4(w) { const p = []; for (let i = 0; i < w.length; i += 2) { const j = p.findIndex((q) => q[0] === w[i]); if (j >= 0) p[j][1] += w[i + 1]; else p.push([w[i], w[i + 1]]); } p.sort((a, b) => b[1] - a[1]); const o = []; for (const q of p.slice(0, 4)) o.push(q[0], q[1]); return o; }
