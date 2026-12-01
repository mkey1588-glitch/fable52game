// Tape mode: the tape screen, its encoders and its keys. Tape storage, key lights, the shifted
// transport keys and the tape browser live in features/tape.js and share the helpers exported here.
import { clamp, TAPE_SECONDS } from '../../shared/constants.js';
import { health } from '../storage.js';

export const NUM_TAPES = 8;
export const NAME_MAX = 10;
export const STYLES = [
  { id: 'studio', name: 'STUDIO 4-TRACK' },
  { id: 'vintage', name: 'VINTAGE 4-TRACK' },
  { id: 'porta', name: 'PORTA 4-TRACK' },
  { id: 'disc', name: 'DISC MINI' },
];
export const GRIDS = [4, 2, 1, 0.5];                 // beats per grid marker
export const GRID_NAMES = ['1 BAR', '1/2', '1/4', '1/8'];
export const SPEED_MIN = 0.25, SPEED_MAX = 2;
export const defaultName = (i) => 'TAPE ' + (i + 1);
export const styleName = (id) => (STYLES.find((x) => x.id === id) || STYLES[0]).name;
export const emptyTakes = () => [[], [], [], []];

const num = (v, lo, hi, def) => (typeof v === 'number' && v === v ? clamp(v, lo, hi) : def);
const checked = new WeakSet();

/**
 * state.tape with every key present and in range (older saved states miss some):
 * { track, cur (tape 0..7), speed (ratio), recLevel 0..1, recPan -1..1, loopIn, loopOut (seconds), loop,
 *   grid (beats), countIn, names[8], styles[8], secs[8] (tape position per tape), memo[2] }
 */
export function tapeState(app) {
  const s = app.state.tape || (app.state.tape = {});
  if (checked.has(s)) return s;
  s.track = num(s.track, 0, 3, 0) | 0;
  s.cur = num(s.cur, 0, NUM_TAPES - 1, 0) | 0;
  s.speed = num(s.speed, SPEED_MIN, SPEED_MAX, 1);
  s.recLevel = num(s.recLevel, 0, 1, 1);
  s.recPan = num(s.recPan, -1, 1, 0);
  s.loopIn = num(s.loopIn, 0, TAPE_SECONDS, 0);
  s.loopOut = num(s.loopOut, 0, TAPE_SECONDS, 8);
  s.loop = !!s.loop;
  s.grid = GRIDS.includes(s.grid) ? s.grid : 4;
  s.countIn = s.countIn !== false;
  const names = Array.isArray(s.names) ? s.names : [], styles = Array.isArray(s.styles) ? s.styles : [];
  const secs = Array.isArray(s.secs) ? s.secs : [], memo = Array.isArray(s.memo) ? s.memo : [];
  s.names = []; s.styles = []; s.secs = [];
  for (let i = 0; i < NUM_TAPES; i++) {
    const n = typeof names[i] === 'string' ? names[i].toUpperCase().slice(0, NAME_MAX).trim() : '';
    s.names.push(n || defaultName(i));
    s.styles.push(STYLES.some((x) => x.id === styles[i]) ? styles[i] : 'studio');
    s.secs.push(num(secs[i], 0, TAPE_SECONDS, 0));
  }
  s.memo = [memo[0] && typeof memo[0] === 'object' ? memo[0] : null, memo[1] && typeof memo[1] === 'object' ? memo[1] : null];
  checked.add(s);
  return s;
}

/** Things the tape screen and the tape feature share that are not saved. */
export function tapeRt(app) {
  return app.tapeRt || (app.tapeRt = {
    takes: emptyTakes(),                        // takes of the loaded tape: [{start, end}] per track, seconds
    used: new Array(NUM_TAPES).fill(false),     // which tapes hold audio
    left: false, right: false, wind: 0,         // arrow keys held, resulting wind direction
    tricks: {},                                 // momentary tape tricks held
    recKey: false,                              // record key held
    recFrom: -1,                                // where the running recording began (seconds), -1 = none
    tele: null, teleAt: 0, sec: 0, meter: 0,    // last telemetry seen by the screen, shown position, level meter
    hold: 0,                                    // no loop point sync from telemetry before this time (ms)
  });
}

