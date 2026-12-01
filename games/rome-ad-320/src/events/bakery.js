// Subura: a baker sells a scored loaf to the flat upstairs. The loaf goes into a basket hanging from
// the balcony, the rope takes its weight, the tenant braces against the parapet, hauls it up hand
// over hand, lifts the basket over the edge and puts the loaf on her shelf - where it stays.
import * as THREE from 'three';
import { Staged, Timeline, meshFromGeo, stretch, moveTo, ease, lerp3 } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { loaf, basket, sack, amphora } from '../monuments/kit3.js';
import { bays, groundCell, wallStyle } from '../fabric/common.js';
import { makeLook } from '../people/looks.js';

function findSpot(plan, cx, cz) {
  let best = null, bd = Infinity;
  plan.lotsNear(cx, cz, 320, (lot) => {
    if (lot.kind !== 'insula' || lot.storeys < 3) return;
    if (new RNG(lot.seed ^ 0x1234).f() < 0.62) return;                       // facade without a balcony or pentice of its own
    const n = lot.poly.length;
    for (let k = 0; k < n; k++) {
      if (lot.edge[k] < 0 || lot.edge[k] > 2) continue;
      const a = lot.poly[k], b = lot.poly[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 9) continue;
      const B = bays(lot, k, len);
      for (let i = 1; i < B.n - 1; i++) { if (groundCell(B.u0 + i) !== 'shop' || groundCell(B.u0 + i - 1) !== 'shop') continue; const d = Math.hypot(lot.cx - cx, lot.cz - cz); if (d < bd) { bd = d; best = { lot, k, i, B, a, b, len }; } }
    }
  });
  return best;
}

