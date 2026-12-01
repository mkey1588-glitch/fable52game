// Sampler screen: the stereo waveform of the patch's sample with the start, loop in, loop out and end
// markers in their encoder colours; direction, tuning, loop fade and gain along the top.
// Tapping an encoder zooms in around its marker (fine steps); tapping it again zooms out.
// Shift + tap on the ochre encoder switches the tune encoder between semitones and cents.
// Sampling: while the input is switched on the screen waits in standby and a musical key records from
// the selected input for as long as it is held, at most six seconds; the input then switches off again so
// the keys play the new take. Shift + a musical key records directly, whatever the input is doing.
// The input feature opens the source and the files feature stores the take when they are present;
// without them the screen talks to the audio host and stores the take itself.
// Motion: every sounding voice has a playhead that starts at the play-in point, follows the direction and
// the loop and fades after the key is let go; markers and the zoom window glide.
import { KEY_IS_BLACK, NUM_KEYS } from '../../shared/constants.js';
import { stepParam } from '../../shared/defs/util.js';
import { POINTS, SPAN, MAX_SECONDS, BASE_MIDI, region, fadeSpan } from '../../shared/defs/engine-sampler.js';

const X0 = 16, W = 288, TOP = 30, PH = 56, GAP = 6, BOTTOM = TOP + PH * 2 + GAP;
const ZOOM_SPAN = 25, ZOOM_STEP = 0.1, STEP = 5, BINS = 1024;

const S = { zoom: -1, finer: false, armed: false, recKey: -1, pending: false, stopAt: 0, hooked: false, seen: -1 };
const waves = new Map();    // sampleId -> { ready, n, L, R, ov, gain, at }
// playheads: one slot per sounding voice; state 0 free, 1 running, 2 released, 3 ran out with the key still down
const HN = 8, GLIDE = 0.07;
const hNote = new Int16Array(HN), hSt = new Int8Array(HN), hT0 = new Float64Array(HN), hRel = new Float64Array(HN), hPos = new Float32Array(HN), hDir = new Int8Array(HN);
let hitAt = -Infinity;
const vals = [0, 0, 0, 0], shownVals = [0, 0, 0, 0], ORDER = [0, 3, 1, 2], NO_HL = [0, 0, 0, 0];
const top = new Float32Array(W + 1), bot = new Float32Array(W + 1);
const reg = {};

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const signed = (v) => (v > 0 ? '+' : '') + Math.round(v);
const patchOf = (c) => c.patch || (c.app && c.app.patch ? c.app.patch(c.inst) : null);
const inputOn = (app) => !!(app && app.input && app.input.on);
/** True when the input and files features record and store takes; the screen then only drives them. */
const managed = (app) => !!(app && app.input && app.input.startSampling && app.files && app.files.loadSample);

// ───────────── sample overview ─────────────

function build(w, s) {
  const n = Math.min(s.L.length, Math.floor(MAX_SECONDS * (s.sr || 44100))), R = s.R || s.L;
  const ov = [new Float32Array(BINS), new Float32Array(BINS), new Float32Array(BINS), new Float32Array(BINS)];
  let peak = 0;
  for (let ch = 0; ch < 2; ch++) {
    const src = ch ? R : s.L, mn = ov[ch * 2], mx = ov[ch * 2 + 1];
    for (let k = 0; k < BINS; k++) {
      const i0 = Math.floor((k * n) / BINS), i1 = Math.floor(((k + 1) * n) / BINS);
      let lo = src[i0] || 0, hi = lo;
      for (let i = i0 + 1; i < i1; i++) { const v = src[i]; if (v < lo) lo = v; else if (v > hi) hi = v; }
      mn[k] = lo; mx[k] = hi;
      if (-lo > peak) peak = -lo;
      if (hi > peak) peak = hi;
    }
  }
  w.n = n; w.L = s.L; w.R = R; w.ov = ov; w.gain = Math.min(4, 0.95 / Math.max(peak, 0.01)); w.ready = n > 1;
}

