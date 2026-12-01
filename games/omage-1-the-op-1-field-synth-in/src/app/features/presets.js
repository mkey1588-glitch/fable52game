// Sound slots: preset browser (shift + 1-8), snapshots (hold 1-8 for two seconds), user folders,
// randomize (shift + drop), revert (shift + synth / drum) and the first-boot slot selection.
//
// State (all optional in older saves, defaulted on read):
//   state.user = { snapshots: [{name, kind, at, patch}],        kind: 'synth' | 'drum'
//                  folders:   {NAME: [{name, kind, at, patch}]}, user folders (shared by synth and drum)
//                  source:    {synth: [8 patches], drum: [8 patches]} }  what revert goes back to
//   state.factoryVersion      set once the factory slots have been built
// API: app.presets = { open(inst, slot), close(confirm), snapshot(inst, slot), randomize(inst),
//                      revert(inst), factorySlots(kind), session }
import { NUM_SLOTS } from '../../shared/constants.js';
import { DEFS, ORDER } from '../../shared/defs/index.js';
import { defaults, paramRange } from '../../shared/defs/util.js';
import { defaultPatch, patchFromPreset, sanitizePatch } from '../../shared/patch.js';

const KINDS = ['synth', 'drum'];
const HOLD_MS = 2000, POPUP_MS = 1400;
const NAME_MAX = 13, MAX_ITEMS = 99, MAX_FOLDERS = 24;
const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';
// keys that leave the browser (the previous sound comes back) and then do their normal job
const LEAVE = new Set(['synth', 'drum', 'tape', 'mixer', 'help', 'tempo', 'seq', 'mic', 'com', 't1', 't3']);

// browser geometry (logical 320 x 160)
const ROWS = 9, ROW_H = 14.5, ROW_Y = 15.5, SIZE = 10.5, BAR_H = 12.8;
const COL = [{ x: 79, barX: 73, barW: 109, rail: 185 }, { x: 200.5, barX: 198, barW: 106, rail: 308.5 }];
const RAIL_Y = 9, RAIL_H = 128;

