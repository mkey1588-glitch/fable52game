// Mixer mode: T1 channel strips, T2 equalizer, T3 master effect, T4 master out, and the read-only
// sound path overview (shift + mixer). Keys 7 / 8 are memo keys for the four values of the page.
// State lives in state.mixer; every edit goes to the audio host as {t:'set', path:'mixer.<key>', v}.
import { clamp } from '../../shared/constants.js';
import { DEFS, ORDER } from '../../shared/defs/index.js';
import { defaults, sanitize, paramForEnc, stepParam } from '../../shared/defs/util.js';
import { SCREENS } from '../../ui/screens/index.js';
import { drawGeneric } from '../../ui/screens/_generic.js';
import { listView, moduleItems } from '../views.js';
import { trickKey, loopKey } from './tape.js';

const TAU = Math.PI * 2;
const BANDS = [
  { id: 'low', on: 'lowOn', name: 'LOW', hz: '100 HZ' },
  { id: 'mid', on: 'midOn', name: 'MID', hz: '1 KHZ' },
  { id: 'high', on: 'highOn', name: 'HIGH', hz: '10 KHZ' },
];
const EQ_KEYS = ['low', 'mid', 'high', 'amount', 'lowOn', 'midOn', 'highOn', 'on'];

// ───────────── state ─────────────

const checked = new WeakSet();
const int = (v, lo, hi, def) => (typeof v === 'number' && v === v ? clamp(Math.round(v), lo, hi) : def);
const bool = (v, def) => (typeof v === 'boolean' ? v : def);
const obj = (v) => (v && typeof v === 'object' ? v : {});
const four = (a, fn) => [0, 1, 2, 3].map((i) => fn(Array.isArray(a) ? a[i] : undefined));
const pad2 = (v) => String(Math.round(v)).padStart(2, '0');

/**
 * state.mixer with every key present and in range (older saved states miss some):
 * { level[4] 0..99, pan[4] -50..50, mute[4], eq {low, mid, high -9..9, amount, lowOn, midOn, highOn, on},
 *   fx {type, on, params}, master {left, right, drive, release 0..99, link}, memo[2] {page: values} }
 */
export function mixerState(app) {
  const m = app.state.mixer || (app.state.mixer = {});
  if (checked.has(m)) return m;
  m.level = four(m.level, (v) => int(v, 0, 99, 80));
  m.pan = four(m.pan, (v) => int(v, -50, 50, 0));
  m.mute = four(m.mute, (v) => v === true);
  const e = obj(m.eq);
  m.eq = {
    low: int(e.low, -9, 9, 0), mid: int(e.mid, -9, 9, 0), high: int(e.high, -9, 9, 0), amount: int(e.amount, 0, 99, 99),
    lowOn: bool(e.lowOn, true), midOn: bool(e.midOn, true), highOn: bool(e.highOn, true), on: bool(e.on, true),
  };
  const f = obj(m.fx), type = DEFS.fx[f.type] ? f.type : DEFS.fx.punch ? 'punch' : ORDER.fx[0];
  m.fx = { type, on: f.on === true, params: sanitize(DEFS.fx[type], f.type === type ? f.params : null) };
  const o = obj(m.master);
  m.master = { left: int(o.left, 0, 99, 80), right: int(o.right, 0, 99, 80), drive: int(o.drive, 0, 99, 0), release: int(o.release, 0, 99, 30), link: bool(o.link, true) };
  const memo = Array.isArray(m.memo) ? m.memo : [];
  m.memo = [obj(memo[0]), obj(memo[1])];
  checked.add(m);
  return m;
}

const page = (app) => clamp(app.state.page.mixer | 0, 0, 3);

/** Meter ballistics and held keys: not saved. */
function rt(app) {
  return app.mixerRt || (app.mixerRt = {
    ch: [0, 0, 0, 0], vu: [0, 0], pk: [0, 0], out: [0, 0], lamp: [0, 0], gr: 0,
    t: 0, tele: null, teleT: 0,
    base: null, held: [false, false],   // memo keys: values to restore, which keys are down
    linkT: -1e4,                        // last shift + turn of a master level encoder (ms)
  });
}

// ───────────── audio host ─────────────

const send = (app, key, v) => app.send({ t: 'set', path: 'mixer.' + key, v });

/** The mixer group of the host's init snapshot (settings only). */
export function hostMixer(app) {
  const m = mixerState(app);
  return {
    level: m.level.slice(), pan: m.pan.slice(), mute: m.mute.slice(), eq: { ...m.eq },
    fx: { type: m.fx.type, on: m.fx.on, params: { ...m.fx.params } }, master: { ...m.master },
  };
}