function wave(c) {
  const p = patchOf(c), id = p && p.sampleId;
  if (!id || !c.app || !c.app.samples) return null;
  let w = waves.get(id);
  if (w && w.failed && c.t - w.at > 2) { waves.delete(id); w = null; }
  if (!w) {
    w = { ready: false, failed: false, at: c.t };
    if (waves.size >= 6) waves.delete(waves.keys().next().value);
    waves.set(id, w);
    Promise.resolve(c.app.samples.resolve(id)).then((s) => { if (s && s.L && s.L.length > 1) build(w, s); else w.failed = true; }).catch(() => { w.failed = true; });
  }
  return w.ready ? w : null;
}

// ───────────── sampling ─────────────

function store(app, m) {
  const inst = 'synth', sr = m.sr || app.audio.sampleRate, L = m.L, R = m.R || m.L;
  if (app.patch(inst).engine.type !== 'sampler') return;
  if (!L || L.length < sr * 0.03) { app.flash('TOO SHORT'); return; }
  let pk = 0;
  for (let i = 0; i < L.length; i++) { const a = Math.abs(L[i]), b = Math.abs(R[i]); if (a > pk) pk = a; if (b > pk) pk = b; }
  if (pk < 1e-4) { app.flash('NO SIGNAL'); return; }
  // bring quiet takes up to a useful level; short ramps at both ends
  const k = Math.min(8, 0.9 / pk), n = L.length, f = Math.min(n >> 1, Math.round(sr * 0.002));
  for (let i = 0; i < n; i++) { L[i] *= k; if (R !== L) R[i] *= k; }
  for (let i = 0; i < f; i++) {
    const g = i / f;
    L[i] *= g; L[n - 1 - i] *= g;
    if (R !== L) { R[i] *= g; R[n - 1 - i] *= g; }
  }
  const sample = { L, R, sr };
  const use = (id) => {
    const patch = app.patch(inst);
    if (!id || patch.engine.type !== 'sampler') return;
    patch.sampleId = id;
    const fresh = { start: 0, loopIn: SPAN, loopOut: SPAN, end: SPAN, direction: 0, tune: 0, fine: 0 };
    for (const key in fresh) app.setParam(inst, 'engine', key, fresh[key]);
    app.samples.sync(inst);
    app.store.touch();
    app.flash('SAMPLED');
  };
  Promise.resolve(app.samples.saveUser(sample)).then(use).catch(() => {
    // storage refused it: keep the take for this session
    const id = 'user:session' + Date.now().toString(36);
    if (app.samples.cache) { app.samples.cache.set(id, sample); use(id); } else app.flash('NOT SAVED');
  });
}

function hook(app) {
  if (S.hooked || !app || !app.eventHooks) return;
  S.hooked = true;
  app.eventHooks.push((m) => {
    if (!m || m.name !== 'sampled' || !S.pending || m.claimed) return;
    S.pending = false; S.armed = false; S.recKey = -1;
    if (managed(app)) {
      // stored by the files feature; a real take ends standby so the keys play again
      if (m.L && m.L.length > 1024 && inputOn(app) && app.input.setOn) app.input.setOn(false);
      return;
    }
    m.claimed = true;
    store(app, m);
  });
}

function begin(app, inst) {
  if (!(app.input && app.input.startSampling)) {
    app.send({ t: 'sampler', cmd: 'start', inst, seconds: MAX_SECONDS, source: 'input' });
    return;
  }
  // the source may have to be opened first; the key can be up again by the time it is
  Promise.resolve(app.input.startSampling(inst, MAX_SECONDS)).then((ok) => {
    if (!ok) S.pending = false;
    else if (S.recKey < 0 && S.pending) { S.pending = false; if (app.input.cancelSampling) app.input.cancelSampling(); else app.send({ t: 'sampler', cmd: 'cancel' }); }
  }).catch(() => { S.pending = false; });
}

function end(app) {
  if (app.input && app.input.stopSampling) app.input.stopSampling(); else app.send({ t: 'sampler', cmd: 'stop' });
}

/** Recorder state as the audio host reports it for this instrument. */
function recState(c) {
  const r = c.tele && c.tele.sampler;
  return r && r.state && r.state !== 'idle' && (!r.inst || r.inst === c.inst) ? r : null;
}

// ───────────── drawing ─────────────

function roundPath(x, X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y);
  x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}

