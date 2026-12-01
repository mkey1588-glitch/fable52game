// Architectural kit, part 1: mouldings, columns, entablatures, arches, vaults, stairs.
// Pure (Geo only). All builders work in the current local frame of the Geo.
import { M, C } from '../core/mats.js';
import { polyArea } from '../core/util.js';

// Mitred offset of a polygon/polyline by d (positive = outward for math-CCW polygons).
export function offsetPoly(poly, d, open = false) {
  const n = poly.length, out = [];
  const en = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; };
  for (let i = 0; i < n; i++) {
    const p = poly[i]; let n0, n1;
    if (open && i === 0) n0 = n1 = en(poly[0], poly[1]);
    else if (open && i === n - 1) n0 = n1 = en(poly[n - 2], poly[n - 1]);
    else { n0 = en(poly[(i + n - 1) % n], p); n1 = en(p, poly[(i + 1) % n]); }
    let mx = n0[0] + n1[0], mz = n0[1] + n1[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const cos = Math.max(0.3, mx * n0[0] + mz * n0[1]);
    out.push([p[0] + mx * d / cos, p[1] + mz * d / cos]);
  }
  return out;
}

// Sweep a profile [[out, y], ...] (listed bottom-to-top along the outer silhouette) around
// a closed math-CCW polygon (or an open path with opts.open). Corners are mitred.
export function sweep(g, poly, profile, y0 = 0, opts = {}) {
  let P = poly; if (!opts.open && polyArea(P) < 0) P = P.slice().reverse();
  const n = P.length, rings = profile.map(([o]) => offsetPoly(P, o, !!opts.open));
  const edges = opts.open ? n - 1 : n; let vacc = 0;
  for (let k = 0; k < profile.length - 1; k++) {
    const ra = rings[k], rb = rings[k + 1], ya = y0 + profile[k][1], yb = y0 + profile[k + 1][1];
    const sl = Math.hypot(profile[k + 1][0] - profile[k][0], yb - ya); let u = 0;
    for (let i = 0; i < edges; i++) {
      const j = (i + 1) % n; const len = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]);
      g.quad([ra[j][0], ya, ra[j][1]], [ra[i][0], ya, ra[i][1]], [rb[i][0], yb, rb[i][1]], [rb[j][0], yb, rb[j][1]], u, vacc);
      u += len;
    }
    vacc += sl;
  }
  return g;
}
// Flat ring between two polygons with equal vertex counts.
export function ringCap(g, outer, inner, y, up = true) {
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = [outer[i][0], y, outer[i][1]], b = [outer[j][0], y, outer[j][1]], c = [inner[j][0], y, inner[j][1]], d = [inner[i][0], y, inner[i][1]];
    if (up) g.quad(b, a, d, c); else g.quad(a, b, c, d);
  }
  return g;
}
export const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// Convex polygon in the local XY plane at depth z; uv = (x, y). front: normal +z.
export function faceXY(g, pts, z, front = true, u0 = 0) {
  const base = g.nv, nz = front ? 1 : -1;
  for (const p of pts) g.v(p[0], p[1], z, 0, 0, nz, p[0] + u0, p[1]);
  for (let i = 1; i < pts.length - 1; i++) { if (front) g.tri(base, base + i, base + i + 1); else g.tri(base, base + i + 1, base + i); }
  return g;
}

