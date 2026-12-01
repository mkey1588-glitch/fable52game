// The large sounding things of the city: the crowds of the amphitheatre and the circus (three textures - waiting,
// lively, roaring - mixed by the excitement the spectators are drawn with), the river at its bank, rain where it
// falls (paving round the listener, tiles overhead, the cloth of an awning when sheltering under one, a gutter at
// the nearest corner) and thunder in a storm.
import { GU } from '../render/materials.js';
import { SITE } from '../world/data.js';

const LAYERS = ['crowd_low', 'crowd_mid', 'crowd_high'];
// three points round the seats of a bowl, given the listener's place along it: world [x, y, z]
function ring(s, p, k) {
  const c = Math.cos(s.a), sn = Math.sin(s.a), dx = p.x - s.x, dz = p.z - s.z, long = s.rect[2] > 200, lx = long ? Math.max(-240, Math.min(240, dx * c + dz * sn)) : 0;
  const a = k * 2.094 + 0.5, x = long ? lx + [-90, 90, 0][k] : Math.cos(a) * 30, z = long ? [-18, -18, 18][k] : Math.sin(a) * 17;
  return [s.x + x * c - z * sn, s.y + 10, s.z + x * sn + z * c];                 // over the edge of the sand: in sight of every seat, hidden from the passages
}

export class Venues {
  constructor(eng) { this.eng = eng; this.t = 0; this.scan = 0; this.crowds = new Map(); this.river = null; this.rain = null; this.nextThunder = 20; this.info = {}; }
  update(dt, app, audio) {
    this.t += dt; if ((this.scan -= dt) > 0) return; this.scan = 0.2;
    const E = this.eng, p = app.camera.position, w = app.weather, alt = app.controls.altitude(), low = Math.max(0, 1 - alt / 260);
    // ---- crowds -----------------------------------------------------------------------------------------
    const fill = GU.uCrowd.value.x, ex = Math.min(1, Math.max(0, GU.uCrowd.value.y)), day = 1 - 0.5 * app.sky.night; let nearest = null, nd = 1e9;
    for (const id of ['colosseum', 'circus']) { const s = SITE[id], d = Math.hypot(p.x - s.x, p.z - s.z); if (d < nd) { nd = d; nearest = id; } }
    for (const id of ['colosseum', 'circus']) {
      const s = SITE[id], d = Math.hypot(p.x - s.x, p.z - s.z, p.y - s.y), on = d < 700; let C = this.crowds.get(id);
      if (!on) { if (C) { for (const h of C) h.stop(); this.crowds.delete(id); } continue; }
      if (!C) { C = LAYERS.map((n, k) => E.loop(n, ring(s, p, k), { g: 0, occMax: 0.75 })); this.crowds.set(id, C); }      // over the rim the crowd is never quite shut out
      const e = id === nearest ? ex : 0.15, g = [0.12 + 0.3 * (1 - e) * (1 - e), 0.9 * Math.sin(Math.PI * e), 2.4 * e * e];       // the house grows about fourfold louder from waiting to full cry
      C.forEach((h, k) => { h.pos = ring(s, p, k); h.gain = g[k] * fill * day * (id === 'circus' ? 1.2 : 1); });
      this.info[id] = { e: +e.toFixed(2), g: g.map((v) => +v.toFixed(2)), occ: C.map((h) => +h.occ.toFixed(2)) };
    }
    // ---- the river: lapping at the nearest point of the bank ---------------------------------------------------
    const sd = app.riverDist ? app.riverDist(p.x, p.z) : 999;
    if (Math.abs(sd) < 170 && low > 0.1) {
      const gx = app.riverDist(p.x + 2, p.z) - app.riverDist(p.x - 2, p.z), gz = app.riverDist(p.x, p.z + 2) - app.riverDist(p.x, p.z - 2), l = Math.hypot(gx, gz) || 1, at = [p.x - gx / l * sd, 0.3, p.z - gz / l * sd];
      if (!this.river) this.river = E.loop('lap', at, { g: 0, occMax: 0.8 }); this.river.pos = at; this.river.gain = low;
    } else if (this.river) { this.river.stop(); this.river = null; }
    // ---- rain where it lands ---------------------------------------------------------------------------------------
    if (w.rain > 0.04 && low > 0.2) {
      const R = this.rain || (this.rain = { stone: E.loop('rain_stone', [p.x, p.y, p.z], { g: 0, occ: 0 }), tile: E.loop('rain_tile', [p.x, p.y, p.z], { g: 0, occ: 0 }), awn: E.loop('rain_awning', [p.x, p.y, p.z], { g: 0, occ: 0 }), gutter: null, at: 0 }), ind = audio.indoor, gy = app.world.groundY(p.x, p.z, p.y + 0.6);
      R.stone.pos = [p.x + 2.5, gy, p.z + 1.5]; R.stone.gain = w.rain * low * (1 - 0.92 * ind);
      const roof = app.plan && app.plan.roofHeight ? app.plan.roofHeight(p.x, p.z, 14) : -Infinity, up = Number.isFinite(roof) ? Math.max(roof, p.y + 2.5) : p.y + 30;
      R.tile.pos = [p.x - 3, up, p.z - 2]; R.tile.gain = w.rain * low * (Number.isFinite(roof) ? 1 : 0) * (1 - 0.45 * ind); R.tile.o.occ = ind * 0.7;      // under a roof it is the tiles overhead one hears
      const pl = audio.place, shelter = pl && !ind && pl.cover > 0.3 && pl.d[0] < 6 ? 1 : 0;                                // out of doors but under an awning, a pentice, a balcony
      R.awn.pos = [p.x + 0.5, p.y + Math.min(4, pl ? pl.d[0] : 3), p.z - 0.5]; R.awn.gain = w.rain * shelter;
      if (this.t > R.at && app.plan && app.plan.lotsNear) { R.at = this.t + 2; let best = null, bd = 22 * 22; app.plan.lotsNear(p.x, p.z, 22, (lot) => { if (lot.kind === 'garden' || lot.kind === 'court') return; for (const v of lot.poly) { const d2 = (v[0] - p.x) ** 2 + (v[1] - p.z) ** 2; if (d2 < bd) { bd = d2; best = [v[0], lot.base + 0.2, v[1]]; } } });
        if (best && !R.gutter) R.gutter = E.loop('gutter', best, { g: 0, occMax: 0.9 }); if (best && R.gutter) R.gutter.pos = best; if (!best && R.gutter) { R.gutter.stop(); R.gutter = null; } }
      if (R.gutter) R.gutter.gain = Math.min(1, w.rain * 1.5) * low;
    } else if (this.rain) { for (const k of ['stone', 'tile', 'awn', 'gutter']) if (this.rain[k]) this.rain[k].stop(); this.rain = null; }
    // ---- thunder: mostly far, rolling in from the west; now and then close --------------------------------------------
    if (w.storm > 0.45 && (this.nextThunder -= 0.2) < 0) { this.nextThunder = (14 + 40 * Math.random()) / w.storm; const near = Math.random() < 0.3 * w.storm, r = near ? 300 + 500 * Math.random() : 1500 + 2500 * Math.random(), a = Math.PI + (Math.random() - 0.5) * 2.2;
      E.fire(near ? 'thunder_near' : 'thunder_far', [p.x + Math.cos(a) * r, 400, p.z + Math.sin(a) * r], { g: near ? 1 : 0.7 + 0.3 * Math.random(), delay: near ? r / 343 : 0 }); }
  }
  probe() { return { venues: this.info, river: !!this.river, rainOn: !!this.rain }; }
}
