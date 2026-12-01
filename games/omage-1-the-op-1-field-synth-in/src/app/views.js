// Reusable views. A view is what the display shows plus how encoders / keys behave on it:
//   { draw(g, t), enc(i, ticks), encTap(i), key(id, down) -> handled?, note(index, down) -> handled?,
//     encText(i) -> optional: the parameter and value on encoder i, as words }
import { DEFS, ORDER } from '../shared/defs/index.js';
import { paramForEnc, stepParam, formatParam } from '../shared/defs/util.js';
import { SCREENS } from '../ui/screens/index.js';
import { drawGeneric } from '../ui/screens/_generic.js';

/**
 * View for one patch module of an instrument (mod: 'engine' | 'env' | 'fx' | 'lfo').
 * Encoders edit the module's def-driven parameters unless the module's screen overrides them.
 */
export function moduleView(app, inst, mod) {
  const patch = () => app.patch(inst);
  const kind = () => (mod === 'engine' ? (inst === 'drum' ? 'drum' : 'engine') : mod);
  const def = () => (mod === 'env' ? DEFS.env[inst] : DEFS[kind()][patch()[mod].type]);
  const screen = () => (mod === 'env' ? SCREENS[`env-${inst}`] : SCREENS[`${kind()}-${patch()[mod].type}`]) || null;
  const a = app.anim;
  const ctx = (t = 0) => ({
    def: def(), p: patch()[mod].params, shift: app.shift, t, tele: app.tele, inst, mod, state: app.state, app, patch: patch(),
    // animation: shared signals plus helpers (see app/anim.js)
    a, hl: a.hl, ease: (key, target, tau) => a.ease(key, target, tau), spring: (key, target, freq, damp) => a.spring(key, target, freq, damp),
  });
  return {
    inst, mod,
    /** Changes when the module shown by this view changes, so per-screen animation state is reset. */
    animKey() { return mod === 'env' ? 'env' : patch()[mod].type; },
    draw(g, t) {
      const c = ctx(t), s = screen();
      if (s && s.draw) s.draw(g, c); else drawGeneric(g, c);
      if ((mod === 'fx' || mod === 'lfo') && !patch()[mod].on) g.text('OFF', 308, 12, { size: 6, color: g.pal.slate, align: 'right' });
    },
    enc(i, ticks) {
      const s = screen(), c = ctx();
      if (s && s.enc && s.enc(i, ticks, c)) return;
      const d = c.def;
      const shifted = app.shift ? paramForEnc(d, i, true) : null;
      const p = shifted || paramForEnc(d, i, false);
      if (!p) return;
      const fine = app.shift && !shifted;
      app.setParam(inst, mod, p.id, stepParam(p, c.p[p.id], ticks, fine));
    },
    encTap(i) { const s = screen(); if (s && s.encTap) s.encTap(i, ctx()); },
    encText(i) {
      const d = def(), p = (app.shift && paramForEnc(d, i, true)) || paramForEnc(d, i, false);
      return p ? `${p.label || p.id} ${formatParam(p, patch()[mod].params[p.id])}`.toLowerCase() : '';
    },
    key(id, down) { const s = screen(); return !!(s && s.key && s.key(id, down, ctx())); },
    note(index, down) { const s = screen(); return !!(s && s.note && s.note(index, down, ctx())); },
  };
}

/**
 * Scrolling list picker (engine / effect / lfo / sequencer browsers).
 * opts: { title, items: [{id, name}], index, enc: 0 (which encoder scrolls), onPick(item), onMove(item) }
 * Blue tap (or the key that opened it, handled by the caller) confirms.
 */
export function listView(app, opts) {
  let index = Math.max(0, opts.index | 0);
  const enc = opts.enc || 0;
  return {
    list: true,
    get item() { return opts.items[index]; },
    confirm() { opts.onPick && opts.onPick(opts.items[index]); },
    draw(g) {
      const rows = 7, rowH = 18, top = 26;
      if (opts.title) g.text(opts.title, 12, 12, { size: 6, color: g.pal.slate });
      const first = Math.max(0, Math.min(opts.items.length - rows, index - 3));
      for (let r = 0; r < rows && first + r < opts.items.length; r++) {
        const it = opts.items[first + r], y = top + r * rowH, sel = first + r === index;
        if (sel) g.rect(34, y - 8, 180, 16, g.pal.darker, { fill: true, r: 2 });
        g.text(it.name, 40, y, { size: 8, color: sel ? g.pal.white : g.enc(enc) });
      }
      // scroll bar
      const h = rows * rowH, frac = opts.items.length > 1 ? index / (opts.items.length - 1) : 0;
      g.line(26, top - 8, 26, top - 8 + h, g.pal.dark);
      g.line(26, top - 8 + frac * (h - 14), 26, top - 8 + frac * (h - 14) + 14, g.enc(enc), 2);
    },
    enc(i, ticks) {
      if (i !== enc) return;
      index = Math.max(0, Math.min(opts.items.length - 1, index + ticks));
      opts.onMove && opts.onMove(opts.items[index]);
    },
    encTap(i) { if (i === enc) this.confirm(); },
  };
}

export const moduleItems = (kind) => ORDER[kind].map((id) => ({ id, name: DEFS[kind][id].name }));