// ---- columns ----------------------------------------------------------------
export function shaft(g, x, y, z, r0, r1, h, flutes = 0, segs = 12) {
  const bands = [[0, 1], [0.33, 1], [0.7, 0.5], [1, 0]];           // entasis: (height fraction, blend to r0)
  if (!flutes) {
    g.lathe(bands.map(([t, k]) => [r1 + (r0 - r1) * k, t * h]), { segs, cx: x, cz: z, cy: y });
    return g;
  }
  const m = flutes * 2;
  for (let b = 0; b < bands.length - 1; b++) {
    const ya = y + bands[b][0] * h, yb = y + bands[b + 1][0] * h;
    const ra = r1 + (r0 - r1) * bands[b][1], rb = r1 + (r0 - r1) * bands[b + 1][1];
    for (let i = 0; i < m; i++) {
      const a0 = i / m * Math.PI * 2, a1 = (i + 1) / m * Math.PI * 2;
      const k0 = i % 2 ? 0.925 : 1, k1 = i % 2 ? 1 : 0.925;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      g.quad([x + c1 * ra * k1, ya, z + s1 * ra * k1], [x + c0 * ra * k0, ya, z + s0 * ra * k0],
        [x + c0 * rb * k0, yb, z + s0 * rb * k0], [x + c1 * rb * k1, yb, z + s1 * rb * k1], a0 * ra, ya - y);
    }
  }
  return g;
}

// Column standing on y with total height H and lower diameter D.
// o: { order: 'cor' | 'ion' | 'tus', flutes, shaft: [mat, hex], trim: [mat, hex], lod: 0 near | 1 far, plinth: true }
export function column(g, x, y, z, H, D, o = {}) {
  const order = o.order || 'cor', lod = o.lod || 0, r = D / 2;
  const sm = o.shaft || [M.MARBLE, C.marble], tm = o.trim || [M.MARBLE, C.marble];
  const baseH = order === 'tus' ? D * 0.35 : D * 0.5;
  const capH = order === 'cor' ? D * 1.12 : order === 'ion' ? D * 0.5 : D * 0.45;
  const sh = H - baseH - capH, rt = r * 0.86, segs = lod ? 6 : (o.segs || 12), i0 = g.ni;
  // remember this column so that it can be redrawn in full detail when the visitor comes near (monuments/upgrade.js)
  const note = () => { if (!lod && Array.isArray(g.M) && H > 1.2) (g.members || (g.members = [])).push({ k: 'col', start: i0, count: g.ni - i0, m: g.M.slice(), a: [x, y, z, H, D], o: { order, flutes: o.flutes || 0, shaft: sm, trim: tm, plinth: o.plinth !== false } }); return g; };
  g.set(tm[0], tm[1]);
  if (lod) { g.cbox(x, y, z, D * 1.3, baseH, D * 1.3, 'y-'); }
  else {
    if (o.plinth !== false) g.cbox(x, y, z, D * 1.36, baseH * 0.34, D * 1.36, 'y-');
    const b0 = y + (o.plinth !== false ? baseH * 0.34 : 0), bh = y + baseH - b0;
    g.lathe([[r * 1.32, 0], [r * 1.36, bh * 0.16], [r * 1.30, bh * 0.36], [r * 1.14, bh * 0.44], [r * 1.12, bh * 0.60], [r * 1.22, bh * 0.68], [r * 1.24, bh * 0.84], [r * 1.04, bh]], { segs, cx: x, cz: z, cy: b0 });
  }
  g.set(sm[0], sm[1]);
  shaft(g, x, y + baseH, z, r, rt, sh, lod ? 0 : (o.flutes || 0), segs);
  g.set(tm[0], tm[1]);
  const cy = y + baseH + sh;
  if (order === 'cor') {
    if (lod) { g.lathe([[rt, 0], [r * 1.25, capH * 0.86]], { segs, cx: x, cz: z, cy }); g.cbox(x, cy + capH * 0.86, z, D * 1.42, capH * 0.14, D * 1.42); return g; }
    g.lathe([[rt * 1.04, 0], [rt * 1.0, capH * 0.05], [rt * 0.98, capH * 0.5], [r * 1.02, capH * 0.74], [r * 1.26, capH * 0.86]], { segs, cx: x, cz: z, cy });
    for (let tier = 0; tier < 2; tier++) {                         // two rings of acanthus
      const y0 = cy + capH * (0.04 + tier * 0.30), lh = capH * 0.36, n = 8;
      for (let i = 0; i < n; i++) {
        const a = (i + tier * 0.5) / n * Math.PI * 2;
        g.push().translate(x, y0, z).rotY(-a);
        const w = rt * 0.36, o0 = rt * 0.98, o1 = rt * (1.12 + tier * 0.08), o2 = rt * (1.30 + tier * 0.10);
        g.quad([o0, 0, w], [o0, 0, -w], [o1, lh * 0.7, -w * 0.9], [o1, lh * 0.7, w * 0.9]);
        g.quad([o1, lh * 0.7, w * 0.9], [o1, lh * 0.7, -w * 0.9], [o2, lh, -w * 0.6], [o2, lh, w * 0.6]);
        g.quad([o2, lh, w * 0.6], [o2, lh, -w * 0.6], [o2 * 0.97, lh * 0.82, -w * 0.5], [o2 * 0.97, lh * 0.82, w * 0.5]);
        g.pop();
      }
    }
    for (let i = 0; i < 4; i++) {                                  // corner volutes
      const a = Math.PI / 4 + i * Math.PI / 2;
      g.push().translate(x, cy + capH * 0.66, z).rotY(-a);
      g.box(rt * 1.05, 0, -rt * 0.13, r * 1.72, capH * 0.2, rt * 0.13); g.pop();
    }
    const ab = D * 1.48, ah = capH * 0.14, ay = cy + capH * 0.86;
    g.cbox(x, ay, z, ab, ah, ab);
  } else if (order === 'ion') {
    g.lathe([[rt, 0], [r * 1.12, capH * 0.5]], { segs, cx: x, cz: z, cy });
    g.cbox(x, cy + capH * 0.5, z, D * 1.5, capH * 0.5, D * 1.22);
    if (!lod) for (const s of [-1, 1]) for (const zz of [-1, 1]) {
      g.push().translate(x + s * D * 0.72, cy + capH * 0.36, z + zz * D * 0.5).rotX(Math.PI / 2);
      g.cyl(0, -D * 0.06, 0, D * 0.25, D * 0.12, 10, true, true); g.pop();
    }
  } else {
    g.lathe([[rt, 0], [rt * 1.04, capH * 0.2], [r * 1.22, capH * 0.6]], { segs, cx: x, cz: z, cy });
    g.cbox(x, cy + capH * 0.6, z, D * 1.34, capH * 0.4, D * 1.34);
  }
  return note();
}

