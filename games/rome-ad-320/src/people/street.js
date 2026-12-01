// Street life: the people of the streets around the visitor, each with a reason to be there. This file holds
// the population and the frame loop; who comes and why, the places they use, how they move, what they carry and
// who they are live in src/people/life/. Staged scenes get their actors here too (spawnActor).
import * as THREE from 'three';
import { RNG } from '../core/util.js';
import { ROW } from './rig.js';
import { Gait } from './gait.js';
import { makeLook, finishLook } from './looks.js';
import { Errands } from './errands.js';
import { buildNav, kerb, nearestEdge } from './life/nav.js';
import { Router } from './life/route.js';
import { Sight } from './life/sight.js';
import { Things } from './life/things.js';
import { Places } from './life/places.js';
import { Posts } from './life/posts.js';
import { Kids } from './life/kids.js';
import { Bodies, steer, follow, coast } from './life/move.js';
import { tick, setPlan } from './life/mind.js';
import { act, toolOf } from './life/acts.js';
import { populate } from './life/crowd.js';
import { live, placeThings, settle } from './life/body.js';
import { makeName } from './life/names.js';
import { weather } from './life/rain.js';
import { Trains } from './life/train.js';
import { Dogs } from './life/dogs.js';
export { buildNav };

const _h = [0, 0, 0], LOUD = new Set(['shout', 'scream', 'smash', 'crack', 'slam', 'bark', 'bray', 'neigh', 'cry', 'gong', 'fanfare', 'cornu', 'whistle', 'thunder']);
export class StreetLife {
  constructor(app) {
    this.app = app; this.nav = buildNav(app.plan, { all: !!app.lab }); this.world = app.world; this.rng = new RNG(4242); this.rnd = () => this.rng.f();
    const figs = this.figs = app.figures;
    // older scenes allocate and draw rows through these stand-ins for the three first-generation crowds
    this.crowds = [0, 1, 2].map((v) => ({ alloc: () => { const f = figs.spawn(finishLook({ variant: v })); return f ? f.row : -1; }, release: (row) => figs.release(figs.byRow[row]),
      setTints: (row, tints) => { const f = figs.byRow[row]; if (f) figs.setLook(f, finishLook({ variant: v, tints, kind: f.look && f.look.kind })); }, get bones() { return figs.bones; }, offset: (row) => row * ROW }));
    this.extra = this.crowds.map(() => ({ push: (row) => figs.drawRow(row) }));   // rows drawn on behalf of older scenes
    this.walkers = []; this.max = Math.round(520 * app.quality.people); this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sphere = new THREE.Sphere(new THREE.Vector3(), 1.7);
    this.ground = (x, z, y) => this.world.groundY(x, z, y); this.focus = new THREE.Vector3(); this.v3 = new THREE.Vector3(); this.shelter = 0; this.pace = 1; this.time = 0; this.frame = 0;
    this.eye = [0, 0, 0]; this.cam = { g: { x: 0, z: 0, y: 0, yaw: 0, v: 0 }, eyeY: 0, rad: 0.9, wide: 0.5 }; this.cand = { e: [], w: [], near: [], nearW: [], nw: 0, tot: 0, x: 1e9, z: 1e9 }; this.candSeen = new Set(); this.mixW = {};
    this.spawnT = 0; this.spawnClock = 0; this.mobile = 0; this.early = 0; this.grace = 0; this.fresh = false; this.district = 'insula'; this.quarter = 'the city'; this.left = [];
    this.router = new Router(this.nav); this.sight = new Sight(app.plan); this.things = new Things(app); this.places = new Places(this); this.posts = new Posts(this); this.kids = new Kids(this);
    this.bodies = new Bodies(); this.bigs = []; this.mules = []; this.errands = new Errands(app, this); this.trains = new Trains(this); this.dogs = new Dogs(this);
  }
  activity(h) {                                            // how much of the full crowd is about at hour h: dawn rise, midday lull, dusk fall
    const a = h < 4.6 ? 0.06 : h < 6.5 ? 0.06 + (h - 4.6) / 1.9 * 0.74 : h < 19.2 ? 1 : h < 21.5 ? 1 - (h - 19.2) / 2.3 * 0.82 : h < 23.5 ? 0.18 - (h - 21.5) * 0.05 : 0.07;
    return a * (h > 12.2 && h < 15 ? 1 - 0.3 * Math.sin(Math.PI * (h - 12.2) / 2.8) : 1);
  }
  // ---- people ---------------------------------------------------------------------------------------------
  // person: { look, who, rank, sex } (life/folk.js). The new walker stands at (x, z) and does nothing until given a plan.
  make(person, x, z, yaw, ground) {
    const look = person.look, fig = this.figs.spawn(look); if (!fig) return null; const r = this.rng;
    const g = new Gait(x, z, yaw, look.s, ground || this.ground); g.stoop = look.stoop; g.pose.girth = look.girth || 1; g.pose.headK = look.headK || 1; g.hold = { L: null, R: null };
    const w = { g, look, fig, crowd: this.crowds[look.variant || 0], row: fig.row, vi: look.variant || 0, who: person.who || null, rank: person.rank ?? 1, sex: person.sex || 'm',
      e: this.nav.edges[0], ei: 0, dir: 1, s: 0, lane: 0.5, speed: look.speed, vb: look.speed, v0: look.speed, state: 'walk', timer: 1e9, wide: 0.5, rad: 0.27 * look.s, av: 0, squeeze: 0, fileK: 0,
      path: [], pk: 0, walking: false, arrived: true, face: null, sx: 0, sz: 1, plan: null, pi: -1, step: null, stT: 0, toNode: -1, q: r.f(), hand: r.sign(), road: false,
      lead: null, mate: null, side: 0.7, back: 0.05, gap: 0.95, act: null, actO: null, actOut: null, carry: null, tool: null, th: [], cue: null, gz: [0, 0, 0], gl: null, glT: 0, glC: r.range(1, 6),
      vis: false, seen: false, hidden: false, keep: false, posted: false, inside: false, lp: null, life: 0, id: r.int(0, 1e6), wet: 0, wetT: this.time, gy: null, place: null, slot: -1, done: false, acc: 0 };
    if (!ground) { const e = nearestEdge(this.nav, x, z, 10, _h); if (e >= 0) { w.ei = e; w.e = this.nav.edges[e]; } g.ground = (px, pz, py) => (w.gy !== null ? w.gy : this.world.groundY(px, pz, py) + kerb(this.nav, w.e, px, pz)); }
    g.write(this.figs.bones, fig.off, 1);                    // so that hands and head have a place from the start
    this.walkers.push(w); return w;
  }
  // A walker of the street graph for older callers (the night watch): wanders from edge edgeIdx, s metres along it.
  spawn(edgeIdx, s, opts = {}) {
    const r = this.rng, e = this.nav.edges[edgeIdx], A = this.nav.nodes[e.a], dir = opts.dir || r.sign(), look = finishLook(opts.look || makeLook(r, opts.kind), r);
    const sex = look.traits && look.traits.sex ? 'f' : 'm', rank = look.kind === 'soldier' ? 4 : look.kind === 'slave' ? 0 : 1;
    const w = this.make({ look, rank, sex, who: { name: makeName(r, sex, rank), role: look.kind === 'soldier' ? 'watchman' : 'passer-by', doing: 'walking through the quarter' } }, A.x + e.dx * s, A.z + e.dz * s, Math.atan2(e.dx * dir, e.dz * dir)); if (!w) return null;
    w.ei = edgeIdx; w.e = e; w.dir = dir; w.s = s; w.toNode = dir > 0 ? e.b : e.a; setPlan(this, w, [{ k: 'wander' }]); return w;
  }
  // A figure driven by a script (events): not tied to the street graph and never culled by distance.
  spawnActor(x, z, yaw, look, ground) {
    const w = this.make({ look: finishLook(look, this.rng) }, x, z, yaw, ground || this.ground); if (!w) return null;
    w.keep = true; w.script = () => {}; return w;
  }
  remove(w) {
    if (w.dead) return; this.figs.release(w.fig); w.dead = true;
    if (w.mate) { w.mate.lead = null; w.mate.done = true; } if (w.lead && w.lead.mate === w) w.lead.mate = null;
    this.places.leave(w); for (const h of w.th) this.drop(h); w.th.length = 0; if (w.tool) { this.things.free(w.tool); w.tool = null; } if (w.own) { this.things.free(w.own); w.own = null; }
    if (w.onRemove) w.onRemove(w);
  }
  // ---- the frame ----------------------------------------------------------------------------------------------
  update(dt, app) {
    const cam = app.camera.position, figs = this.figs, W = this.walkers, B = this.bodies; this.time += dt; this.frame++;
    this.eye[0] = cam.x; this.eye[1] = cam.z; this.cam.g.x = cam.x; this.cam.g.z = cam.z; this.cam.eyeY = cam.y;
    const rain = this.rain = app.weather.rain; this.shelter += ((rain > 0.25 ? 1 : 0) - this.shelter) * Math.min(1, dt * 0.5); this.pace = 1 + this.shelter * 0.4;
    this.frustum.setFromProjectionMatrix(this.pm.multiplyMatrices(app.camera.projectionMatrix, app.camera.matrixWorldInverse), THREE.WebGLCoordinateSystem, app.camera.reversedDepth);
    this.sight.setEye(cam.x, cam.y, cam.z);
    if (!this.ears && app.audio && app.audio.event) {       // loud sounds made anywhere in the city turn heads here
      const a = app.audio, ev = a.event; this.ears = true; a.event = (name, p, o) => { if (p && !this.mine && LOUD.has(name)) this.noise(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]); return ev.call(a, name, p, o); };
    }
    populate(this, dt);                                    // who goes, who comes
    this.places.sync(dt); this.posts.update(dt);
    let n = 0; for (let i = 0; i < W.length; i++) { const w = W[i]; if (!w.dead) W[n++] = w; } W.length = n;
    if (this.left.length && (this.frame & 31) === 0) for (let i = this.left.length - 1; i >= 0; i--) { const l = this.left[i]; if (this.time > l.until && !this.sees(l.x, l.y + 0.3, l.z)) { this.things.free(l.t); this.left.splice(i, 1); } }
    B.clear(); this.bigs.length = 0;                       // everything that takes up room near the visitor
    for (const s of this.places.solid) if (Math.abs(s.g.x - cam.x) < 60 && Math.abs(s.g.z - cam.z) < 60) B.add(s);
    for (const w of W) if ((w.vis || w.script) && !w.hidden && !w.inside) B.add(w);
    for (const b of this.mules) this.bigs.push(b);
    if (app.controls.altitude() < 2.6) B.add(this.cam);    // the visitor on foot is in the way like anyone else
    this.errands.update(dt); this.trains.update(dt); this.dogs.update(dt);
    const far2 = 230 * 230, sight = this.sight, fr = this.frustum, sp = this.sphere;
    for (let i = 0; i < n; i++) {
      const w = W[i], g = w.g; w.life += dt;
      const d2 = (g.x - cam.x) ** 2 + (g.y + 0.9 - cam.y) ** 2 + (g.z - cam.z) ** 2;
      if (w.script) {                                      // an actor of a staged scene
        w.script(w, dt); if (w.post) w.post(w, dt);
        // in range and not hidden, its bones are written every frame even when off screen: scenes read hands and head to move their props
        if (d2 < 420 * 420 && !w.hidden) { sp.center.set(g.x, g.y + 0.9, g.z); const on = d2 < 36 || fr.intersectsSphere(sp), lod = figs.lodFor(d2); if (on || w.keep) g.write(figs.bones, w.fig.off, lod === 0 ? 0 : 1); if (on) figs.draw(w.fig, lod); w.seen = on; continue; }
        w.seen = false; continue;
      }
      // In sight? Asked every frame of those in sight or close by; of the hidden and far off only every fourth frame.
      const turn = this.frame + w.id; if (!w.vis && d2 > 3600 && (turn & 3)) { w.acc += dt; continue; }
      let vis = false, show = false;                         // vis: lives in full (feet, neighbours, bones); show: drawn
      if (d2 < (w.keep ? 420 * 420 : far2) && !w.hidden) { sp.center.set(g.x, g.y + 0.9, g.z); const L = w.lp; show = d2 < 36 || (fr.intersectsSphere(sp) && (w.keep || (L ? sight.clear(L[0], L[1], L[2], 0.5) : sight.clear(g.x, g.y + 1.2, g.z)))); vis = show || !!w.keep; }
      if (vis !== w.vis) { w.vis = vis; if (vis) this.wake(w); else this.sleep(w); }
      const lod = figs.lodFor(d2);
      if (vis && !w.keep && (lod === 2 ? (d2 > 12100 ? turn % 3 : turn & 1) : lod === 1 && !w.walking && !w.lead && (turn & 1))) { w.acc += dt; figs.draw(w.fig, lod); w.seen = true; continue; }     // far off, or standing: not every frame
      const dtt = dt + w.acc; w.acc = 0;
      if (!w.posted && (this.shelter > 0.5 ? !w.rainy : w.rainy > 0 && this.shelter < 0.3)) weather(this, w, dtt);
      if (!w.lead) tick(this, w, dtt);
      if (!vis) { if (w.lead) follow(this, w, dtt); else if (w.walking) coast(this, w, dtt); if (w.post) w.post(w, dtt); w.seen = false; continue; }
      if (w.lead) follow(this, w, dtt); else if (w.walking) steer(this, w, dtt); else g.step(dtt, 0, w.face ?? g.yaw);
      if (w.post) w.post(w, dtt);
      w.near = lod === 0; live(this, w, dtt);
      g.write(figs.bones, w.fig.off, lod === 0 ? 0 : 1); if (show) figs.draw(w.fig, lod); w.seen = show;      // a kept figure (the watch) is posed even off screen: its scene reads its hand
      if (w.th.length || w.tool) placeThings(this, w);
      if (g.posture) settle(w);
    }
    this.things.flush();
  }
  // ---- what the visitor can see -----------------------------------------------------------------------------
  sees(x, y, z) { const c = this.app.camera.position, d2 = (x - c.x) ** 2 + (y - c.y) ** 2 + (z - c.z) ** 2; if (d2 > 220 * 220) return false; this.sphere.center.set(x, y, z); return (d2 < 36 || this.frustum.intersectsSphere(this.sphere)) && this.sight.clear(x, y, z); }
  unseen(x, z) { return !this.sees(x, this.world.terrainY(x, z) + 1.2, z); }
  // is a point of the street taken up by a counter, a bench, a fountain ... (within r)?
  blocked(x, z, r) { const P = this.places; for (const t of ['counter', 'bench', 'fountain', 'shrine', 'stall', 'table', 'door', 'beg', 'play']) for (const p of P.by[t]) if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) return true; return false; }
  // ---- bodies -------------------------------------------------------------------------------------------------
  setAct(w, name, o) {
    const c = w.act; w.actO = o || null; if (c && c.name === name && !c.out) return c;
    if (c) { c.stop(); if (w.actOut && w.actOut.clear) w.actOut.clear(); w.actOut = c; }
    w.act = name ? act(w.g, name, o) : null; const tool = toolOf(w.act);
    if (w.tool && (!tool || w.tool.kind !== tool)) { this.things.free(w.tool); w.tool = null; } if (tool && !w.tool) w.tool = this.things.make(tool);
    return w.act;
  }
  sit(w, seat, back) { w.g.posture = { kind: 'sit', seat, back }; w.g.postK = w.vis ? 0 : 1; }
  rise(w) { w.g.posture = null; w.g.postK = 0; }
  // put someone somewhere at once (out of sight, or when a street is first peopled)
  jump(w, x, z, yaw) { const g = w.g; g.teleport(x, z, yaw); const e = nearestEdge(this.nav, x, z, 10, _h); if (e >= 0) { w.ei = e; w.e = this.nav.edges[e]; } }
  wake(w) { const g = w.g, v = g.v, P = g.posture; g.teleport(g.x, g.z, g.yaw); if (w.walking || w.lead) { g.v = v; g.idle = 0; } if (P) { g.postK = 1; g.pelvisY = P.kind === 'sit' ? P.seat + 0.09 * g.s : g.y + 0.4 * g.s; } }
  sleep(w) { for (const h of w.th) { this.things.hide(h.t); if (h.light) h.light.p.y = -999; } if (w.tool) this.things.hide(w.tool); }
  // ---- things in hands ----------------------------------------------------------------------------------------
  hold(w, kind, style) {
    const t = w.dead ? null : this.things.make(kind); if (!t) return null; const h = { t, style }; w.th.push(h); this.recarry(w);
    const ws = this.app.weatherSys; if (kind === 'lantern' && ws && ws.sources) { h.light = { p: new THREE.Vector3(w.g.x, -999, w.g.z), s: 0.7 }; ws.sources.push(h.light); }      // a lantern lights the street round it
    return h;
  }
  drop(h) { if (h.light) { const S = this.app.weatherSys.sources, i = S.indexOf(h.light); if (i >= 0) S.splice(i, 1); h.light = null; } this.things.free(h.t); }
  // the pose of the arms follows what is carried; a big load makes its bearer wider
  recarry(w) {
    const h = w.th[0], style = h ? h.style : null, c = w.carry; w.rad = (h && h.t.def.shadow ? 0.38 : 0.27) * w.look.s;
    if (c && c.name === style) return; if (c) { if (c.clear) c.clear(); else { c.stop(); if (!w.actOut) w.actOut = c; } }
    w.carry = style && style !== 'palm' && style !== 'palmL' ? act(w.g, style, { r: h.t.def.r || 0.1, top: h.t.def.top || 0.2 }) : null;
  }
  pass(from, h, to, style) { const i = from.th.indexOf(h); if (i < 0) return; from.th.splice(i, 1); this.recarry(from); if (to.dead) { this.drop(h); return; } h.style = style; to.th.push(h); this.recarry(to); }
  // leave a thing in the world for ttl seconds (it goes when nobody is looking); tilt: leaned against something
  lay(w, h, x, y, z, yaw, ttl, tilt = 0) { const i = w.th.indexOf(h); if (i < 0) return; w.th.splice(i, 1); this.recarry(w); this.things.put(h.t, x, y, z, yaw, 0, tilt, 0); this.left.push({ t: h.t, x, y, z, until: this.time + ttl }); }
  // ---- notice ---------------------------------------------------------------------------------------------------
  glance(w, o, t) { w.gl = o; w.glT = t; }
  // a noise: people in sight within r metres turn their heads to it
  noise(x, y, z, r = 14) { const N = { g: { x, z }, eyeY: y }; for (const w of this.walkers) if (w.vis && !w.script && w.glT < 0.3 && (w.g.x - x) ** 2 + (w.g.z - z) ** 2 < r * r && this.rnd() < 0.7) this.glance(w, N, 0.8 + this.rnd() * 1.4); }
  // a sound made by the people of the street: heard, and if it is loud, looked at
  sound(name, p) { if (LOUD.has(name)) this.noise(p[0], p[1], p[2]); const a = this.app.audio; if (a && a.event && (p[0] - this.eye[0]) ** 2 + (p[2] - this.eye[1]) ** 2 < 3600) { this.mine = true; a.event(name, p); this.mine = false; } }
  // The figure under a ray (origin, dir: {x, y, z}, dir normalised), within max metres: the nearest upright capsule
  // among the figures drawn this frame. Returns the walker (w.who = { name, role, doing }) or null.
  pick(o, d, max = 200) {
    let best = null, bt = max;
    for (const w of this.walkers) {
      if (!w.seen) continue; const g = w.g, s = g.s, r = 0.3 * s, y0 = g.y + r, y1 = (g.pose.headPos ? g.pose.headPos[1] : g.y + 1.6 * s) + 0.12 * s - r;
      const px = g.pose.x || g.x, pz = g.pose.z || g.z, ex = o.x - px, ez = o.z - pz, a = d.x * d.x + d.z * d.z, b = ex * d.x + ez * d.z, c = ex * ex + ez * ez - r * r; let t = -1;
      if (a > 1e-8) { const q = b * b - a * c; if (q >= 0) { t = (-b - Math.sqrt(q)) / a; const y = o.y + d.y * t; if (y < y0 || y > y1) { const yc = y < y0 ? y0 : y1, fx = ex, fy = o.y - yc, bb = fx * d.x + fy * d.y + ez * d.z, cc = fx * fx + fy * fy + ez * ez - r * r, qq = bb * bb - cc; t = qq >= 0 ? -bb - Math.sqrt(qq) : -1; } } }
      else if (c <= 0) t = d.y > 0 ? (y0 - r - o.y) / d.y : (y1 + r - o.y) / d.y;
      if (t >= 0 && t < bt) { bt = t; best = w; }
    }
    return best;
  }
}