/** Filled min / max silhouette of one channel between positions u0 and u1. */
function shape(x, w, ch, y, u0, u1) {
  const n = w.n, mid = y + PH / 2, amp = (PH / 2 - 4) * w.gain, fpu = n / SPAN, du = (u1 - u0) / W;
  const src = ch ? w.R : w.L, mn = w.ov[ch * 2], mx = w.ov[ch * 2 + 1];
  const coarse = du * fpu >= n / BINS, yt = y + 1, yb = y + PH - 1;
  for (let k = 0; k <= W; k++) {
    const f0 = (u0 + (k - 0.5) * du) * fpu, f1 = f0 + du * fpu;
    let lo = 0, hi = 0;
    if (coarse) {
      let b0 = Math.floor((f0 * BINS) / n), b1 = Math.ceil((f1 * BINS) / n);
      if (b0 < 0) b0 = 0;
      if (b1 > BINS) b1 = BINS;
      for (let b = b0; b < b1; b++) { if (mn[b] < lo) lo = mn[b]; if (mx[b] > hi) hi = mx[b]; }
    } else {
      let i0 = Math.floor(f0), i1 = Math.ceil(f1);
      if (i0 < 0) i0 = 0;
      if (i1 > n - 1) i1 = n - 1;
      for (let i = i0; i <= i1; i++) { const v = src[i]; if (v < lo) lo = v; else if (v > hi) hi = v; }
    }
    const a = mid - hi * amp - 0.5, b = mid - lo * amp + 0.5;
    top[k] = a < yt ? yt : a; bot[k] = b > yb ? yb : b;
  }
  x.beginPath(); x.moveTo(X0, top[0]);
  for (let k = 1; k <= W; k++) x.lineTo(X0 + k, top[k]);
  for (let k = W; k >= 0; k--) x.lineTo(X0 + k, bot[k]);
  x.closePath(); x.fill();
}

function panel(g, w, ch, y, u0, u1, r, fade) {
  const P = g.pal, x = g.ctx, ux = (u) => X0 + ((u - u0) / (u1 - u0)) * W, cl = (v) => (v < X0 ? X0 : v > X0 + W ? X0 + W : v);
  x.save();
  roundPath(x, X0, y, W, PH, 5); x.clip();
  x.fillStyle = P.white; x.fillRect(X0, y, W, PH);
  // outside start .. end
  const xa = cl(ux(r.a)), xb = cl(ux(r.b));
  x.fillStyle = P.light;
  if (xa > X0) x.fillRect(X0, y, xa - X0, PH);
  if (xb < X0 + W) x.fillRect(xb, y, X0 + W - xb, PH);
  // loop cross-fade: a wedge growing towards the point where the loop turns back
  if (fade > 0 && r.lo > r.li) {
    const xe = ux(r.rev ? r.li : r.lo), xf = ux(r.rev ? r.li + fade : r.lo - fade);
    x.beginPath(); x.moveTo(xf, y); x.lineTo(xe, y); x.lineTo(xe, y + PH); x.closePath(); x.fill();
  }
  x.fillStyle = P.bg;
  if (w) shape(x, w, ch, y, u0, u1);
  x.fillRect(X0, y + PH / 2 - 0.5, W, 1);
  x.restore();
  g.rect(X0 + 2, y + 2, 9, 10, P.white, { fill: true, r: 2 });
  g.text(ch ? 'R' : 'L', X0 + 4.5, y + 7, { size: 6, color: P.bg, w: 1.2 });
}