// Entablature profile (architrave, frieze, cornice) for height h projecting from its face.
export function entabProfile(h, proj = h * 0.42) {
  return [[0, 0], [0, h * 0.10], [h * 0.03, h * 0.11], [h * 0.03, h * 0.21], [h * 0.06, h * 0.22], [h * 0.06, h * 0.34],
    [h * 0.02, h * 0.36], [h * 0.02, h * 0.62], [h * 0.12, h * 0.68], [proj * 0.55, h * 0.72], [proj * 0.55, h * 0.80],
    [proj, h * 0.86], [proj, h * 0.97], [proj * 0.9, h]];
}
// Entablature ring over a closed convex polygon (centre line of the columns). t = beam thickness.
export function entablature(g, poly, y, h, t, o = {}) {
  let P = polyArea(poly) < 0 ? poly.slice().reverse() : poly;
  const outer = offsetPoly(P, t / 2), inner = offsetPoly(P, -t / 2);
  const prof = o.lod ? [[0, 0], [0, h * 0.62], [h * 0.4, h * 0.86], [h * 0.4, h]] : entabProfile(h, o.proj);
  sweep(g, outer, prof, y);
  ringCap(g, outer, inner, y, false);
  g.walls(inner, y, y + h, { inward: true });
  if (o.top !== false) ringCap(g, offsetPoly(outer, prof[prof.length - 1][0]), inner, y + h, true);
  return g;
}
// Straight beam with moulded faces on both sides, from (ax,az) to (bx,bz).
export function beam(g, ax, az, bx, bz, y, h, t, o = {}) {
  const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
  g.push().frame(ax, y, az, dx, dz);
  const p = rect(0, -t / 2, l, t / 2);
  const prof = o.plain ? [[0, 0], [0, h]] : (o.lod ? [[0, 0], [0, h * 0.62], [h * 0.4, h * 0.86], [h * 0.4, h]] : entabProfile(h, o.proj));
  sweep(g, p, prof, 0); g.cap(p, 0, false); g.cap(offsetPoly(p, prof[prof.length - 1][0]), h, true);
  g.pop(); return g;
}

