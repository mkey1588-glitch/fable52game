// Hold screen: break point, mono / poly, transpose and hold across the top; two keyboard strips of six
// octaves. The lower strip is what is played: the keys below the break point (the hold zone) are light,
// held keys blue, and a blue line with an arrow marks the break point. The upper strip is what sounds:
// the held notes after transposing, joined to their keys by thin lines. Tap orange lets go of everything.
// Motion: a key flashes as it is latched, sends a ripple along the strip and stays down; held keys, their
// lines and the sounding keys glow and breathe with the level of the sound (the louder, the taller the
// sounding keys and the wider the light around them); the break point and the transposition glide.
import { STRIP_LOW, STRIP_NOTES, noteName } from '../../shared/defs/seq-hold.js';
import { holdBadge, lift } from './seq-arpeggio.js';

const X0 = 29.5, Y_UP = 50, Y_LO = 95, KH = 19, GAP = 1.4, KW = (261 - 2 * GAP) / 42;
const WHITE_OF = [0, -1, 1, -1, 2, -1, 3, 4, -1, 5, -1, 6];     // semitones above F -> white key index, -1 = black key
const HELD = 1, DOWN = 2, SOUND = 4, FLASH = 0.35, RIPPLE = 0.45, RIPPLES = 4;
const mark = new Uint8Array(128);
// per key: marks of the last frame, when it was latched, how far it is down (0..1), how much it sounds (0..1);
// rx, rt: where and when the latest ripples started
const mk = () => ({ was: new Uint8Array(128), at: new Float64Array(128).fill(-9), dn: new Float32Array(128), up: new Float32Array(128), rx: new Float32Array(RIPPLES), rt: new Float64Array(RIPPLES).fill(-9), ri: 0 });
const state = { synth: mk(), drum: mk() };

/** Left edge of the white key at or after `note` (a black key sits on that edge). */
function edge(note) {
  const k = note - STRIP_LOW, o = Math.floor(k / 12), s = k - o * 12;
  const i = o * 7 + (WHITE_OF[s] < 0 ? WHITE_OF[s + 1] : WHITE_OF[s]);
  return X0 + i * KW + Math.min(2, Math.floor(i / 14)) * GAP;
}
const inStrip = (n) => n >= STRIP_LOW && n < STRIP_LOW + STRIP_NOTES;
const centre = (n) => (WHITE_OF[(n - STRIP_LOW) % 12] < 0 ? edge(n) - 0.45 : edge(n) + (KW - 0.9) / 2);
/** Centre of a key for a pitch between two notes (while the transposition glides). */
const between = (f) => { const lo = Math.floor(f); return lo === f ? centre(lo) : centre(lo) + (centre(lo + 1) - centre(lo)) * (f - lo); };

/** Strength of the ripples passing x: a front that runs out from every newly latched key and fades. */
function ripple(st, t, x) {
  let best = 0;
  for (let i = 0; i < RIPPLES; i++) {
    const age = t - st.rt[i];
    if (age < 0 || age >= RIPPLE) continue;
    const d = age * 380 - Math.abs(x - st.rx[i]);
    if (d < 0 || d > 26) continue;
    const s = (1 - age / RIPPLE) * (1 - d / 26) * 0.75;
    if (s > best) best = s;
  }
  return best;
}

/** Light that the sounding keys throw on the keys around x; it reaches further the louder the sound. */
function halo(st, out, x, glow) {
  if (!out || glow < 0.02) return 0;
  const r = 8 + 30 * glow;
  let best = 0;
  for (let i = 0; i < out.length; i++) {
    const n = out[i];
    if (!inStrip(n)) continue;
    const d = Math.abs(x - centre(n));
    if (d < r && (1 - d / r) * st.up[n] > best) best = (1 - d / r) * st.up[n];
  }
  return best * 0.6 * glow;
}

// lower strip: bx = break point (keys left of it are the hold zone), lit = how bright the zone is (hold on)
function played(g, st, t, bx, lit, glow) {
  const P = g.pal, k = g.ctx, blue = g.enc(0, 'encBright'), bw = KW * 0.56, w = KW - 0.9;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < STRIP_NOTES; i++) {
      const black = WHITE_OF[i % 12] < 0;
      if (black !== (pass === 1)) continue;
      const n = STRIP_LOW + i, m = mark[n], x = black ? edge(n) - 0.45 - bw / 2 : edge(n), kw = black ? bw : w, kh = black ? KH * 0.6 : KH;
      const age = t - st.at[n], f = m & HELD && age < FLASH ? (1 - age / FLASH) * (1 - age / FLASH) : 0;
      const y = (black ? Y_LO - 0.5 : Y_LO) + 2 * st.dn[n], zone = !black && x + kw / 2 < bx;
      k.fillStyle = m & HELD ? blue : m & DOWN ? P.light : black ? P.bg : zone ? P.light : P.slate;
      k.fillRect(x, y, kw, kh + 3 * f);
      const over = m & HELD ? Math.min(1, 0.32 * glow + f) : zone && !(m & DOWN) ? lit : 0;
      if (over > 0.01) { k.globalAlpha = over; k.fillStyle = P.white; k.fillRect(x, y, kw, kh + 3 * f); k.globalAlpha = 1; }
      const rp = m & HELD ? 0 : ripple(st, t, x + kw / 2);
      if (rp > 0.01) { k.globalAlpha = rp; k.fillStyle = blue; k.fillRect(x, y, kw, kh); k.globalAlpha = 1; }
    }
  }
}