/** Change one tape setting: state, audio host, storage. */
export function setTape(app, key, v) {
  tapeState(app);
  tapeRt(app).hold = performance.now() + 400;
  app.set('tape.' + key, v);
}

/** The settings the audio host needs for the loaded tape (the tape group of its init snapshot). */
export function hostSettings(app) {
  const s = tapeState(app);
  return {
    track: s.track, speed: s.speed, recLevel: s.recLevel, recPan: s.recPan, loopIn: s.loopIn, loopOut: s.loopOut,
    loop: s.loop, style: s.styles[s.cur], grid: s.grid, countIn: s.countIn,
  };
}

function tempo(app) {
  const t = app.tele && app.tele.bpm, b = app.state.tempo && app.state.tempo.bpm;
  return t > 0 ? t : b > 0 ? b : 120;
}

// ───────────── keys ─────────────

/** Arrow keys wind the tape while held. Harmless for a key that is not held. */
export function windKey(app, id, down) {
  const r = tapeRt(app);
  if (!down && !r[id]) return;
  r[id] = down;
  r.wind = down ? (id === 'left' ? -1 : 1) : r.left ? -1 : r.right ? 1 : 0;
  app.send({ t: 'tape', cmd: 'wind', dir: r.wind });
}

const TRICKS = { s4: 'break', s5: 'reverse', s6: 'chop' };

/** Break, reverse and chop act while their key is held. */
export function trickKey(app, id, down) {
  const r = tapeRt(app), cmd = TRICKS[id];
  if (!cmd || (!down && !r.tricks[id])) return;
  r.tricks[id] = down;
  app.send({ t: 'tape', cmd, on: down });
}

/** A key came up (in any mode): let go of whatever tape mode was holding with it. */
export function releaseKey(app, id) {
  if (id === 'left' || id === 'right') windKey(app, id, false);
  else trickKey(app, id, false);
}

function memoKey(app, i) {
  const s = tapeState(app);
  if (app.shift) {
    s.memo[i] = { speed: s.speed, loop: s.loop, loopIn: s.loopIn, loopOut: s.loopOut };
    app.store.touch();
    app.flash(`MEMO ${i + 1} STORED`);
    return;
  }
  const m = s.memo[i];
  if (!m) { app.flash(`MEMO ${i + 1} EMPTY`); return; }
  setTape(app, 'speed', num(m.speed, SPEED_MIN, SPEED_MAX, 1));
  setTape(app, 'loopIn', num(m.loopIn, 0, TAPE_SECONDS, 0));
  setTape(app, 'loopOut', num(m.loopOut, 0, TAPE_SECONDS, 8));
  setTape(app, 'loop', !!m.loop);
}

/** Sound keys 1 to 3 (pressed): loop in and loop out at the tape position, loop on / off. Also used by mixer mode. */
export function loopKey(app, n) {
  const s = tapeState(app);
  if (n === 3) { setTape(app, 'loop', !s.loop); return; }
  if (app.audio && app.audio.ready) {
    // the host sets the point where the tape is right now; the state follows from telemetry
    tapeRt(app).hold = 0;
    app.send({ t: 'tape', cmd: n === 1 ? 'loopIn' : 'loopOut' });
    return;
  }
  // no host yet: the same rule here (a point that would cross the other one takes it along)
  const p = s.secs[s.cur] || 0, a = Math.min(s.loopIn, s.loopOut), b = Math.max(s.loopIn, s.loopOut);
  setTape(app, 'loopIn', n === 1 ? p : p <= a ? Math.max(0, p - (b - a)) : a);
  setTape(app, 'loopOut', n === 2 ? p : p >= b ? Math.min(TAPE_SECONDS, p + b - a) : b);
}

