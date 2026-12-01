// What each kind of continuous source gives off. An emitter: { rate (per second at full strength), range (m),
// cov (see sources.js), init(fx, e), frame(fx, e, dt, lod), rateOf(fx, e), emit(fx, e, x, y, z) }. e._s is the size of the source (1 = a
// hearth, an oven mouth, a street-fountain spout), e._rgb its colour, e._expo how much wind reaches it.
import { K } from './kinds.js';
import { R, puffInit } from './emit_util.js';
import { FIRE } from './emit_fire.js';
import { WATER } from './emit_water.js';
import { LIFE } from './life.js';

export const EMITTERS = {
  ...FIRE, ...WATER, ...LIFE,
  // hearths, ovens, kilns, bath furnaces: rises hot, slows, leans downwind and thins
  smoke: { rate: 7, range: 280, cov: 9.8, init: puffInit([0.34, 0.33, 0.32]),
    emit(fx, e, x, y, z) {
      const s = e._s, q = Math.sqrt(s), c = e._rgb, g = 0.85 + 0.3 * R(), life = (e._in ? 3.2 : 5.5) + 2.5 * R();
      fx.puff.spawn(K.smoke, x + (R() - 0.5) * 0.12 * s, y + 0.05 * s, z + (R() - 0.5) * 0.12 * s,
        (R() - 0.5) * 0.25 * q, (1.0 + 0.6 * R()) * q, (R() - 0.5) * 0.25 * q, life, s * (0.8 + 0.4 * R()), c[0] * g, c[1] * g, c[2] * g, 1);
    } },
  // (internal) the smoke of a roof, taken over from a column of fx/columns.js as the visitor comes near
  _plume: { rate: 3.2, range: 600, cov: 850, init: puffInit([0.6, 0.59, 0.58]),
    emit(fx, e, x, y, z) {
      const s = e._s, c = e._rgb;
      fx.puff.spawn(K.column, x + (R() - 0.5) * 0.5, y, z + (R() - 0.5) * 0.5, (R() - 0.5) * 0.3, 1.2 + 0.7 * R(), (R() - 0.5) * 0.3, 22 + 7 * R(), s * (0.8 + 0.4 * R()), c[0], c[1], c[2], 0.8);
    } },
  // cooking pots, hot basins, wet things drying on a fire
  steam: { rate: 9, range: 120, cov: 1.6, init: puffInit([0.9, 0.92, 0.95]),
    emit(fx, e, x, y, z) {
      const s = e._s, q = Math.sqrt(s), c = e._rgb;
      fx.puff.spawn(K.steam, x + (R() - 0.5) * 0.2 * s, y, z + (R() - 0.5) * 0.2 * s,
        (R() - 0.5) * 0.3 * q, (0.5 + 0.5 * R()) * q, (R() - 0.5) * 0.3 * q, 1.6 + 1.2 * R(), s * (0.7 + 0.6 * R()), c[0], c[1], c[2], 1);
    } },
  // a thin thread from a censer or an altar: straight at first, then it wavers and curls
  incense: { rate: 34, range: 45, init: puffInit([0.62, 0.68, 0.8]),
    emit(fx, e, x, y, z) {
      const s = e._s, c = e._rgb;
      fx.puff.spawn(K.incense, x + (R() - 0.5) * 0.004, y, z + (R() - 0.5) * 0.004, 0, 0.1 + 0.03 * R(), 0, 2.8 + 1.4 * R(), s * (0.85 + 0.3 * R()), c[0], c[1], c[2], 1);
    } },
  // dust hanging over worked ground: a threshing floor, a mason's yard, a cart's wheels (move h.pos with it)
  dust: { rate: 5, range: 220, cov: 3.2, init: puffInit([0.58, 0.5, 0.38]),
    emit(fx, e, x, y, z) {
      const s = e._s, c = e._rgb, a = R() * 6.283, r = Math.sqrt(R()) * 0.6 * s;
      fx.puff.spawn(K.dust, x + Math.cos(a) * r, y + 0.1 * s, z + Math.sin(a) * r,
        Math.cos(a) * 0.3, 0.15 + 0.35 * R(), Math.sin(a) * 0.3, 2.6 + 1.8 * R(), s * (0.7 + 0.6 * R()), c[0], c[1], c[2], 0.8);
    } },
};
