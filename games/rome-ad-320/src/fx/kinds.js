// Particle kinds: how each sort of particle moves, grows, fades and is shaded. One row of seven texels per kind
// in a float texture read by the vertex shaders (fxK(column, row)).
//   0: drag (1/s), terminal vertical speed (m/s, + rises), wind pick-up rate (1/s), swirl amplitude (m at end of life)
//   1: radius at birth, radius at death (m), growth exponent, spin (rad/s)
//   2: fade-in until (fraction of life), fade-out from, fade exponent, opacity
//   3: swirl spatial frequency (1/m), swirl speed, edge erosion at birth, at death
//   4: glow colour (linear, HDR), glow time (s; how long the particle stays lit from within)
//   5: style, scattering (thin stuff: lit all through, glows against the light), thinning exponent (opacity ~ (r0/r)^thin),
//      puffs: swirl onset exponent / bits: streak length (s)
//   6: puffs: how far they are drawn out along their motion (s), -, -, -
// Bit styles: 0 spark  1 ember  2 water drop  3 grain  4 chip  5 leaf  6 feather  7 fly  8 midge  9 firefly
// Ring styles: 0 ripple (refracts)  1 foam  2 crown on a hard surface
import * as THREE from 'three';

const D = { drag: 1, vt: 0, kw: 2, turb: 0, s0: 0.1, s1: 0.5, grow: 1, spin: 0, fin: 0.05, fout: 0.5, aexp: 1, alpha: 0.5,
  tf: 0.4, ts: 0.5, e0: 0.2, e1: 0.7, hot: [0, 0, 0], hotT: 1, style: 0, scat: 0.5, thin: 0, x: 1, st: 0 };
const G = 9.81;
const fall = (drag) => -G / drag;          // terminal speed that makes a particle with this drag fall like a stone at first