/** The whole mixer as [key, value] pairs, in an order that is safe to apply one by one. */
export function mixerMessages(app) {
  const m = mixerState(app), out = [];
  for (let i = 0; i < 4; i++) out.push([`level.${i}`, m.level[i]], [`pan.${i}`, m.pan[i]], [`mute.${i}`, m.mute[i]]);
  for (const k of EQ_KEYS) out.push(['eq.' + k, m.eq[k]]);
  out.push(['fx.type', m.fx.type]);
  for (const id in m.fx.params) out.push(['fx.param.' + id, m.fx.params[id]]);
  out.push(['fx.on', m.fx.on]);
  // the two master levels are absolute: the link must not drag one after the other
  const o = m.master;
  out.push(['master.link', false], ['master.left', o.left], ['master.right', o.right], ['master.drive', o.drive], ['master.release', o.release], ['master.link', o.link]);
  return out;
}

function put(app, group, key, v) {
  const m = mixerState(app);
  if (m[group][key] === v) return;
  m[group][key] = v;
  send(app, `${group}.${key}`, v);
  app.store.touch();
}

function setFxParam(app, id, v) {
  const f = mixerState(app).fx;
  f.params[id] = v;
  send(app, 'fx.param.' + id, v);
  app.store.touch();
}

function setFxType(app, type) {
  if (!DEFS.fx[type]) return;
  const m = mixerState(app);
  if (m.fx.type === type) m.fx.on = true;
  else m.fx = { type, on: true, params: defaults(DEFS.fx[type]) };
  send(app, 'fx.type', type);
  for (const id in m.fx.params) send(app, 'fx.param.' + id, m.fx.params[id]);
  send(app, 'fx.on', true);
  app.store.touch();
}

/** One master level. With the stereo link the other side moves by the same amount (the host does the same). */
function setMasterLevel(app, side, v) {
  const o = mixerState(app).master, other = side === 'left' ? 'right' : 'left';
  v = clamp(v, 0, 99);
  if (v === o[side]) return;
  if (o.link) o[other] = clamp(o[other] + v - o[side], 0, 99);
  o[side] = v;
  send(app, 'master.' + side, v);
  app.store.touch();
}

function sendMaster(app) {
  const o = mixerState(app).master;
  send(app, 'master.link', false);
  for (const k of ['left', 'right', 'drive', 'release', 'link']) send(app, 'master.' + k, o[k]);
}

const toggleMute = (app, i) => put(app, 'mute', i, !mixerState(app).mute[i]);

// ───────────── memo keys ─────────────

function snapshot(app, pg) {
  const m = mixerState(app);
  if (pg === 0) return { level: m.level.slice() };
  if (pg === 1) return { low: m.eq.low, mid: m.eq.mid, high: m.eq.high, amount: m.eq.amount };
  if (pg === 2) return { type: m.fx.type, params: { ...m.fx.params } };
  return { left: m.master.left, right: m.master.right, drive: m.master.drive, release: m.master.release };
}

function recall(app, pg, v) {
  const m = mixerState(app);
  if (!v || typeof v !== 'object') return false;
  if (pg === 0) {
    if (!Array.isArray(v.level)) return false;
    for (let i = 0; i < 4; i++) put(app, 'level', i, int(v.level[i], 0, 99, m.level[i]));
  } else if (pg === 1) {
    for (const k of ['low', 'mid', 'high']) put(app, 'eq', k, int(v[k], -9, 9, m.eq[k]));
    put(app, 'eq', 'amount', int(v.amount, 0, 99, m.eq.amount));
  } else if (pg === 2) {
    if (v.type !== m.fx.type) return false;
    const p = sanitize(DEFS.fx[m.fx.type], v.params);
    for (const id in p) if (p[id] !== m.fx.params[id]) setFxParam(app, id, p[id]);
  } else {
    const o = m.master;
    for (const k of ['left', 'right', 'drive', 'release']) o[k] = int(v[k], 0, 99, o[k]);
    sendMaster(app);
    app.store.touch();
  }
  return true;
}

/** Memo key down: with shift store the page's four values, otherwise recall them while the key is held. */
function memoDown(app, i) {
  const m = mixerState(app), r = rt(app), pg = r.base ? r.base.page : page(app);
  if (app.shift) {
    m.memo[i][pg] = snapshot(app, pg);
    app.store.touch();
    app.flash(`MEMO ${i + 1} STORED`);
    return;
  }
  const before = r.base ? null : snapshot(app, pg);
  if (!recall(app, pg, m.memo[i][pg])) { app.flash(`MEMO ${i + 1} EMPTY`); return; }
  if (before) r.base = { page: pg, v: before };
  r.held[i] = true;
}

/** Memo key up (in any mode): back to the other held memo, or to the values from before. */
export function memoUp(app, i) {
  const r = rt(app);
  if (!r.held[i]) return;
  r.held[i] = false;
  const b = r.base;
  if (!b) return;
  if (r.held[1 - i] && recall(app, b.page, mixerState(app).memo[1 - i][b.page])) return;
  recall(app, b.page, b.v);
  r.base = null;
}

// ───────────── meters ─────────────