// upper strip: sounding keys turn white and stand taller the louder the sound
function sounding(g, st, out, glow) {
  const P = g.pal, k = g.ctx, bw = KW * 0.56, w = KW - 0.9;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < STRIP_NOTES; i++) {
      const black = WHITE_OF[i % 12] < 0;
      if (black !== (pass === 1)) continue;
      const n = STRIP_LOW + i, x = black ? edge(n) - 0.45 - bw / 2 : edge(n), kw = black ? bw : w, kh = black ? KH * 0.6 : KH;
      const y = black ? Y_UP - 0.5 : Y_UP, up = st.up[n], h = up * (1.5 + 5.5 * glow);
      k.fillStyle = black ? P.bg : P.slate; k.fillRect(x, y, kw, kh);
      const hl = black || up > 0.5 ? 0 : halo(st, out, x + kw / 2, glow);
      if (hl > 0.01) { k.globalAlpha = hl; k.fillStyle = P.white; k.fillRect(x, y, kw, kh); k.globalAlpha = 1; }
      if (up > 0.01) { k.globalAlpha = Math.min(1, up * 1.2); k.fillStyle = P.white; k.fillRect(x, y - h, kw, kh + h); k.globalAlpha = 1; }
    }
  }
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, k = g.ctx, st = state[c.inst] || state.synth, t = c.t;
    const v = c.view && c.view.held ? c.view : null;        // (a view of another sequencer can linger for a frame)
    const brk = Math.round(p.break), tr = Math.round(p.transpose) || 0, hold = p.hold >= 0.5;
    const h0 = lift(c, 0), h1 = lift(c, 1), h2 = lift(c, 2);

    mark.fill(0);
    if (v) {
      for (let i = 0; i < v.held.length; i++) mark[v.held[i]] |= HELD;
      for (let i = 0; i < v.down.length; i++) mark[v.down[i]] |= DOWN;
      for (let i = 0; i < v.out.length; i++) mark[v.out[i]] |= SOUND;
    }
    // keys go down and light up at once and come back with a short ease; a key that joins the held set flashes
    const kIn = 1 - Math.exp(-a.dt / 0.015), kOut = 1 - Math.exp(-a.dt / 0.09);
    for (let n = STRIP_LOW; n < STRIP_LOW + STRIP_NOTES; n++) {
      const m = mark[n], d = m & (HELD | DOWN) ? 1 : 0, u = m & SOUND ? 1 : 0;
      if (m & HELD && !(st.was[n] & HELD)) { st.at[n] = t; st.rx[st.ri] = centre(n); st.rt[st.ri] = t; st.ri = (st.ri + 1) % RIPPLES; }
      st.was[n] = m;
      st.dn[n] += (d - st.dn[n]) * (d > st.dn[n] ? kIn : kOut);
      st.up[n] += (u - st.up[n]) * (u > st.up[n] ? kIn : kOut);
    }
    // glow: the level of the sound, breathing once every two beats
    const glow = Math.min(1, a.level * 1.4) * (0.72 + 0.28 * Math.cos(a.pulse(2) * Math.PI * 2));

    g.text(noteName(brk), 13, 19, { size: 13 * (1 + 0.16 * h0), color: g.enc(0, 'encBright'), w: 1.3 + 0.5 * h0 });
    g.text(p.mode >= 0.5 ? 'POLY' : 'MONO', 84, 19, { size: 13 * (1 + 0.16 * h1), color: g.enc(1, h1 > 0.3 ? 'encBright' : 'enc'), w: 1.3 + 0.5 * h1 });
    g.text(tr ? (tr > 0 ? '↑' : '↓') + Math.abs(tr) : '0', 190, 19 - 1.5 * h2 * a.dir[2], { size: 13 * (1 + 0.16 * h2), color: g.enc(2, tr || h2 > 0.3 ? 'enc' : 'encDim'), w: 1.3 + 0.5 * h2 });
    holdBadge(g, c);

    const bx = c.ease('brk', edge(brk) - 0.45, 0.06);
    sounding(g, st, v ? v.out : null, glow);
    played(g, st, t, bx, c.ease('zone', hold ? 1 : 0, 0.08), glow);

    // held keys to the notes they sound: the lines swing over when the transposition changes
    const te = c.ease('tr', tr, 0.07);
    if (v) {
      for (let i = 0; i < v.held.length; i++) {
        const n = v.held[i];
        if (!inStrip(n) || !inStrip(n + tr) || n + te < STRIP_LOW || n + te > STRIP_LOW + STRIP_NOTES - 1) continue;
        const x0 = centre(n), x1 = between(n + te);
        g.line(x0, Y_LO - 3, x1, Y_UP + KH + 3, g.enc(2, 'encDim'), 1);
        if (glow > 0.02) { k.globalAlpha = glow; g.line(x0, Y_LO - 3, x1, Y_UP + KH + 3, g.enc(2, 'encBright'), 1 + 0.7 * glow); k.globalAlpha = 1; }
      }
    }

    // break point
    const by = Y_LO + KH + 11, bc = g.enc(0, h0 > 0.3 ? 'encBright' : 'enc');
    g.line(bx, Y_LO - 2.5, bx, Y_LO + KH + 15, bc, 1.4 + 0.7 * h0);
    g.line(bx - 23 - 5 * h0, by, bx - 4, by, bc, 1.2 + 0.4 * h0);
    g.poly([bx - 8.5 - h0, by - 3 - h0, bx - 3.5, by, bx - 8.5 - h0, by + 3 + h0], bc, { fill: true });
  },

  encTap(i, c) {
    if (i !== 3) return false;
    c.send('clear');
    return true;
  },
};
