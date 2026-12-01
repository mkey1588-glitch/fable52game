// Registry of the props library: def() adds a builder to PROPS and its record to INFO.
import { hashStr } from '../core/util.js';
import { SIZES } from './sizes.js';
import { lodOf } from './lib.js';
import { resetGrain } from './turn.js';

export const PROPS = {}, INFO = {};
// A def function for one category. build(g, o, L) draws the object; L is the level of detail (0, 1 or 2).
// info: { grip, carry, mass, parts, at } - see index.js for the meaning of the fields.
export const category = (cat) => (name, info, build) => {
  const seed = hashStr(name);
  PROPS[name] = (g, o = {}) => {
    const ao = g.aoV, flex = g.flexV, depth = g.stack.length;
    resetGrain(seed + (o.seed | 0) * 13); build(g, o, lodOf(o));
    while (g.stack.length > depth) g.pop();
    g.aoV = ao; g.flexV = flex; return g;
  };
  INFO[name] = { size: SIZES[name] || [0, 0, 0], grip: [], carry: 'hand', mass: 1, parts: {}, cat, ...info };
};
// Draw every part of a composite prop in its rest place.
export function assemble(g, name, o) {
  const parts = INFO[name].parts;
  for (const k in parts) { const p = parts[k]; g.push().translate(p.at[0], p.at[1], p.at[2]); if (p.rotY) g.rotY(p.rotY); PROPS[p.prop](g, p.opts ? { ...o, ...p.opts } : o); g.pop(); }
  return g;
}
// Draw one part of a composite prop with its pivot at the origin of the current frame: build it into a Geo of
// its own, make a mesh, put the mesh at INFO[name].parts[key].pivot and turn it about .axis.
export function part(g, name, key, o) {
  const p = INFO[name].parts[key], v = p.pivot || p.at;
  g.push().translate(p.at[0] - v[0], p.at[1] - v[1], p.at[2] - v[2]); if (p.rotY) g.rotY(p.rotY);
  PROPS[p.prop](g, p.opts ? { ...o, ...p.opts } : o); g.pop(); return g;
}
