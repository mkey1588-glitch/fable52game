// The Briar King: the boss of the second fight (docs/design.md, "The second fight"; docs/modules/briar_king.md).
//
// His body's rules are the Cantor's (src/chars/boss.js: how a giant with a great sword stands, walks, turns, plays a
// move part by part, meets stone and a shield, is staggered and dies): this class extends hers and gives its own
// cast: his model and clips, his look, what he carries (king_kit.js), his moves (king_moves.js), what he fights with
// that is not a body (king_fx.js), and the cloister in place of the nave. Here is only the little code his own moves
// call, and what differs when he is struck down.
//
// The surface the others use is the same (docs/engine.md, "Fighters"); `forceMove(name)` takes his move names:
// cuts, fall, thrust, reap, mantle, runners, ring, storm, garden, leap (the uprooting), five.
import * as THREE from 'three';
import { Boss as Giant } from './boss.js';
import * as wardrobe from './wardrobe.js';
import { dressKing, ASSETS as KIT_ASSETS } from './king_kit.js';
import { MOVES, ORDER, MANTLE, DAMAGE } from './king_moves.js';
import { KingFx } from './king_fx.js';
import { WATER_Y } from '../core/constants.js';
import { clamp } from '../core/math.js';

// The game's manifest: his files, his kit's, and the pilgrim's props (the wardrobe's list without what only the Cantor wears).
const HERS = /^prop\.(greatsword|pipe|tex\.(skirt|veil|tabard))/;
export const ASSETS = Object.assign({}, Object.fromEntries(Object.entries(wardrobe.ASSETS || {}).filter(([k]) => !HERS.test(k))), KIT_ASSETS,
  { king: 'assets/models/king.glb', 'king.clips': 'assets/models/king.clips.glb' });
export { MOVES, ORDER as MOVE_NAMES };

export const HEIGHT = 7.0;                    // 3.9 times a man
const RED = new THREE.Color(1.0, 0.16, 0.10);
export const KING = {
  name: 'The Briar King', model: 'king', clips: 'king.clips', data: 'king', height: HEIGHT, look: { who: 'boss', kind: 'king' },
  dress: (ctx, c) => dressKing(ctx, c), trail: 'king', light: [1.0, 0.2, 0.12],
  moves: MOVES, order: ORDER, Fx: KingFx, opens: 'storm', stomp: MANTLE,
  // the cloister: a square court with no end walls for his blade (its piers and fallen stones are the arena's own),
  // open ground about the middle; he leaves the floor and comes down only well inside the arcades
  ends: [Infinity, -Infinity], leaves: null, middle: [-5, 5], leap: { x: 9, z: 9 }, hips: 3.0,
  wall: [2.6, 2.6], train: null, hem: null, skirt: false,
};

const _v = new THREE.Vector3(), _d = new THREE.Vector3();

export class Boss extends Giant {
  constructor(ctx) {
    super(ctx, KING);
    this.radius = 1.6; this.lightPower = 55;
  }

  reset(spawn) {
    super.reset(spawn);
    // what a cutscene may have left: his roses follow the night again, and the ending's white fall is over
    const look = this.char.model.userData && this.char.model.userData.look; if (look) look.gold = undefined;
    const petals = this.ctx.candles; if (petals && 'snow' in petals) petals.snow = 0;
  }

  // ---- the little code of his moves (called from king_moves.js)
  /** Thorn runners: the lines are lit on the water and turn with him. */
  runnersWarn() { this.var.loosed = false; this.fx.runnerWarn(this.var.n || 3, this._phase === 2 ? 0.25 : 0.3); }
  /** ... and when his blade strikes the water they are fixed and the briar runs out along them (once a move). */
  runnersLoose() { if (this.var.loosed) return; this.var.loosed = true; this.fx.runnerLoose({ damage: DAMAGE.runner, speed: 14 }); }

  /** The ring of roots: lit where the pilgrim stands now; the roots follow a breath later (king_fx.js keeps the time). */
  ringCast() {
    const p = this.ctx.player; if (!p.alive) return;
    this.fx.rootRing(p.pos.x, p.pos.z, { r: 3.2, delay: this._phase === 2 ? 1.0 : 1.25, damage: DAMAGE.root });
  }