export const KIND_DEFS = {
  // ---- puffs ----
  smoke: { drag: 0.9, vt: 0.45, kw: 0.6, turb: 0.55, s0: 0.13, s1: 1.5, grow: 0.75, spin: 0.5, fin: 0.03, fout: 0.3, aexp: 1.2, alpha: 0.6, tf: 0.45, ts: 0.35, e0: 0.15, e1: 0.8, scat: 0.3, thin: 0.6, hot: [0.12, 0.035, 0.006], hotT: 0.5, st: 0.06 },
  soot: { drag: 1.4, vt: 0.7, kw: 0.8, turb: 0.3, s0: 0.03, s1: 0.42, grow: 0.8, spin: 0.8, fin: 0.25, fout: 0.3, aexp: 1.4, alpha: 0.42, tf: 0.9, ts: 0.6, e0: 0.2, e1: 0.9, scat: 0.15, thin: 0.5, hot: [0.16, 0.045, 0.007], hotT: 0.25, st: 0.04 },
  steam: { drag: 1.2, vt: 0.9, kw: 1.0, turb: 0.4, s0: 0.1, s1: 0.9, grow: 0.6, spin: 0.7, fin: 0.05, fout: 0.15, aexp: 1.6, alpha: 0.5, tf: 0.6, ts: 0.6, e0: 0.3, e1: 1.0, scat: 0.7, thin: 0.5, st: 0.05 },
  incense: { drag: 2.5, vt: 0.26, kw: 0.25, turb: 0.2, s0: 0.011, s1: 0.085, grow: 1.5, spin: 0.6, fin: 0.02, fout: 0.3, aexp: 1.0, alpha: 0.6, tf: 2.2, ts: 0.5, e0: 0.0, e1: 0.6, scat: 1.0, thin: 0.9, x: 2.2, st: 0.035 },
  dust: { drag: 2.2, vt: -0.03, kw: 1.5, turb: 0.3, s0: 0.18, s1: 0.95, grow: 0.5, spin: 0.4, fin: 0.06, fout: 0.2, aexp: 1.3, alpha: 0.58, tf: 0.5, ts: 0.3, e0: 0.2, e1: 0.8, scat: 0.8, thin: 0.6, st: 0.04 },
  flour: { drag: 2.6, vt: -0.06, kw: 1.5, turb: 0.2, s0: 0.09, s1: 0.65, grow: 0.5, spin: 0.4, fin: 0.05, fout: 0.25, aexp: 1.2, alpha: 0.55, tf: 0.7, ts: 0.3, e0: 0.15, e1: 0.8, scat: 0.8, thin: 0.6, st: 0.03 },
  mist: { drag: 3.0, vt: -0.35, kw: 2.0, turb: 0.1, s0: 0.05, s1: 0.32, grow: 0.6, spin: 0.5, fin: 0.08, fout: 0.2, aexp: 1.4, alpha: 0.3, tf: 1.0, ts: 0.5, e0: 0.3, e1: 0.9, scat: 1.0, thin: 0.5, st: 0.03 },
  column: { drag: 0.35, vt: 1.5, kw: 0.35, turb: 2.5, s0: 0.35, s1: 6, grow: 0.9, spin: 0.15, fin: 0.03, fout: 0.35, aexp: 1.3, alpha: 0.7, tf: 0.08, ts: 0.15, e0: 0.15, e1: 0.8, scat: 0.75, thin: 0.45 },
  // ---- bits ----
  spark: { drag: 0.6, vt: fall(0.6), kw: 0.1, s0: 0.008, s1: 0.004, fin: 0, fout: 0.55, aexp: 1, alpha: 1, hot: [16, 7.5, 2.0], hotT: 0.6, style: 0, x: 0.045 },
  fleck: { drag: 1.5, vt: 0.9, kw: 1.5, turb: 0.3, tf: 1.2, ts: 1.5, s0: 0.005, s1: 0.003, fin: 0, fout: 0.4, aexp: 1, alpha: 1, hot: [9, 3.6, 0.9], hotT: 0.8, style: 1, x: 0.012 },
  drop: { drag: 0.15, vt: fall(0.15), kw: 0.05, s0: 0.008, s1: 0.008, fin: 0, fout: 0.97, aexp: 1, alpha: 0.75, style: 2, x: 0.028 },
  droplet: { drag: 0.6, vt: fall(0.6), kw: 0.4, s0: 0.0065, s1: 0.004, fin: 0, fout: 0.7, aexp: 1, alpha: 0.65, style: 2, x: 0.02 },
  grain: { drag: 0.5, vt: fall(0.5), kw: 0.3, s0: 0.007, s1: 0.007, fin: 0, fout: 0.9, aexp: 1, alpha: 1, style: 3, x: 0.01 },
  chip: { drag: 0.4, vt: fall(0.4), kw: 0.2, s0: 0.02, s1: 0.02, spin: 14, fin: 0, fout: 0.92, aexp: 1, alpha: 1, style: 4, x: 0 },
  leaf: { drag: 2.5, vt: -0.9, kw: 3, turb: 0.35, tf: 0.8, ts: 1.4, s0: 0.03, s1: 0.03, spin: 5, fin: 0.02, fout: 0.9, aexp: 1, alpha: 1, style: 5, x: 0 },
  feather: { drag: 3.5, vt: -0.45, kw: 3, turb: 0.25, tf: 1.0, ts: 1.8, s0: 0.035, s1: 0.035, spin: 2, fin: 0.02, fout: 0.9, aexp: 1, alpha: 1, style: 6, x: 0 },
  fly: { s0: 0.0045, s1: 0.0045, fin: 0.05, fout: 0.95, aexp: 1, alpha: 0.9, style: 7, x: 0 },
  midge: { s0: 0.0022, s1: 0.0022, fin: 0.05, fout: 0.95, aexp: 1, alpha: 0.7, style: 8, x: 0 },
  firefly: { s0: 0.028, s1: 0.028, fin: 0.05, fout: 0.95, aexp: 1, alpha: 1, hot: [2.6, 4.4, 0.5], hotT: 1, style: 9, x: 0 },
  // ---- rings (flat on a surface) ----
  ripple: { s0: 0.02, s1: 0.45, grow: 0.7, fin: 0.05, fout: 0.3, aexp: 1.2, alpha: 1, style: 0 },
  foam: { s0: 0.04, s1: 0.11, grow: 0.5, fin: 0.1, fout: 0.3, aexp: 1, alpha: 0.7, style: 1 },
  crown: { s0: 0.01, s1: 0.055, grow: 0.6, fin: 0.02, fout: 0.3, aexp: 1, alpha: 0.8, style: 2 },
};

export const K = {};                         // kind name -> row index
let tex = null;
export function kindTexture() {
  if (tex) return tex;
  const names = Object.keys(KIND_DEFS), d = new Float32Array(names.length * 28);
  names.forEach((n, i) => {
    const k = { ...D, ...KIND_DEFS[n] }; K[n] = i;
    d.set([k.drag, k.vt, k.kw, k.turb, k.s0, k.s1, k.grow, k.spin, k.fin, k.fout, k.aexp, k.alpha,
      k.tf, k.ts, k.e0, k.e1, k.hot[0], k.hot[1], k.hot[2], k.hotT, k.style, k.scat, k.thin, k.x, k.st, 0, 0, 0], i * 28);
  });
  tex = new THREE.DataTexture(d, 7, names.length, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  return tex;
}
kindTexture();
