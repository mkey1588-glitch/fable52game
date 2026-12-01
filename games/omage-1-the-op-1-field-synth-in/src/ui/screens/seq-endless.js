// Endless screen: note value and the hand-stepping hint top left, the trigger pattern as a dot grid under
// it, the number of recorded notes in the middle, swing and hold top right. The dot of the step being played
// is ringed and a marker runs along the line under the number.
// Shift + musical keys record a new line; shift + blue steps through it by hand.
// Motion: while the line plays the number counts the note being played and punches on every note, the
// ringed dot pulses with the steps and the marker glides. With an empty line (the keys repeat) a bright
// bead runs round the zero in the play direction.
import { NOTE_VALUES } from '../../shared/defs/seq-arpeggio.js';
import { PATTERNS, DIRECTIONS } from '../../shared/defs/seq-endless.js';
import { noteName } from '../../shared/defs/seq-hold.js';
import { BASE_NOTE } from '../../shared/constants.js';
import { holdBadge, pick, lift } from './seq-arpeggio.js';

const ARROWS = ['→', '←', '←→', '?'];
const TX0 = 77, TX1 = 243, TY = 141;      // the line under the number
const NX = 160, NY = 80, NS = 84;         // the number
const DASH = [0, 0];
const used = new Set();                   // keys taken for recording, by key index
const mk = () => ({ step: -1, at: -9, ph: 0, knob: 0 });
const state = { synth: mk(), drum: mk() };
let now = 0, lastRec = -10, armed = false;

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, sh = c.shift, a = c.a, k = g.ctx, st = state[c.inst] || state.synth;
    const v = c.view && c.view.n >= 0 ? c.view : null;      // (a view of another sequencer can linger for a frame)
    now = c.t;
    if (!sh && now - lastRec > 2) armed = false;
    const n = v ? v.n : c.data && c.data.notes ? c.data.notes.length : 0, run = !!(v && v.run);
    const h0 = lift(c, 0), h1 = lift(c, 1), h2 = lift(c, 2), r2 = lift(c, 2, true), r3 = lift(c, 3, true);

    // note value, and the knob that steps by hand with shift (its arrow turns with the encoder)
    const val = pick(NOTE_VALUES, p.value), vs = 13 * (1 + 0.16 * h0);
    g.text(val, 11, 17, { size: vs, color: g.enc(0, 'encBright'), w: 1.3 + 0.5 * h0 });
    const kx = 11 + g.textWidth(val, vs) + 13, kc = g.enc(0, sh ? 'encBright' : 'encDim');
    g.circle(kx, 17, 4.6, kc, { w: 1.3 }); g.circle(kx, 17, 1.7, kc, { fill: true });
    k.save(); k.translate(kx, 17); k.rotate(c.ease('knob', st.knob, 0.07));
    g.arc(0, 0, 8.2, -2.5, -0.45, kc, 1.2);
    g.poly([5.2, -4.8, 7.5, -3.4, 8.9, -6], kc, { w: 1.2 });
    k.restore();

    // trigger pattern: lit dots play, the rest wait; darker dots lie beyond the pattern
    const pat = pick(PATTERNS, p.pattern), L = pat.length, rot = Math.round(p.rotate) || 0;
    const at = run && v.step >= 0 ? v.step : -1;
    if (at !== st.step) { st.step = at; st.at = c.t; }
    const age = Math.min(c.t - st.at, a.hit), beat = at >= 0 && age < 0.5 ? Math.exp(-age / 0.08) : 0;   // 1 as a step starts
    const lit = g.enc(2, h2 > 0.3 || r2 > 0.3 ? 'encBright' : 'enc');
    for (let i = 0; i < 32; i++) {
      const x = 15.3 + (i & 3) * 7.7, y = 33 + (i >> 2) * 8;
      const on = i < L && pat[(i + rot) % L] === 'x';
      g.circle(x, y, i === at ? 3.1 + 0.9 * beat : 3.1, i >= L ? P.darker : on ? (i === at ? P.white : lit) : P.dark, { fill: true });
      if (i === at) g.circle(x, y, 4.3 + 2.4 * beat, P.white, { w: 1 });
    }
    g.text(`ROT ${rot % L}`, 12, 104, { size: 5 + 1.5 * r2, color: g.enc(2, sh ? (r2 > 0.3 ? 'encBright' : 'enc') : 'encDim'), w: 1.1 });

    // the number: how many notes the line holds; while it plays (or is stepped by hand), the note it is on.
    // Every note punches it.
    const counting = n > 0 && v && v.at >= 0 && v.at < n && (run || (sh && c.hl[0] > 0));
    const punch = c.spring('punch', a.kick * (0.5 + a.hitVel), 8, 0.4), size = NS * (1 + 0.06 * punch);
    g.bigNumber(String(counting ? v.at + 1 : n), NX, NY, size, P.white, { w: 1.9 + Math.max(0, punch) });
    if (counting) g.text(`OF ${n}`, NX, 132, { size: 5, color: P.slate, align: 'center' });
    else if (n === 0) g.text('SHIFT + KEYS = RECORD', NX, 132, { size: 5, color: P.slate, align: 'center' });
    // empty line: a bead runs round the zero while the keys repeat, once a bar, in the play direction
    const d = Math.max(0, Math.min(3, Math.round(p.direction) || 0));
    const way = d === 1 ? -1 : d === 2 && (Math.floor(a.beat / 4) & 1) ? -1 : 1;
    const spin = c.ease('spin', run ? way : 0, 0.18), bead = c.ease('bead', run && n === 0 ? 1 : 0, 0.1);
    st.ph += (spin * a.dt * a.bpm) / 240; st.ph -= Math.floor(st.ph);
    if (bead > 0.02 && k.roundRect) {
      const u = size / 10, w = 7.2 * u, r = 3.3 * u, per = 2 * (w - 2 * r) + 2 * (size - 2 * r) + 2 * Math.PI * r;
      DASH[0] = per * 0.14; DASH[1] = per * 0.86;
      k.save(); k.globalAlpha = bead; k.strokeStyle = P.white; k.lineWidth = 3.6 + Math.max(0, punch);
      k.setLineDash(DASH); k.lineDashOffset = -st.ph * per;
      k.beginPath(); k.roundRect(NX - w / 2, NY - size / 2, w, size, r); k.stroke();
      k.restore();
    }
    if (sh && c.on) g.circle(262, 46, 3.2 + (armed ? 1.6 * a.kick : 0), P.red, armed ? { fill: true } : { w: 1.2 });

    // the line: one tick per note (when they fit), the marker on the note last played
    g.line(TX0, TY, TX1, TY, P.dark, 1.2);
    if (n > 0) {
      const w = (TX1 - TX0) / n;
      if (n <= 64) for (let i = 0; i <= n; i++) g.line(TX0 + i * w, TY - 2, TX0 + i * w, TY + 2, P.dark, 1);
      if (v && v.at >= 0 && v.at < n) {
        const x = c.ease('mark', TX0 + (v.at + 0.5) * w, 0.035), live = v.note >= 0, glow = c.ease('live', live ? 1 : 0, live ? 0.01 : 0.09);
        g.circle(x, TY, 2.4 + 0.8 * glow + 1.4 * a.kick, glow > 0.4 ? P.white : P.slate, { fill: true });
        if (live) g.text(noteName(v.note), Math.max(TX0 + 8, Math.min(TX1 - 8, x)), TY + 10, { size: 5.5, color: P.light, align: 'center' });
      }
    }

    // direction (shift + orange), swing, hold
    const dc = g.enc(3, sh ? (r3 > 0.3 ? 'encBright' : 'enc') : 'encDim');
    g.text(ARROWS[d], 308, 137 - 1.2 * r3, { size: 8 + 2.4 * r3, color: dc, align: 'right', w: 1.3 + 0.4 * r3 });
    g.text(DIRECTIONS[d], 308, 149, { size: 4.6, color: dc, align: 'right', w: 1 });
    g.text(p.swing > 50 ? `${Math.round(p.swing)}%` : 'OFF', 267, c.ease('swy', c.on ? 17 : 27, 0.07), { size: 13 * (1 + 0.16 * h1), color: g.enc(1, h1 > 0.3 ? 'encBright' : 'enc'), align: 'right', w: 1.3 + 0.5 * h1 });
    holdBadge(g, c);
  },

  enc(i, ticks, c) {
    if (i !== 0 || !c.shift) return false;
    (state[c.inst] || state.synth).knob += ticks * 0.5;
    if (c.on) c.send('manual', { ticks });
    return true;
  },

  note(index, down, c) {
    if (!down) return used.delete(index);
    if (!c.shift || !c.on) return false;
    const oct = c.inst === 'synth' && c.state && c.state.octave ? c.state.octave.synth || 0 : 0;
    c.send('rec', { note: BASE_NOTE + index + 12 * oct, start: !armed });
    armed = true; lastRec = now; used.add(index);
    return true;
  },
};