  /** The petal storm: it closes on the middle of the court (drawn a little toward where he stands). */
  stormCast() {
    this.sing(1);
    this.fx.storm(clamp(this.pos.x, -4, 4), clamp(this.pos.z, -4, 4), { r0: 22, r1: 7.8, closing: 5.5, hold: 8, damage: DAMAGE.storm });
  }

  /**
   * The thorn garden: three walls. One down each side of the line from him to the pilgrim, and one across behind the
   * pilgrim: a lane with the King at its open end. They take the ground he would circle on and the ground he would
   * give; he can still roll through one.
   */
  gardenMark() {
    const p = this.ctx.player, B = this.ctx.arena.bounds, hx = (B ? B.hx : 14) - 0.6, hz = (B ? B.hz : 14) - 0.6;
    let ux = p.pos.x - this.pos.x, uz = p.pos.z - this.pos.z; const d = Math.hypot(ux, uz) || 1; ux /= d; uz /= d;
    const lx = uz, lz = -ux, W = 4.6, back = d + 5.5, from = -1.5, o = { delay: 1.15, stand: 6.5, damage: DAMAGE.garden };
    const at = (f, s, out) => { out.x = clamp(this.pos.x + ux * f + lx * s, -hx, hx); out.z = clamp(this.pos.z + uz * f + lz * s, -hz, hz); return out; };
    const a = {}, b = {};
    for (const s of [-W, W]) { at(from, s, a); at(back, s, b); this.fx.wall(a.x, a.z, b.x, b.z, o); }
    at(back, -W, a); at(back, W, b); this.fx.wall(a.x, a.z, b.x, b.z, o);
  }

  /** The mantle: he has turned once on his heel. Whoever stands within a blade's reach of his body is thrown back. */
  mantleSweep() {
    const ctx = this.ctx, p = ctx.player, R = MANTLE.radius;
    _v.set(this.pos.x, WATER_Y, this.pos.z);
    if (ctx.water) ctx.water.ripple(this.pos.x, this.pos.z, 4, 1.3);
    if (ctx.candles && ctx.candles.blow) ctx.candles.blow(this.pos.x, this.pos.z, R + 3, 2);
    ctx.bus.emit('boss-slam', { pos: _v.clone(), radius: R, power: 0.8 });
    if (p.alive && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < R) {
      _d.set(p.pos.x - this.pos.x, 0, p.pos.z - this.pos.z); if (_d.lengthSq() < 1e-6) _d.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); _d.normalize();
      ctx.combat.strike({ attacker: this, target: p, point: new THREE.Vector3(p.pos.x, 0.6, p.pos.z), dir: _d.clone(), damage: MANTLE.damage, poise: MANTLE.poise, heavy: MANTLE.heavy, unblockable: true, kind: 'mantle' });
    }
  }

  /** The uprooting: the roots gather at his feet ... */
  uprootMark() { this.fx.thornBurst(this.pos.x, this.pos.z, 2.8, 9, 1.5, 0.8); }
  /** ... throw him ... */
  leapStart() { super.leapStart(); this.fx.thornBurst(this.leapFrom.x, this.leapFrom.z, 3.3, 16, 3.3, 1.0); }
  /** ... and where his blade falls the briar bursts out of the water and a ring of water runs out from it. */
  leapRing() {
    const p = this.ctx.player, x = this.slamAt.x, z = this.slamAt.z;
    this.fx.thornBurst(x, z, 3.4, 18, 2.6, 1.3);
    const g = this.fx.ring(x, z, { speed: 12, max: 11, damage: DAMAGE.uproot, r0: 0.3, band: 0.4, quiet: 0.1, color: RED, power: 0.8, name: 'uproot' });
    if (g && p.invulnerable && Math.hypot(p.pos.x - x, p.pos.z - z) < 3.2) g.done = true;      // whoever rolled through the blade itself has earned the ring too
  }

  // ---- struck down
  /** His poise breaks: the briar that holds him up gives way with him. */
  stagger() { super.stagger(); this.fx.wither(); this.fx.thornBurst(this.pos.x, this.pos.z, 3.2, 10, 1.4, 2.2); }

  /** He is killed: what stands in the court sinks back (nothing strikes again), and he goes down on his knees. */
  die(hit) {
    this.fx.soft = true; super.die(hit); this.fx.soft = false;
    const c = this.char;
    if (c.has && c.has('death_knees2')) { this.struckAt = 0; c.play('death_knees2', { fade: 0.3, force: true }); }
  }
}
