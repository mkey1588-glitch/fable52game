// One bird, to be instanced: a spindle body with head and beak, two wings of two panels, a tail fan, two legs.
// Local frame: +z forward, +y up, +x right; the body is one unit long (beak tip z = 0.5, tail tip z = -0.5).
// Per vertex: position, normal, aB = (part 0 body / 1 wing / 2 tail / 3 leg, span 0 shoulder .. 1 wing tip,
// side -1 / +1, colour slot 0 back / 1 wings and tail / 2 underside / 3 beak and legs / 4 head and neck /
// 5 wing tips and tail end), aFold = where the
// vertex lies when the wings are folded. The species shapes the wings and tail in the vertex shader.
export function birdMesh() {
  const pos = [], nrm = [], ab = [], fold = [], idx = [];
  const v = (x, y, z, nx, ny, nz, part, s, side, col, fx = x, fy = y, fz = z) => {
    pos.push(x, y, z); const l = Math.hypot(nx, ny, nz) || 1; nrm.push(nx / l, ny / l, nz / l); ab.push(part, s, side, col); fold.push(fx, fy, fz);
    return pos.length / 3 - 1;
  };
  // body: rings of six along z (radius across, radius up, lift of the centre)
  const R = [[0.42, 0.012, 0.012, 0.045], [0.35, 0.062, 0.066, 0.05], [0.25, 0.058, 0.062, 0.035], [0.1, 0.105, 0.12, 0.0], [-0.08, 0.1, 0.115, -0.005], [-0.24, 0.05, 0.055, 0.005], [-0.3, 0.02, 0.02, 0.01]];
  const SEG = 6, ring = [];
  R.forEach(([z, rx, ry, cy], k) => {
    const row = [];
    for (let i = 0; i < SEG; i++) {
      const a = (i + 0.5) / SEG * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      row.push(v(c * rx, cy + s * ry, z, c, s, k === 0 ? 0.6 : 0, 0, 0, 0, k < 3 ? 4 : s < -0.3 ? 2 : 0));
    }
    ring.push(row);
  });
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < SEG; i++) { const j = (i + 1) % SEG, a = ring[k][i], b = ring[k][j], c = ring[k + 1][j], d = ring[k + 1][i]; idx.push(a, c, b, a, d, c); }
  const tip = v(0, 0.04, 0.5, 0, 0, 1, 0, 0, 0, 3), end = v(0, 0.01, -0.33, 0, 0, -1, 0, 0, 0, 1);
  for (let i = 0; i < SEG; i++) { const j = (i + 1) % SEG; idx.push(tip, ring[0][i], ring[0][j], end, ring[R.length - 1][j], ring[R.length - 1][i]); }
  // wings: x = span coordinate (the shader multiplies by the half-span), z = chord position
  for (const side of [-1, 1]) {
    const w = (s, z, f) => v(side * s, 0.03, z, 0, 1, 0, 1, s, side, s > 0.9 ? 5 : 1, side * f[0], f[1], f[2]);
    const a = w(0, 0.13, [0.07, 0.05, 0.13]), b = w(0, -0.13, [0.07, 0.03, -0.1]), c = w(0.5, 0.15, [0.115, 0.04, 0.1]), d = w(0.5, -0.09, [0.105, -0.01, -0.16]), e = w(1, -0.02, [0.035, 0.03, -0.43]);
    if (side > 0) idx.push(a, c, b, b, c, d, c, e, d); else idx.push(a, b, c, b, d, c, c, d, e);
  }
  // tail fan (the shader stretches and forks it)
  const t0 = v(-0.035, 0.012, -0.24, 0, 1, 0, 2, 0, -1, 1), t1 = v(0.035, 0.012, -0.24, 0, 1, 0, 2, 0, 1, 1);
  const t2 = v(-0.085, 0.005, -0.5, 0, 1, 0, 2, 1, -1, 5), t3 = v(0, 0.005, -0.5, 0, 1, 0, 2, 1, 0, 5), t4 = v(0.085, 0.005, -0.5, 0, 1, 0, 2, 1, 1, 5);
  idx.push(t0, t3, t2, t0, t1, t3, t1, t4, t3);
  // legs: shown when standing (the shader draws them in when the wings fold)
  for (const side of [-1, 1]) {
    const x = side * 0.045, a = v(x - 0.008, -0.09, -0.02, 0, 0, 1, 3, 0, side, 3), b = v(x + 0.008, -0.09, -0.02, 0, 0, 1, 3, 0, side, 3);
    const c = v(x + 0.008, -0.2, 0.0, 0, 0, 1, 3, 1, side, 3), d = v(x - 0.008, -0.2, 0.0, 0, 0, 1, 3, 1, side, 3), e = v(x, -0.2, 0.07, 0, 1, 0, 3, 1, side, 3);
    idx.push(a, d, c, a, c, b, d, e, c);
  }
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), ab: new Float32Array(ab), fold: new Float32Array(fold), idx: new Uint16Array(idx) };
}
