// Running water: the jet of a spout (dir, fall h) with its splash, ripples and foam where it lands, and drips
// from eaves and ledges while surfaces are wet.
import { GU } from '../render/materials.js';
import { K } from './kinds.js';
import { R } from './emit_util.js';

const W = [0.8, 0.86, 0.9];
const fallOf = (fx, e) => {                         // metres of free fall below the source
  if (e._h > 0) return e._h;
  const p = e.pos, w = fx.app.world, g = w && w.groundY ? w.groundY(p.x, p.z, p.y) : p.y - 1;
  return Math.max(0.25, p.y - g);
};

export const WATER = {
  // s = 1: a street-fountain spout as thick as a thumb (a quinaria pipe, 2.3 cm). dir: where it points (default straight down);
  // speed in m/s (default 1.3); h: fall to the water of its basin (rings and foam there). Without h it falls
  // to the ground and only spatters.
  jet: { rate: 18, range: 110,
    init(fx, e) { e._seed = R(); e._v = [0, 0, 0]; e._land = [0, 0, 0]; e._T = 0; e._px = NaN; e._py = NaN; e._pz = NaN; },
    frame(fx, e, dt, lod) {
      const p = e.pos, v = e._v, L = e._land;
      if (p.x !== e._px || p.y !== e._py || p.z !== e._pz) {         // moved (or new): work out the flight
        e._px = p.x; e._py = p.y; e._pz = p.z;
        const d = e._dir, l = d ? Math.hypot(d[0], d[1], d[2]) : 0, sp = e._speed > 0 ? e._speed : l > 1e-6 ? 1.3 * Math.sqrt(e._s) : 0.4;
        if (l > 1e-6) { v[0] = d[0] / l * sp; v[1] = d[1] / l * sp; v[2] = d[2] / l * sp; } else { v[0] = 0; v[1] = -sp; v[2] = 0; }
        const h = fallOf(fx, e), T = e._T = (v[1] + Math.sqrt(v[1] * v[1] + 19.62 * h)) / 9.81;
        L[0] = p.x + v[0] * T; L[1] = p.y - h; L[2] = p.z + v[2] * T;
      }
      fx.jets.put(p.x, p.y, p.z, 0.012 * e._s, v[0], v[1], v[2], e._T, e._seed, Math.min(1, e.rate) * Math.min(1, lod * 3), e._shadeY);
    },
    emit(fx, e) {
      const L = e._land, s = e._s, r = R(), a = R() * 6.283, o = 0.03 * s;
      if (r < 0.6) {
        const up = 0.5 + 1.2 * R(), out = 0.15 + 0.5 * R();
        fx.bit.spawn(K.droplet, L[0] + Math.cos(a) * o, L[1] + 0.01, L[2] + Math.sin(a) * o, Math.cos(a) * out, up, Math.sin(a) * out, 1.9 * up / 9.81 + 0.05, s * (0.6 + 0.6 * R()), W[0], W[1], W[2], 0.9);
      } else if (e._h > 0 && r < 0.72) fx.ring.spawn(K.ripple, L[0], L[1], L[2], 0, 0, 0, 1.1 + 0.5 * R(), s * (0.8 + 0.5 * R()), 1, 1, 1, 1);
      else if (e._h > 0 && r < 0.93) fx.ring.spawn(K.foam, L[0] + Math.cos(a) * o, L[1], L[2] + Math.sin(a) * o, 0, 0, 0, 0.35 + 0.3 * R(), s * (0.7 + 0.6 * R()), 1, 1, 1, 1);
      else fx.puff.spawn(K.mist, L[0], L[1] + 0.04, L[2], Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2, 0.7 + 0.5 * R(), s * 0.7, W[0], W[1], W[2], 0.6);
    } },
  // Water dripping while things are wet: fast in rain, slower and slower as they dry. s = 1: one drip point.
  drip: { rate: 1, range: 45,
    init(fx, e) { e._fall = fallOf(fx, e); },
    rateOf(fx, e) { const wet = GU.uWet.value, rain = GU.uRain.value; return wet < 0.04 ? 0 : (0.35 * wet + 2.6 * rain) * e._s; },
    emit(fx, e, x, y, z) {
      const h = e._fall, T = Math.sqrt(2 * h / 9.81) * (1 + 0.012 * h), o = 0.025 * e._s, px = x + (R() - 0.5) * o, pz = z + (R() - 0.5) * o, gy = y - h;
      fx.bit.wx *= 0.2; fx.bit.wz *= 0.2;
      fx.bit.spawn(K.drop, px, y, pz, 0, -0.05, 0, T, 0.8 + 0.4 * R(), W[0], W[1], W[2], 1);
      fx.ring.delay = T; fx.ring.spawn(K.crown, px, gy, pz, 0, 0, 0, 0.16, 1, 1, 1, 1, 1); fx.ring.delay = 0;
      fx.bit.delay = T;
      for (let i = 0; i < 3; i++) { const a = R() * 6.283, up = 0.5 + 0.7 * R(); fx.bit.spawn(K.droplet, px, gy + 0.01, pz, Math.cos(a) * 0.35, up, Math.sin(a) * 0.35, 1.9 * up / 9.81, 0.5, W[0], W[1], W[2], 0.8); }
      fx.bit.delay = 0;
    } },
};
