// Architectural kit, part 2: roofs, temples, doors and their fittings.
import { M, C } from '../core/mats.js';
import { column, sweep, rect, entablature, stairs, offsetPoly, ringCap } from './kit.js';

// Gabled roof over the local rectangle; ridge along x. o: { pitch, over (eave overhang), endOver,
// tym: [mat, hex] | null (pediment tympana), roof: [mat, hex], cornice: [mat, hex], lod }
export function gableRoof(g, x0, z0, x1, z1, y, o = {}) {
  const pitch = o.pitch ?? 0.36, ov = o.over ?? 0.5, eo = o.endOver ?? 0.3, zc = (z0 + z1) / 2, half = (z1 - z0) / 2;
  const rise = half * pitch, ye = y - ov * pitch, rm = o.roof || [M.TILE, 0xffffff];
  const sl = Math.hypot(half + ov, rise + ov * pitch);
  g.set(rm[0], rm[1]);
  const a = g.nv;   // slopes with uv: u along the ridge, v down the slope
  g.v(x0 - eo, ye, z1 + ov, 0, half, rise, x0, sl); g.v(x1 + eo, ye, z1 + ov, 0, half, rise, x1, sl); g.v(x1 + eo, y + rise, zc, 0, half, rise, x1, 0); g.v(x0 - eo, y + rise, zc, 0, half, rise, x0, 0);
  g.tri(a, a + 1, a + 2); g.tri(a, a + 2, a + 3);
  const b = g.nv;
  g.v(x1 + eo, ye, z0 - ov, 0, half, -rise, x1, sl); g.v(x0 - eo, ye, z0 - ov, 0, half, -rise, x0, sl); g.v(x0 - eo, y + rise, zc, 0, half, -rise, x0, 0); g.v(x1 + eo, y + rise, zc, 0, half, -rise, x1, 0);
  g.tri(b, b + 1, b + 2); g.tri(b, b + 2, b + 3);
  if (!o.lod) g.box(x0 - eo, y + rise - 0.04, zc - 0.12, x1 + eo, y + rise + 0.09, zc + 0.12, 'y-');   // ridge tiles
  if (o.tym) {
    g.set(o.tym[0], o.tym[1]); const d = o.tymDepth ?? 0.35;
    g.tri3([x1 - d, y, z1], [x1 - d, y, z0], [x1 - d, y + rise, zc]); g.tri3([x0 + d, y, z0], [x0 + d, y, z1], [x0 + d, y + rise, zc]);
    const cm = o.cornice || o.tym; g.set(cm[0], cm[1]);
    const ch = o.corniceH ?? 0.35, co = eo;                                 // raking cornices
    for (const [xa, xb] of [[x1 - d, x1 + co], [x0 - co, x0 + d]]) for (const s of [1, -1]) {
      const zE = zc + s * (half + ov), yE = ye;
      const p0 = [xa, yE, zE], p1 = [xb, yE, zE], p2 = [xb, y + rise, zc], p3 = [xa, y + rise, zc];
      const dn = [0, -ch, 0], add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
      // underside and outer face of the raking cornice
      if (s > 0) { g.quad(add(p1, dn), add(p0, dn), add(p3, dn), add(p2, dn)); } else { g.quad(add(p0, dn), add(p1, dn), add(p2, dn), add(p3, dn)); }
      const xo = xb > x1 ? xb : xa, fx = xb > x1 ? 1 : -1;
      const q0 = [xo, yE - ch, zE], q1 = [xo, y + rise - ch, zc], q2 = [xo, y + rise, zc], q3 = [xo, yE, zE];
      if (s * fx > 0) g.quad(q0, q1, q2, q3); else g.quad(q1, q0, q3, q2);
    }
  }
  return rise;
}
// Hipped roof over a local rectangle (ridge along the long axis).
export function hipRoof(g, x0, z0, x1, z1, y, o = {}) {
  const pitch = o.pitch ?? 0.36, ov = o.over ?? 0.4, rm = o.roof || [M.TILE, 0xffffff];
  const lx = x1 - x0, lz = z1 - z0, alongX = lx >= lz, half = (alongX ? lz : lx) / 2, rise = half * pitch;
  const X0 = x0 - ov, X1 = x1 + ov, Z0 = z0 - ov, Z1 = z1 + ov, ye = y - ov * pitch, yr = y + rise;
  let r0, r1; if (alongX) { r0 = [x0 + half, yr, (z0 + z1) / 2]; r1 = [x1 - half, yr, (z0 + z1) / 2]; } else { r0 = [(x0 + x1) / 2, yr, z0 + half]; r1 = [(x0 + x1) / 2, yr, z1 - half]; }
  g.set(rm[0], rm[1]);
  const A = [X0, ye, Z0], B = [X1, ye, Z0], Cc = [X1, ye, Z1], D = [X0, ye, Z1];
  // One roof plane (first edge = the eave, third point on the ridge): uv.x runs along the eave in metres, uv.y
  // down the slope from the ridge, so tiles keep their width and lap downhill on trapezoids and hips alike.
  const plane = (...p) => {
    const e0 = p[0], ul = Math.hypot(p[1][0] - e0[0], p[1][2] - e0[2]), ex = (p[1][0] - e0[0]) / ul, ez = (p[1][2] - e0[2]) / ul, t = p[2];
    const al = (t[0] - e0[0]) * ex + (t[2] - e0[2]) * ez; let dx = e0[0] + ex * al - t[0], dy = e0[1] - t[1], dz = e0[2] + ez * al - t[2];
    const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
    let nx = -ez * dy, ny = ez * dx - ex * dz, nz = ex * dy; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const b = g.nv;
    for (const q of p) g.v(q[0], q[1], q[2], nx, ny, nz, (q[0] - e0[0]) * ex + (q[2] - e0[2]) * ez, (q[0] - t[0]) * dx + (q[1] - t[1]) * dy + (q[2] - t[2]) * dz);
    for (let i = 1; i < p.length - 1; i++) g.tri(b, b + i, b + i + 1);
  };
  if (alongX) { plane(D, Cc, r1, r0); plane(B, A, r0, r1); plane(A, D, r0); plane(Cc, B, r1); }
  else { plane(A, D, r1, r0); plane(Cc, B, r0, r1); plane(B, A, r0); plane(D, Cc, r1); }
  return rise;
}