const VU_PTS = [[-20, 0], [-10, 0.16], [-5, 0.36], [0, 0.75], [3, 1]];   // dB -> position on the meter scale
const CH_REF = 0.708, VU_REF = 0.316, PK_REF = 0.708, CLIP = 0.9;         // linear level that reads 0 / lights the lamp

function vuPos(lin, ref) {
  if (!(lin > 1e-5)) return 0;
  const db = 20 * Math.log10(lin / ref);
  if (db <= -20) return 0;
  for (let i = 1; i < VU_PTS.length; i++) {
    const a = VU_PTS[i - 1], b = VU_PTS[i];
    if (db <= b[0]) return a[1] + ((b[1] - a[1]) * (db - a[0])) / (b[0] - a[0]);
  }
  return 1;
}

/** Ease the meters towards the latest telemetry (fast up, slow down). Stale telemetry reads as silence. */
function meters(app, t) {
  const r = rt(app), tele = app.tele;
  const dt = clamp(t - r.t, 0, 0.1);
  r.t = t;
  if (tele !== r.tele) { r.tele = tele; r.teleT = t; }
  const live = tele && t - r.teleT < 0.5 ? tele : null, mx = live && live.mixer ? live.mixer : null;
  const up = 1 - Math.exp(-dt / 0.03), slow = 1 - Math.exp(-dt / 0.12), down = 1 - Math.exp(-dt / 0.3);
  const ease = (cur, tgt, rise) => cur + (tgt - cur) * (tgt > cur ? rise : down);
  for (let i = 0; i < 4; i++) r.ch[i] = ease(r.ch[i], vuPos(mx && mx.peaks ? +mx.peaks[i] : 0, CH_REF), up);
  for (let i = 0; i < 2; i++) {
    const pk = mx && mx.peak ? +mx.peak[i] || 0 : 0, out = live && live.out ? +live.out[i] || 0 : pk;
    r.vu[i] = ease(r.vu[i], vuPos(mx && mx.vu ? +mx.vu[i] : 0, VU_REF), slow);
    r.pk[i] = ease(r.pk[i], vuPos(pk, PK_REF), up);
    r.out[i] = ease(r.out[i], out > 1e-4 ? clamp(1 + (20 * Math.log10(out)) / 30, 0, 1) : 0, up);
    if (pk >= CLIP || (mx && Math.abs(+mx.limit || 0) > 0.5)) r.lamp[i] = t + 0.6;
  }
  r.gr = ease(r.gr, mx ? Math.min(1, Math.abs(+mx.gr || 0) / 12) : 0, up);   // dB of gain reduction, either sign
  return r;
}

// ───────────── drawing ─────────────

const CX = [47, 122, 197, 271];                 // strip / column centres
const DIV = [85, 160, 235];
const INK = '#14181c';
const PAN_A0 = Math.PI - 0.46, PAN_SW = Math.PI + 0.92;   // knob pointer travel: left stop dot .. right stop dot

function dividers(g, midTop = 10) {
  for (let i = 0; i < 3; i++) g.line(DIV[i], i === 1 ? midTop : 10, DIV[i], 150, g.pal.navy, 1);
}

const knobCol = (g, i) => (i === 0 ? g.pal.encDim[0] : i === 2 ? g.pal.encDim[2] : g.pal.enc[i]);
const numCol = (g, i) => (i === 0 ? g.pal.encBright[0] : i === 2 ? g.pal.encDim[2] : g.pal.enc[i]);
const panText = (p) => (p === 0 ? 'C' : (p < 0 ? 'L' : 'R') + Math.abs(p));

// T1: four channel strips
function drawStrips(app, g, t) {
  const m = mixerState(app), r = meters(app, t), P = g.pal, shift = app.shift;
  dividers(g);
  for (let i = 0; i < 4; i++) {
    const cx = CX[i], mute = m.mute[i];
    g.vu(cx - 35, 10, 70, r.ch[i], { h: 34, label: String(i + 1), labels: true, needle: mute ? P.dark : P.red });
    g.arc(cx, 69, 24, -Math.PI / 2 - 0.72, -Math.PI / 2 + 0.72, P.encDim[0], 1.5);
    // pan
    g.line(cx, 55.5, cx, 61.5, P.dark, 1.5);
    g.circle(cx - 16, 85, 1.4, P.dark, { fill: true });
    g.circle(cx + 16, 85, 1.4, P.dark, { fill: true });
    g.dial(cx, 77, 9.5, (m.pan[i] + 50) / 100, mute ? P.dark : knobCol(g, i), { scale: false, start: PAN_A0, sweep: PAN_SW, ink: mute ? P.slate : P.white });
    g.text('L', cx - 24, 93, { size: 9, color: shift ? P.slate : P.dark, align: 'center' });
    g.text('R', cx + 24, 93, { size: 9, color: shift ? P.slate : P.dark, align: 'center' });
    if (shift) g.text(panText(m.pan[i]), cx, 96, { size: 5, color: mute ? P.slate : numCol(g, i), align: 'center' });
    if (mute) g.pill(cx, 105.5, 32, 'MUTE', P.encDim[3], { h: 9 });
    g.bigNumber(pad2(m.level[i]), cx, 130, 30, mute ? P.dark : numCol(g, i));
  }
}

