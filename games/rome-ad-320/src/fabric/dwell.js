// The insides of dwellings and warehouses at arm's reach: floors, stairs and rooms of the insulae, the rooms
// round the court of a house, the store-rooms of a horreum. Pure; runs in workers. (Owner: dwellings.)
// Contexts: docs/V2_FABRIC.md. World coordinates (no facade frame). Interiors go to ctx.gi.
//   insulaInside(ctx)  one insula or workshop lot: { lot, base, gH, sH, st, g1, top, style, ... }
//   courtInside(ctx)   one domus or horreum lot: { lot, base, top, ent (street entrance), inner (court polygon), eave, ... }
// The parts live in ./dwell/:
//   insulae   layout.js (strips of rooms behind the street walls, stair shafts, core), floors.js, stairs.js,
//             storey.js + shell.js (rooms and their walls), ground.js, deco.js + rooms_*.js (furnishing)
//   houses    court.js (plan of the ring; shared with the street-level tile through courtnear.js, which cuts
//             the doors on the court), domus.js, domus_rooms.js, domus_court.js
//   horrea    horreum.js, horreum_court.js
//   shared    geom.js, draw.js, furn_*.js (the pieces), glow.js (lamplight after dusk)
import { upperCell, cellHash } from './common.js';
import { layoutInsula } from './dwell/layout.js';
import { floors } from './dwell/floors.js';
import { stairShaft } from './dwell/stairs.js';
import { storeyInfo, frontRooms, coreRooms } from './dwell/storey.js';
import { roomShell, finishOf, mortarFloor } from './dwell/shell.js';
import { furnishFront } from './dwell/rooms_a.js';
import { furnishBack, passage } from './dwell/rooms_b.js';
import { groundFloor } from './dwell/ground.js';
import { courtPlan } from './dwell/court.js';
import { domusRooms, domusShell } from './dwell/domus.js';
import { domusFurnish } from './dwell/domus_rooms.js';
import { domusCourt } from './dwell/domus_court.js';
import { horreumInside } from './dwell/horreum.js';

// Vertices one lot may spend on its inside: about 8,000 on average over the city, never more than 20,000.
const budgetOf = (lot) => Math.min(18800, 1200 + lot.area * (9 + 10 * (lot.storeys - 1)));

export function insulaInside(ctx) {
  // Floors, stairs and the ground storey go to ctx.gi; the rooms of the storeys above to ctx.gu when the caller gives
  // one (they are then shown only near the visitor), otherwise to ctx.gi as well.
  const g0 = ctx.gi, g = ctx.gu || g0, lot = ctx.lot, L = layoutInsula(lot), start = g0.nv + (ctx.gu ? g.nv : 0) + ctx.gn.nv, B = budgetOf(lot), used = () => g0.nv + (ctx.gu ? g.nv : 0) + ctx.gn.nv - start;
  floors(g0, L);
  for (const t of L.tubes) stairShaft(g0, L, t);
  groundFloor(ctx, L, Math.min(1300, B * 0.14));
  if (ctx.gu) ctx = { ...ctx, gi: g };
  const storeys = [];
  for (let s = 1; s < lot.storeys; s++) {
    const I = storeyInfo(L, s), front = [], doors = [];
    for (const e of L.edges) for (const room of frontRooms(L, e, I)) { room.fin = finishOf(room); roomShell(g, L, room, room.fin, ctx); if (room.fin.good) mortarFloor(g, room); front.push(room); if (e === L.P) for (const d of room.doors.B) doors.push([d.a, d.b]); }
    const back = used() < B * 0.6 ? coreRooms(L, I) : [];
    for (const room of back) { room.fin = finishOf(room); roomShell(g, L, room, room.fin); if (room.band === 0) for (const d of room.doors.F) doors.push([d.a, d.b]); }
    storeys.push({ I, front, back, doors });
  }
  // furnish with what is left of the budget: the rooms behind the windows first, in proportion to their standing
  let need = 0; for (const S of storeys) { for (const r of S.front) need += 150 + 450 * r.rank; need += S.back.length * 140 + 160; }
  const k = Math.min(1, Math.max(0, B - used()) / Math.max(1, need));
  for (const S of storeys) for (const r of S.front) furnishFront(ctx, L, r, r.fin, (150 + 450 * r.rank) * k);
  for (const S of storeys) { passage(ctx, L, S.I, S.doors, 160 * k); for (const r of S.back) if (k > 0.35) furnishBack(ctx, L, r, r.fin, 140 * k); }
  // people out on the balcony, at the rail, where a first-floor window stands open behind them
  if (ctx.style && ctx.style.balcony && lot.storeys > 1) for (const e of L.street) {
    if (lot.edge[e.k] > 2 || e.len <= 4) continue;
    for (let c = 0; c < e.n; c++) {
      const bay = e.B.u0 + (e.n - 1 - c), u = upperCell(bay, 1), x = (c + 0.5) * e.w; if (!u || u.shut || cellHash(bay, 21) > 0.4 || x < 0.9 || x > e.len - 0.9) continue;
      const w = e.F.W(x + (cellHash(bay, 22) - 0.5) * 0.8, -0.58);
      ctx.out.spots.push({ t: 'balcony', x: w[0], y: ctx.g1 + 0.02, z: w[1], yaw: e.F.yawOut, id: 0x40000000 + lot.id * 1024 + (L.nspot++ & 1023) });
    }
  }
  g.ao(1); g0.ao(1);
}

export function courtInside(ctx) {
  const lot = ctx.lot, plan = ctx.inner ? courtPlan(lot) : null; if (!plan) return;
  Object.assign(plan, { nspot: 0, nfx: 0, nlamp: 0, nscrub: 0 });
  if (lot.kind === 'domus') { const rooms = domusRooms(plan); domusShell(ctx, plan, rooms); domusFurnish(ctx, plan, rooms); domusCourt(ctx, plan, rooms); }
  else horreumInside(ctx, plan);
  ctx.gi.ao(1);
}
