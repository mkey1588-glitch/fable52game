// Bakes the river map (see water_map.js) over the stretch of the channel inside the surveyed city.
// F: fine centreline samples [x, z, halfWidth, tx, tz, along] - the rows of the ribbon mesh; cross: vertices
// across it. Texel (i, j) is placed in the world exactly as the mesh places it, so wakes sit on their piers.
import * as THREE from 'three';
import { MAP_LW, MAP_W, MAP_H, riverObstacles, islandSD } from './water_map.js';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function bakeRiverMap(F, cross, a0, a1) {
  const W = MAP_W, H = MAP_H, LW = MAP_LW, wx = new Float32Array(W * H), wz = new Float32Array(W * H), row = new Int32Array(H);
  const col = (k, out) => { for (let c = 0; c < cross; c++) { const l = -LW + 2 * LW * c / (cross - 1); out[c * 2] = F[k][0] - F[k][4] * l; out[c * 2 + 1] = F[k][1] + F[k][3] * l; } };
  const A = new Float64Array(cross * 2), B = new Float64Array(cross * 2);          // the two mesh rows around this texel row
  let k = -1;
  for (let j = 0; j < H; j++) {
    const a = a0 + (j + 0.5) / H * (a1 - a0); let kk = Math.max(k, 0);
    while (kk < F.length - 2 && F[kk + 1][5] <= a) kk++;
    if (kk !== k) { k = kk; col(k, A); col(k + 1, B); }
    row[j] = k; const fa = Math.min(1, Math.max(0, (a - F[k][5]) / (F[k + 1][5] - F[k][5])));
    for (let i = 0; i < W; i++) {
      const g = (i + 0.5) / W * (cross - 1), c = Math.min(cross - 2, Math.floor(g)), fu = g - c, o = j * W + i, c0 = c * 2, c1 = c0 + 2;
      if (fu + fa <= 1) { wx[o] = A[c0] + fu * (A[c1] - A[c0]) + fa * (B[c0] - A[c0]); wz[o] = A[c0 + 1] + fu * (A[c1 + 1] - A[c0 + 1]) + fa * (B[c0 + 1] - A[c0 + 1]); }
      else { wx[o] = B[c1] + (1 - fu) * (B[c0] - B[c1]) + (1 - fa) * (A[c1] - B[c1]); wz[o] = B[c1 + 1] + (1 - fu) * (B[c0 + 1] - B[c1 + 1]) + (1 - fa) * (A[c1 + 1] - B[c1 + 1]); }
    }
  }
  const armL = new Float32Array(W * H), armR = new Float32Array(W * H), turb = new Float32Array(W * H), slack = new Float32Array(W * H);
  for (const ob of riverObstacles()) {
    let best = 0, bd = Infinity; for (let i = 0; i < F.length; i++) { const d = (F[i][0] - ob.x) ** 2 + (F[i][1] - ob.z) ** 2; if (d < bd) { bd = d; best = i; } }
    const f = F[best], tx = f[3], tz = f[4], al = f[5] + (ob.x - f[0]) * tx + (ob.z - f[1]) * tz, lat = -(ob.x - f[0]) * tz + (ob.z - f[1]) * tx;
    const b = ob.b, reach = 60 + 22 * b, jA = Math.max(0, Math.floor((al - ob.len - 8 - a0) / (a1 - a0) * H)), jB = Math.min(H - 1, Math.ceil((al + reach - a0) / (a1 - a0) * H));
    const side = 14 + b * 2 + reach * 0.42, iA = Math.max(0, Math.floor((lat - side + LW) / (2 * LW) * W)), iB = Math.min(W - 1, Math.ceil((lat + side + LW) / (2 * LW) * W));
    for (let j = jA; j <= jB; j++) for (let i = iA; i <= iB; i++) {
      const o = j * W + i, dx = wx[o] - ob.x, dz = wz[o] - ob.z, s = dx * tx + dz * tz - ob.len * 0.5, l = -dx * tz + dz * tx;
      if (s < -ob.len - 6 || s > reach) continue;
      const fade = sstep(reach, reach * 0.55, s) * ob.k;
      const arm = Math.exp(-(((Math.abs(l) - b - 0.38 * Math.max(0, s + ob.len * 0.6)) / (0.7 + 0.05 * Math.max(0, s))) ** 2)) * sstep(-ob.len * 0.6 - 1, 0, s) * Math.exp(-Math.max(0, s) / (14 + 9 * b)) * ob.k;
      if (l < 0) armL[o] = Math.max(armL[o], arm); else armR[o] = Math.max(armR[o], arm);
      const wide = b * 0.85 + 0.09 * Math.max(0, s), lee = Math.exp(-((l / wide) ** 2)) * sstep(-0.5, 1.5 * b, s) * fade * Math.exp(-Math.max(0, s) / (10 + 8 * b));
      turb[o] = Math.max(turb[o], lee * Math.min(1, b / wide + 0.35));
      slack[o] = Math.max(slack[o], Math.exp(-((l / (b * 0.8)) ** 2)) * sstep(-0.5, b, s) * sstep(9 * b, 2 * b, s));
    }
  }
  const data = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) {
    const kk = row[j], hw = F[kk][2];
    for (let i = 0; i < W; i++) {
      const o = j * W + i, l = (i + 0.5) / W * 2 * LW - LW;
      const bank = Math.min(hw - Math.abs(l), islandSD(wx[o], wz[o]));
      const speed = sstep(-1, 26, bank) * (1 - 0.85 * slack[o]);
      data[o * 4] = Math.min(255, armL[o] * 255); data[o * 4 + 1] = Math.min(255, armR[o] * 255); data[o * 4 + 2] = Math.min(255, turb[o] * 255); data[o * 4 + 3] = Math.max(0, Math.min(255, speed * 255));
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;   // no mips: they would bleed the banks into the channel
  return t;
}