// start / end carry wide tabs; the loop points carry small flags that point into the loop.
// A marker that is being turned stands out and shows its position; the play-in marker jumps at note-on.
function markers(g, c, u0, u1, r) {
  const ux = (u) => X0 + ((u - u0) / (u1 - u0)) * W, x = g.ctx, hl = c.shift ? NO_HL : c.hl;
  for (let k = 0; k < 4; k++) {
    const i = ORDER[k], px = ux(vals[i]);
    if (px < X0 - 0.5 || px > X0 + W + 0.5) continue;
    const h = hl[i], hot = S.zoom === i || h > 0, col = g.enc(i, hot ? 'encBright' : 'enc');
    const pop = i === (r.rev ? 3 : 0) ? 3 * c.a.kick : 0;
    g.line(px, TOP - 2, px, BOTTOM + 2, col, (S.zoom === i ? 2 : 1.4) + 0.9 * h);
    x.fillStyle = col;
    if (i === 0 || i === 3) { x.fillRect(px - 5.5 - h - pop / 2, TOP - 8 - h - pop, 11 + 2 * h + pop, 6 + h + pop); x.fillRect(px - 5.5 - h - pop / 2, BOTTOM + 2, 11 + 2 * h + pop, 6 + h + pop); }
    else { const fx = i === 1 ? px : px - 7 - 2 * h; x.fillRect(fx, TOP - 5 - h, 7 + 2 * h, 3 + h); x.fillRect(fx, BOTTOM + 2, 7 + 2 * h, 3 + h); }
    if (h > 0.02) {
      // position read-out next to the marker, only while it moves
      const txt = S.zoom >= 0 ? shownVals[i].toFixed(1) : String(Math.round(shownVals[i]));
      const bw = g.textWidth(txt, 6) + 7, by = i === 1 || i === 2 ? TOP + PH - 15 : TOP + 16, bx = px + bw + 4 > X0 + W || i >= 2 && px - bw - 3 > X0 ? px - bw - 3 : px + 3;
      x.globalAlpha = h;
      g.rect(bx, by, bw, 11, col, { fill: true, r: 2.5 });
      g.text(txt, bx + bw / 2, by + 5.7, { size: 6, color: g.ink(col), align: 'center', w: 1.1 });
      x.globalAlpha = 1;
    }
  }
}

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

function startHead(note, t0, rev) {
  let slot = -1;
  for (let i = 0; i < HN; i++) if (hSt[i] && hNote[i] === note) { slot = i; break; }
  if (slot < 0) for (let i = 0; i < HN; i++) if (!hSt[i]) { slot = i; break; }
  if (slot < 0) { slot = 0; for (let i = 1; i < HN; i++) if (hT0[i] < hT0[slot]) slot = i; }
  hNote[slot] = note; hT0[slot] = t0; hSt[slot] = 1; hDir[slot] = rev ? -1 : 1;
}

function keyDown(c, note) {
  const h = c.app && c.app.heldNotes;
  if (!h) return false;
  for (const v of h.values()) if (v.note === note && v.inst === c.inst) return true;
  return false;
}

/** A playhead per sounding voice: position estimated from when the note started, as the voice runs it. */
function playheads(g, c, u0, u1, r, w) {
  const a = c.a, now = a.t, x = g.ctx;
  const notes = c.tele && c.tele.active === c.inst ? a.notes : null;
  // a key press starts its head at once; notes from elsewhere are picked up from the telemetry
  if (newHit(a) && keyDown(c, a.hitNote)) startHead(a.hitNote, now - a.hit, r.rev);
  if (notes) {
    for (let k = 0; k < notes.length && k < HN; k++) {
      let known = false;
      for (let i = 0; i < HN; i++) if (hNote[i] === notes[k] && (hSt[i] === 1 || hSt[i] === 3)) { known = true; break; }
      if (!known) startHead(notes[k], now, r.rev);
    }
  }
  const perSec = SPAN / (w.n / (c.app && c.app.audio ? c.app.audio.sampleRate : 44100));
  const len = r.lo - r.li, tune = num(c.p.tune, 0) + num(c.p.fine, 0) / 100, ppu = W / (u1 - u0);
  for (let i = 0; i < HN; i++) {
    if (!hSt[i]) continue;
    const note = hNote[i], age = now - hT0[i], sp = perSec * Math.pow(2, (note - BASE_MIDI + tune) / 12), rev = hDir[i] < 0;
    const held = notes ? notes.indexOf(note) >= 0 : false;
    let u, alpha = 1;
    if (hSt[i] === 3) { if (!held) hSt[i] = 0; continue; }       // ran out while the key was still down
    if (hSt[i] === 1) {
      const du = age * sp;
      if (rev) { u = r.b - du; if (len > 0.01 && u < r.li) u = r.lo - ((r.li - u) % len); }
      else { u = r.a + du; if (len > 0.01 && u > r.lo) u = r.li + ((u - r.lo) % len); }
      hPos[i] = u;
      if (!held && age > 0.15) { hSt[i] = 2; hRel[i] = now; }    // let go: the voice leaves the loop and runs out
    } else {
      const since = now - hRel[i];
      u = hPos[i] + (rev ? -since : since) * sp;
      alpha = Math.exp(-since / 0.25);
    }
    if (u < r.a - 0.5 || u > r.b + 0.5) { hSt[i] = hSt[i] === 1 ? 3 : 0; continue; }
    if (alpha < 0.03) { hSt[i] = 0; continue; }
    const px = X0 + (u - u0) * ppu;
    if (px < X0 || px > X0 + W) continue;
    // a short wake behind the head; the line is thicker for a moment at the start
    const wake = Math.min(10, age * sp * ppu, rev ? X0 + W - px : px - X0);
    x.fillStyle = g.pal.purple;
    x.globalAlpha = 0.22 * alpha;
    x.fillRect(rev ? px : px - wake, TOP, wake, PH); x.fillRect(rev ? px : px - wake, TOP + PH + GAP, wake, PH);
    x.globalAlpha = alpha;
    g.line(px, TOP - 1, px, BOTTOM + 1, g.pal.purple, 1.3 + 1.6 * Math.exp(-age / 0.07));
    x.globalAlpha = 1;
  }
}

