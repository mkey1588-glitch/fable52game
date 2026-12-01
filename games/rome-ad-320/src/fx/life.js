// Small life where it belongs: flies over refuse (the 'flies' source), dancing columns of midges at the
// water's edge towards dusk, fireflies in gardens on a May night.
import { hash2, pointInPoly } from '../core/util.js';
import { courtInner } from '../fabric/far.js';
import { K } from './kinds.js';
import { R } from './emit_util.js';

export const LIFE = {
  // s = 1: the flies of one heap of refuse or a butcher's block
  flies: { rate: 1.3, range: 28, init(fx, e) { e._warm = 12; },
    rateOf(fx, e) { const sky = fx.app.sky, w = fx.app.weather, k = (sky ? 1 - sky.night : 1) * (w ? 1 - Math.min(1, w.rain * 3) : 1) * e._s; if (e._warm > 0 && e._lod > 0) { e._warm--; return 60 * k; } return 1.3 * k; },
    emit(fx, e, x, y, z) {
      const s = Math.sqrt(e._s); fx.bit.wx = fx.bit.wz = 0;
      fx.bit.spawn(K.fly, x + (R() - 0.5) * 0.3 * s, y + 0.15 + 0.25 * R(), z + (R() - 0.5) * 0.3 * s, (0.15 + 0.2 * R()) * s, 0.1 + 0.14 * R(), 2.6 + 2.2 * R(), 9 + 5 * R(), 1, 0.05, 0.05, 0.045, 1);
    } },
};

export class Life {
  constructor(fx) { this.fx = fx; this.gx = 1e9; this.gz = 1e9; this.gardens = []; this.acc = 0; this.mid = 0; this.swarms = []; this.sx = 1e9; this.sz = 1e9; }
  // Gardens around the visitor: [polygon, ground level]
  survey(app, c) {
    const g = this.gardens; g.length = 0; this.gx = c.x; this.gz = c.z;
    app.plan.lotsNear(c.x, c.z, 60, (lot) => {
      if (Math.hypot(lot.cx - c.x, lot.cz - c.z) > 70) return;
      if (lot.kind === 'garden' || lot.kind === 'villa' || lot.kind === 'court') g.push([lot.poly, lot.y0]);
      else if (lot.kind === 'domus') { const ci = courtInner(lot); if (ci.inner) g.push([ci.inner, lot.base]); }
    });
  }
  update(dt, app) {
    const fx = this.fx, c = fx.cam, bit = fx.bit, night = app.sky ? app.sky.night : 0, rain = app.weather ? app.weather.rain : 0, h = app.clock.hour, alt = app.controls.altitude();
    if (rain > 0.05 || alt > 60) return;
    bit.wx = bit.wz = 0; bit.e1 = 0; bit.e2 = -1e5; bit.delay = 0;
    if (night > 0.6 && (h > 20.2 || h < 1.5) && app.plan && app.plan.lotsNear) {             // fireflies
      if (Math.hypot(c.x - this.gx, c.z - this.gz) > 15) this.survey(app, c);
      const g = this.gardens;
      if (g.length && (this.acc += dt * 5) > 1) {                                                // a point near the visitor: is it in a garden?
        this.acc -= 1; const a = R() * 6.283, d = 3 + 24 * Math.sqrt(R()), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
        for (let k = 0; k < g.length; k++) if (pointInPoly(x, z, g[k][0])) {
          bit.spawn(K.firefly, x, Math.max(g[k][1], app.world.terrainY(x, z)) + 0.4 + 1.3 * R(), z, 0.5 + 1.2 * R(), 0.2 + 0.2 * R(), 0.22 + 0.25 * R(), 9 + 7 * R(), 0.8 + 0.5 * R(), 1, 1, 1, 1); break;
        }
      }
    }
    const dusk = Math.max(0, 1 - Math.abs(h - 19.0) / 1.2), dawn = Math.max(0, 1 - Math.abs(h - 5.8) / 0.8), on = Math.max(dusk, dawn * 0.6);
    if (on > 0.05 && app.riverDist && Math.abs(app.riverDist(c.x, c.z)) < 45) {                  // midges dancing over the water's edge
      const sw = this.swarms;
      if (Math.hypot(c.x - this.sx, c.z - this.sz) > 6) {                                       // which of the fixed swarm places are near
        this.sx = c.x; this.sz = c.z; sw.length = 0;
        for (let j = -2; j <= 2 && sw.length < 18; j++) for (let i = -2; i <= 2; i++) {
          const ci = Math.floor(c.x / 9) + i, cj = Math.floor(c.z / 9) + j, x = (ci + hash2(ci, cj, 5)) * 9, z = (cj + hash2(ci, cj, 6)) * 9, sd = app.riverDist(x, z);
          if (sd > -7 && sd < 5 && hash2(ci, cj, 7) < 0.5) sw.push(x, (sd < 1 ? 0 : app.world.groundY(x, z)) + 1.1 + 1.2 * hash2(ci, cj, 8), z);
        }
      }
      if (sw.length && (this.mid += dt * 2.6 * sw.length * on) > 1) {
        this.mid -= 1; const k = Math.floor(R() * sw.length / 3) * 3;
        bit.spawn(K.midge, sw[k] + (R() - 0.5) * 0.3, sw[k + 1] + (R() - 0.5) * 0.5, sw[k + 2] + (R() - 0.5) * 0.3, 0.2 + 0.25 * R(), 0.4 + 0.4 * R(), 3 + 3 * R(), 7 + 5 * R(), 1, 0.9, 0.85, 0.7, 1);
      }
    }
  }
}
