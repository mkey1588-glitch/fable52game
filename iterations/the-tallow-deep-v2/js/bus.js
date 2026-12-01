/* =====================================================================
   THE TALLOW DEEP V3 — EVENT BUS & SHARED SERVICE CONTAINER (Layer 0)
   Breaks all circular ESM imports by hosting the world state G, a tiny
   typed EventBus, and a late-bound Service Registry (Svc) populated by
   the composition root (main.js) at boot. 100% Node-safe (zero DOM).
   ===================================================================== */

export const G = {
  L: null, P: null, run: null, t: 0, ft: 0,
  enemies: [], ents: [], parts: [], projs: [], areas: [], dynLights: [], decals: [], phantoms: [],
  noiseQ: [], decalMesh: null, decalDirty: false, target: null, stamp: 1, boss: null, hunter: null, flash: null
};

export const Svc = {
  Game: null,
  UI: null,
  Sfx: null,
  Meta: null,
  R: null,
};

const _listeners = new Map();

export const Bus = {
  on(event, fn) {
    let set = _listeners.get(event);
    if (!set) { set = new Set(); _listeners.set(event, set); }
    set.add(fn);
    return () => set.delete(fn);
  },
  off(event, fn) {
    const set = _listeners.get(event);
    if (set) set.delete(fn);
  },
  emit(event, payload) {
    const set = _listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      try { fn(payload); } catch (err) { console.error('[Bus]', event, err); }
    }
  },
  clear() { _listeners.clear(); }
};