function header(g, c) {
  const P = g.pal, v = c.shift ? 'encBright' : 'enc', y = 14, p = c.p, hl = c.shift ? c.hl : NO_HL;
  const rev = num(p.direction, 0) >= 0.5, bx = X0 + 2, k = 1 + 0.35 * hl[0];
  const tip = c.ease('sm.dir', rev ? 0 : 1, 0.05) * 10;      // the arrow flips over when the direction changes
  g.poly([bx + 10 - tip, y - 6 * k, bx + 10 - tip, y + 6 * k, bx + tip, y], g.enc(0, v), { fill: true });
  const ochre = g.enc(1, v), semi = signed(num(p.tune, 0)), cents = signed(num(p.fine, 0));
  let tx = 58;
  g.text('TUNE', tx, y, { size: 9, color: ochre }); tx += g.textWidth('TUNE', 9) + 7;
  const s1 = 9 + (S.finer ? 0 : 2.5 * hl[1]), s2 = 9 + (S.finer ? 2.5 * hl[1] : 0);
  g.text(semi, tx, y, { size: s1, color: S.finer ? g.enc(1, 'encDim') : ochre }); tx += g.textWidth(semi, s1) + 6;
  g.text(S.finer ? `(${cents})` : cents, tx, y, { size: s2, color: S.finer ? g.enc(1, 'encBright') : g.enc(1, 'encDim') });
  g.text('FADE', 188, y, { size: 9, color: g.enc(2, v) });
  g.text(String(Math.round(num(p.fade, 0))), 188 + g.textWidth('FADE', 9) + 7, y, { size: 9 + 2.5 * hl[2], color: g.enc(2, v) });
  g.text(signed(num(p.gain, 0)), X0 + W - 12, y, { size: 9 + 2.5 * hl[3], color: g.enc(3, v), align: 'right' });
  void P;
}

/** Whole sample as a thin strip with the zoomed window lit and a tick per marker. */
function strip(g, w, u0, u1, vals) {
  const P = g.pal, x = g.ctx, mid = 10, amp = 7 * (w ? w.gain : 1);
  if (w) {
    const mn = w.ov[0], mx = w.ov[1];
    for (let pass = 0; pass < 2; pass++) {
      const k0 = pass ? Math.floor((u0 / SPAN) * W) : 0, k1 = pass ? Math.ceil((u1 / SPAN) * W) : W;
      x.fillStyle = pass ? P.white : P.dark;
      x.beginPath();
      for (let k = k0; k <= k1; k++) {
        const b = Math.min(BINS - 1, Math.floor((k * BINS) / W)), b2 = Math.min(BINS, b + 4);
        let hi = 0;
        for (let j = b; j < b2; j++) { if (mx[j] > hi) hi = mx[j]; if (-mn[j] > hi) hi = -mn[j]; }
        top[k] = Math.min(7, hi * amp) + 0.5;
        if (k === k0) x.moveTo(X0 + k, mid - top[k]); else x.lineTo(X0 + k, mid - top[k]);
      }
      for (let k = k1; k >= k0; k--) x.lineTo(X0 + k, mid + top[k]);
      x.closePath(); x.fill();
    }
  } else g.line(X0, mid, X0 + W, mid, P.dark, 1);
  for (let i = 0; i < 4; i++) {
    const px = X0 + (vals[i] / SPAN) * W;
    g.line(px, 19, px, 21, g.enc(i, S.zoom === i ? 'encBright' : 'enc'), S.zoom === i ? 2.4 : 1.4);
  }
}