function key(app, id, down) {
  const tk = /^t([1-4])$/.exec(id);
  if (tk) { if (down) setTape(app, 'track', +tk[1] - 1); return true; }
  if (id === 'left' || id === 'right') {
    if (down && app.shift) app.send({ t: 'tape', cmd: 'jump', dir: id === 'left' ? -1 : 1 });
    else windKey(app, id, down);
    return true;
  }
  if (id === 'lift') { if (down) app.send({ t: 'tape', cmd: 'lift', all: app.shift }); return true; }
  if (id === 'drop') { if (down) app.send({ t: 'tape', cmd: 'drop', merge: app.shift }); return true; }
  if (id === 'split') { if (down) app.send({ t: 'tape', cmd: app.shift ? 'join' : 'split' }); return true; }
  const sk = /^s([1-8])$/.exec(id);
  if (!sk) return false;
  const n = +sk[1];
  if (n >= 4 && n <= 6) { trickKey(app, id, down); return true; }
  if (!down) return true;
  if (n <= 3) loopKey(app, n);
  else memoKey(app, n - 7);
  return true;
}

// ───────────── encoders ─────────────

function enc(app, i, ticks) {
  const s = tapeState(app), shift = app.shift;
  if (i === 0) {
    if (shift) app.send({ t: 'tape', cmd: 'slide', delta: ticks * Math.abs(ticks) * 0.01 });
    else app.send({ t: 'tape', cmd: 'scrub', delta: ticks * 0.1 });
  } else if (i === 1) {
    const step = 15 / tempo(app);                     // a 16th note
    if (s.loopIn > s.loopOut) { const a = s.loopOut; setTape(app, 'loopOut', s.loopIn); setTape(app, 'loopIn', a); }
    if (shift) setTape(app, 'loopIn', clamp(s.loopIn + ticks * step, 0, Math.max(0, s.loopOut - step)));
    else setTape(app, 'loopOut', clamp(s.loopOut + ticks * step, Math.min(TAPE_SECONDS, s.loopIn + step), TAPE_SECONDS));
  } else if (i === 2) {
    const sp = clamp(Math.abs(s.speed) || 1, SPEED_MIN, SPEED_MAX);
    if (shift) setTape(app, 'speed', clamp(Math.round(sp * 100) + ticks, SPEED_MIN * 100, SPEED_MAX * 100) / 100);
    else setTape(app, 'speed', 2 ** (clamp(Math.round(12 * Math.log2(sp)) + ticks, -24, 12) / 12));
  } else if (i === 3) {
    if (shift) setTape(app, 'recPan', clamp(Math.round(s.recPan * 50) + ticks, -50, 50) / 50);
    else setTape(app, 'recLevel', clamp(Math.round(s.recLevel * 99) + ticks, 0, 99) / 99);
  }
}

// ───────────── screen ─────────────

const WARM = '#3f3933', LANE = '#29221d', TAKE = '#6a5c4e', BLACK = '#000';
const PX = 160.3;                                            // playhead: the tape scrolls under it
const LX0 = 10.2, LX1 = 309.8, LANE_Y = [129.4, 134.7, 139.9, 145.1], LANE_H = 3.9, LOOP_Y = 122.7;
const RLX = 96.3, RRX = 224.3, RY = 59.8, R_FLANGE = 36.5, R_PACK = 33.2, R_HUB = 20.3;
const GLX = 95.4, GRX = 225.2, GY = 110.2, OLX = 118.4, ORX = 202.2, OY = 108.2;
const MX = 303.7, MY0 = 16.3, MY1 = 113;                     // recording level line
const RUN = 40;                                              // tape passing a reel per second at normal speed (display units)
const TAU = Math.PI * 2;
const pad2 = (n) => (n < 10 ? '0' : '') + n;

// what moves between frames (display only, not saved)
const MO = {
  at: -1, tape: -1, pos: 0,              // time of the last frame, tape shown, shown position (seconds)
  spin: 0, aL: 0, aR: 0,                 // reel speed in tape seconds per second (with inertia), reel angles
  sym: -1, old: -1, symAt: -1,           // transport symbol, the one before it, time of the change
  track: -1, trackAt: -1,                // selected track, time it changed
  touch: [Infinity, Infinity, Infinity, Infinity], shifted: [false, false, false, false],   // encoder turns: with shift?
};

function counter(sec) {
  const cs = Math.max(0, Math.floor(sec * 100 + 1e-6));
  return `${pad2(Math.floor(cs / 6000))}:${pad2(Math.floor(cs / 100) % 60)}:${pad2(cs % 100)}`;
}