// ---- arches -------------------------------------------------------------------
// Wall bay with an arched opening. Local frame: x in [0,w], y in [0,h], z in [-t/2, t/2].
// o: { ow (opening width), hs (spring height), segs, faces: 'fb' (front/back), impost, keystone, top }
export function archBay(g, w, h, t, o = {}) {
  const ow = o.ow ?? w * 0.62, r = ow / 2, hs = o.hs ?? Math.max(0, h * 0.72 - r), segs = o.segs || 10;
  const xl = (w - ow) / 2, xr = xl + ow, cx = w / 2, zf = t / 2, zb = -t / 2, faces = o.faces || 'fb';
  const arc = []; for (let i = 0; i <= segs; i++) { const a = Math.PI - Math.PI * i / segs; arc.push([cx + r * Math.cos(a), hs + r * Math.sin(a)]); }
  for (const [z, front] of [[zf, true], [zb, false]]) {
    if (!faces.includes(front ? 'f' : 'b')) continue;
    if (xl > 1e-4) { faceXY(g, [[0, 0], [xl, 0], [xl, h], [0, h]], z, front); faceXY(g, [[xr, 0], [w, 0], [w, h], [xr, h]], z, front); }
    for (let i = 0; i < segs; i++) faceXY(g, [arc[i], arc[i + 1], [arc[i + 1][0], h], [arc[i][0], h]], z, front);
  }
  const ao = g.aoV; g.aoV = Math.round(ao * (o.shade ?? 0.72));
  g.quad([xl, 0, zf], [xl, 0, zb], [xl, hs, zb], [xl, hs, zf]);
  g.quad([xr, 0, zb], [xr, 0, zf], [xr, hs, zf], [xr, hs, zb]);
  let v = 0;
  for (let i = 0; i < segs; i++) {
    const a = arc[i], b = arc[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    g.quad([a[0], a[1], zf], [a[0], a[1], zb], [b[0], b[1], zb], [b[0], b[1], zf], 0, v); v += l;
  }
  g.aoV = ao;
  if (o.top) g.quad([0, h, zf], [w, h, zf], [w, h, zb], [0, h, zb]);
  if (o.impost) { const ih = o.impost; for (const x of [xl, xr]) g.box(x - ih, hs - ih, zb - ih * 0.5, x + ih, hs, zf + ih * 0.5); }
  if (o.keystone) g.box(cx - r * 0.14, hs + r - 0.02, zb - 0.05, cx + r * 0.14, hs + r + r * 0.3, zf + 0.06);
  return { xl, xr, hs, r, apex: hs + r };
}
// Run of arched bays between two ground points; piers thickness t. Returns bay count.
export function arcade(g, ax, az, bx, bz, y, h, t, o = {}) {
  const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(l / (o.bay || h * 0.8))), bw = l / n;
  g.push().frame(ax, y, az, dx, dz);
  for (let i = 0; i < n; i++) { g.push().translate(i * bw, 0, 0); archBay(g, bw, h, t, o); g.pop(); }
  if (o.top !== false) g.quad([0, h, t / 2], [l, h, t / 2], [l, h, -t / 2], [0, h, -t / 2]);
  g.quad([0, 0, -t / 2], [0, 0, t / 2], [0, h, t / 2], [0, h, -t / 2]); g.quad([l, 0, t / 2], [l, 0, -t / 2], [l, h, -t / 2], [l, h, t / 2]);
  g.pop(); return n;
}

