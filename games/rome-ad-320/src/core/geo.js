// Geo: growable triangle-mesh builder on typed arrays. No THREE dependency, so it
// runs in workers and Node. Units are metres; Y is up.
// Vertex layout: position f32x3 | normal i8x4 (xyz, w = ambient occlusion 0..127; negative w packs flex + coarse ao)
//                uv f32x2 (metres) | color u8x4 (rgb tint, material id)
// Winding: quad(p0,p1,p2,p3) is counter-clockwise seen from the front; its normal is
// (p1-p0) x (p3-p0). Footprint polygons are [[x,z],...]; they are normalised so that
// polyArea > 0 and the outward wall normal of edge a->b is (dz, -dx).

import { polyArea } from './util.js';

export class Geo {
  constructor(cap = 2048) {
    this.pos = new Float32Array(cap * 3); this.nrm = new Int8Array(cap * 4);
    this.uv = new Float32Array(cap * 2); this.col = new Uint8Array(cap * 4);
    this.idx = new Uint32Array(cap * 3); this.nv = 0; this.ni = 0;
    this.m = 0; this.r = 255; this.g = 255; this.b = 255; this.aoV = 127; this.flexV = 0;
    this.M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; // row-major 3x4
    this.stack = [];
  }
  // ---- state ---------------------------------------------------------------
  mat(id) { this.m = id; return this; }
  tint(r, g, b) { this.r = r * 255 + 0.5 | 0; this.g = g * 255 + 0.5 | 0; this.b = b * 255 + 0.5 | 0; return this; }
  hex(h) { this.r = (h >> 16) & 255; this.g = (h >> 8) & 255; this.b = h & 255; return this; }
  set(id, h) { this.m = id; return h === undefined ? this : this.hex(h); }
  ao(a) { this.aoV = Math.max(0, Math.min(127, a * 127 | 0)); return this; }
  // flex(f): 0 = rigid (default); 0..1 = how far this vertex moves in the wind (leaf tips, cloth away from its ties).
  // Flexible vertices keep a coarse ao (8 levels). Reset with flex(0).
  flex(f) { this.flexV = Math.max(0, Math.min(15, Math.round(f * 15))); return this; }
  // A named member: geometry drawn inside fn() that a monument's close layer may replace near the visitor
  // (it lists the name in close()'s `hide`, the manager then leaves these triangles out of the near mesh).
  member(id, fn) { const start = this.ni; fn(this); (this.members || (this.members = [])).push({ k: 'named', id, start, count: this.ni - start }); return this; }
  // ---- transform stack -----------------------------------------------------
  push() { this.stack.push(this.M.slice()); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  identity() { this.M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; return this; }
  _mul(b) { // M = M * b (b is row-major 3x4)
    const a = this.M, o = new Array(12);
    for (let r = 0; r < 3; r++) {
      const a0 = a[r * 4], a1 = a[r * 4 + 1], a2 = a[r * 4 + 2];
      o[r * 4] = a0 * b[0] + a1 * b[4] + a2 * b[8];
      o[r * 4 + 1] = a0 * b[1] + a1 * b[5] + a2 * b[9];
      o[r * 4 + 2] = a0 * b[2] + a1 * b[6] + a2 * b[10];
      o[r * 4 + 3] = a0 * b[3] + a1 * b[7] + a2 * b[11] + a[r * 4 + 3];
    }
    this.M = o; return this;
  }
  translate(x, y, z) { return this._mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  scale(x, y = x, z = x) { return this._mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  // rotY(a): local +x axis turns towards -z for positive a (right-handed about +Y)
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return this._mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return this._mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return this._mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  // Place a local frame at (x,y,z) whose +x axis points along heading (dx,dz) in the ground plane.
  frame(x, y, z, dx, dz) {
    const l = Math.hypot(dx, dz) || 1; const c = dx / l, s = dz / l;
    return this._mul([c, 0, -s, x, 0, 1, 0, y, s, 0, c, z]);
  }
  tp(p) { const m = this.M; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; }
  // ---- raw emit ------------------------------------------------------------
  _growV(n) {
    const need = this.nv + n; let cap = this.pos.length / 3; if (need <= cap) return;
    while (cap < need) cap *= 2;
    const g = (A, k) => { const B = new A.constructor(cap * k); B.set(A.subarray(0, this.nv * k)); return B; };
    this.pos = g(this.pos, 3); this.nrm = g(this.nrm, 4); this.uv = g(this.uv, 2); this.col = g(this.col, 4);
  }
  _growI(n) {
    const need = this.ni + n; let cap = this.idx.length; if (need <= cap) return;
    while (cap < need) cap *= 2; const B = new Uint32Array(cap); B.set(this.idx.subarray(0, this.ni)); this.idx = B;
  }
  // vertex in local space (transformed by the current matrix)
  v(x, y, z, nx, ny, nz, u, w) {
    this._growV(1);
    const m = this.M, i = this.nv, p = i * 3, q = i * 4;
    this.pos[p] = m[0] * x + m[1] * y + m[2] * z + m[3];
    this.pos[p + 1] = m[4] * x + m[5] * y + m[6] * z + m[7];
    this.pos[p + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
    let ax = m[0] * nx + m[1] * ny + m[2] * nz, ay = m[4] * nx + m[5] * ny + m[6] * nz, az = m[8] * nx + m[9] * ny + m[10] * nz;
    if (ax * ax + ay * ay + az * az < 1e-18) ay = 1;              // degenerate face (collapsed edge): never store a zero normal
    const l = 127 / (Math.hypot(ax, ay, az) || 1);
    this.nrm[q] = ax * l; this.nrm[q + 1] = ay * l; this.nrm[q + 2] = az * l; this.nrm[q + 3] = this.flexV ? -(this.flexV + 16 * (this.aoV >> 4)) : this.aoV;
    this.uv[i * 2] = u; this.uv[i * 2 + 1] = w;
    this.col[q] = this.r; this.col[q + 1] = this.g; this.col[q + 2] = this.b; this.col[q + 3] = this.m;
    return this.nv++;
  }
  tri(a, b, c) { this._growI(3); this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c; }
  // ---- primitives ------------------------------------------------------------
  // Quad with auto normal. uv: [u0, v0] origin (metres); u runs p0->p1, v runs p0->p3.
  quad(p0, p1, p2, p3, u0 = 0, v0 = 0, us = 1, vs = 1) {
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1], ez = p1[2] - p0[2];
    const fx = p3[0] - p0[0], fy = p3[1] - p0[1], fz = p3[2] - p0[2];
    let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
    const ul = Math.hypot(ex, ey, ez) * us, vl = Math.hypot(fx, fy, fz) * vs;
    const a = this.v(p0[0], p0[1], p0[2], nx, ny, nz, u0, v0);
    const b = this.v(p1[0], p1[1], p1[2], nx, ny, nz, u0 + ul, v0);
    const c = this.v(p2[0], p2[1], p2[2], nx, ny, nz, u0 + ul, v0 + vl);
    const d = this.v(p3[0], p3[1], p3[2], nx, ny, nz, u0, v0 + vl);
    this.tri(a, b, c); this.tri(a, c, d); return this;
  }
  // Triangle with auto normal; uv planar from first edge.
  tri3(p0, p1, p2, u0 = 0, v0 = 0) {
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1], ez = p1[2] - p0[2];
    const fx = p2[0] - p0[0], fy = p2[1] - p0[1], fz = p2[2] - p0[2];
    const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
    const el = Math.hypot(ex, ey, ez) || 1; const fu = (fx * ex + fy * ey + fz * ez) / el;
    const fv = Math.sqrt(Math.max(0, fx * fx + fy * fy + fz * fz - fu * fu));
    const a = this.v(p0[0], p0[1], p0[2], nx, ny, nz, u0, v0);
    const b = this.v(p1[0], p1[1], p1[2], nx, ny, nz, u0 + el, v0);
    const c = this.v(p2[0], p2[1], p2[2], nx, ny, nz, u0 + fu, v0 + fv);
    this.tri(a, b, c); return this;
  }
  // Axis-aligned box in local space. skip: string containing any of "x-","x+","y-","y+","z-","z+".
  box(x0, y0, z0, x1, y1, z1, skip = '') {
    if (!skip.includes('z+')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], x0, y0);
    if (!skip.includes('z-')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], -x1, y0);
    if (!skip.includes('x+')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], -z1, y0);
    if (!skip.includes('x-')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], z0, y0);
    if (!skip.includes('y+')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], x0, -z1);
    if (!skip.includes('y-')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], x0, z0);
    return this;
  }
  // Box centred on (cx, cz) standing on y0.
  cbox(cx, y0, cz, w, h, d, skip = '') { return this.box(cx - w / 2, y0, cz - d / 2, cx + w / 2, y0 + h, cz + d / 2, skip); }
  // Vertical walls around a footprint polygon [[x,z],...]. y0/y1 may be arrays (per vertex) or numbers.
  walls(poly, y0, y1, opts = {}) {
    const n = poly.length, rev = polyArea(poly) < 0; let u = opts.u0 || 0;
    const closed = opts.open ? n - 1 : n;
    for (let k = 0; k < closed; k++) {
      const i = rev ? (n - 1 - k) : k, j = rev ? (n - 2 - k + n) % n : (k + 1) % n;
      const a = poly[i], b = poly[j];
      const ya0 = y0.length ? y0[i] : y0, yb0 = y0.length ? y0[j] : y0, ya1 = y1.length ? y1[i] : y1, yb1 = y1.length ? y1[j] : y1;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = b[1] - a[1], nz = -(b[0] - a[0]);
      const s = opts.inward ? -1 : 1;
      const A = this.v(b[0], yb0, b[1], nx * s, 0, nz * s, u + len, yb0);
      const B = this.v(a[0], ya0, a[1], nx * s, 0, nz * s, u, ya0);
      const C = this.v(a[0], ya1, a[1], nx * s, 0, nz * s, u, ya1);
      const D = this.v(b[0], yb1, b[1], nx * s, 0, nz * s, u + len, yb1);
      if (s > 0) { this.tri(A, B, C); this.tri(A, C, D); } else { this.tri(A, C, B); this.tri(A, D, C); }
      u += len;
    }
    return this;
  }
  // Flat polygon cap at height y (number) or per-vertex heights (array). Ear clipping; handles concave.
  cap(poly, y, up = true) {
    const n = poly.length; if (n < 3) return this;
    const ys = y.length ? y : null;
    let nx = 0, ny = up ? 1 : -1, nz = 0;
    if (ys) { // best-fit normal (Newell)
      nx = 0; ny = 0; nz = 0;
      for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], ya = ys[i], yb = ys[(i + 1) % n]; nx += (ya - yb) * (a[1] + b[1]); ny += (a[1] - b[1]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (ya + yb); }
      if ((ny < 0) === up) { nx = -nx; ny = -ny; nz = -nz; }
    }
    const base = this.nv;
    for (let i = 0; i < n; i++) this.v(poly[i][0], ys ? ys[i] : y, poly[i][1], nx, ny, nz, poly[i][0], poly[i][1]);
    const tris = triangulate(poly);
    // triangulate() always returns math-CCW triangles in (x,z), which face -y.
    for (let t = 0; t < tris.length; t += 3) {
      const a = base + tris[t], b = base + tris[t + 1], c = base + tris[t + 2];
      if (up) this.tri(a, c, b); else this.tri(a, b, c);
    }
    return this;
  }
  // Extruded footprint: walls + top cap (+ bottom).
  prism(poly, y0, y1, opts = {}) {
    this.walls(poly, y0, y1, opts);
    if (opts.top !== false) this.cap(poly, y1, true);
    if (opts.bottom) this.cap(poly, y0, false);
    return this;
  }
  // Surface of revolution about the local Y axis. profile: [[r, y], ...] bottom to top.
  // opts: segs, a0, a1 (partial sweep), cx, cz, smooth (default true), inside (flip), vScale
  lathe(profile, opts = {}) {
    const segs = opts.segs || 16, a0 = opts.a0 || 0, a1 = opts.a1 === undefined ? Math.PI * 2 : opts.a1;
    const cx = opts.cx || 0, cz = opts.cz || 0, cy = opts.cy || 0, flip = !!opts.inside;
    let vacc = 0;
    for (let k = 0; k < profile.length - 1; k++) {
      const [r0, y0] = profile[k], [r1, y1] = profile[k + 1];
      const dr = r1 - r0, dy = y1 - y0, sl = Math.hypot(dr, dy) || 1e-6;
      let nr = dy / sl, ny = -dr / sl; if (flip) { nr = -nr; ny = -ny; }
      const base = this.nv;
      for (let s = 0; s <= segs; s++) {
        const a = a0 + (a1 - a0) * s / segs, c = Math.cos(a), sn = Math.sin(a);
        const uu = a * Math.max(r0, r1, 0.01);
        this.v(cx + c * r0, cy + y0, cz + sn * r0, c * nr, ny, sn * nr, uu, vacc);
        this.v(cx + c * r1, cy + y1, cz + sn * r1, c * nr, ny, sn * nr, uu, vacc + sl);
      }
      for (let s = 0; s < segs; s++) {
        const a = base + s * 2, b = a + 1, c = a + 2, d = a + 3;
        if (flip) { this.tri(a, c, b); this.tri(b, c, d); } else { this.tri(a, b, c); this.tri(b, d, c); }
      }
      vacc += sl;
    }
    return this;
  }
  // Disc (flat ring) at height y between radii r0 < r1.
  disc(cx, y, cz, r0, r1, segs = 16, up = true, a0 = 0, a1 = Math.PI * 2) {
    const base = this.nv, ny = up ? 1 : -1;
    for (let s = 0; s <= segs; s++) {
      const a = a0 + (a1 - a0) * s / segs, c = Math.cos(a), sn = Math.sin(a);
      this.v(cx + c * r0, y, cz + sn * r0, 0, ny, 0, cx + c * r0, cz + sn * r0);
      this.v(cx + c * r1, y, cz + sn * r1, 0, ny, 0, cx + c * r1, cz + sn * r1);
    }
    for (let s = 0; s < segs; s++) {
      const a = base + s * 2, b = a + 1, c = a + 2, d = a + 3;
      if (up) { this.tri(a, c, b); this.tri(b, c, d); } else { this.tri(a, b, c); this.tri(b, d, c); }
    }
    return this;
  }
  cyl(cx, y0, cz, r, h, segs = 12, capTop = true, capBot = false, r1 = r) {
    this.lathe([[r, y0], [r1, y0 + h]], { segs, cx, cz });
    if (capTop) this.disc(cx, y0 + h, cz, 0, r1, segs, true);
    if (capBot) this.disc(cx, y0, cz, 0, r, segs, false);
    return this;
  }
  sphere(cx, cy, cz, r, segs = 10, rings = 6, sy = 1) {
    const prof = [];
    for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + Math.PI * i / rings; prof.push([Math.max(0, Math.cos(a)) * r, Math.sin(a) * r * sy]); }
    return this.lathe(prof, { segs, cx, cz, cy });
  }
  // Tube along a 3D path (ropes, rails, poles). pts: [[x,y,z],...]
  tube(pts, r, segs = 5, r1 = r) {
    const n = pts.length; if (n < 2) return this;
    const base = this.nv; let vacc = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let ux = 0, uy = 1, uz = 0; if (Math.abs(ty) > 0.95) { ux = 1; uy = 0; }
      let sx = uy * tz - uz * ty, sy = uz * tx - ux * tz, sz = ux * ty - uy * tx; const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
      ux = ty * sz - tz * sy; uy = tz * sx - tx * sz; uz = tx * sy - ty * sx;
      if (i > 0) vacc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
      const rr = r + (r1 - r) * i / (n - 1);
      for (let s = 0; s <= segs; s++) {
        const ang = s / segs * Math.PI * 2, c = Math.cos(ang), sn = Math.sin(ang);
        const nx = sx * c + ux * sn, ny = sy * c + uy * sn, nz = sz * c + uz * sn;
        this.v(p[0] + nx * rr, p[1] + ny * rr, p[2] + nz * rr, nx, ny, nz, ang * rr, vacc);
      }
    }
    const w = segs + 1;
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < segs; s++) {
      const a = base + i * w + s, b = a + 1, c = a + w, d = c + 1;
      this.tri(a, b, c); this.tri(b, d, c);
    }
    return this;
  }
  // Append another Geo (already in world/local space); transformed by current matrix.
  add(o) {
    this._growV(o.nv); this._growI(o.ni);
    const m = this.M, b = this.nv;
    for (let i = 0; i < o.nv; i++) {
      const x = o.pos[i * 3], y = o.pos[i * 3 + 1], z = o.pos[i * 3 + 2], p = (b + i) * 3, q = (b + i) * 4;
      this.pos[p] = m[0] * x + m[1] * y + m[2] * z + m[3]; this.pos[p + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; this.pos[p + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
      const nx = o.nrm[i * 4], ny = o.nrm[i * 4 + 1], nz = o.nrm[i * 4 + 2];
      const ax = m[0] * nx + m[1] * ny + m[2] * nz, ay = m[4] * nx + m[5] * ny + m[6] * nz, az = m[8] * nx + m[9] * ny + m[10] * nz;
      const l = 127 / (Math.hypot(ax, ay, az) || 1);
      this.nrm[q] = ax * l; this.nrm[q + 1] = ay * l; this.nrm[q + 2] = az * l; this.nrm[q + 3] = o.nrm[i * 4 + 3];
      this.uv[(b + i) * 2] = o.uv[i * 2]; this.uv[(b + i) * 2 + 1] = o.uv[i * 2 + 1];
      this.col[q] = o.col[i * 4]; this.col[q + 1] = o.col[i * 4 + 1]; this.col[q + 2] = o.col[i * 4 + 2]; this.col[q + 3] = o.col[i * 4 + 3];
    }
    for (let i = 0; i < o.ni; i++) this.idx[this.ni + i] = o.idx[i] + b;
    const comp = (c) => { const a = this.M, q = new Array(12); for (let r = 0; r < 3; r++) { const a0 = a[r * 4], a1 = a[r * 4 + 1], a2 = a[r * 4 + 2]; q[r * 4] = a0 * c[0] + a1 * c[4] + a2 * c[8]; q[r * 4 + 1] = a0 * c[1] + a1 * c[5] + a2 * c[9]; q[r * 4 + 2] = a0 * c[2] + a1 * c[6] + a2 * c[10]; q[r * 4 + 3] = a0 * c[3] + a1 * c[7] + a2 * c[11] + a[r * 4 + 3]; } return q; };
    if (o.members) for (const mb of o.members) (this.members || (this.members = [])).push({ ...mb, start: mb.start + this.ni, m: mb.m ? comp(mb.m) : undefined });   // recorded members keep their triangle ranges
    if (o.statues) for (const st of o.statues) {                      // recorded statues travel with the geometry
      const a = this.M, c = st.m, q = new Array(12);
      for (let r = 0; r < 3; r++) { const a0 = a[r * 4], a1 = a[r * 4 + 1], a2 = a[r * 4 + 2]; q[r * 4] = a0 * c[0] + a1 * c[4] + a2 * c[8]; q[r * 4 + 1] = a0 * c[1] + a1 * c[5] + a2 * c[9]; q[r * 4 + 2] = a0 * c[2] + a1 * c[6] + a2 * c[10]; q[r * 4 + 3] = a0 * c[3] + a1 * c[7] + a2 * c[11] + a[r * 4 + 3]; }
      (this.statues || (this.statues = [])).push({ ...st, m: q });
    }
    this.nv += o.nv; this.ni += o.ni; return this;
  }
  // Trimmed copies of the arrays, suitable for postMessage transfer.
  pack() {
    return {
      pos: this.pos.slice(0, this.nv * 3), nrm: this.nrm.slice(0, this.nv * 4), uv: this.uv.slice(0, this.nv * 2),
      col: this.col.slice(0, this.nv * 4), idx: this.idx.slice(0, this.ni), nv: this.nv, ni: this.ni,
    };
  }
  static transfer(p) { return [p.pos.buffer, p.nrm.buffer, p.uv.buffer, p.col.buffer, p.idx.buffer]; }
  bounds() {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < this.nv; i++) {
      const x = this.pos[i * 3], y = this.pos[i * 3 + 1], z = this.pos[i * 3 + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    return [x0, y0, z0, x1, y1, z1];
  }
}

// Ear-clipping triangulation of a simple polygon [[x,z],...] -> flat index array.
export function triangulate(poly) {
  const n = poly.length, out = [];
  if (n < 3) return out;
  if (n === 3) return [0, 1, 2];
  const ccw = polyArea(poly) > 0;
  const V = []; for (let i = 0; i < n; i++) V.push(ccw ? i : n - 1 - i);
  const cross = (a, b, c) => (poly[b][0] - poly[a][0]) * (poly[c][1] - poly[a][1]) - (poly[b][1] - poly[a][1]) * (poly[c][0] - poly[a][0]);
  let guard = 0;
  while (V.length > 3 && guard++ < n * n) {
    let clipped = false;
    for (let i = 0; i < V.length; i++) {
      const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length];
      if (cross(a, b, c) <= 1e-9) continue;
      let ok = true;
      for (let k = 0; k < V.length && ok; k++) {
        const p = V[k]; if (p === a || p === b || p === c) continue;
        if (cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0) ok = false;
      }
      if (!ok) continue;
      out.push(a, b, c); V.splice(i, 1); clipped = true; break;
    }
    if (!clipped) { // degenerate: fall back to a fan
      for (let i = 1; i < V.length - 1; i++) out.push(V[0], V[i], V[i + 1]);
      return out;
    }
  }
  if (V.length === 3) out.push(V[0], V[1], V[2]);
  return out; // triangles are math-CCW in (x,z)
}
