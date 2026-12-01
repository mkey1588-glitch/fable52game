// What a place's play area is to a body: a rounded rectangle about the origin ({ hx, hz, r }: a smaller rectangle
// grown by r) with circles standing in it ([{ x, z, r }]). The same sums as the Drowned Choir's own (src/world/arena.js),
// written once for the places that came after it.

/** Push a circle (pos.x, pos.z, radius) out of the walls and the colliders, in place. Returns true if it touched anything. */
export function resolve(bounds, cs, pos, radius) {
  const { hx, hz, r } = bounds, ix = hx - r, iz = hz - r, lim = Math.max(0, r - radius);
  let hit = false;
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], ex = pos.x - c.x, ez = pos.z - c.z, min = c.r + radius, e2 = ex * ex + ez * ez;
      if (e2 < min * min) {
        const e = Math.sqrt(e2);
        if (e > 1e-5) { const k = min / e; pos.x = c.x + ex * k; pos.z = c.z + ez * k; } else { const l = Math.hypot(c.x, c.z) || 1; pos.x = c.x - (c.x / l) * min; pos.z = c.z - (c.z / l) * min; }   // dead centre: toward the middle
        moved = true;
      }
    }
    // the walls last, so the answer is always inside the play area
    const cx = Math.max(-ix, Math.min(ix, pos.x)), cz = Math.max(-iz, Math.min(iz, pos.z)), dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
    if (d2 > lim * lim) { const k = lim / Math.sqrt(d2); pos.x = cx + dx * k; pos.z = cz + dz * k; moved = true; }
    if (!moved) break;
    hit = true;
  }
  return hit;
}

/** Is a circle of this radius at (x, z) clear of the walls and the colliders? */
export function clear(bounds, cs, x, z, radius = 0) {
  const { hx, hz, r } = bounds, ix = hx - r, iz = hz - r, lim = Math.max(0, r - radius);
  const dx = x - Math.max(-ix, Math.min(ix, x)), dz = z - Math.max(-iz, Math.min(iz, z));
  if (dx * dx + dz * dz > lim * lim) return false;
  for (const c of cs) { const ex = x - c.x, ez = z - c.z, min = c.r + radius; if (ex * ex + ez * ez < min * min) return false; }
  return true;
}

/** Does a fat segment from a to b (their x and z) touch a collider or leave the play area? Exact. */
export function segmentBlocked(bounds, cs, a, b, radius = 0.2) {
  const { hx, hz, r } = bounds, ix = hx - r, iz = hz - r, lim = Math.max(0, r - radius);
  // the play area is convex: the segment stays inside if both ends do
  let dx = a.x - Math.max(-ix, Math.min(ix, a.x)), dz = a.z - Math.max(-iz, Math.min(iz, a.z));
  if (dx * dx + dz * dz > lim * lim + 1e-9) return true;
  dx = b.x - Math.max(-ix, Math.min(ix, b.x)); dz = b.z - Math.max(-iz, Math.min(iz, b.z));
  if (dx * dx + dz * dz > lim * lim + 1e-9) return true;
  const sx = b.x - a.x, sz = b.z - a.z, len2 = sx * sx + sz * sz;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i], min = c.r + radius;
    let t = len2 > 1e-12 ? ((c.x - a.x) * sx + (c.z - a.z) * sz) / len2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = a.x + sx * t - c.x, pz = a.z + sz * t - c.z;
    if (px * px + pz * pz < min * min) return true;
  }
  return false;
}