const clone = (o) => JSON.parse(JSON.stringify(o));
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const ekOf = (inst) => (inst === 'drum' ? 'drum' : 'engine');
const upper = (s) => String(s === undefined || s === null ? '' : s).toUpperCase();
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${pad(d.getFullYear() % 100)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function unique(base, taken) {
  const set = new Set(taken.map(upper));
  if (!set.has(base)) return base;
  for (let n = 2; ; n++) {
    const s = `${base.slice(0, NAME_MAX - 1 - String(n).length).trim()} ${n}`;
    if (!set.has(s)) return s;
  }
}

// First-boot sounds per slot: [engine, preset index | 'fx' (the first preset that brings an effect)].
const FACTORY = {
  synth: [['cluster', 0], ['fm', 0], ['string', 'fx'], ['dimension', 0], ['digital', 'fx'], ['dsynth', 0], ['sampler', 0], ['voltage', 'fx']],
  drum: [['sampler', 0], ['dbox', 0], ['sampler', 1], ['dbox', 1], ['sampler', 2], ['dbox', 2], ['sampler', 3], ['dbox', 3]],
};

export function factorySlots(kind) {
  const ek = ekOf(kind), order = ORDER[ek], out = [];
  for (let i = 0; i < NUM_SLOTS; i++) {
    const [id, want] = FACTORY[kind][i % FACTORY[kind].length];
    const type = DEFS[ek][id] ? id : order[i % order.length], ps = DEFS[ek][type].presets || [];
    const preset = ps.length ? (want === 'fx' && ps.find((p) => p.fx)) || ps[(want | 0) % ps.length] : null;
    out.push(preset ? patchFromPreset(kind, type, preset) : defaultPatch(kind, type));
  }
  return out;
}

// ───────────── randomize ─────────────

function snap(p, v) {
  const [lo, hi] = paramRange(p), st = p.step || 1;
  return +clamp(lo + Math.round((v - lo) / st) * st, lo, hi).toFixed(4);
}

/** New engine values in the neighbourhood of the current sound and two of the engine's presets. */
function randomEngine(def, cur, gentle) {
  const pool = (def.presets || []).map((p) => p.params).filter(Boolean);
  const a = pool.length ? pick(pool) : {}, b = pool.length ? pick(pool) : {};
  const out = { ...cur };
  for (const p of def.params) {
    const [lo, hi] = paramRange(p), span = hi - lo;
    const c = typeof cur[p.id] === 'number' ? cur[p.id] : (p.def ?? lo);
    const va = typeof a[p.id] === 'number' ? a[p.id] : c, vb = typeof b[p.id] === 'number' ? b[p.id] : c;
    if (p.options || span <= 12) {
      // switches and short ranges change the character abruptly: move them only now and then
      if (gentle || Math.random() > 0.35) continue;
      out[p.id] = snap(p, p.options ? pick([va, vb, Math.floor(rnd(lo, hi + 1))]) : c + pick([-1, 1]));
    } else if (gentle) {
      out[p.id] = snap(p, c + rnd(-0.08, 0.08) * span);
    } else {
      const mn = Math.max(lo + 0.04 * span, Math.min(c, va, vb) - 0.25 * span);
      const mx = Math.min(hi - 0.04 * span, Math.max(c, va, vb) + 0.25 * span);
      out[p.id] = snap(p, mn < mx ? rnd(mn, mx) : c);
    }
  }
  return out;
}

/** Effect / lfo settings around the module's defaults, away from the extremes. */
function randomModule(kind, type) {
  const def = DEFS[kind][type], out = defaults(def);
  for (const p of def.params) {
    const [lo, hi] = paramRange(p), span = hi - lo;
    if (p.options) { if (Math.random() < 0.3) out[p.id] = snap(p, Math.floor(rnd(lo, hi + 1))); continue; }
    if (span <= 12) continue;
    let bot = 0.05, top = 0.8;
    if (/feed|fb|reso|drive|gain|dist/i.test(p.id)) top = 0.65;
    if (/mix|level|wet|amount|depth|blend/i.test(p.id)) { bot = 0.2; top = 0.62; }
    out[p.id] = snap(p, clamp(out[p.id] + rnd(-0.28, 0.28) * span, lo + bot * span, lo + top * span));
  }
  return out;
}

export function install(app) {
  let session = null;   // the open browser
  let hold = null;      // sound key being held: {id, timer}
  let popup = null;     // SAVING popup: {inst, slot, until}
  let clip = null;      // lifted preset: {kind, name, patch}

  // ───────────── state ─────────────
  let named = null;     // the library whose names were checked

  /** Names from a saved state or a backup file can be anything: bring them to what the name editor makes. */
  function cleanNames(u) {
    const fix = (it) => { if (it && typeof it === 'object' && (typeof it.name !== 'string' || it.name.length > NAME_MAX)) it.name = upper(it.name).slice(0, NAME_MAX).trim(); };
    u.snapshots.forEach(fix);
    const ids = Object.keys(u.folders);
    for (const id of ids) if (Array.isArray(u.folders[id])) u.folders[id].forEach(fix);
    if (!ids.some((id) => id.length > NAME_MAX)) return;
    const out = {};
    for (const id of ids) out[id.length > NAME_MAX ? unique(upper(id).slice(0, NAME_MAX).trim(), [...ids, ...Object.keys(out)]) : id] = u.folders[id];
    u.folders = out;
  }

  function ensure() {
    const s = app.state;
    if (!s.user || typeof s.user !== 'object') s.user = {};
    const u = s.user;
    if (!Array.isArray(u.snapshots)) u.snapshots = [];
    if (!u.folders || typeof u.folders !== 'object' || Array.isArray(u.folders)) u.folders = { USER: [] };
    if (!u.source || typeof u.source !== 'object') u.source = {};
    if (named !== u) { named = u; cleanNames(u); }
    let rebuilt = false;
    if (!s.factoryVersion) {
      for (const k of KINDS) { s[k] = s[k] || { slot: 0 }; s[k].slots = factorySlots(k); }
      u.source = {}; s.factoryVersion = 1; rebuilt = true;
    }
    for (const k of KINDS) {
      if (!Array.isArray(u.source[k])) u.source[k] = [];
      for (let i = 0; i < NUM_SLOTS; i++) if (!u.source[k][i]) u.source[k][i] = clone(s[k].slots[i]);
    }
    if (rebuilt) {
      if (app.audio && app.audio.ready) for (const k of KINDS) app.sendPatch(k);
      app.store.touch();
    }
    return u;
  }

  function putPatch(inst, slot, patch) {
    const s = app.state[inst];
    s.slots[slot] = patch;
    if (s.slot === slot) app.sendPatch(inst); else app.store.touch();
  }

  // ───────────── library ─────────────

  function folderList(inst) {
    const u = ensure(), ek = ekOf(inst);
    const list = ORDER[ek].map((id) => ({ type: 'engine', id, name: upper(DEFS[ek][id].name || id) }));
    list.push({ type: 'snapshot', id: '', name: 'SNAPSHOT' });
    for (const id of Object.keys(u.folders)) if (Array.isArray(u.folders[id])) list.push({ type: 'user', id, name: upper(id) });
    return list.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  }

  const storeOf = (f) => (f.type === 'snapshot' ? ensure().snapshots : f.type === 'user' ? ensure().folders[f.id] || [] : null);

  function itemList(inst, f) {
    if (!f) return [];
    if (f.type === 'engine') {
      const ps = DEFS[ekOf(inst)][f.id].presets || [];
      return ps.length ? ps.map((preset) => ({ name: upper(preset.name || 'INIT'), preset })) : [{ name: 'INIT', preset: null }];
    }
    const out = [];
    for (const it of storeOf(f)) if (it && it.kind === inst && it.patch) out.push({ name: upper(it.name), item: it });
    return f.type === 'snapshot' ? out.reverse() : out;   // newest snapshot first
  }

  function buildPatch(inst, f, it) {
    if (it.item) { const p = sanitizePatch(inst, it.item.patch); p.name = it.item.name; return p; }
    return it.preset ? patchFromPreset(inst, f.id, it.preset) : defaultPatch(inst, f.id);
  }

  // ───────────── browser ─────────────

  function scroll(b) {
    const fit = (top, i, n) => clamp(i < top ? i : i > top + ROWS - 1 ? i - ROWS + 1 : top, 0, Math.max(0, n - ROWS));
    b.ftop = fit(b.ftop, b.fi, b.list.length);
    b.ptop = fit(b.ptop, b.pi, b.items.length);
  }

  /** Load the highlighted preset into the slot (or the previous sound when the folder is empty). */
  function audition(b, force) {
    const it = b.items[b.pi];
    if (!it) { if (b.dirty) { putPatch(b.inst, b.slot, b.orig); b.dirty = false; b.heard = null; } return; }
    const key = it.item || it.preset || b.list[b.fi].id;
    if (!force && b.dirty && b.heard === key) return;
    b.put = buildPatch(b.inst, b.list[b.fi], it);
    putPatch(b.inst, b.slot, b.put);
    b.dirty = true; b.heard = key;
  }

  /** Rebuild the lists after the library changed; folder = {type, id} to move the selection there. */
  function refresh(b, folder, pi, force) {
    const f = folder || b.list[b.fi];
    b.list = folderList(b.inst);
    const fi = f ? b.list.findIndex((x) => x.type === f.type && x.id === f.id) : -1;
    if (fi < 0 || fi !== b.fi) { b.ptop = 0; if (pi === undefined) pi = 0; }
    b.fi = fi >= 0 ? fi : clamp(b.fi, 0, b.list.length - 1);
    b.items = itemList(b.inst, b.list[b.fi]);
    b.pi = clamp(pi === undefined ? b.pi : pi, 0, Math.max(0, b.items.length - 1));
    scroll(b); audition(b, force); app.store.touch();
  }

  function open(inst, slot) {
    ensure(); clearHold();
    if (session) close(false);
    if (app.state.mode !== inst) app.setMode(inst);
    if (app.state[inst].slot !== slot) app.selectSlot(inst, slot);
    const b = { inst, slot, orig: app.patch(inst), dirty: false, heard: null, list: folderList(inst), items: [], fi: 0, pi: 0, ftop: 0, ptop: 0, focus: 'preset', edit: null, armed: null };
    // start on the sound the slot holds
    const name = upper(b.orig.name), type = b.orig.engine.type;
    let fi = b.list.findIndex((f) => f.type === 'engine' && f.id === type);
    let pi = fi >= 0 ? itemList(inst, b.list[fi]).findIndex((it) => it.name === name) : -1;
    for (let i = 0; i < b.list.length && pi < 0; i++) {
      if (b.list[i].type === 'engine') continue;
      const j = itemList(inst, b.list[i]).findIndex((it) => it.name === name && it.item.patch.engine && it.item.patch.engine.type === type);
      if (j >= 0) { fi = i; pi = j; }
    }
    b.fi = Math.max(0, fi); b.items = itemList(inst, b.list[b.fi]); b.pi = Math.max(0, pi);
    scroll(b);
    session = b; app.openOverlay(view);
    return b;
  }

  /** confirm: keep the auditioned preset (it becomes the slot's source); otherwise the previous sound returns. */
  function close(confirm) {
    const b = session;
    if (!b) return;
    session = null;
    if (b.dirty) {
      if (confirm) { ensure().source[b.inst][b.slot] = clone(app.state[b.inst].slots[b.slot]); app.state.page[b.inst] = 0; }
      else if (app.state[b.inst].slots[b.slot] === b.put) putPatch(b.inst, b.slot, b.orig);
    }
    if (app.overlay === view) app.closeOverlay();
    app.store.touch();
  }

  /** What T2 / T4 act on: the highlighted user preset or user folder, by the column used last. */
  function target(b) {
    const f = b.list[b.fi], it = b.items[b.pi];
    const preset = it && it.item ? { kind: 'preset', f, it } : null;
    const folder = f && f.type === 'user' ? { kind: 'folder', f } : null;
    return b.focus === 'folder' ? folder || preset : preset || folder;
  }

  function newFolder(b) {
    const u = ensure();
    if (Object.keys(u.folders).length >= MAX_FOLDERS) { app.flash('FOLDERS FULL'); return; }
    const id = unique('USER', b.list.map((f) => f.name));
    u.folders[id] = [];
    b.focus = 'folder';
    refresh(b, { type: 'user', id }, 0);
  }

  function lift(b) {
    const it = b.items[b.pi];
    if (!it) { app.flash('NOTHING TO LIFT'); return; }
    clip = { kind: b.inst, name: it.name, patch: buildPatch(b.inst, b.list[b.fi], it) };
    app.flash('COPIED');
  }

  function drop(b) {
    const f = b.list[b.fi];
    if (!clip || clip.kind !== b.inst) { app.flash('NOTHING TO DROP'); return; }
    if (!f || f.type === 'engine') { app.flash('FACTORY FOLDER'); return; }
    const arr = storeOf(f);
    if (arr.length >= MAX_ITEMS) { app.flash('FOLDER FULL'); return; }
    const name = unique(clip.name, arr.filter((x) => x && x.kind === b.inst).map((x) => x.name));
    arr.push({ name, kind: b.inst, at: Date.now(), patch: clone(clip.patch) });
    b.focus = 'preset';
    refresh(b, f, f.type === 'snapshot' ? 0 : MAX_ITEMS);
    app.flash('PASTED');
  }

  function remove(b) {
    const tg = target(b);
    if (!tg) { app.flash('FACTORY PRESET'); return; }
    const u = ensure();
    if (tg.kind === 'folder' && (u.folders[tg.f.id] || []).length) { app.flash('NOT EMPTY'); return; }
    const ref = tg.kind === 'folder' ? tg.f.id : tg.it.item;
    if (b.armed !== ref) { b.armed = ref; b.armedKind = tg.kind; app.flash('T4 TO DELETE', 1.4); return; }
    b.armed = null;
    if (tg.kind === 'folder') delete u.folders[tg.f.id];
    else { const arr = storeOf(tg.f), i = arr.indexOf(tg.it.item); if (i >= 0) arr.splice(i, 1); }
    refresh(b);
    app.flash('DELETED');
  }

  // on-device name entry: blue = position, ochre = letter, T2 / encoder tap = done, T4 = erase
  function startRename(b) {
    const tg = target(b);
    if (!tg) { app.flash('FACTORY PRESET'); return; }
    b.edit = { tg, text: (tg.kind === 'folder' ? tg.f.name : tg.it.name).slice(0, NAME_MAX), pos: 0 };
  }

  function editEnc(b, i, ticks) {
    const e = b.edit;
    if (i === 0) e.pos = clamp(e.pos + ticks, 0, Math.min(e.text.length, NAME_MAX - 1));
    else if (i === 1) {
      const cur = CHARS.indexOf(e.pos < e.text.length ? e.text[e.pos] : ' ');
      const n = CHARS.length, ch = CHARS[((((cur < 0 ? 0 : cur) + ticks) % n) + n) % n];
      e.text = e.text.slice(0, e.pos) + ch + e.text.slice(e.pos + 1);
    }
  }

  function editErase(b) {
    const e = b.edit;
    if (!e.text.length) return;
    if (e.pos >= e.text.length) e.text = e.text.slice(0, -1);
    else e.text = e.text.slice(0, e.pos) + e.text.slice(e.pos + 1);
    e.pos = Math.min(e.pos, e.text.length);
  }

  function commitEdit(b) {
    const e = b.edit, name = e.text.replace(/\s+/g, ' ').trim();
    b.edit = null;
    if (!name) return;
    if (e.tg.kind === 'folder') {
      const old = e.tg.f.id, u = ensure();
      if (name === upper(old)) return;
      const id = unique(name, b.list.filter((f) => f !== e.tg.f).map((f) => f.name));
      u.folders[id] = u.folders[old] || [];
      delete u.folders[old];
      refresh(b, { type: 'user', id }, b.pi);
    } else {
      const item = e.tg.it.item;
      if (name === upper(item.name)) return;
      item.name = unique(name, storeOf(e.tg.f).filter((x) => x && x !== item && x.kind === b.inst).map((x) => x.name));
      refresh(b, undefined, undefined, true);
    }
  }

  // ───────────── browser drawing ─────────────

  function label(g, str, x, y, maxW, color) {
    if (str.length > 3 * NAME_MAX) str = str.slice(0, 3 * NAME_MAX);   // far more than fits: not worth measuring
    let size = SIZE, w = g.textWidth(str, size);
    if (w > maxW) { size = Math.max(7.5, (size * maxW) / w); w = g.textWidth(str, size); }
    while (w > maxW && str.length > 2) { str = str.slice(0, -2) + '…'; w = g.textWidth(str, size); }
    g.text(str, x, y, { size, color });
  }

  function column(g, c, rows, sel, top, color, bar, focus) {
    for (let r = 0; r < ROWS && top + r < rows.length; r++) {
      const i = top + r, y = ROW_Y + r * ROW_H, on = i === sel;
      if (on) {
        g.rect(c.barX, y - BAR_H / 2, c.barW, BAR_H, bar, { fill: true });
        if (focus) g.poly([c.barX - 5.5, y - 3, c.barX - 2, y, c.barX - 5.5, y + 3], color, { fill: true, closed: true });
      }
      label(g, rows[i].name, c.x, y, c.barX + c.barW - c.x - 3, on ? g.pal.white : color);
    }
  }

  function rail(g, x, n, top, track, thumb) {
    g.line(x, RAIL_Y, x, RAIL_Y + RAIL_H, track, 1);
    const len = RAIL_H * Math.min(1, ROWS / Math.max(1, n)), off = (RAIL_H * top) / Math.max(1, n);
    g.line(x, RAIL_Y + off, x, RAIL_Y + off + len, thumb, 1);
  }

  function drawEdit(g, e) {
    const w = 204, h = 70, x0 = 160 - w / 2, y0 = 45, cell = 14, sx = 160 - (NAME_MAX * cell) / 2, y = y0 + 34;
    g.rect(x0, y0, w, h, '#000', { fill: true, r: 5 });
    g.rect(x0, y0, w, h, g.pal.slate, { r: 5 });
    g.text(e.tg.kind === 'folder' ? 'RENAME FOLDER' : 'RENAME PRESET', 160, y0 + 11, { size: 6, color: g.pal.slate, align: 'center' });
    for (let i = 0; i < NAME_MAX; i++) {
      const cx = sx + (i + 0.5) * cell, cur = i === e.pos;
      g.line(cx - 4.5, y + 10, cx + 4.5, y + 10, cur ? g.enc(0, 'encBright') : g.pal.dark, cur ? 1.6 : 1);
      if (i < e.text.length && e.text[i] !== ' ') g.text(e.text[i], cx, y, { size: 11, align: 'center', color: cur ? g.enc(1, 'encBright') : g.pal.white });
    }
    g.text('POSITION', x0 + 11, y0 + h - 9, { size: 5, color: g.enc(0, 'encBright') });
    g.text('LETTER', x0 + 56, y0 + h - 9, { size: 5, color: g.enc(1, 'encBright') });
    g.text('T2 DONE  T4 ERASE', x0 + w - 11, y0 + h - 9, { size: 5, color: g.pal.slate, align: 'right' });
  }

  function drawBrowser(g, b) {
    const blue = g.enc(0), ochre = g.enc(1), f = b.list[b.fi];
    if (b.inst === 'drum') g.icon('drum', 16.5, 15.5, 14, blue); else g.icon('synth', 21, 15.5, 25, blue);
    g.bigNumber(String(b.slot + 1), 12, 35, 20, g.pal.white, { align: 'left' });
    const armedF = b.armed && b.armedKind === 'folder', armedP = b.armed && b.armedKind === 'preset';
    column(g, COL[0], b.list, b.fi, b.ftop, blue, armedF ? g.pal.deepRed : g.pal.dark, b.focus === 'folder');
    rail(g, COL[0].rail, b.list.length, b.ftop, g.pal.navy, blue);
    if (b.items.length) column(g, COL[1], b.items, b.pi, b.ptop, ochre, armedP ? g.pal.deepRed : '#29221d', b.focus === 'preset');
    else g.text('EMPTY', COL[1].x, ROW_Y, { size: SIZE, color: g.enc(1, 'encDim') });
    if (b.items.length > ROWS) rail(g, COL[1].rail, b.items.length, b.ptop, '#29221d', ochre);
    // key legend for the folders that can be edited
    const o = { size: 5, color: g.pal.slate };
    if (app.shift) g.text('T1 NEW FOLDER', 11, 131, o);
    else if (f && f.type !== 'engine') {
      g.text('T2 NAME', 11, 104, o); g.text('T4 DELETE', 11, 113, o);
      g.text('LIFT COPY', 11, 122, o); g.text('DROP PASTE', 11, 131, o);
    }
    if (b.edit) drawEdit(g, b.edit);
  }

  const view = {
    presets: true,
    draw(g) { if (session) drawBrowser(g, session); },
    enc(i, ticks) {
      const b = session;
      if (!b) return;
      b.armed = null;
      if (b.edit) { editEnc(b, i, ticks); return; }
      if (i === 0) {
        b.focus = 'folder';
        const n = clamp(b.fi + ticks, 0, b.list.length - 1);
        if (n !== b.fi) { b.fi = n; b.pi = 0; b.ptop = 0; b.items = itemList(b.inst, b.list[n]); scroll(b); audition(b); }
      } else if (i === 1) {
        b.focus = 'preset';
        const n = clamp(b.pi + ticks, 0, Math.max(0, b.items.length - 1));
        if (n !== b.pi || !b.dirty) { b.pi = n; scroll(b); audition(b); }
      }
    },
    encTap() {
      const b = session;
      if (!b) return;
      if (b.edit) commitEdit(b); else close(true);
    },
    key(id, down) {
      const b = session;
      if (!b) return false;
      if (id === 'rec' || id === 'play' || id === 'stop') return false;
      if (!down) return false;   // releases stay visible to the features that track held keys
      if (id !== 't4') b.armed = null;
      if (b.edit) {
        if (id === 't2') { commitEdit(b); return true; }
        if (id === 't4') { editErase(b); return true; }
        if (id === 'left' || id === 'right') { editEnc(b, 0, id === 'left' ? -1 : 1); return true; }
        if (id === 't1' || id === 't3') { b.edit = null; return true; }
        if (!LEAVE.has(id)) return true;
        b.edit = null;
      }
      const m = /^s([1-8])$/.exec(id);
      if (m) {
        if (+m[1] - 1 === b.slot) { close(true); return true; }
        close(false); return false;   // another sound key: handled as usual
      }
      if (id === 't1' && app.shift) { newFolder(b); return true; }
      if (id === 't2') { startRename(b); return true; }
      if (id === 't4') { remove(b); return true; }
      if (id === 'lift') { lift(b); return true; }
      if (id === 'drop') { drop(b); return true; }
      if (id === 'left' || id === 'right') { b.focus = id === 'left' ? 'folder' : 'preset'; return true; }
      if (!LEAVE.has(id)) return true;
      close(false);
      return false;
    },
  };

  // ───────────── snapshot, revert, randomize ─────────────

  function clearHold() { if (hold) { clearTimeout(hold.timer); hold = null; } }

  function snapshot(inst, slot = app.state[inst].slot) {
    const u = ensure(), mine = u.snapshots.filter((x) => x && x.kind === inst);
    if (mine.length >= MAX_ITEMS) { app.flash('SNAPSHOTS FULL'); return null; }
    const patch = clone(app.state[inst].slots[slot]);
    const item = { name: unique(stamp(new Date()), mine.map((x) => x.name)), kind: inst, at: Date.now(), patch };
    u.snapshots.push(item);
    u.source[inst][slot] = clone(patch);   // the snapshot is now the slot's saved preset
    popup = { inst, slot, until: performance.now() + POPUP_MS };
    app.store.touch();
    return item;
  }

  function revert(inst) {
    const u = ensure(), slot = app.state[inst].slot;
    if (session && session.inst === inst) close(false);
    putPatch(inst, slot, sanitizePatch(inst, u.source[inst][slot]));
    app.flash('REVERTED');
  }

  function randomize(inst) {
    ensure();
    const p = clone(app.patch(inst)), def = DEFS[ekOf(inst)][p.engine.type];
    // sample players keep their regions and tuning close to where they are
    p.engine.params = randomEngine(def, p.engine.params, p.engine.type === 'sampler');
    const fx = pick(ORDER.fx), lfo = pick(ORDER.lfo.filter((id) => id !== 'midi'));
    p.fx = { type: fx, on: Math.random() < 0.75, params: randomModule('fx', fx) };
    p.lfo = { type: lfo, on: Math.random() < 0.5, params: randomModule('lfo', lfo) };
    putPatch(inst, app.state[inst].slot, sanitizePatch(inst, p));
    app.flash('RANDOMIZED');
  }

  // ───────────── keys ─────────────

  app.keyHooks.push((id, down) => {
    if (!down) { if (hold && hold.id === id) clearHold(); return false; }
    clearHold();
    const mode = app.state.mode, inst = mode === 'synth' || mode === 'drum' ? mode : null;
    const m = /^s([1-8])$/.exec(id);
    if (m && inst) {
      const slot = +m[1] - 1;
      ensure();
      if (app.shift) { open(inst, slot); return true; }
      // select at once; keeping the key down for two seconds also saves a snapshot
      if (app.state[inst].slot !== slot) { app.state.page[inst] = 0; app.selectSlot(inst, slot); }
      hold = { id, timer: setTimeout(() => { hold = null; snapshot(inst, slot); }, HOLD_MS) };
      return true;
    }
    if (id === 'drop' && inst && app.shift) { randomize(inst); return true; }
    if ((id === 'synth' || id === 'drum') && app.shift) { revert(id); return true; }
    return false;
  });

  // ───────────── SAVING popup ─────────────

  app.drawHooks.push((g) => {
    // another view took the display while browsing: the previous sound comes back
    if (session && app.overlay !== view) close(false);
    if (!popup) return;
    const now = performance.now();
    if (now > popup.until) { popup = null; return; }
    const drum = popup.inst === 'drum', col = g.enc(drum ? 1 : 0), white = g.pal.white;
    g.rect(77.5, 57.5, 165, 45, white, { fill: true, r: 7 });
    g.rect(81, 61, 37.5, 38, col, { fill: true, r: 4 });
    g.circle(99.75, 80, 16, white, { fill: true });
    g.text(String(popup.slot + 1), 99.75, 73.5, { size: 10, color: col, align: 'center', w: 1.2 });
    g.icon(popup.inst, 99.75, 87, drum ? 9 : 15, col, { w: 1 });
    g.rect(121, 61, 118, 38, '#000', { fill: true, r: 4 });
    const cx = 149.5, cy = 80, step = Math.floor(now / 90) % 8;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), hot = (i - step + 8) % 8 < 3;
      g.line(cx + dx * 2.8, cy + dy * 2.8, cx + dx * 6.4, cy + dy * 6.4, hot ? g.pal.red : g.pal.purple, 1.2);
    }
    g.text('SAVING', 165, 80, { size: 10.5, color: white });
  });

  ensure();
  app.presets = { open, close, snapshot, randomize, revert, factorySlots, get session() { return session; } };
}