/** Text in `base` that lights up towards `lit` by k (0..1). */
function litText(g, str, x, y, size, base, lit, k, align, w, spacing) {
  g.text(str, x, y, { size, color: base, align, w, spacing });
  if (k > 0.01) {
    const c = g.ctx, al = c.globalAlpha;
    c.globalAlpha = al * (k < 1 ? k : 1);
    g.text(str, x, y, { size, color: lit, align, w, spacing });
    c.globalAlpha = al;
  }
}

/** Disc (or ring, when w is given) in `base`, lit towards `lit` by k (0..1). */
function litDot(g, x, y, r, base, lit, k, w) {
  const c = g.ctx, al = c.globalAlpha, fill = !w;
  g.circle(x, y, r, base, { fill, w });
  if (k > 0.01) { c.globalAlpha = al * (k < 1 ? k : 1); g.circle(x, y, r, lit, { fill, w }); c.globalAlpha = al; }
}

/** One reel. a = angle, sweep = how far it turns per frame: a fast reel smears into its direction of travel. */
function reel(g, x, y, pack, a, sweep) {
  const pal = g.pal, c = g.ctx, sn = Math.sin(a), cs = Math.cos(a);
  const fast = sweep > 0.07 || sweep < -0.07, sw = sweep > 0.5 ? 0.5 : sweep < -0.5 ? -0.5 : sweep;
  if (pack > R_HUB + 0.5) g.circle(x, y, pack, WARM, { fill: true });
  g.circle(x, y, R_FLANGE, pal.white, { w: 1.3 });
  if (fast) {
    // fading copies of the spoke trail behind it
    for (let k = 1; k <= 3; k++) {
      const b = a - sw * k * 0.7, bs = Math.sin(b), bc = Math.cos(b);
      c.globalAlpha = 0.44 - k * 0.11;
      g.line(x - bs * 31.6, y + bc * 31.6, x + bs * 31.6, y - bc * 31.6, pal.light, 1.2);
    }
    c.globalAlpha = 1;
  }
  g.line(x - sn * 31.6, y + cs * 31.6, x + sn * 31.6, y - cs * 31.6, pal.light, 1.2);
  g.circle(x, y, R_HUB, pal.white, { fill: true });
  g.circle(x, y, 10.9, BLACK, { fill: true });
  for (let k = 0; k < 3; k++) {
    const b = a + k * 2.0944, bs = Math.sin(b), bc = Math.cos(b);
    if (fast) {
      // the hub notches stretch into short arcs
      const b0 = b - Math.PI / 2;
      c.globalAlpha = 0.4; c.lineCap = 'butt';
      g.arc(x, y, 11.9, sw > 0 ? b0 - sw * 2 : b0, sw > 0 ? b0 : b0 - sw * 2, BLACK, 3);
      c.lineCap = 'round'; c.globalAlpha = 1;
    }
    g.line(x + bs * 10, y - bc * 10, x + bs * 13.4, y - bc * 13.4, BLACK, 2.2);
  }
  g.circle(x, y, 2, pal.white, { fill: true });
}

/** Where a line from (px, py) touches the circle; side -1 = left of the centre line, 1 = right. */
function tangent(px, py, cx, cy, rad, side, out) {
  const dx = cx - px, dy = cy - py, d = Math.sqrt(dx * dx + dy * dy);
  if (d <= rad + 0.01) { out[0] = px; out[1] = py; return out; }
  const a = Math.atan2(dy, dx) + side * Math.asin(rad / d), l = Math.sqrt(d * d - rad * rad);
  out[0] = px + Math.cos(a) * l; out[1] = py + Math.sin(a) * l;
  return out;
}
const TL = [0, 0], TR = [0, 0];

/** Solid triangle centred on (x, y); w > 0 points right, w < 0 left. */
function tri(g, x, y, w, h, color) {
  const c = g.ctx;
  c.beginPath(); c.moveTo(x - w / 2, y - h / 2); c.lineTo(x + w / 2, y); c.lineTo(x - w / 2, y + h / 2); c.closePath();
  c.fillStyle = color; c.fill();
  c.strokeStyle = color; c.lineWidth = 1.2; c.lineJoin = 'round'; c.stroke();
}