// Double-leaf door in the plane z = 0 facing +z; x in [-w/2, w/2], y in [0, h].
// o: { mat: [mat, hex] leaf material, open: radians each leaf swings inward (-z), studs, ring: true, lod }
export function door(g, w, h, o = {}) {
  const lm = o.mat || [M.WOOD, C.woodDark], open = o.open || 0, t = 0.07, lw = w / 2;
  for (const s of [-1, 1]) {
    g.push().translate(s * lw, 0, 0).rotY(-s * open).translate(-s * lw / 2, 0, -t / 2);
    g.set(lm[0], lm[1]).ao(lm[0] === M.BRONZE ? 0.45 : 1);
    g.box(-lw / 2 + 0.01, 0.02, -t / 2, lw / 2 - 0.01, h - 0.02, t / 2);
    if (!o.lod) {
      const rails = [0.02, h * 0.36, h * 0.70, h - 0.02];              // raised stiles and rails
      for (const ry of rails) g.box(-lw / 2 + 0.01, Math.min(ry, h - 0.14), t / 2, lw / 2 - 0.01, Math.min(ry, h - 0.14) + 0.12, t / 2 + 0.025, 'z-');
      for (const sx of [-lw / 2 + 0.01, lw / 2 - 0.11]) g.box(sx, 0.02, t / 2, sx + 0.10, h - 0.02, t / 2 + 0.025, 'z-');
      g.set(M.BRONZE, C.bronze).ao(0.4);
      if (o.studs !== false) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {   // bosses
        const bx = (j - 0.5) * lw * 0.5, by = h * (0.2 + i * 0.3);
        g.sphere(bx, by, t / 2 + 0.03, 0.035, 6, 3);
      }
      if (o.ring !== false) {                                         // ring pull on a boss, polished where hands close on it
        const rx = -s * (lw / 2 - 0.22), ry = Math.min(1.12, h * 0.48);
        g.ao(0.55).sphere(rx, ry, t / 2 + 0.035, 0.05, 8, 4);
        const R = 0.075, seg = 12, pts = [];
        for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; pts.push([rx + Math.sin(a) * R, ry - 0.04 - R + Math.cos(a) * R, t / 2 + 0.06]); }
        for (let i = 0; i < seg; i++) {                               // lower arc is bright from handling
          const low = pts[i][1] + pts[i + 1][1] < 2 * (ry - 0.04 - R);
          g.ao(low ? 1 : 0.5).tube([pts[i], pts[i + 1]], 0.011, 5);
        }
      }
    }
    g.pop();
  }
  g.ao(1);
  return g;
}

