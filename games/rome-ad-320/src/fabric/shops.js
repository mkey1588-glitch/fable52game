// What is inside a shop: the room behind the opening, fitted out for its trade. Pure; runs in workers.
// (Owner: shops and workshops.) Called by close.js once per shop cell with the context described in
// docs/V2_FABRIC.md. The room goes to ctx.gi, goods standing outside by day to ctx.gd, lit flames to ctx.gn.
// The parts live in ./shops/: fit.js (which room gets which ground), frame.js (room coordinates, mirroring,
// spots), shell.js ... shell4.js (walls, floor, loft, door, shrine, lamp, odds and ends), counter.js, prim.js
// and props_*.js (shapes and furniture), trades.js and t_*.js (the trades).
import { fitRoom } from './shops/fit.js';
import { Room } from './shops/frame.js';
import { finishes, shell, along } from './shops/shell.js';
import { planLoft, loft } from './shops/shell2.js';
import { backDoor, shrine, lamp, blocked } from './shops/shell3.js';
import { extras } from './shops/shell4.js';
import { TRADES } from './shops/trades.js';

// Where things stand in the opening of a shop cell, for whoever furnishes the pavement in front (same ctx as
// shopRoom; draws nothing). In the facade frame: { blind (no room: the opening is walled up or boarded),
// counter: [x0, x1] | null, top (height of the counter top above ctx.base), entry (x of the middle of the way in) }.
// Goods I set out by day stand against the wall within 0.55 of it: on the pier beside the way in, and before the counter.
export function shopLayout(ctx) {
  const fit = ctx.fit || fitRoom(ctx); if (fit.blind || fit.d < 1.2) return { blind: true, counter: null, top: 0, entry: (ctx.x0 + ctx.x1) / 2 };
  const R = new Room(ctx, fit), make = TRADES[ctx.trade] || TRADES.store, P = make.plan ? make.plan(R) : null;
  return { blind: false, counter: P ? [R.fx_(R.sx > 0 ? P.x0 : P.x1), R.fx_(R.sx > 0 ? P.x1 : P.x0)] : null, top: P ? P.top : 0, entry: R.fx_(R.entry || 0) };
}

// ctx.fit (tests only): { d, lo, hi, blind, cut } instead of asking the lot.
export function shopRoom(ctx) {
  const fit = ctx.fit || fitRoom(ctx);
  if (fit.blind || fit.d < 1.2) { blocked(ctx); return; }
  const R = new Room(ctx, fit), make = TRADES[ctx.trade] || TRADES.store;
  R.begin();
  finishes(R); planLoft(R);
  const plan = make.plan ? make.plan(R) : null;                    // where the counter stands decides where feet wear the floor
  shell(R); loft(R); backDoor(R);
  make.build(R, plan); extras(R, plan);
  if (!R.hasShrine && R.h(10) < (R.late || R.trade === 'home' ? 0.85 : 0.5)) { const W = R.walls.right; if (W.len - R.px0 > 1.0) shrine(R, 'right', along(R, 'right', Math.min(W.len - 0.4, R.px0 + 0.55)), 1.55); }
  if (!R.hasLamp) lamp(R, R.xl * 0.2, R.zf - Math.min(1.3, R.d * 0.4));
  R.end();
}
