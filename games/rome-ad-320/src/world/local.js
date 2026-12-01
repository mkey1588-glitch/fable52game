// What is at hand around the visitor: places where people can do things (spots), sources of smoke, water and
// flame (fx), lamps. Filled by the close-detail cells of the housing and by monuments near the camera; read by
// street life, effects, sound and the lamp lights. Positions are world coordinates.
//
// spot: { t, x, y, z, yaw, id, trade?, act?, hand?, seat?, inside? }
//   t      'vendor' (behind a counter) | 'counter' (customer side) | 'work' (a craft is practised here) | 'door' |
//          'bench' | 'sit' (step, wall, kerb) | 'lean' | 'fountain' (fill a jar, drink) | 'shrine' | 'stall' |
//          'table' | 'shelter' (dry in rain) | 'window' | 'balcony' | 'queue' | 'play' (children) | 'beg'
//   x,y,z  where the feet go (y = floor there); yaw = facing as for people (0 looks along +z; atan2(dx, dz))
//   hand   world point the hands work at (counter top, anvil, basin rim); seat: seat height above y
//   act    for 'work': 'knead' | 'hammer' | 'pour' | 'sweep' | 'weigh' | 'grind' | 'tread' | 'saw' | 'write' | 'cut' |
//          'stir' | 'weave' | 'scrub' | 'carve' | 'count' | 'shave' | 'stitch' | 'turn' (wheel) | 'serve'
//   inside true under a roof
// fx:   { k, x, y, z, s?, dir?, h? }  k: 'smoke' | 'steam' | 'flame' | 'torch' | 'embers' | 'jet' (water spout; dir, h = fall)
//          | 'drip' | 'flies' | 'perch' (birds settle here) | 'dust' | 'incense'
// lamp: [x, y, z] or { p: Vector3, s: strength }
export class Local {
  constructor() { this.sets = new Map(); this.spots = []; this.fx = []; this.lamps = []; this.version = 0; this.listeners = []; }
  // key: unique per source ('cell:123', 'mon:forum'); data: { spots, fx, lamps } or null to remove
  set(key, data) {
    if (data) this.sets.set(key, data); else this.sets.delete(key);
    this.spots = []; this.fx = []; this.lamps = [];
    for (const d of this.sets.values()) { if (d.spots) for (const s of d.spots) this.spots.push(s); if (d.fx) for (const f of d.fx) this.fx.push(f); if (d.lamps) for (const l of d.lamps) this.lamps.push(l); }
    this.version++; for (const f of this.listeners) { try { f(key, data); } catch (e) { console.error(e); } }
  }
  on(fn) { this.listeners.push(fn); }
  // spots of type t (string or array, or null for any) within r of (x, z)
  near(x, z, r, t = null) {
    const out = [], r2 = r * r, many = Array.isArray(t);
    for (const s of this.spots) { if (t && (many ? !t.includes(s.t) : s.t !== t)) continue; const dx = s.x - x, dz = s.z - z; if (dx * dx + dz * dz < r2) out.push(s); }
    return out;
  }
}
