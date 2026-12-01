// Synth and drum modes share this logic: T1 engine, T2 envelope, T3 fx, T4 lfo; keys 1-8 are sound slots.
import { moduleView, listView, moduleItems } from '../views.js';

const MODS = ['engine', 'env', 'fx', 'lfo'];

export function instrumentMode(inst) {
  const views = {};
  const kindOf = (mod) => (mod === 'engine' ? (inst === 'drum' ? 'drum' : 'engine') : mod);
  return {
    id: inst,
    view(app) {
      const mod = MODS[app.state.page[inst]];
      return (views[mod] = views[mod] || moduleView(app, inst, mod));
    },
    key(app, id, down) {
      if (!down) return false;
      const m = /^t([1-4])$/.exec(id);
      if (m) {
        const page = +m[1] - 1, mod = MODS[page];
        if (app.shift && mod !== 'env') { this.browse(app, mod); return true; }
        if (app.state.page[inst] === page && !app.overlay && (mod === 'fx' || mod === 'lfo')) {
          const p = app.patch(inst); app.setModuleOn(inst, mod, !p[mod].on); // pressing again toggles the module
        }
        app.state.page[inst] = page; app.closeOverlay(); app.store.touch();
        return true;
      }
      const s = /^s([1-8])$/.exec(id);
      if (s) { app.selectSlot(inst, +s[1] - 1); return true; }
      // octave shift is for the synth: the drum keys are fixed sounds
      if (inst === 'synth' && (id === 'left' || id === 'right')) { app.shiftOctave(inst, id === 'left' ? -1 : 1); return true; }
      return false;
    },
    /** shift + T1 / T3 / T4: pick the module type. */
    browse(app, mod) {
      const kind = kindOf(mod), items = moduleItems(kind), cur = app.patch(inst)[mod].type;
      const v = listView(app, {
        title: mod === 'engine' ? 'SYNTHESIS' : mod.toUpperCase(), items, index: items.findIndex((x) => x.id === cur),
        onPick: (it) => { app.setModuleType(inst, mod, it.id); app.state.page[inst] = MODS.indexOf(mod); app.closeOverlay(); },
      });
      v.key = (id, down) => { if (down && id === 't' + (MODS.indexOf(mod) + 1)) { v.confirm(); return true; } return false; };
      app.openOverlay(v);
    },
  };
}