// T2: three band faders with the response they add up to, and the eq amount
function drawEq(app, g) {
  const m = mixerState(app), e = m.eq, P = g.pal;
  const TOP = 46, H = 76, yOf = (v) => TOP + H * (0.5 - v / 18);
  dividers(g);
  // the curve runs through the handles of the bands that are switched on; flat while the eq is off
  const y0 = yOf(e.on && e.lowOn ? e.low : 0), y1 = yOf(e.on && e.midOn ? e.mid : 0), y2 = yOf(e.on && e.highOn ? e.high : 0);
  const col = e.on && e.amount > 0 ? P.purple : P.deepPurple, k = 34;
  g.line(10, y0, CX[0], y0, col, 1.3);
  g.curve(CX[0], y0, CX[0] + k, y0, CX[1] - k, y1, CX[1], y1, col, 1.3);
  g.curve(CX[1], y1, CX[1] + k, y1, CX[2] - k, y2, CX[2], y2, col, 1.3);
  g.line(CX[2], y2, 233, y2, col, 1.3);
  for (let i = 0; i < 3; i++) {
    const b = BANDS[i], on = e[b.on], cx = CX[i];
    g.text(b.hz, cx, 23, { size: 7, color: P.dark, align: 'center' });
    g.fader(cx, TOP, H, (e[b.id] + 9) / 18, on ? (i === 2 ? P.encDim[2] : P.enc[i]) : P.dark, { w: 20, capH: 9.5, ticks: 18 });
    g.text(b.name, cx, 141.5, { size: 10, color: on ? P.white : P.dark, align: 'center' });
  }
  if (e.on) {
    g.rect(238, 11, 70, 16, P.encDim[3], { fill: true, r: 3 });
    g.text('MAX EQ', 273, 19.2, { size: 8.5, color: P.bg, align: 'center', w: 1.2 });
  } else {
    g.rect(238.5, 11.5, 69, 15, P.dark, { r: 3 });
    g.text('EQ OFF', 273, 19.2, { size: 8.5, color: P.slate, align: 'center' });
  }
  g.fader(273, TOP, H, e.amount / 99, e.on ? P.enc[3] : P.dark, { w: 20, capH: 9.5, ticks: 18 });
  g.rect(238, 133, 70, 16, P.white, { fill: true, r: 3 });
  g.text('CLEAN', 273, 141.2, { size: 8.5, color: P.bg, align: 'center', w: 1.2 });
}

