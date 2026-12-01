// Fire: the flame of an oil lamp, a torch or cresset, a bed of glowing coals. The flame itself is a card
// (fx/flame.js); torches add soot and the odd spark, coals a little smoke and rising embers.
import { K } from './kinds.js';
import { R, rgbOf, shelter } from './emit_util.js';

const init = (fx, e) => { e._rgb = rgbOf(e._color, [0.07, 0.065, 0.06]); e._seed = R(); shelter(fx, e); };
const card = (kind, h0) => (fx, e, dt, lod) => {
  const p = e.pos; fx.flames.put(p.x, p.y, p.z, h0 * e._s, kind, e._seed, Math.min(1, e.rate) * Math.min(1, lod * 3), e._in ? 0.15 : 1);
};

export const FIRE = {
  // lamp: s = 1 is the flame of one wick, three centimetres high
  flame: { rate: 0, range: 90, init, frame: card(0, 0.034), emit() {} },
  // torch, cresset, brazier in flames: s = 1 is a flame a foot high
  torch: { rate: 7, range: 220, cov: 0.24, init, frame: card(1, 0.3),
    emit(fx, e, x, y, z) {
      const s = e._s, c = e._rgb, h = 0.3 * s;
      fx.puff.e1 = 1;                                                // soot is lit from below by the flame it leaves
      fx.puff.spawn(K.soot, x + (R() - 0.5) * 0.05 * s, y + h * (0.55 + 0.3 * R()), z + (R() - 0.5) * 0.05 * s,
        (R() - 0.5) * 0.2, 0.9 + 0.5 * R(), (R() - 0.5) * 0.2, 1.3 + 1.1 * R(), s * (0.8 + 0.5 * R()), c[0], c[1], c[2], 1);
      if (R() < 0.16) fx.bit.spawn(K.fleck, x + (R() - 0.5) * 0.04 * s, y + h * 0.5, z + (R() - 0.5) * 0.04 * s,
        (R() - 0.5) * 0.7, 0.9 + 1.4 * R(), (R() - 0.5) * 0.7, 0.5 + 0.9 * R(), 0.7 + 0.6 * R(), 1, 1, 1, 1);
    } },
  // charcoal glowing in a brazier, a hearth, a forge: s = 1 is a bed two hand-spans across
  embers: { rate: 3, range: 160, cov: 0.7, init, frame: card(2, 0.16),
    emit(fx, e, x, y, z) {
      const s = e._s, a = R() * 6.283, r = Math.sqrt(R()) * 0.11 * s, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (R() < 0.45) fx.bit.spawn(K.fleck, px, y + 0.02, pz, (R() - 0.5) * 0.3, 0.4 + 0.8 * R(), (R() - 0.5) * 0.3, 0.6 + 1.0 * R(), 0.6 + 0.6 * R(), 1, 0.8, 0.6, 1);
      else { fx.puff.e1 = 0.6; fx.puff.spawn(K.smoke, px, y + 0.04, pz, 0, 0.5 + 0.3 * R(), 0, (e._in ? 2.2 : 3.5) + 2 * R(), s * 0.45, 0.3, 0.3, 0.3, 0.45); }
    } },
};
