// Registry of figure parts. A part is one skinned mesh: a piece of the body, a garment, hair, headgear, gear.
// A figure's outfit is a list of part names; garments hide the body regions they cover. Pure (no three.js).
//
// definePart(name, {
//   slot:   'body' | 'hair' | 'garment' | 'over' (cloak, mantle) | 'head' (hat, hood, helmet) | 'feet' | 'gear',
//   region: for body parts and hair, which region this is: 'head' | 'neck' | 'chest' | 'belly' | 'hips' | 'uarms' |
//           'farms' | 'hands' | 'thighs' | 'knees' | 'shins' | 'feet' | 'hair' | 'beard',
//   covers: for garments, the regions they hide completely (those body parts are then not drawn at all),
//   build(lod) -> SkinGeo.finish()      lod 0 = arm's reach, 1 = medium (to ~50 m), 2 = far (to ~230 m).
//                 Levels 1 and 2 must not use the fine bones (fingers, thumbs, toes, jaw: FINE_BONES in skeleton.js).
// })
const PARTS = new Map(); const warned = new Set();
export function definePart(name, def) { PARTS.set(name, { name, slot: 'body', region: null, covers: [], ...def, cache: [] }); }
export const hasPart = (name) => PARTS.has(name);
export const partNames = () => [...PARTS.keys()];
export const partDef = (name) => PARTS.get(name);
export function partMesh(name, lod) { const p = PARTS.get(name); if (!p) throw new Error('unknown figure part ' + name); return p.cache[lod] || (p.cache[lod] = p.build(lod)); }
// Parts built elsewhere (a worker at start-up) are put into the cache, so that the first figure to need one does not
// make the visitor wait for it.
export const partBuilt = (name, lod) => { const p = PARTS.get(name); return !!(p && p.cache[lod]); };
export function installPart(name, lod, mesh) { const p = PARTS.get(name); if (p && !p.cache[lod] && mesh) p.cache[lod] = mesh; }
export function dropPart(name, lod) { const p = PARTS.get(name); if (p) p.cache[lod] = undefined; }
// The parts actually drawn for an outfit: unknown names are dropped (once warned), covered body regions removed.
export function resolveOutfit(names) {
  const covered = new Set(), out = [];
  for (const n of names) { const p = PARTS.get(n); if (!p) { if (!warned.has(n)) { warned.add(n); console.warn('figure part not defined:', n); } continue; } for (const c of p.covers) covered.add(c); }
  for (const n of names) { const p = PARTS.get(n); if (p && !(p.region && covered.has(p.region))) out.push(n); }
  return out;
}
