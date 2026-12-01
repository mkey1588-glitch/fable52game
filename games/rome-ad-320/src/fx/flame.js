// The flames of lamps, torches and beds of coals: instanced cards rewritten every frame from the sources in
// range (a flame may be carried about).
import { Batch } from './batch.js';
import { fxMaterial } from './material.js';
import { flameVert, flameFrag } from './flame_glsl.js';

export class Flames extends Batch {
  constructor(fx) {
    super(fx.app.scene, 192, ['aF0', 'aF1'], new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), [0, 1, 2, 0, 2, 3], fxMaterial(fx.vatmos, flameVert, flameFrag), 25);
  }
  // kind: 0 lamp, 1 torch, 2 coals; h: height of the flame (m); strength 0..1; wind: how much of it reaches the flame
  put(x, y, z, h, kind, seed, strength, wind) {
    if (strength <= 0) return; const o = this.slot(); if (o < 0) return;
    const d = this.data; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = h; d[o + 4] = kind; d[o + 5] = seed; d[o + 6] = strength; d[o + 7] = wind;
  }
}