// meter with a light face and two needles: dark = average level, red = peak
const PLATE_TICKS = [0, 0.16, 0.26, 0.36, 0.48, 0.56, 0.65, 0.75, 0.84, 0.92, 1];
const PLATE_TEXT = { 0: '20', 1: '-10', 3: '-5', 7: '0', 10: '+3' };
function plateMeter(g, x, y, w, h, letter, vu, pk) {
  const c = g.ctx, P = g.pal, cx = x + w / 2, py = y + h + 3, R = h * 0.76, HALF = 0.82;
  const ang = (v) => -Math.PI / 2 + (2 * v - 1) * HALF;
  g.rect(x, y, w, h, P.white, { fill: true, r: 3 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  g.arc(cx, py, R, ang(0), ang(0.75), P.slate, 1);
  c.lineCap = 'butt';
  g.arc(cx, py, R + 1.2, ang(0.75), ang(1), P.red, 3);
  c.lineCap = 'round';
  for (let i = 0; i < PLATE_TICKS.length; i++) {
    const v = PLATE_TICKS[i], a = ang(v), ca = Math.cos(a), sa = Math.sin(a), txt = PLATE_TEXT[i], red = v > 0.75;
    const r1 = R + (txt ? 4.6 : 3.2);
    g.line(cx + ca * R, py + sa * R, cx + ca * r1, py + sa * r1, red ? P.red : P.slate, 1);
    if (txt) g.text(txt, cx + ca * (R + 8.6), py + sa * (R + 8.6), { size: 4.4, color: red ? P.red : v === 0.75 ? INK : P.slate, align: 'center' });
  }
  g.text(letter, cx, y + h * 0.6, { size: h * 0.26, color: INK, align: 'center', w: 1.4 });
  const ap = ang(pk), av = ang(vu), L = R + 3;
  g.line(cx, py, cx + Math.cos(ap) * L, py + Math.sin(ap) * L, P.red, 1.3);
  g.line(cx, py, cx + Math.cos(av) * L, py + Math.sin(av) * L, INK, 1.5);
  c.fillStyle = P.bg; c.beginPath(); c.arc(cx, y + h + 6, w * 0.2, 0, TAU); c.fill();
  c.restore();
}

// T4: master left / right, output meters, drive and release
function drawMaster(app, g, t) {
  const o = mixerState(app).master, r = meters(app, t), P = g.pal;
  dividers(g, 31);
  g.text('MASTER', 45.5, 21.5, { size: 7.5, color: P.slate, align: 'center' });
  g.fader(34, 42, 73, o.left / 99, P.enc[0], { w: 20, capH: 9.5, ticks: 17 });
  g.fader(56, 42, 73, o.right / 99, P.enc[1], { w: 20, capH: 9.5, ticks: 17 });
  g.rect(27, 128, 14, 14, P.dark, { w: 1.2 }); g.text('L', 34, 135.2, { size: 7, color: P.dark, align: 'center' });
  g.rect(49, 128, 14, 14, P.dark, { w: 1.2 }); g.text('R', 56, 135.2, { size: 7, color: P.dark, align: 'center' });
  // stereo link bracket over the two channels
  const lw = g.textWidth('STEREO LINK', 4.2) / 2 + 4, lc = o.link ? P.purple : P.darker;
  g.text('STEREO LINK', 160, 22, { size: 4.2, color: o.link ? P.light : P.dark, align: 'center' });
  g.poly([122.5, 29, 122.5, 22, 160 - lw, 22], lc, { w: 1.2 });
  g.poly([160 + lw, 22, 197.5, 22, 197.5, 29], lc, { w: 1.2 });
  for (let i = 0; i < 2; i++) {
    const x = 87 + i * 75, cx = 122.5 + i * 75;
    plateMeter(g, x, 37, 71, 40, i ? 'R' : 'L', r.vu[i], r.pk[i]);
    g.text('PEAK', cx - 4, 89, { size: 7.5, color: P.dark, align: 'center' });
    g.circle(cx + 23.5, 89, 3.2, t < r.lamp[i] ? P.red : P.deepPurple, { fill: true });
    g.text(i ? 'RIGHT' : 'LEFT', x + 3, 106, { size: 4.5, color: i ? P.enc[1] : P.encBright[0] });
    g.bigNumber(pad2(i ? o.right : o.left), cx, 131, 30, P.light);
  }
  g.text('DRIVE', 277.5, 21.5, { size: 7.5, color: P.slate, align: 'center' });
  g.bigNumber(pad2(o.drive), 277.5, 49, 23, P.light);
  // how hard the drive is working
  g.line(258, 69, 297, 69, P.deepPurple, 1.3);
  if (r.gr > 0.01) g.line(258, 69, 258 + 39 * r.gr, 69, P.red, 1.6);
  g.text('RELEASE', 277.5, 89, { size: 7.5, color: P.slate, align: 'center' });
  g.bigNumber(pad2(o.release), 277.5, 115, 23, P.enc[3]);
}

// ───────────── sound path ─────────────

const BOX = '#1b3044', UNLIT = '#3f3933';

function badge(g, x, y, w, h, label, fill, ink, size) {
  g.rect(x, y, w, h, fill, { fill: true, r: 2.5 });
  g.text(label, x + w / 2, y + h / 2 + 0.2, { size: size || h * 0.56, color: ink, align: 'center', w: 1.15 });
}

/** Arrowhead with its tip at (x, y). dir: 0 right, 1 down, 2 left, 3 up. */
function head(g, x, y, dir, color, s = 2.5) {
  const a = (dir * Math.PI) / 2, ca = Math.cos(a), sa = Math.sin(a), bx = x - ca * s * 1.7, by = y - sa * s * 1.7;
  g.poly([x, y, bx - sa * s, by + ca * s, bx + sa * s, by - ca * s], color, { fill: true, closed: true });
}

function arrow(g, x1, y1, x2, y2, color) {
  g.line(x1, y1, x2, y2, color, 1);
  head(g, x2, y2, x2 > x1 ? 0 : x2 < x1 ? 2 : y2 > y1 ? 1 : 3, color);
}

function warn(g, x, y, s = 13) {
  const P = g.pal, h = s, w = s * 1.12;
  const tri = [x, y - h / 2, x + w / 2, y + h / 2, x - w / 2, y + h / 2];
  g.poly(tri, P.deepRed, { fill: true, closed: true });
  g.poly(tri, P.deepRed, { closed: true, w: 1.6 });
  g.line(x, y - h * 0.17, x, y + h * 0.16, P.white, Math.max(1, s * 0.11));
  g.circle(x, y + h * 0.35, Math.max(0.6, s * 0.065), P.white, { fill: true });
}

function drawPath(app, g, t) {
  const m = mixerState(app), r = meters(app, t), P = g.pal, s = app.state, tele = r.tele && t - r.teleT < 0.5 ? r.tele : null;
  const inst = app.inst, patch = app.patch(inst) || {}, seq = s.seq && s.seq[inst];
  const tape = obj(s.tape), tt = obj(tele && tele.tape);
  const track = clamp(tape.track | 0, 0, 3), recLevel = typeof tape.recLevel === 'number' ? clamp(tape.recLevel, 0, 1) : 1;
  const LINE = P.slate, c = g.ctx;

  // note input: keyboard -> sequencer or straight to the instrument
  const seqOn = !!(seq && seq.on);
  g.rect(16, 120, 42, 18, P.light, { fill: true, r: 1 });
  for (let i = 1; i < 7; i++) g.line(16 + i * 6, 120, 16 + i * 6, 138, P.bg, 1);
  for (const i of [1, 2, 4, 5, 6]) g.rect(16 + i * 6 - 1.8, 120, 3.6, 10.5, P.bg, { fill: true });
  g.rect(15, 90, 21, 22, P.encDim[0], { fill: true, r: 3 });
  for (let i = 0; i < 4; i++) g.circle(19.5 + i * 4, i === 1 ? 98.5 : 103, 1.3, P.white, { fill: true });
  arrow(g, 25, 119, 25, 113.5, LINE);
  arrow(g, 25, 90, 25, 70, LINE);
  g.poly([47.5, 120, 47.5, 86, 38, 86, 38, 72], LINE, { w: 1 });
  head(g, 38, 70, 3, LINE);
  g.line(36, 96.2, 44.5, 96.2, LINE, 1); g.line(50.5, 96.2, 64, 96.2, LINE, 1);
  g.line(47.5, 111.2, 64, 111.2, LINE, 1);
  badge(g, 64, 90, 26, 12.5, 'SEQ', seqOn ? P.encDim[0] : P.navy, seqOn ? P.white : P.bg);
  badge(g, 64, 105, 26, 12.5, 'KEY', seqOn ? P.navy : P.encDim[0], seqOn ? P.bg : P.white);

  // instrument, modulation and its effect
  const lfoOn = !!(patch.lfo && patch.lfo.on), fxOn = !!(patch.fx && patch.fx.on);
  g.rect(12, 55, 20, 13, P.navy, { fill: true, r: 2.5 });
  g.icon('synth', 22, 61.5, 13, inst === 'synth' ? P.encBright[0] : P.encDim[0]);
  g.rect(34, 55, 13, 13, '#1c150d', { fill: true, r: 2.5 });
  g.icon('drum', 40.5, 61.5, 11, inst === 'drum' ? P.encBright[1] : P.encDim[1]);
  g.poly([58, 31, 25, 31, 25, 52], LINE, { w: 1 });
  head(g, 25, 54, 1, LINE);
  arrow(g, 74, 37.5, 74, 54, LINE);
  badge(g, 58, 25, 32, 12.5, 'MOD', lfoOn ? P.slate : P.darker, lfoOn ? P.bg : P.dark);
  badge(g, 58, 55, 32, 12.5, 'FX', fxOn ? P.purple : P.deepPurple, fxOn ? P.white : P.slate);
  arrow(g, 90, 61.2, 108, 61.2, LINE);

  // tape: selected track, recorder, record level
  g.rect(99, 45.5, 51, 93.5, BOX, { r: 6, w: 1.5 });
  g.text('TRACK', 124.5, 51, { size: 3.6, color: P.encDim[0], align: 'center', w: 0.9 });
  g.text(String(track + 1), 117, 61.5, { size: 12, color: P.white, align: 'center', w: 1.3 });
  if (recLevel === 0) warn(g, 132, 61.5);
  const rot = (+tt.sec || 0) * 2.4;
  for (let k = 0; k < 2; k++) {
    const rx = 113.5 + k * 17, ry = 88;
    g.circle(rx, ry, 8, LINE, { w: 1.2 });
    for (let j = 0; j < 3; j++) {
      const a = rot + (j * TAU) / 3;
      g.line(rx + Math.cos(a) * 2.6, ry + Math.sin(a) * 2.6, rx + Math.cos(a) * 6.4, ry + Math.sin(a) * 6.4, LINE, 1.8);
    }
    g.circle(rx, ry, 1.7, P.light, { fill: true });
  }
  g.rect(118.5, 95.5, 7, 4.5, LINE, { fill: true, r: 1 });
  g.rect(106, 100, 32, 16, LINE, { w: 1.2 });
  g.rect(108.5, 102.5, 2.6, 2.6, tt.recording ? P.red : P.encDim[3], { fill: true });
  for (let k = 0; k < 4; k++) g.arc(113.5 + k * 6.6, 113, 2.6, Math.PI * 1.15, Math.PI * 1.85, k === track ? P.light : LINE, 1);
  g.line(109, 116, 109, 118, LINE, 1.2); g.line(135, 116, 135, 118, LINE, 1.2);
  g.line(144.5, 82, 144.5, 114, P.purple, 1.3);
  if (recLevel > 0) g.line(144.5, 114 - 32 * recLevel, 144.5, 114, P.red, 1.6);
  badge(g, 103, 122, 43, 13, 'TAPE', '#5e564b', P.bg);
  arrow(g, 150, 61.2, 167, 61.2, LINE);

  // the four mixer channels
  const MX = [152, 173, 194, 214];
  let audible = 0;
  for (let i = 0; i < 4; i++) {
    const x = MX[i], open = !m.mute[i] && m.level[i] > 0, a = Math.PI * (1.22 + 0.56 * r.ch[i]);
    if (open) audible++;
    g.arc(x, 30, 10, Math.PI * 1.22, Math.PI * 1.62, open ? P.light : P.dark, 1);
    g.arc(x, 30, 10, Math.PI * 1.62, Math.PI * 1.78, open ? P.red : P.encDim[3], 1.4);
    g.line(x, 29, x + Math.cos(a) * 9.5, 29 + Math.sin(a) * 9.5, LINE, 1.2);
    g.circle(x, 29, 1.4, LINE, { fill: true });
    const outer = i === 0 || i === 3, xe = 180.4 + i * 2.4, yb = outer ? 41 : 38;
    g.poly([x, 32, x, yb, xe, yb, xe, 56], LINE, { w: 1 });
  }
  if (!audible || m.mute[track] || m.level[track] === 0) warn(g, 234, 24, 14);

  // eq, master effect
  const e = m.eq, eqOn = e.on && e.amount > 0;
  badge(g, 168, 56, 32, 12.5, 'EQ', eqOn ? P.enc[1] : P.encDim[1], eqOn ? P.white : P.dark);
  arrow(g, 180.5, 68.5, 180.5, 106.5, LINE); arrow(g, 187.5, 68.5, 187.5, 106.5, LINE);
  badge(g, 168, 107, 32, 12.5, 'FX', m.fx.on ? P.purple : P.deepPurple, m.fx.on ? P.white : P.slate);
  arrow(g, 200, 110.2, 213.5, 110.2, LINE); arrow(g, 200, 116.2, 213.5, 116.2, LINE);

  // master
  const o = m.master;
  g.rect(211, 45.5, 63, 93.5, BOX, { r: 6, w: 1.5 });
  g.text(pad2(o.left), 215.5, 55, { size: 6.2, color: P.encBright[0] });
  g.text(pad2(o.right), 269.5, 55, { size: 6.2, color: P.enc[1], align: 'right' });
  g.fader(235.5, 62, 38, o.left / 99, P.enc[0], { w: 10, capH: 4.5, ticks: 12 });
  g.fader(249.5, 62, 38, o.right / 99, P.enc[1], { w: 10, capH: 4.5, ticks: 12 });
  badge(g, 214.5, 107, 56, 12.5, 'MASTER', P.light, P.navy);
  badge(g, 214.5, 122, 36, 12.5, 'DRIVE', UNLIT, o.drive > 0 ? P.white : P.slate);
  if (o.left === 0 || o.right === 0) warn(g, 261, 128);
  if (eqOn && e.lowOn && e.midOn && e.highOn && e.low <= -9 && e.mid <= -9 && e.high <= -9) warn(g, 210, 62);   // on top of the box edge
  arrow(g, 270.5, 110.2, 286, 110.2, LINE); arrow(g, 270.5, 116.2, 286, 116.2, LINE);

  // output level and speaker
  for (let k = 0; k < 2; k++) {
    const lit = Math.round(r.out[k] * 10);
    for (let j = 0; j < 10; j++) g.circle(294.5 + k * 5, 96 - j * 4, 1.2, j < lit ? P.light : P.dark, { fill: true });
  }
  c.strokeStyle = P.light; c.lineWidth = 1.2; c.lineJoin = 'round';
  c.beginPath();
  c.rect(289.5, 110.2, 4.2, 6);
  c.moveTo(293.7, 110.2); c.lineTo(301, 105.8); c.lineTo(301, 120.6); c.lineTo(293.7, 116.2);
  c.stroke();
  if (!(s.volume > 0)) warn(g, 297, 47, 12);
}

/** The read-only overview of the whole signal chain (shift + mixer). */
export function soundPathView(app) {
  return app.soundPath || (app.soundPath = {
    soundPath: true,
    draw: (g, t) => drawPath(app, g, t),
    enc() {}, encTap() {},
  });
}

// ───────────── pages ─────────────

function fxView(app) {
  const m = () => mixerState(app);
  const screen = () => SCREENS['fx-' + m().fx.type] || null;
  // screens edit through app.setParam: route that to the master effect
  const shim = Object.create(app);
  shim.setParam = (...a) => setFxParam(app, a[a.length - 2], a[a.length - 1]);
  shim.setModuleOn = (...a) => put(app, 'fx', 'on', !!a[a.length - 1]);
  shim.patch = () => ({ fx: m().fx });
  const ctx = (t = 0) => ({ def: DEFS.fx[m().fx.type], p: m().fx.params, shift: app.shift, t, tele: app.tele, inst: null, mod: 'master', state: app.state, app: shim, patch: null,
    a: app.anim, hl: app.anim.hl, ease: (key, target, tau) => app.anim.ease(key, target, tau), spring: (key, target, freq, damp) => app.anim.spring(key, target, freq, damp) });
  return {
    draw(g, t) {
      const c = ctx(t), s = screen();
      if (s && s.draw) s.draw(g, c); else drawGeneric(g, c);
      if (!m().fx.on) {
        // top centre is free on every effect screen
        g.rect(146, 1.5, 28, 9, g.pal.bg, { fill: true, r: 3 });
        g.rect(146.5, 2, 27, 8, g.pal.dark, { r: 3 });
        g.text('OFF', 160, 6.2, { size: 4.6, color: g.pal.slate, align: 'center' });
      }
    },
    enc(i, ticks) {
      const s = screen(), c = ctx();
      if (s && s.enc && s.enc(i, ticks, c)) return;
      const shifted = app.shift ? paramForEnc(c.def, i, true) : null;
      const p = shifted || paramForEnc(c.def, i, false);
      if (p) setFxParam(app, p.id, stepParam(p, c.p[p.id], ticks, app.shift && !shifted));
    },
    encTap(i) { const s = screen(); if (s && s.encTap) s.encTap(i, ctx()); },
    key(id, down) { const s = screen(); return !!(s && s.key && s.key(id, down, ctx())); },
    note(index, down) { const s = screen(); return !!(s && s.note && s.note(index, down, ctx())); },
  };
}

function pages(app) {
  const m = () => mixerState(app);
  return [
    {
      draw: (g, t) => drawStrips(app, g, t),
      enc(i, ticks) {
        if (app.shift) put(app, 'pan', i, clamp(m().pan[i] + ticks, -50, 50));
        else put(app, 'level', i, clamp(m().level[i] + ticks, 0, 99));
      },
      encTap(i) { toggleMute(app, i); },
    },
    {
      draw: (g) => drawEq(app, g),
      enc(i, ticks) {
        const e = m().eq;
        if (i < 3) put(app, 'eq', BANDS[i].id, clamp(e[BANDS[i].id] + ticks, -9, 9));
        else put(app, 'eq', 'amount', clamp(e.amount + ticks, 0, 99));
      },
      encTap(i) { const k = i < 3 ? BANDS[i].on : 'on'; put(app, 'eq', k, !m().eq[k]); },
    },
    fxView(app),
    {
      draw: (g, t) => drawMaster(app, g, t),
      enc(i, ticks) {
        const o = m().master;
        if (i >= 2) { const k = i === 2 ? 'drive' : 'release'; put(app, 'master', k, clamp(o[k] + ticks, 0, 99)); return; }
        if (!app.shift) { const side = i ? 'right' : 'left'; setMasterLevel(app, side, o[side] + ticks); return; }
        // shift + turn: one toggle of the stereo link per gesture
        const r = rt(app), now = performance.now();
        if (now - r.linkT > 350) { put(app, 'master', 'link', !o.link); app.flash(o.link ? 'STEREO LINK' : 'LINK OFF'); }
        r.linkT = now;
      },
      encTap() {},
    },
  ];
}

/** shift + T3: pick the master effect. */
function browseFx(app) {
  const items = moduleItems('fx');
  const v = listView(app, {
    title: 'MASTER FX', items, index: items.findIndex((x) => x.id === mixerState(app).fx.type),
    onPick: (it) => { setFxType(app, it.id); app.state.page.mixer = 2; app.closeOverlay(); },
  });
  v.key = (id, down) => { if (down && id === 't3') { v.confirm(); return true; } return false; };
  app.openOverlay(v);
}

export const mixerMode = {
  id: 'mixer',
  view(app) {
    const v = this._views || (this._views = pages(app));
    return v[page(app)];
  },
  key(app, id, down) {
    const tk = /^t([1-4])$/.exec(id);
    if (tk) {
      if (!down) return true;
      const n = +tk[1] - 1, cur = page(app), open = !!app.overlay;
      if (app.shift && cur === 0 && !open) { toggleMute(app, n); return true; }
      if (app.shift && n === 2) { browseFx(app); return true; }
      if (n === 2 && cur === 2 && !open) put(app, 'fx', 'on', !mixerState(app).fx.on);   // pressing again toggles the effect
      app.state.page.mixer = n; app.closeOverlay(); app.store.touch();
      return true;
    }
    const sk = /^s([1-8])$/.exec(id);
    if (!sk) return false;
    const k = +sk[1];
    if (k <= 3) { if (down) loopKey(app, k); }  // loop in, loop out and loop on / off, as on the tape screen
    else if (k <= 6) trickKey(app, id, down);   // so do break, reverse and chop
    else if (down) memoDown(app, k - 7);        // the release is handled for every mode (see features/mixer.js)
    return true;
  },
};