// ---- vaults (seen from below; set inside=false to also see the extrados) ------------
// Barrel vault along local x from x0 to x1, spanning z in [-s, s], springing at y.
export function barrel(g, x0, x1, s, y, o = {}) {
  const segs = o.segs || 12, rise = o.rise ?? s;
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI * i / segs, a1 = Math.PI * (i + 1) / segs;
    const p = (a, x) => [x, y + Math.sin(a) * rise, -Math.cos(a) * s];
    if (o.outside) g.quad(p(a0, x1), p(a0, x0), p(a1, x0), p(a1, x1), 0, a0 * s);
    else g.quad(p(a0, x0), p(a0, x1), p(a1, x1), p(a1, x0), 0, a0 * s);
  }
  return g;
}
// Groin (cross) vault over the square/rectangular bay centred at (cx, cz) with half spans ax, az: two barrels
// that meet on the diagonals. It springs from the four corners and is open as an arch (lunette) on each side.
export function groin(g, cx, cz, ax, az, y, o = {}) {
  const n = o.segs || 8, rise = o.rise ?? Math.min(ax, az);
  const hgt = (u, v) => y + rise * Math.sqrt(Math.max(0, 1 - Math.min(u * u, v * v)));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const u0 = -1 + 2 * i / n, u1 = -1 + 2 * (i + 1) / n, v0 = -1 + 2 * j / n, v1 = -1 + 2 * (j + 1) / n;
    const P = (u, v) => [cx + u * ax, hgt(u, v), cz + v * az];
    const main = i === j, anti = i + j === n - 1;
    if (main === anti) { if (o.outside) g.quad(P(u0, v1), P(u1, v1), P(u1, v0), P(u0, v0)); else g.quad(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)); continue; }
    // a cell on a groin: two triangles that meet along it, each on its own barrel
    const q = main ? [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)] : [P(u1, v0), P(u1, v1), P(u0, v1), P(u0, v0)];
    if (o.outside) { g.tri3(q[0], q[2], q[1]); g.tri3(q[0], q[3], q[2]); } else { g.tri3(q[0], q[1], q[2]); g.tri3(q[0], q[2], q[3]); }
  }
  return g;
}
// Hemispherical or segmental dome centred at (cx, cz), springing at y. inside: seen from below.
export function dome(g, cx, y, cz, r, o = {}) {
  const rings = o.rings || 10, segs = o.segs || 32, top = o.oculus || 0, prof = [];
  const amax = top > 0 ? Math.acos(Math.min(1, top / r)) : Math.PI / 2;
  for (let i = 0; i <= rings; i++) { const a = amax * i / rings; prof.push([Math.cos(a) * r, Math.sin(a) * r * (o.squash ?? 1)]); }
  return g.lathe(prof, { segs, cx, cz, cy: y, inside: !!o.inside });
}

// ---- stairs --------------------------------------------------------------------
// Straight flight rising along +x from x=0: n steps (rise, run), width w centred on z=0.
export function stairs(g, w, n, rise, run, o = {}) {
  for (let i = 0; i < n; i++) {
    const x0 = i * run, y1 = (i + 1) * rise;
    g.quad([x0, i * rise, -w / 2], [x0, i * rise, w / 2], [x0, y1, w / 2], [x0, y1, -w / 2], 0, i * rise);   // riser (faces -x)
    g.quad([x0, y1, w / 2], [x0 + run, y1, w / 2], [x0 + run, y1, -w / 2], [x0, y1, -w / 2], x0, 0);       // tread
  }
  if (o.sides !== false) for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const x0 = i * run, y1 = (i + 1) * rise, z = s * w / 2, yb = i === 0 ? (o.base ?? 0) : i * rise;
    if (s > 0) g.quad([x0, yb, z], [n * run, yb, z], [n * run, y1, z], [x0, y1, z], x0, yb);
    else g.quad([n * run, yb, z], [x0, yb, z], [x0, y1, z], [n * run, y1, z], -n * run, yb);
  }
  return g;
}
