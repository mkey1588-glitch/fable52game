// Sequencer key: browser (shift + sequencer), on / off toggle, and the sequencer screen.
// Synth and drum each keep their own sequencer type, parameters and note data (per type).
import { DEFS, ORDER } from '../../shared/defs/index.js';
import { defaults, paramForEnc, stepParam } from '../../shared/defs/util.js';
import { SCREENS } from '../../ui/screens/index.js';
import { drawGeneric } from '../../ui/screens/_generic.js';
import { listView } from '../views.js';

export function install(app) {
  const slot = (inst) => app.state.seq[inst];
  const config = (inst) => { const q = slot(inst); app.send({ t: 'seq', inst, cmd: 'config', type: q.type, on: q.on, params: q.params, data: q.data }); };

  function setType(inst, type) {
    const q = slot(inst);
    if (!DEFS.seq[type]) return;
    q.mem = q.mem || {};
    q.mem[q.type] = { params: q.params, data: q.data };          // remember the type we are leaving
    const m = q.mem[type] || { params: defaults(DEFS.seq[type]), data: null };
    q.type = type; q.params = m.params; q.data = m.data;
    config(inst); app.store.touch();
  }
  function setOn(inst, on) {
    const was = !!slot(inst).on;
    slot(inst).on = !!on; app.send({ t: 'seq', inst, cmd: 'config', on: !!on }); app.store.touch(); app.refreshLights();
    if (was !== !!on) app.flash(`${DEFS.seq[slot(inst).type].name} ${on ? 'ON' : 'OFF'}`);
  }
  function setParam(inst, id, v) { slot(inst).params[id] = v; app.send({ t: 'seq', inst, cmd: 'param', id, v }); app.store.touch(); }

  function seqView(inst) {
    const ctx = (t = 0) => {
      const q = slot(inst);
      return {
        def: DEFS.seq[q.type], p: q.params, data: q.data, view: app.tele && app.tele.seq ? app.tele.seq[inst] : null,
        shift: app.shift, t, tele: app.tele, inst, mod: 'seq', state: app.state, app, on: q.on,
        a: app.anim, hl: app.anim.hl, ease: (key, target, tau) => app.anim.ease(key, target, tau), spring: (key, target, freq, damp) => app.anim.spring(key, target, freq, damp),
        /** Send a command to the audio-side sequencer: c.send('toggleStep', {step: 3}) */
        send: (cmd, args) => app.send({ t: 'seq', inst, cmd, ...(args || {}) }),
        setParam: (id, v) => setParam(inst, id, v),
      };
    };
    const screen = () => SCREENS['seq-' + slot(inst).type];
    return {
      seq: true, inst,
      animKey() { return slot(inst).type; },
      draw(g, t) {
        const c = ctx(t), s = screen();
        if (s && s.draw) s.draw(g, c); else drawGeneric(g, c);
        if (!c.on) g.text('OFF', 308, 12, { size: 6, color: g.pal.slate, align: 'right' });
      },
      enc(i, ticks) {
        const c = ctx(), s = screen();
        if (s && s.enc && s.enc(i, ticks, c)) return;
        const shifted = app.shift ? paramForEnc(c.def, i, true) : null;
        const p = shifted || paramForEnc(c.def, i, false);
        if (p) setParam(inst, p.id, stepParam(p, c.p[p.id], ticks, app.shift && !shifted));
      },
      encTap(i) { const s = screen(); if (s && s.encTap) s.encTap(i, ctx()); },
      key(id, down) { const s = screen(); return !!(s && s.key && s.key(id, down, ctx())); },
      note(index, down) { const s = screen(); return !!(s && s.note && s.note(index, down, ctx())); },
    };
  }

  const views = { synth: null, drum: null };
  function open(inst, type) {
    if (type) setType(inst, type);
    views[inst] = views[inst] || seqView(inst);
    app.openOverlay(views[inst]);
  }
  app.openSequencer = (inst, type) => { open(inst, type); setOn(inst, true); };
  app.sequencer = { setType, setOn, setParam, open };

  function browse(inst) {
    const items = ORDER.seq.map((id) => ({ id, name: DEFS.seq[id].name }));
    const v = listView(app, {
      title: 'SEQUENCER', items, index: items.findIndex((x) => x.id === slot(inst).type),
      onPick: (it) => { setType(inst, it.id); setOn(inst, true); open(inst); },
    });
    v.key = (id, down) => { if (id === 'seq' && down) { v.confirm(); return true; } return false; };
    app.openOverlay(v);
  }

  app.keyHooks.push((id, down) => {
    if (id !== 'seq') return false;
    if (!down) return true;
    const inst = app.inst;
    if (app.shift) { browse(inst); return true; }
    if (app.overlay && app.overlay.seq && app.overlay.inst === inst) setOn(inst, !slot(inst).on); // toggle while showing
    else { open(inst); if (!slot(inst).on) setOn(inst, true); }
    return true;
  });
  // the lit key blinks once per beat
  let beatBpm = 0;
  const setBeat = (bpm) => { if (bpm > 0 && bpm !== beatBpm) { beatBpm = bpm; document.documentElement.style.setProperty('--beat', `${(60 / bpm).toFixed(3)}s`); } };
  app.lightHooks.push(() => { app.lights.setLit('seq', 'lit', !!slot(app.inst).on); setBeat(app.state.tempo.bpm || 120); });
  app.teleHooks.push((t) => setBeat(t.bpm));
  app.eventHooks.push((m) => { if (m.name === 'seqData') { const q = slot(m.inst); if (q && q.type === m.type) q.data = m.data; } });
}
