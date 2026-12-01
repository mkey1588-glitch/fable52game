// What stands on, hangs from and lies in front of a street facade at arm's reach, and the furniture of the
// street itself. Pure; runs in workers. (Owner: street furniture.) Contexts: docs/V2_FABRIC.md.
//   shopFront(ctx)   one shop cell: awning, name board and signs, goods set out, shutter boards (night)   furn_shop.js
//   doorFront(ctx)   one street-door cell: door fittings, step, lamp, bench, things left by the door      furn_door.js
//   edgeClose(ctx)   once per street front after its cells: balcony clutter, washing, notices, shrines    furn_edge.js
//   courtFront(ctx)  the entrance front of a courtyard house or warehouse                                 furn_court.js
//   cellStreet(ctx)  once per 40 m cell, in world coordinates: fountains, shrines, carts, refuse          furn_street.js
// ctx.g = always shown (casts shadows); ctx.gd = only by day; ctx.gn = only at night; ctx.gi = interiors.
// Lamp flames listed in out.fx carry night: true when they burn only after dusk.
export { shopFront } from './furn_shop.js';
export { doorFront } from './furn_door.js';
export { edgeClose } from './furn_edge.js';
export { courtFront } from './furn_court.js';
export { cellStreet } from './furn_street.js';