export class Bakery extends Staged {
  constructor(app) {
    super(app, 'bakery', { radius: 34, replayLabel: 'Send up another loaf' });
    const s = findSpot(app.plan, 470, -245); if (!s) { this.dead = true; return; }
    const { lot, B, a, b, len, i } = s, w = B.w, hx = (a[0] - b[0]) / len, hz = (a[1] - b[1]) / len, nx = -hz, nz = hx;
    this.W = (x, y, z) => [b[0] + hx * x + nx * z, y, b[1] + hz * x + nz * z];
    const x0 = len - (i + 1) * w, xc = x0 + w * 0.5, base = lot.base, g1 = base + lot.groundH, cls = lot.edge[s.k];
    const walk = app.world.terrainY(...this.W(xc, 0, 1.2).filter((v, j) => j !== 1)) + (cls <= 2 ? 0.18 : 0);
    this.yaw = Math.atan2(nx, nz); this.g1 = g1; this.walkY = walk; this.xc = xc; this.base = base;
    this.pos.set(...this.W(xc, walk + 2.5, 1));
    const sw = cls === 0 ? 1.7 : cls === 1 ? 1.3 : 0.9;
    this.groundStreet = (x, z) => { const dx = x - b[0], dz = z - b[1], out = dx * nx + dz * nz; return app.world.terrainY(x, z) + (out < sw && out > -0.5 ? 0.18 : 0); };
    // ---- fixed parts: stall counter, balcony with parapet, shelf ---------------------------------
    const g = new Geo(), [wm, wh] = wallStyle(lot);
    g.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]);
    const cx0 = x0 + 0.14 * w + 0.12, cx1 = x0 + 0.86 * w - 0.85;
    g.set(M.BRICK, 0xe9dccb).ao(0.9); g.box(cx0, base, -0.42, cx1, base + 0.9, 0.2, 'y-');
    g.set(M.MARBLE, 0xd9d2c4).ao(1); g.box(cx0 - 0.04, base + 0.9, -0.46, cx1 + 0.04, base + 0.95, 0.25, 'y-');
    for (let k = 0; k < 5; k++) loaf(g, cx0 + 0.25 + k * ((cx1 - cx0 - 0.5) / 4), base + 0.95, -0.1 + (k % 2) * 0.12, 0.105);
    basket(g, cx0 + 0.3, walk, 0.62, 0.26, 0.22, C.bread); basket(g, cx0 + 0.95, walk, 0.7, 0.24, 0.2, C.bread); sack(g, cx1 - 0.2, base, -1.2, 1, 0.4);
    g.set(M.FRESCO, 0x9c3a26).ao(1); g.box(x0 + 0.2 * w, base + 0.74 * lot.groundH, 0.02, x0 + 0.8 * w, base + 0.74 * lot.groundH + 0.42, 0.06, 'z-');   // painted sign board
    const bx0 = xc - 1.45, bx1 = xc + 1.45, D = 1.0, pt = g1 + 0.95;
    g.set(M.TRAVERTINE, 0xcabfa8); for (const x of [bx0 + 0.25, xc, bx1 - 0.25]) g.box(x - 0.12, g1 - 0.5, 0, x + 0.12, g1 - 0.13, 0.8, 'z-');
    g.set(wm, wh); g.box(bx0, g1 - 0.13, 0, bx1, g1, D, 'z-');
    g.box(bx0, g1, D - 0.14, bx1, pt - 0.05, D, ''); g.box(bx0, g1, 0, bx0 + 0.14, pt - 0.05, D - 0.14, 'z-z+'); g.box(bx1 - 0.14, g1, 0, bx1, pt - 0.05, D - 0.14, 'z-z+');
    g.set(M.TRAVERTINE, 0xd3c8b2); g.box(bx0 - 0.03, pt - 0.05, D - 0.17, bx1 + 0.03, pt, D + 0.03, 'y-');
    g.set(M.MARBLE, 0xe9e2d2); g.box(xc - 0.45, pt - 0.012, D - 0.16, xc + 0.05, pt + 0.003, D + 0.035, 'y-');             // coping worn smooth where the rope runs
    g.set(M.DARK, 0); g.quad([xc - 0.95, g1, 0.015], [xc - 0.05, g1, 0.015], [xc - 0.05, g1 + 2.0, 0.015], [xc - 0.95, g1 + 2.0, 0.015]);
    g.set(M.WOOD, C.woodDark); g.box(xc - 1.05, g1, 0, xc - 0.95, g1 + 2.1, 0.07, 'z-'); g.box(xc - 0.05, g1, 0, xc + 0.05, g1 + 2.1, 0.07, 'z-'); g.box(xc - 1.05, g1 + 2.0, 0, xc + 0.05, g1 + 2.12, 0.08, 'z-');
    g.set(M.WOOD, C.wood); g.box(xc + 0.4, g1 + 1.36, 0, xc + 1.3, g1 + 1.4, 0.26, ''); for (const x of [xc + 0.5, xc + 1.2]) g.box(x - 0.02, g1 + 1.16, 0, x + 0.02, g1 + 1.36, 0.2, 'z-');
    amphora(g, bx1 - 0.4, g1, 0.3, 0.55, { type: 'wine' });
    g.set(M.IRON, C.iron).ao(0.5); g.box(xc - 0.22, pt, D - 0.1, xc - 0.18, pt + 0.1, D - 0.06, 'y-');                       // peg for the rope
    g.pop();
    this.fixed = meshFromGeo(g); this.group.add(this.fixed);
    // ---- moving parts ------------------------------------------------------------------------------
    const bg = new Geo(); basket(bg, 0, 0, 0, 0.17, 0.15); bg.set(M.ROPE, 0xa58a5a); bg.tube([[-0.16, 0.13, 0], [-0.1, 0.34, 0], [0, 0.4, 0], [0.1, 0.34, 0], [0.16, 0.13, 0]], 0.012, 4);
    this.basket = meshFromGeo(bg); this.group.add(this.basket);
    const lg = new Geo(); loaf(lg, 0, 0, 0, 0.105); this.loaf = meshFromGeo(lg); this.group.add(this.loaf); this.loaf.visible = false;
    const rg = new Geo(); rg.set(M.ROPE, 0xa58a5a); rg.cyl(0, 0, 0, 0.011, 1, 5, false, false);
    this.rope = [meshFromGeo(rg, false), meshFromGeo(rg, false)]; this.rope.forEach((r) => this.group.add(r));
    this.shelf = []; for (let k = 0; k < 6; k++) { const m = meshFromGeo(lg); m.position.set(...this.W(xc + 0.52 + (k % 3) * 0.26, g1 + 1.4 + Math.floor(k / 3) * 0.085, 0.13)); m.visible = false; this.group.add(m); this.shelf.push(m); }
    this.count = 1; this.shelf[0].visible = true;
    // key points
    this.P = { low: this.W(xc - 0.2, walk + 1.0, D + 0.13), edge: this.W(xc - 0.2, pt + 0.01, D + 0.02), rest: this.W(xc - 0.2, pt + 0.01, D - 0.4), peg: this.W(xc - 0.2, pt + 0.08, D - 0.08),
      counterLoaf: this.W(cx1 - 0.3, base + 1.0, 0.0), sellerHome: this.W(cx1 + 0.42, 0, 0.75), sellerGive: this.W(xc - 0.2, 0, D + 0.62), womanHaul: this.W(xc - 0.22, 0, D - 0.62), womanShelf: this.W(xc + 0.82, 0, 0.62) };
    this.h = this.P.low[1];                                               // basket height
    const st = app.street, r = new RNG(77);
    this.seller = st.spawnActor(this.P.sellerHome[0], this.P.sellerHome[2], this.yaw + Math.PI * 0.75, makeLook(r, 'worker'), (x, z) => this.groundStreet(x, z));
    this.woman = st.spawnActor(this.P.womanHaul[0], this.P.womanHaul[2], this.yaw, makeLook(r, 'woman'), () => g1);
    if (!this.seller || !this.woman) { this.dead = true; return; }
    this.seller.script = (w, dt) => this.sellerAct(w, dt); this.woman.script = (w, dt) => this.womanAct(w, dt);
    this.sellerGoal = 'home'; this.womanGoal = 'haul'; this.loafAt = 'none'; this.dip = 0; this.dipV = 0; this.swing = 0; this.pull = 0; this.tl = null; this.cool = 0; this.inHand = null;
    this.views = [
      { name: 'Across the street', get: () => ({ pos: new THREE.Vector3(...this.W(xc + 3.4, walk + 1.62, Math.min(7.5, sw + 3.6))), target: new THREE.Vector3(...this.W(xc - 0.2, walk + 2.6, 0.5)) }) },
      { name: 'From the balcony next door', get: () => ({ pos: new THREE.Vector3(...this.W(xc - 3.6, g1 + 1.75, 1.5)), target: new THREE.Vector3(...this.W(xc, g1 + 0.6, 0.8)) }) },
    ];
  }
  sellerAct(w, dt) {
    const g = w.g, P = this.P, face = this.yaw + Math.PI;                 // facing the wall
    if (this.sellerGoal === 'home') moveTo(w, P.sellerHome[0], P.sellerHome[2], dt, 1.1, 0.15, this.yaw + Math.PI * 0.8);
    else moveTo(w, P.sellerGive[0], P.sellerGive[2], dt, 1.0, 0.12, face);
    g.armR = this.sellerHand || null; g.headPitch += ((this.sellerLook ? -0.5 : 0) - g.headPitch) * Math.min(1, dt * 4);
    g.hold = this.inHand === 'seller' ? { R: [0.9, 1.3, 0.05] } : this.sellerWave ? { L: [2.4, 0.5, 0.25] } : null;
  }
  womanAct(w, dt) {
    const g = w.g, P = this.P;
    if (this.womanGoal === 'haul') moveTo(w, P.womanHaul[0], P.womanHaul[2], dt, 0.8, 0.08, this.yaw);
    else moveTo(w, P.womanShelf[0], P.womanShelf[2], dt, 0.8, 0.1, this.yaw + Math.PI);
    g.armL = this.wL || null; g.armR = this.wR || null; g.chestPitch += ((this.lean || 0) - g.chestPitch) * Math.min(1, dt * 6);
    g.headPitch += ((this.womanGoal === 'haul' ? 0.45 : 0.05) - g.headPitch) * Math.min(1, dt * 3);
    g.hold = this.inHand === 'woman' ? { R: [1.0, 1.2, 0.05] } : null;
  }
  setActive(on) { this.group.visible = on; if (this.seller) { this.seller.hidden = !on; this.woman.hidden = !on; } }
  reset() { this.tl = null; this.h = this.P.low[1]; this.loafAt = 'none'; this.inHand = null; this.sellerGoal = 'home'; this.womanGoal = 'haul'; this.wL = this.wR = this.sellerHand = null; this.lean = 0; this.sellerWave = this.sellerLook = false; }
  start() {
    const P = this.P, H = P.edge[1] - 0.42 - P.low[1], pulls = Math.max(3, Math.ceil(H / 0.44)), tl = new Timeline(); this.tl = tl;
    const hand = this.seller.g.pose;
    tl.add(1.0, (k) => { this.sellerHand = lerp3(hand.wR || P.counterLoaf, P.counterLoaf, ease(k)); }, { exit: () => { this.inHand = 'seller'; this.loafAt = 'seller'; this.sellerHand = null; } });
    tl.add(null, null, { enter: () => { this.sellerGoal = 'give'; }, until: (t) => t > 0.4 && this.seller.g.v < 0.06 && Math.hypot(this.seller.g.x - P.sellerGive[0], this.seller.g.z - P.sellerGive[2]) < 0.2 });
    const inBasket = () => [P.low[0], this.h + 0.07, P.low[2]];
    tl.add(0.8, (k) => { this.inHand = null; this.sellerHand = lerp3(hand.wR, inBasket(), ease(k)); this.loafAt = 'seller'; }, { exit: () => { this.loafAt = 'basket'; this.dipV = -0.55; this.swing = 0.05; } });   // the rope takes the weight
    tl.add(0.9, (k) => { this.sellerHand = k < 0.5 ? inBasket() : null; this.sellerLook = true; this.sellerWave = k > 0.3; });
    tl.add(0.5, () => { this.wL = [P.edge[0], P.edge[1] + 0.02, P.edge[2]]; this.wR = [P.edge[0], P.edge[1] - 0.25, P.edge[2]]; this.lean = 0.25; }, { exit: () => { this.sellerWave = false; } });
    const h0 = P.low[1];
    for (let n = 0; n < pulls; n++) tl.add(0.62, (k) => {                 // hand over hand: one hand grips at the coping and draws back to the hip
      const e = ease(k), left = n % 2 === 0, a = [P.edge[0], P.edge[1] + 0.03, P.edge[2]], bk = [P.rest[0], P.edge[1] - 0.18, P.rest[2]];
      const grip = lerp3(a, bk, e), reach = lerp3(bk, a, e); grip[1] += 0.02; reach[1] += 0.1 * Math.sin(Math.PI * k);
      this.wL = left ? grip : reach; this.wR = left ? reach : grip; this.lean = -0.1 - 0.16 * Math.sin(Math.PI * k);
      this.h = h0 + H * (n + e) / pulls; this.swing += 0.004;
      if (n === 1) { this.sellerLook = false; this.sellerGoal = 'home'; }
    });
    const top = () => [P.edge[0], this.h + 0.36, P.edge[2]];
    tl.add(0.6, (k) => { const t = top(), e = ease(k); this.wL = lerp3(this.wL, [t[0] - 0.14 * Math.cos(this.yaw), t[1] - 0.25, t[2] + 0.14 * Math.sin(this.yaw)], e); this.wR = lerp3(this.wR, [t[0] + 0.14 * Math.cos(this.yaw), t[1] - 0.25, t[2] - 0.14 * Math.sin(this.yaw)], e); this.lean = 0.3; });
    const from = [P.low[0], 0, P.low[2]], hTop = h0 + H;
    tl.add(1.1, (k) => {                                                   // lift over the edge and set down on the coping
      const e = ease(k); this.over = e; this.h = hTop + 0.5 * Math.sin(Math.PI * e) * 0.6 + (P.edge[1] + 0.0 - hTop) * e; this.lean = 0.3 - 0.35 * e;
      const bp = this.basketPos(); this.wL = [bp[0] - 0.15 * Math.cos(this.yaw), bp[1] + 0.12, bp[2] + 0.15 * Math.sin(this.yaw)]; this.wR = [bp[0] + 0.15 * Math.cos(this.yaw), bp[1] + 0.12, bp[2] - 0.15 * Math.sin(this.yaw)];
    });
    tl.add(0.7, (k) => { const bp = this.basketPos(); this.wL = null; this.wR = lerp3(this.woman.g.pose.wR, [bp[0], bp[1] + 0.1, bp[2]], ease(k)); this.lean = 0.1; }, { exit: () => { this.loafAt = 'woman'; this.inHand = 'woman'; this.wR = null; } });
    tl.add(null, null, { enter: () => { this.womanGoal = 'shelf'; }, until: (t) => t > 0.5 && this.woman.g.v < 0.06 && Math.hypot(this.woman.g.x - P.womanShelf[0], this.woman.g.z - P.womanShelf[2]) < 0.16 });
    const slot = () => { const m = this.shelf[Math.min(5, this.count)]; return [m.position.x, m.position.y + 0.05, m.position.z]; };
    tl.add(0.9, (k) => { this.inHand = null; this.wR = lerp3(this.woman.g.pose.wR, slot(), ease(k)); this.loafAt = 'woman'; }, { exit: () => { this.loafAt = 'none'; if (this.count >= 6) { this.count = 3; this.shelf.forEach((m, j) => { m.visible = j < 3; }); } this.shelf[this.count].visible = true; this.count++; } });
    tl.add(0.6, (k) => { if (k > 0.5) this.wR = null; });
    tl.add(null, null, { enter: () => { this.womanGoal = 'haul'; }, until: (t) => t > 0.5 && this.woman.g.v < 0.06 && Math.hypot(this.woman.g.x - P.womanHaul[0], this.woman.g.z - P.womanHaul[2]) < 0.14 });
    tl.add(1.0, (k) => { const e = ease(k); this.over = 1 - e; this.h = P.edge[1] + (hTop - P.edge[1]) * e + 0.3 * Math.sin(Math.PI * e); const bp = this.basketPos(); this.wL = [bp[0], bp[1] + 0.3, bp[2]]; this.wR = [bp[0], bp[1] + 0.34, bp[2]]; this.lean = 0.25; });
    tl.add(3.2, (k) => { const e = ease(k), ph = (k * 7) % 1, a = [P.edge[0], P.edge[1] + 0.03, P.edge[2]], bk = [P.rest[0], P.edge[1] - 0.15, P.rest[2]]; this.h = hTop + (h0 - hTop) * e; this.wL = lerp3(bk, a, ph); this.wR = lerp3(a, bk, ph); this.lean = 0.2; },
      { exit: () => { this.wL = this.wR = null; this.lean = 0; this.cool = 26 + Math.random() * 14; this.state = 'aftermath'; } });
  }
  basketPos() {
    const P = this.P, o = this.over || 0, sx = Math.sin(this.t * 2.3) * this.swing;
    return [P.low[0] + (P.rest[0] - P.low[0]) * o + Math.cos(this.yaw) * sx, this.h - 0.4 + this.dip, P.low[2] + (P.rest[2] - P.low[2]) * o - Math.sin(this.yaw) * sx];
  }
  idle(dt) { this.t += dt; this.place(dt); }
  run(dt) {
    if (this.dead) return;
    if (this.tl) this.tl.update(dt);
    if (this.state === 'aftermath') { this.cool -= dt; if (this.cool < 0 && this.active && this.app.clock.hour > 5.5 && this.app.clock.hour < 19.5) { this.reset(); this.begin(); } }
    this.place(dt);
  }
  place(dt) {
    if (this.dead) return;
    this.dipV += (-this.dip * 90 - this.dipV * 7) * dt; this.dip += this.dipV * dt; this.swing *= Math.exp(-dt * 0.5);
    const P = this.P, bp = this.basketPos(); this.basket.position.set(bp[0], bp[1], bp[2]); this.basket.rotation.y = -this.yaw;
    const topOfBasket = [bp[0], bp[1] + 0.4, bp[2]], wp = this.woman.g.pose, hands = this.wL && wp.wL ? [(wp.wL[0] + (wp.wR ? wp.wR[0] : wp.wL[0])) / 2, (wp.wL[1] + (wp.wR ? wp.wR[1] : wp.wL[1])) / 2, (wp.wL[2] + (wp.wR ? wp.wR[2] : wp.wL[2])) / 2] : P.peg;
    const over = (this.over || 0) > 0.05;
    stretch(this.rope[0], over ? hands : P.edge, topOfBasket); stretch(this.rope[1], hands, over ? topOfBasket : P.edge);
    const L = this.loaf; L.visible = this.loafAt !== 'none';
    if (this.loafAt === 'basket') L.position.set(bp[0], bp[1] + 0.03, bp[2]);
    else if (this.loafAt === 'seller') { const h = this.seller.g.pose.wR; if (h) L.position.set(h[0], h[1] - 0.04, h[2]); }
    else if (this.loafAt === 'woman') { const h = wp.wR; if (h) L.position.set(h[0], h[1] - 0.04, h[2]); }
  }
}