// Classical temple. Local frame: axis along x, front (steps) towards +x, centred on the origin, ground y = 0.
// o: { w, l, podH, colH, colD, nFront, peripteral, porch (bays), order, flutes, shaft:[m,hex], stone:[m,hex],
//      wall:[m,hex], roof:[m,hex], steps: 'front' | 'all', open (door angle), lod, acroteria: true, backCols }
export function temple(g, o) {
  const w = o.w, l = o.l, podH = o.podH ?? 3, colH = o.colH, D = o.colD ?? colH / 9.5, lod = o.lod || 0;
  const stone = o.stone || [M.MARBLE, C.marble], wall = o.wall || stone, nF = o.nFront || 6;
  const entH = colH * 0.23, x0 = -l / 2, x1 = l / 2, z0 = -w / 2, z1 = w / 2;
  const inset = D * 0.8, cx0 = x0 + inset, cx1 = x1 - inset, cz0 = z0 + inset, cz1 = z1 - inset;   // column axes
  const sp = (cz1 - cz0) / (nF - 1), nS = Math.max(2, Math.round((cx1 - cx0) / sp) + 1), sps = (cx1 - cx0) / (nS - 1);
  const porch = Math.min(o.porch ?? 2, nS - 2);
  // podium
  g.set(stone[0], stone[1]).ao(1);
  const pod = rect(x0, z0, x1, z1);
  const rise = 0.2, run = 0.36, nSt = Math.max(1, Math.round(podH / rise));
  if (o.steps === 'all') {
    const prof = []; for (let i = nSt; i > 0; i--) { prof.push([i * run, (nSt - i) * rise], [i * run, (nSt - i + 1) * rise]); } prof.push([0, podH]);
    sweep(g, pod, prof, 0);
  } else {
    const m = Math.min(0.35, podH * 0.12);
    sweep(g, pod, lod ? [[m, 0], [m, podH * 0.15], [0, podH * 0.2], [0, podH]] : [[m * 1.3, 0], [m * 1.3, podH * 0.10], [m * 0.6, podH * 0.16], [0, podH * 0.2], [0, podH - m * 1.2], [m * 0.5, podH - m * 0.8], [m, podH - m * 0.5], [m, podH]], 0);
    const fl = nSt * run, sw = w - D * 3.2;
    g.push().translate(x1 + fl, 0, 0).rotY(Math.PI); stairs(g, sw, nSt, podH / nSt, run, { sides: false }); g.pop();
    for (const s of [-1, 1]) {                                        // cheek walls
      const za = s > 0 ? sw / 2 : z0, zb = s > 0 ? z1 : -sw / 2;
      g.box(x1 - 0.01, 0, za, x1 + fl * 0.86, podH, zb, 'x-');
    }
  }
  g.set(o.floor ? o.floor[0] : M.FLAG, o.floor ? o.floor[1] : C.travertine); g.cap(pod, podH, true);
  // columns
  const co = { order: o.order || 'cor', flutes: o.flutes ?? 0, shaft: o.shaft || stone, trim: stone, lod };
  const cols = [];
  for (let i = 0; i < nF; i++) cols.push([cx1, cz0 + i * sp]);
  if (o.peripteral) {
    for (let i = 1; i < nS - 1; i++) { cols.push([cx1 - i * sps, cz0], [cx1 - i * sps, cz1]); }
    for (let i = 0; i < nF; i++) cols.push([cx0, cz0 + i * sp]);
    if (o.double) for (let i = 1; i < nF - 1; i++) cols.push([cx1 - sps, cz0 + i * sp]);
  } else {
    for (let i = 1; i <= porch; i++) { cols.push([cx1 - i * sps, cz0], [cx1 - i * sps, cz1]); }
    if (o.double) for (let i = 1; i < nF - 1; i++) cols.push([cx1 - sps, cz0 + i * sp]);
  }
  for (const [x, z] of cols) column(g, x, podH, z, colH, D, co);
  // cella
  const wIn = o.peripteral ? sp : 0, cellX1 = cx1 - (porch + (o.peripteral ? 1 : 0)) * sps + (o.peripteral ? 0 : D * 0.2);
  const cellX0 = o.peripteral ? cx0 + sps : x0 + inset * 0.4, cellZ0 = cz0 + wIn - (o.peripteral ? 0 : D * 0.35), cellZ1 = cz1 - wIn + (o.peripteral ? 0 : D * 0.35);
  const wallTop = podH + colH, dw = Math.min((cellZ1 - cellZ0) * 0.34, colH * 0.42), dh = Math.min(colH * 0.72, dw * 2.1);
  g.set(wall[0], wall[1]);
  const cell = rect(cellX0, cellZ0, cellX1, cellZ1);
  g.walls([[cellX1, cellZ1], [cellX0, cellZ1], [cellX0, cellZ0], [cellX1, cellZ0]].reverse(), podH, wallTop, { open: true });
  // front wall with doorway (faces +x)
  const wt = 0.9;
  g.quad([cellX1, podH, cellZ1], [cellX1, podH, dw / 2], [cellX1, wallTop, dw / 2], [cellX1, wallTop, cellZ1]);
  g.quad([cellX1, podH, -dw / 2], [cellX1, podH, cellZ0], [cellX1, wallTop, cellZ0], [cellX1, wallTop, -dw / 2]);
  g.quad([cellX1, podH + dh, dw / 2], [cellX1, podH + dh, -dw / 2], [cellX1, wallTop, -dw / 2], [cellX1, wallTop, dw / 2]);
  if (!lod) {
    g.ao(0.7); g.quad([cellX1, podH, dw / 2], [cellX1 - wt, podH, dw / 2], [cellX1 - wt, podH + dh, dw / 2], [cellX1, podH + dh, dw / 2]);
    g.quad([cellX1 - wt, podH, -dw / 2], [cellX1, podH, -dw / 2], [cellX1, podH + dh, -dw / 2], [cellX1 - wt, podH + dh, -dw / 2]);
    g.quad([cellX1, podH + dh, -dw / 2], [cellX1, podH + dh, dw / 2], [cellX1 - wt, podH + dh, dw / 2], [cellX1 - wt, podH + dh, -dw / 2]);
    g.ao(1).set(stone[0], stone[1]);                                  // door frame
    const fw = dw * 0.09; g.box(cellX1, podH, dw / 2, cellX1 + 0.12, podH + dh + fw, dw / 2 + fw, 'x-'); g.box(cellX1, podH, -dw / 2 - fw, cellX1 + 0.12, podH + dh + fw, -dw / 2, 'x-');
    g.box(cellX1, podH + dh, -dw / 2 - fw * 1.6, cellX1 + 0.2, podH + dh + fw * 1.4, dw / 2 + fw * 1.6, 'x-');
    g.push().translate(cellX1 - wt * 0.5, podH, 0).rotY(Math.PI / 2); door(g, dw, dh, { mat: [M.BRONZE, C.bronze], open: o.open ?? 1.25 }); g.pop();
    // interior: floor is the podium top; ceiling, cult statue base and lamp glow
    g.set(M.WOOD, C.woodDark).ao(0.5); g.cap(cell, wallTop - 0.3, false);
    g.set(stone[0], stone[1]).ao(0.6); g.box(cellX0 + 1.2, podH, -dw * 0.45, cellX0 + 1.2 + dw * 0.8, podH + colH * 0.16, dw * 0.45);
  } else { g.set(M.DARK, 0x000000); g.quad([cellX1 + 0.02, podH, dw / 2], [cellX1 + 0.02, podH, -dw / 2], [cellX1 + 0.02, podH + dh, -dw / 2], [cellX1 + 0.02, podH + dh, dw / 2]); }
  // entablature, pediments, roof
  g.set(stone[0], stone[1]).ao(1);
  const ring = o.peripteral ? rect(cx0, cz0, cx1, cz1) : rect(Math.min(cellX0 + D * 0.5, cx0), cz0, cx1, cz1);
  entablature(g, ring, podH + colH, entH, D * 0.95, { lod });
  const ex = D * 0.95 / 2 + entH * 0.42, ry = podH + colH + entH;
  const roofRise = gableRoof(g, ring[0][0] - ex + 0.3, cz0 - ex + 0.5, cx1 + ex - 0.3, cz1 + ex - 0.5, ry, {
    pitch: o.pitch ?? 0.30, over: 0.5, endOver: 0.3, tym: stone, tymDepth: ex * 0.8, roof: o.roof || [M.TILE, 0xffffff], corniceH: entH * 0.22, lod });
  if (o.acroteria !== false && !lod) {
    g.set(M.BRONZE, C.bronze).ao(0.5);
    g.cbox(cx1 + ex * 0.4, ry + roofRise, 0, 0.5, 0.25, 0.5); g.sphere(cx1 + ex * 0.4, ry + roofRise + 0.85, 0, 0.5, 8, 5, 1.3);
    for (const s of [-1, 1]) g.sphere(cx1 + ex * 0.4, ry + 0.3, s * (w / 2 - 0.2), 0.35, 6, 4, 1.4);
  }
  g.ao(1);
  return { cellX0, cellX1, cellZ0, cellZ1, floorY: podH, top: ry + roofRise, doorW: dw, doorH: dh };
}