/** One transport symbol centred on (x, y): 0 stop, 1 play, 2 play backwards, 3 record, 4 rewind, 5 wind on, 6 count-in. */
function symbol(g, id, tp, a, x, y) {
  const pal = g.pal, c = g.ctx, al = c.globalAlpha;
  if (id === 6) {
    // the ring gives on every beat of the count
    const k = 1 - a.pulse(1);
    g.circle(x, y, 7.6 + 1.2 * k * k, pal.red, { w: 1.4 });
    if (tp && tp.count > 0) g.text(String(tp.count), x, y, { size: 7, align: 'center' });
    else if ((a.t * 4) % 1 < 0.5) g.circle(x, y, 2.6, pal.red, { fill: true });
  } else if (id === 4 || id === 5) {
    // the two arrows chase each other in the direction of travel
    const d = id === 4 ? -1 : 1, ph = (a.t * 3.2) % 1;
    c.globalAlpha = al * (0.62 + 0.38 * Math.cos(TAU * ph));
    tri(g, x - 5.9 * d, y, 10.2 * d, 12, pal.white);
    c.globalAlpha = al * (0.62 + 0.38 * Math.cos(TAU * (ph - 0.3)));
    tri(g, x + 5.9 * d, y, 10.2 * d, 12, pal.white);
    c.globalAlpha = al;
  } else if (id === 3) {
    // recording: the dot swells on every beat and sends out a ring
    const ph = a.pulse(1), k = (1 - ph) * (1 - ph);
    c.globalAlpha = al * (1 - ph) * 0.6;
    g.circle(x, y, 7.4 + ph * 5.2, pal.red, { w: 1.2 });
    c.globalAlpha = al;
    g.circle(x, y, 6.2 + 1.3 * k, pal.red, { fill: true });
  } else if (id === 1 || id === 2) tri(g, x + (id === 2 ? -0.8 : 0.8), y, id === 2 ? -13 : 13, 14, pal.white);
  else g.rect(x - 6, y - 6, 12, 12, pal.white, { fill: true, r: 1.2 });
}

function transport(g, tp, wind, a) {
  const pal = g.pal, c = g.ctx, x = 160, y = 61;
  const id = tp && tp.counting ? 6 : wind ? (wind < 0 ? 4 : 5) : tp && tp.recording ? 3 : tp && tp.playing ? (tp.reverse ? 2 : 1) : 0;
  if (id !== MO.sym) { MO.old = MO.sym; MO.sym = id; MO.symAt = MO.old < 0 ? -1 : a.t; }
  const p = (a.t - MO.symAt) / 0.15;
  if (p < 1 && MO.old >= 0) {
    // a change of symbol: the old one shrinks away while the new one grows in, a touch past its size
    const e = 1 - (1 - p) * (1 - p), k0 = 1 - 0.45 * e, k1 = 0.5 + 0.5 * e + 0.14 * Math.sin(Math.PI * e);
    c.save(); c.translate(x, y); c.scale(k0, k0); c.globalAlpha = 1 - e; symbol(g, MO.old, tp, a, 0, 0); c.restore();
    c.save(); c.translate(x, y); c.scale(k1, k1); c.globalAlpha = e; symbol(g, id, tp, a, 0, 0); c.restore();
  } else symbol(g, id, tp, a, x, y);
  if (tp && tp.armed && !tp.recording && !tp.counting) {
    // armed: the ring waits with a slow glow
    c.globalAlpha = 0.6 + 0.4 * Math.cos(a.t * 5);
    g.circle(x + 16.5, y - 5.5, 2.7, pal.red, { w: 1.3 });
    c.globalAlpha = 1;
  }
}