function keyboard(g, x, y, w, h, pressed) {
  const P = g.pal, c = g.ctx;
  let whites = 0;
  for (let k = 0; k < NUM_KEYS; k++) if (!KEY_IS_BLACK[k]) whites++;
  const ww = w / whites;
  let n = 0;
  for (let k = 0; k < NUM_KEYS; k++) {
    if (KEY_IS_BLACK[k]) continue;
    c.fillStyle = k === pressed ? P.white : P.slate;
    c.fillRect(x + n * ww + 0.5, y, ww - 1, h);
    n++;
  }
  n = 0;
  for (let k = 0; k < NUM_KEYS; k++) {
    if (!KEY_IS_BLACK[k]) { n++; continue; }
    const bx = x + n * ww - ww * 0.3;
    c.fillStyle = P.bg; c.fillRect(bx - 1, y - 1, ww * 0.6 + 2, h * 0.6 + 1);
    c.fillStyle = k === pressed ? P.white : P.dark; c.fillRect(bx, y, ww * 0.6, h * 0.6 - 1);
  }
}

function standby(g, c) {
  const P = g.pal, level = c.tele ? Math.min(1, num(c.tele.input, 0)) : 0;
  keyboard(g, 60, 26, 200, 34, S.recKey);
  // microphone
  const mx = 88, my = 96;
  g.rect(mx - 5, my - 14, 10, 17, P.light, { r: 5, w: 1.3 });
  g.arc(mx, my - 3, 9, 0.1 * Math.PI, 0.9 * Math.PI, P.light, 1.3);
  g.line(mx, my + 6, mx, my + 12, P.light, 1.3); g.line(mx - 5, my + 12, mx + 5, my + 12, P.light, 1.3);
  if (level > 0.01) g.line(mx - 3, my + 1 - level * 12, mx + 3, my + 1 - level * 12, P.red, 1.6);
  g.rect(112, 80, 148, 32, g.enc(0, 'encDim'), { fill: true, r: 6 });
  g.text('STANDBY', 186, 96, { size: 13, color: P.white, align: 'center' });
  // input level
  g.line(112, 121, 260, 121, P.darker, 2);
  if (level > 0.005) g.line(112, 121, 112 + 148 * Math.sqrt(level), 121, P.red, 2);
  const hint = !c.tele ? 'START THE AUDIO, THEN HOLD A KEY' : S.recKey >= 0 ? 'WAITING FOR SOUND' : 'HOLD A KEY AND MAKE A SOUND';
  g.text(hint, 160, 140, { size: 5.5, color: P.slate, align: 'center' });
}

function recording(g, c, r) {
  const P = g.pal, max = num(r.max, MAX_SECONDS) || MAX_SECONDS, sec = Math.min(max, num(r.sec, 0));
  const blink = Math.sin(c.t * 9) > -0.4;
  g.rect(86, 44, 148, 34, blink ? P.red : P.deepRed, { fill: true, r: 7 });
  g.text('RECORDING!', 160, 61, { size: 13, color: P.white, align: 'center', w: 1.3 });
  const x0 = 70, x1 = 244, y = 108, n = Math.round(max);
  for (let i = 0; i <= n; i++) {
    const px = x0 + ((x1 - x0) * i) / n;
    g.line(px, y - 4, px, y + 4, P.light, 1);
    g.text(String(i), px, y + 13, { size: 7, color: P.light, align: 'center' });
  }
  g.text('SEC', x1 + 12, y, { size: 7, color: P.slate });
  g.line(x0, y, x0 + ((x1 - x0) * sec) / max, y, P.red, 2);
}

