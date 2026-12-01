// Water jets: instanced ribbons along the parabola from a spout to where the water lands.
import { Batch } from './batch.js';
import { fxMaterial } from './material.js';
import { jetVert, jetFrag } from './jet_glsl.js';

const SEG = 22;

export class Jets extends Batch {
  constructor(fx) {
    const pos = new Float32Array((SEG + 1) * 6), idx = [];
    for (let i = 0; i <= SEG; i++) { pos.set([-1, i / SEG, 0, 1, i / SEG, 0], i * 6); if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
    super(fx.app.scene, 48, ['aJ0', 'aJ1', 'aJ2'], pos, idx, fxMaterial(fx.vatmos, jetVert, jetFrag), 22);
  }
  // spout position, radius of the stream, velocity at the spout, time of flight, seed, strength 0..1, shadow line (world y)
  put(x, y, z, rad, vx, vy, vz, T, seed, strength, shadeY) {
    if (strength <= 0) return; const o = this.slot(); if (o < 0) return;
    const d = this.data; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = rad; d[o + 4] = vx; d[o + 5] = vy; d[o + 6] = vz; d[o + 7] = T;
    d[o + 8] = seed; d[o + 9] = strength; d[o + 10] = shadeY; d[o + 11] = 0;
  }
}
