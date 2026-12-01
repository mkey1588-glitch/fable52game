// The faces: six men and five women, each a set of numbers for the one parametric head (head_shape.js: FACE0).
// Types after portraits of the Tetrarchic and Constantinian period: the square, heavy-browed soldier; the lean
// face with the arched nose; the fleshy round face; the gaunt old man; the smooth youth.
import { definePart } from '../parts.js';
import { buildHead } from './head_mesh.js';

const W = { male: 0, brow: 0.001, jawW: 0.94, jawN: -0.15, chinY: -0.003, chinZ: -0.001, nose: 0.026, noseW: 0.92, lipU: 0.0045, lipL: 0.005, cheek: 0.003, hollow: 0, fold: 0.0004, jawM: 0.0008, socket: 0.0075, earS: 0.93, browZ: -0.002, skullW: 0.99 };
export const FACES = {
  head_m1: {},
  head_m2: { jawW: 1.07, jawN: 0.25, brow: 0.0045, nose: 0.027, noseW: 1.15, chinZ: 0.002, cheek: 0.003, lipU: 0.003, skullW: 1.015, jawM: 0.003 },
  head_m3: { jawW: 0.95, chinY: 0.004, hump: 0.003, nose: 0.031, hollow: 0.003, cheek: 0.0035, noseTipY: 1.575, skullW: 0.985 },
  head_m4: { jawW: 1.08, cheekW: 1.03, hollow: -0.002, nose: 0.026, noseTipY: 1.581, chinZ: -0.002, lipU: 0.0045, lipL: 0.005, jawM: 0.003, brow: 0.002 },
  head_m5: { socket: 0.0105, hollow: 0.004, fold: 0.0025, lipU: 0.0025, lipL: 0.003, earS: 1.12, nose: 0.031, noseW: 1.08, hump: 0.0015, brow: 0.0035 },
  head_m6: { brow: 0.0018, jawW: 0.97, nose: 0.027, lipU: 0.0045, lipL: 0.0048, cheek: 0.002, fold: 0.0003, chin: 0.0025 },
  head_f1: { ...W },
  head_f2: { ...W, jawW: 1.0, cheekW: 1.03, hollow: -0.0015, nose: 0.025, noseTipY: 1.58 },
  head_f3: { ...W, chinY: 0.001, nose: 0.029, hump: 0.001, cheek: 0.0035, hollow: 0.0015 },
  head_f4: { ...W, jawW: 0.9, jawN: -0.3, chinZ: 0.001, lipU: 0.0052, lipL: 0.0058 },
  head_f5: { ...W, fold: 0.002, hollow: 0.002, socket: 0.009, lipU: 0.0032, lipL: 0.0036, noseW: 1.0, jawW: 0.98 },
};
for (const name in FACES) definePart(name, { region: 'head', build: (lod) => buildHead(FACES[name], lod) });