export default {
  draw(g, c) {
    hook(c.app);
    const P = g.pal, p = c.p;
    // leaving the screen ends standby; a take that never came back is forgotten
    if (S.seen >= 0 && Math.abs(c.t - S.seen) > 0.6 && S.recKey < 0) S.armed = false;
    S.seen = c.t;
    if (S.pending && S.recKey < 0 && performance.now() - S.stopAt > 2500) S.pending = false;

    const rec = recState(c);
    if (rec && rec.state === 'rec') { recording(g, c, rec); return; }
    if (S.armed || S.recKey >= 0 || rec || inputOn(c.app)) { standby(g, c); return; }

    const w = wave(c), r = region(p, reg), fade = c.ease('sm.fd', fadeSpan(p, r), GLIDE);
    shownVals[0] = r.a; shownVals[1] = r.li; shownVals[2] = r.lo; shownVals[3] = r.b;
    // markers glide to their values; the window follows the zoomed marker
    r.a = vals[0] = c.ease('sm.ma', r.a, GLIDE); r.li = vals[1] = c.ease('sm.mi', r.li, GLIDE);
    r.lo = vals[2] = c.ease('sm.mo', r.lo, GLIDE); r.b = vals[3] = c.ease('sm.mb', r.b, GLIDE);
    let u0 = 0, u1 = SPAN;
    if (S.zoom >= 0) {
      u0 = Math.max(0, Math.min(SPAN - ZOOM_SPAN, vals[S.zoom] - ZOOM_SPAN / 2)); u1 = u0 + ZOOM_SPAN;
    }
    u0 = c.ease('sm.u0', u0, 0.09); u1 = c.ease('sm.u1', u1, 0.09);
    if (S.zoom >= 0 && !c.shift) strip(g, w, u0, u1, vals); else header(g, c);
    panel(g, w, 0, TOP, u0, u1, r, fade);
    panel(g, w, 1, TOP + PH + GAP, u0, u1, r, fade);
    // loop span in the gap between the channels
    if (r.lo > r.li) {
      const ux = (u) => Math.max(X0, Math.min(X0 + W, X0 + ((u - u0) / (u1 - u0)) * W)), y = TOP + PH + GAP / 2;
      if (ux(r.lo) - ux(r.li) > 1) g.dash(ux(r.li), y, ux(r.lo), y, P.slate, 1, 3, 3);
    }
    if (w) playheads(g, c, u0, u1, r, w);
    markers(g, c, u0, u1, r);
    if (!w) g.text(patchOf(c) && patchOf(c).sampleId ? 'LOADING' : 'NO SAMPLE', 160, TOP + PH + GAP / 2, { size: 7, color: P.light, align: 'center' });
    else if (r.lo <= r.li && !(S.zoom >= 0 && !c.shift)) g.text('NO LOOP', 142, 14, { size: 5, color: P.slate });
  },

  enc(i, ticks, c) {
    if (c.shift) {
      if (i !== 1) return false;
      const id = S.finer ? 'fine' : 'tune', def = c.def.params.find((q) => q.id === id);
      if (def) c.app.setParam(c.inst, c.mod, id, stepParam(def, num(c.p[id], 0), ticks));
      return true;
    }
    // move one marker; the others give way so the order start <= loop in <= loop out <= end holds
    const vals = POINTS.map((id) => Math.max(0, Math.min(SPAN, num(c.p[id], 0))));
    const v = Math.max(0, Math.min(SPAN, Math.round((vals[i] + ticks * (S.zoom >= 0 ? ZOOM_STEP : STEP)) * 1000) / 1000));
    for (let j = 0; j < 4; j++) {
      const nv = j === i ? v : j < i ? Math.min(vals[j], v) : Math.max(vals[j], v);
      if (nv !== c.p[POINTS[j]]) c.app.setParam(c.inst, c.mod, POINTS[j], nv);
    }
    return true;
  },

  encTap(i, c) {
    if (c.shift) { if (i === 1) S.finer = !S.finer; return true; }
    S.zoom = S.zoom === i ? -1 : i;
    return true;
  },

  key(id, down, c) {
    if (id !== 'mic') return false;
    hook(c.app);
    if (down && S.recKey < 0) S.armed = !S.armed;
    return true;
  },

  note(index, down, c) {
    hook(c.app);
    if (down) {
      if (S.recKey >= 0) return true;                       // one take at a time; other keys stay quiet
      if (!(S.armed || c.shift || inputOn(c.app)) || c.inst !== 'synth') return false;
      S.recKey = index; S.pending = true; S.armed = true;
      begin(c.app, c.inst);
      return true;
    }
    if (index !== S.recKey) return false;
    S.recKey = -1; S.armed = false; S.stopAt = performance.now();
    end(c.app);
    return true;
  },
};
