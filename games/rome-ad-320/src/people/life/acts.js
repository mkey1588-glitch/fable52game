// What the figures of the street do with their bodies. The actions library (src/people/acts: play(g, name, opts))
// is used when it is there and knows the name; otherwise the plain poses of poses.js / poses2.js, which are driven
// the same way: c.update(dt, ctx) each frame, c.stop(), c.done, c.cue, c.grips.
import { pose } from './poses.js';
import './poses2.js';

let LIB = null;
export const loaded = import('../acts/index.js').then((m) => { if (m && typeof m.play === 'function') LIB = m; }).catch(() => {});
export function useLibrary(m) { LIB = m; }                // a lab scene can hand in a library of its own
// Names used by street life -> the names the library is asked for, in order. The crafts ('hammer', 'knead' ...) and
// plain gestures ('talk', 'pray', 'give' ...) go by their own names; the short names of this module for ways of
// carrying and standing are never tried as they are, since they could mean something else there.
const ALIAS = { shoulder: ['carry-shoulder'], head: ['carry-head'], crook: ['carry-arm'], hand: ['carry-hand'], handL: ['carry-hand-left'], both: ['carry-front'], back: ['carry-back'],
  hip: ['carry-hip'], over: ['cover-head'], lead: ['lead-rope', 'lead'], staff: ['walk-stick', 'stick'], rest: ['sit-idle'], arms: ['arms-folded', 'fold-arms'], hips: ['hands-on-hips', 'hands-hips'], lean: ['lean-sill'], call: ['hawk', 'call'],
  setdown: ['set-down', 'setdown'], lift: ['pick-up', 'lift'], nuts: ['play-nuts', 'nuts', 'knucklebones'], tally: ['count-coins', 'count'], drunk: ['walk-drunk'], point: ['point'] };
let warned = false;

// Start an action on a Gait. Returns a controller or null (no such action anywhere: the figure just stands).
export function act(g, name, opts) {
  if (LIB && LIB.ACTS) {
    const al = ALIAS[name]; let n = !al && LIB.ACTS[name] ? name : null; if (al) for (const a of al) if (LIB.ACTS[a]) { n = a; break; }
    if (n) try { const c = LIB.play(g, n, opts); if (c) { c.name = name; if (!c.layer) c.layer = LIB.ACTS[n].layer || 'full'; return c; } } catch (e) { if (!warned) { warned = true; console.warn('action ' + n + ' failed', e); } }
  }
  const c = pose(g, name, opts); if (c) c.name = name; return c;
}
// The tool an action wants in the right hand (the library says c.tool, or the craft implies it).
const TOOL = { hammer: 'hammer', carve: 'hammer', cut: 'knife', shave: 'knife', sweep: 'broom' };
export const toolOf = (c) => (c ? c.tool || TOOL[c.name] || null : null);