function draw(app, g, t) {
  const s = tapeState(app), r = tapeRt(app), a = app.anim, pal = g.pal, c = g.ctx, shift = app.shift;
  const tele = app.tele || null, tp = (tele && tele.tape) || null;
  const len = tp && tp.length > 0 ? tp.length : TAPE_SECONDS, dt = a.dt, hl = a.hl;

  // telemetry comes about 34 times a second: let the tape run on between frames
  if (tele !== r.tele) {
    r.tele = tele; r.teleAt = t;
    if (tp && tp.recording) { if (r.recFrom < 0) r.recFrom = +tp.sec || 0; } else r.recFrom = -1;
  }
  let sec = s.secs[s.cur] || 0, vel = 0;
  if (tp) {
    const still = tp.moving === false && !tp.playing;
    vel = still ? 0 : typeof tp.vel === 'number' ? tp.vel : tp.playing ? (tp.reverse ? -1 : 1) * (tp.speed || 1) : 0;
    // plain playback has a shared, extrapolated position; winding and braking run on with their own velocity
    const plain = tp.playing && Math.abs(vel - (tp.reverse ? -1 : 1) * (tp.speed || 1)) < 0.01;
    sec = plain ? a.tapeSec : (+tp.sec || 0) + vel * clamp(t - r.teleAt, 0, 0.08);
  }
  sec = clamp(sec, 0, len); r.sec = sec;

  // shown position: carried on by the tape's velocity and drawn gently onto the telemetry, so the picture
  // moves evenly at the display rate. A tape at rest glides to a new place; a running one jumps (loop, locate).
  const fresh = MO.at < 0 || t - MO.at > 0.25 || MO.tape !== s.cur;
  MO.at = t; MO.tape = s.cur;
  let pos = sec, run = 0;
  if (!fresh) {
    pos = MO.pos + vel * dt;
    const d = sec - pos, lim = vel === 0 ? 12 : 0.25 + 0.1 * Math.abs(vel);
    if (d > lim || d < -lim) pos = sec;
    else {
      pos += d * (1 - Math.exp(-dt / 0.045));
      if (vel === 0 && sec - pos < 3e-4 && pos - sec < 3e-4) pos = sec;
      pos = clamp(pos, 0, len);
      run = pos - MO.pos;                                    // tape that passed the head since the last frame
    }
  }
  MO.pos = pos;
  const bpm = tempo(app), pps = bpm / 5;                     // one beat is 12 units wide
  const X = (v) => PX + (v - pos) * pps;

  // which function an encoder had when it was last turned: its highlight stays with that value
  for (let i = 0; i < 4; i++) { if (a.touch[i] < MO.touch[i]) MO.shifted[i] = shift; MO.touch[i] = a.touch[i]; }
  const h0 = MO.shifted[0] ? 0 : hl[0], h1 = hl[1], h2 = hl[2], h3 = MO.shifted[3] ? 0 : hl[3], h3p = MO.shifted[3] ? hl[3] : 0;

  // selected track (grows for a moment when it changes) and counter (lights up while scrubbing)
  if (s.track !== MO.track) { MO.trackAt = MO.track < 0 ? -1 : a.t; MO.track = s.track; }
  const tk = a.t - MO.trackAt < 0.6 ? Math.exp(-(a.t - MO.trackAt) / 0.1) : 0;
  g.text(String(s.track + 1), 10, 21.3, { size: 20 + 3 * tk, w: 1.5 });
  litText(g, counter(pos), 160.5, 17.9, 10.5 + 0.8 * h0, pal.white, g.enc(0, 'encBright'), 0.85 * h0, 'center', 1.35, 0.6);

  // recording pan: the bright tick slides between the outer ones
  for (let i = 0; i < 5; i++) g.line(141.4 + i * 9.45, 33.2, 141.4 + i * 9.45, 39.6, WARM, 1.3);
  const panX = PX + a.ease('pan', clamp(s.recPan, -1, 1), 0.06) * 18.9;
  g.line(panX, 32.5 - 1.5 * h3p, panX, 40.3 + 1.5 * h3p, shift ? g.enc(3, 'encBright') : pal.white, 1.5 + 0.6 * h3p);
  if (h3p > 0.01 && !shift) {
    c.globalAlpha = h3p;
    g.line(panX, 32.5 - 1.5 * h3p, panX, 40.3 + 1.5 * h3p, g.enc(3, 'encBright'), 1.5 + 0.6 * h3p);
    c.globalAlpha = 1;
  }

  // reels: the left one empties into the right one. They turn by the tape that passes them, through a little
  // inertia (spin-up, coast-down), and faster as their pack gets smaller.
  const f = clamp(pos / len, 0, 1), span = R_PACK * R_PACK - R_HUB * R_HUB;
  const rl = Math.sqrt(R_HUB * R_HUB + (1 - f) * span), rr = Math.sqrt(R_HUB * R_HUB + f * span);
  let v = run / dt;
  if (v > 24) v = 24; else if (v < -24) v = -24;
  MO.spin += (v - MO.spin) * (1 - Math.exp(-dt / (v * v > MO.spin * MO.spin ? 0.11 : 0.2)));
  if (v === 0 && MO.spin < 0.004 && MO.spin > -0.004) MO.spin = 0;
  const wl = (-MO.spin * RUN * dt) / rl, wr = (-MO.spin * RUN * dt) / rr;      // turn of each reel in this frame
  MO.aL = (MO.aL + wl) % TAU; MO.aR = (MO.aR + wr) % TAU;
  reel(g, RLX, RY, rl, MO.aL, wl);
  reel(g, RRX, RY, rr, MO.aR, wr);

  // transport symbol and tape speed
  const wind = r.wind || (tp && !tp.playing && Math.abs(vel) > 6 ? Math.sign(vel) : 0);
  transport(g, tp, wind, a);
  litText(g, Math.round(s.speed * 100) + '%', 161.5, 80.8, 10 + 1.3 * h2, pal.slate, g.enc(2, 'encBright'), h2, 'center', 1.3);

  // what the keyboard plays (and so what gets recorded): it lights up with the sound and gives at a note-on
  const snd = Math.min(1, a.level * 2.2), pop = 1 + 0.08 * a.kick;
  if (app.inst === 'drum') {
    g.icon('drum', 29, 98.5, 22 * pop, pal.dark, { w: 1.6 });
    if (snd > 0.02) { c.globalAlpha = snd; g.icon('drum', 29, 98.5, 22 * pop, pal.light, { w: 1.6 }); c.globalAlpha = 1; }
  } else {
    g.icon('synth', 29.6, 98.8, 32 * pop, pal.dark, { w: 1.7 });
    if (snd > 0.02) { c.globalAlpha = snd; g.icon('synth', 29.6, 98.8, 32 * pop, pal.light, { w: 1.7 }); c.globalAlpha = 1; }
  }

  // tape path: pack, guide, roller, head and back up
  tangent(GLX, GY, RLX, RY, rl, -1, TL); tangent(GRX, GY, RRX, RY, rr, 1, TR);
  c.strokeStyle = WARM; c.lineWidth = 1.3; c.beginPath();
  c.moveTo(TL[0], TL[1]); c.lineTo(GLX, GY); c.lineTo(OLX, OY); c.lineTo(PX, 110.5); c.lineTo(ORX, OY); c.lineTo(GRX, GY); c.lineTo(TR[0], TR[1]);
  c.stroke();
  g.circle(GLX, GY, 3.2, pal.light, { fill: true }); g.circle(GRX, GY, 3.2, pal.light, { fill: true });
  g.circle(OLX, OY, 5.2, BLACK, { fill: true }); g.circle(OLX, OY, 4.6, pal.light, { w: 1.3 });
  g.circle(ORX, OY, 5.2, BLACK, { fill: true }); g.circle(ORX, OY, 4.6, pal.light, { w: 1.3 });
  c.fillStyle = pal.white; c.beginPath();
  c.moveTo(153.7, 99.8); c.lineTo(166.9, 99.8); c.lineTo(166.9, 108.8); c.quadraticCurveTo(PX, 112.8, 153.7, 108.8); c.closePath(); c.fill();
  g.line(PX, 104.6, PX, 110.4, BLACK, 1.3);

  // grid markers
  const m = (s.grid * 60) / bpm, perBar = Math.max(1, Math.round(4 / s.grid));
  const k0 = Math.max(0, Math.ceil((sec - (PX - LX0) / pps) / m - 1e-9));
  const k1 = Math.min(Math.floor(len / m + 1e-9), Math.floor((sec + (LX1 - PX) / pps) / m + 1e-9));
  for (let k = k0; k <= k1; k++) {
    const x = X(k * m), bar = k % perBar === 0;
    g.line(x, bar ? 119.6 : 121, x, bar ? 126 : 124.6, bar ? pal.slate : pal.dark, 1);
  }

  // loop: ring = in point, dot = out point
  const li = Math.min(s.loopIn, s.loopOut), lo = Math.max(s.loopIn, s.loopOut), xi = X(li), xo = X(lo);
  const lc = s.loop ? g.enc(1) : g.enc(1, 'encDim');
  if (xo > LX0 && xi < LX1) g.line(Math.max(xi, LX0), LOOP_Y, Math.min(xo, LX1), LOOP_Y, lc, 1.3);
  if (xi >= LX0 && xi <= LX1) {
    g.circle(xi, LOOP_Y, 3.6, BLACK, { fill: true });
    g.circle(xi, LOOP_Y, 2.9, shift ? g.enc(1, 'encBright') : lc, { w: 1.4 });
  }
  if (xo >= LX0 && xo <= LX1) g.circle(xo, LOOP_Y, 3.5, lc, { fill: true });

  // track lanes with the takes around the playhead
  const x0 = Math.max(LX0, X(0)), x1 = Math.min(LX1, X(len));
  const recording = !!(tp && tp.recording) && r.recFrom >= 0;
  for (let tr = 0; tr < 4; tr++) {
    const y = LANE_Y[tr], sel = tr === s.track, tk = r.takes[tr];
    if (x1 > x0) g.rect(x0, y, x1 - x0, LANE_H, LANE, { fill: true });
    if (tk) {
      for (let i = 0; i < tk.length; i++) {
        const a = X(tk[i].start), b = X(tk[i].end);
        if (b < LX0 || a > LX1) continue;
        const xa = Math.max(a, LX0), w = Math.max(Math.min(b, LX1) - xa, 0.8);
        const under = sel && tk[i].start <= sec && sec < tk[i].end;
        g.rect(xa - 0.5, y, w + 1, LANE_H, BLACK, { fill: true });
        g.rect(xa + 0.4, y, Math.max(w - 0.8, 0.5), LANE_H, sel ? g.enc(0, under ? 'encBright' : 'enc') : TAKE, { fill: true });
      }
    }
    if (sel && recording) {
      const a = Math.max(X(Math.min(r.recFrom, sec)), LX0), b = Math.min(X(Math.max(r.recFrom, sec)), LX1);
      if (b > a) g.rect(a, y, Math.max(b - a, 0.8), LANE_H, pal.red, { fill: true });
    }
  }

  // recording level: dot = set level, bar = what is arriving at the tape
  g.line(MX, MY0, MX, MY1, pal.deepPurple, 1.4);
  const live = tele ? Math.max(+tele.instPeak || 0, +tele.input || 0) * s.recLevel : 0;
  const lv = Math.min(1, Math.sqrt(live));
  r.meter = lv > r.meter ? lv : r.meter * 0.92;
  if (r.meter > 0.012) g.line(MX, MY1, MX, MY1 - r.meter * (MY1 - MY0), pal.red, 1.6);
  g.circle(MX, MY1 - s.recLevel * (MY1 - MY0), 3.2, shift ? g.enc(3, 'encDim') : pal.red, { fill: true });

  // tape and style names
  g.text(s.names[s.cur], LX0, 155.6, { size: 4.6, color: pal.slate });
  if (health.db !== 'ok') g.text('NOT SAVED', LX0 + g.textWidth(s.names[s.cur], 4.6) + 7, 155.6, { size: 4.6, color: pal.red });   // storage is off or full
  g.text(styleName(s.styles[s.cur]), LX1, 155.6, { size: 4.6, color: pal.slate, align: 'right' });

  g.line(PX, 113.8, PX, 151.7, pal.light, 1.3);
}

export const tapeMode = {
  id: 'tape',
  view(app) {
    return this._view || (this._view = {
      draw: (g, t) => draw(app, g, t),
      enc: (i, ticks) => enc(app, i, ticks),
      encTap() {},
    });
  },
  key(app, id, down) { return key(app, id, down); },
};
