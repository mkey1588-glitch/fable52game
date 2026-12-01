// Drum sampler screen. Header: the selected key (the one pressed last), its tuning, the whole kit
// with the key's region marked, and the play mode; with shift: direction, pan, fade and gain.
// Below, the two channels of the region with the in (ochre) and out (gray) markers. Tapping ochre
// or gray zooms in on that marker. All edits go to patch.keys[selected].
// Every hit on the selected key flashes its region and sends a playhead through it, at the key's speed
// and direction and in its play mode. The window glides to a new key or zoom; turned values stand out.
import { BASE_NOTE, NOTE_NAMES, clamp } from '../../shared/constants.js';
import { FACTORY_DRUMS, defaultDrumKeys, blankDrumKey } from '../../shared/factory-drums.js';
import { DRUM_SECONDS, PLAY_MODES } from '../../shared/defs/drum-sampler.js';

const LX = 7, LW = 306, LH = 56, LY = [35, 95];
const TUNE = 48, GAIN_LO = -24, GAIN_HI = 12, MIN_LEN = 0.002, ZOOM_W = 0.06;
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const stamp = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

let sel = 0, fine = false, zoom = null, fadeSel = 0;
let now = 0, lastT = -1, editT = -10, spinAt = 0;
const view = { v0: 0, v1: 0, id: null, key: -1, zoom: null };
let timer = 0, pendApp = null, pendInst = null;
const peaks = new WeakMap();
let wanted = null, local = null;
let slices = { id: null, sec: -1, keys: null };
// playhead of the selected key: time of the hit, of the key-up (0 while down), key it belongs to
const head = { t0: -10, rel: 0, key: -1 };
let hitAt = -Infinity;
const NO_HL = [0, 0, 0, 0];

// ───────────── data ─────────────

/** The patch's audio on the main thread ({L, R, sr}), requested once when it is not there yet. */
function sampleOf(c) {
  const id = c.patch && c.patch.sampleId;
  if (!id) return null;
  const sm = c.app && c.app.samples;
  const hit = sm && sm.cache ? sm.cache.get(id) : null;
  if (hit && hit.L) { if (wanted === id) wanted = null; return hit; }
  if (local && local.id === id) return local.s;
  if (wanted !== id) {
    wanted = id;
    if (sm && sm.resolve) Promise.resolve(sm.resolve(id)).catch(() => null);
    else if (id.startsWith('factory:') && FACTORY_DRUMS[id.slice(8)]) {
      setTimeout(() => { const r = FACTORY_DRUMS[id.slice(8)](44100); local = { id, s: { L: r.L, R: r.R, sr: 44100 } }; }, 0);
    }
  }
  return null;
}

function keysOf(patch, seconds) {
  if (patch && Array.isArray(patch.keys) && patch.keys.length >= 24) return patch.keys;
  const id = patch ? patch.sampleId || null : null;
  if (slices.id !== id || slices.sec !== seconds) slices = { id, sec: seconds, keys: defaultDrumKeys(id, seconds || DRUM_SECONDS) };
  return slices.keys;
}

function secondsOf(c) {
  const s = sampleOf(c);
  return s ? s.L.length / (s.sr || 44100) : 0;
}

/** The selected key's settings inside the patch (the patch gets its own key map on the first edit). */
function editKey(c) {
  const patch = c.patch, total = secondsOf(c);
  if (!Array.isArray(patch.keys) || patch.keys.length < 24) {
    const base = keysOf(patch, total), keys = [];
    for (let k = 0; k < 24; k++) keys.push({ ...blankDrumKey(), ...(base[k] || {}) });
    patch.keys = keys;
  }
  let K = patch.keys[sel];
  if (!K || typeof K !== 'object') K = patch.keys[sel] = blankDrumKey();
  return K;
}

function flush() {
  if (timer) { clearTimeout(timer); timer = 0; }
  if (pendApp) { const a = pendApp; pendApp = null; a.sendPatch(pendInst); }
}

// re-send the patch a little after the last change, so a spinning encoder does not flood the engine
function touch(c) {
  pendApp = c.app; pendInst = c.inst || 'drum';
  if (!timer) timer = setTimeout(() => { timer = 0; flush(); }, 45);
}

function overview(s) {
  let o = peaks.get(s);
  if (o) return o;
  const n = s.L.length, R = s.R || s.L, m = 262;
  o = new Float32Array(m);
  for (let k = 0; k < m; k++) {
    const i0 = Math.floor((k * n) / m), i1 = Math.floor(((k + 1) * n) / m);
    let pk = 0;
    for (let i = i0; i < i1; i += 3) { const a = Math.abs(s.L[i]), b = Math.abs(R[i]); if (a > pk) pk = a; if (b > pk) pk = b; }
    o[k] = pk;
  }
  peaks.set(s, o);
  return o;
}

// ───────────── drawing ─────────────

// true once for every new note-on (not for one from before the screen was shown)
function newHit(a) {
  const at = a.t - a.hit;
  if (!(at > hitAt + 1e-3)) return false;
  hitAt = at;
  return a.hit < 0.2;
}

const keyName = (k) => NOTE_NAMES[(BASE_NOTE + k) % 12] + (Math.floor((BASE_NOTE + k) / 12) - 1);

function modeIcon(g, mode, color) {
  const y = 19;
  if (mode === 2) {
    g.rect(289.5, y - 5, 22, 10, color, { r: 5, w: 1.4 });
    g.poly([303, y - 8, 298, y - 5, 303, y - 2], color, { fill: true });
    return;
  }
  const x1 = mode === 1 ? 300 : 306;
  g.line(289, y, x1 - 3, y, color, 1.5);
  g.poly([x1 - 4.5, y - 3.6, x1 + 2, y, x1 - 4.5, y + 3.6], color, { fill: true });
  if (mode === 1) { g.circle(305.5, y, 1.1, color, { fill: true }); g.circle(310.5, y, 1.1, color, { fill: true }); }
  else g.line(311, y - 5.5, 311, y + 5.5, color, 1.6);
}

// h = 1 while the marker's encoder is turned: it grows and shows its time
function marker(g, x, color, w, h, t, left) {
  if (x < LX - 0.5 || x > LX + LW + 0.5) return;
  g.line(x, 33, x, 153, color, w + 0.9 * h);
  g.rect(x - 6 - h, 31.4 - h, 12 + 2 * h, 3.4 + h, color, { fill: true });
  g.rect(x - 6 - h, 151.2, 12 + 2 * h, 3.4 + h, color, { fill: true });
  if (h > 0.02) {
    const txt = t.toFixed(3), bw = g.textWidth(txt, 6) + 7, bx = (left && x - bw - 3 > LX) || x + bw + 4 > LX + LW ? x - bw - 3 : x + 3, c = g.ctx;
    c.globalAlpha = h;
    g.rect(bx, 76, bw, 11, color, { fill: true, r: 2.5 });
    g.text(txt, bx + bw / 2, 81.7, { size: 6, color: g.ink(color), align: 'center', w: 1.1 });
    c.globalAlpha = 1;
  }
}

function header(g, c, K, s, total, tin, tout, flash) {
  // read-outs include the kit-wide offsets stored as engine parameters
  const P = g.pal, name = keyName(sel), kit = c.p || {}, hl = c.hl;
  g.text(name, 10, 19, { size: 13, color: flash > 0.3 ? P.white : P.light, w: 1.1 + 0.4 * flash });
  if (c.shift) {
    // direction, pan, fade, gain
    const rev = num(K.rev, 0) >= 0.5, bx = 72, tip = (c.ease('ds.rv', rev ? -1 : 1, 0.05)) * 6, k = 1 + 0.3 * hl[0];
    g.poly([bx - tip, 19 - 6.5 * k, bx + tip, 19, bx - tip, 19 + 6.5 * k], g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), { fill: true });
    const px = 128, a = (-90 + c.ease('ds.pn', clamp(num(K.pan, 0) + num(kit.pan, 0), -50, 50), 0.06) * 2.7) * (Math.PI / 180), oc = g.enc(1, hl[1] > 0 ? 'encBright' : 'enc');
    g.text(num(K.stack, 0) >= 0.5 ? 'A' : 'L', px - 13, 19.5, { size: 5, color: oc, align: 'center', w: 1.2 });
    g.text(num(K.stack, 0) >= 0.5 ? 'B' : 'R', px + 13, 19.5, { size: 5, color: oc, align: 'center', w: 1.2 });
    g.circle(px, 19, 6.8, oc, { w: 1.3 });
    g.line(px, 19, px + Math.cos(a) * 6.8, 19 + Math.sin(a) * 6.8, oc, 1.3 + 0.7 * hl[1]);
    g.circle(px, 19, 1.5, oc, { fill: true });
    const fv = Math.round(num(fadeSel ? K.fadeOut : K.fadeIn, 0));
    g.text((fadeSel ? 'RELEASE ' : 'ATTACK ') + fv, 172, 19.5, { size: 9.5 + 1.5 * hl[2], color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), w: 1 });
    const gv = Math.round(num(K.gain, 0) + num(kit.gain, 0));
    g.text((gv < 0 ? '-' : '+') + Math.abs(gv), 312, 19.5, { size: 10 + 2.5 * hl[3], color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right', w: 1.1 });
    return;
  }
  // tuning
  const blue = g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), nx = 12 + g.textWidth(name, 13) + 11;
  g.icon('note', nx, 18.5, 15, blue);
  const tune = Math.round((num(K.tune, 0) + num(kit.tune, 0)) * 100) / 100, whole = (tune < 0 ? '-' : '+') + Math.floor(Math.abs(tune) + 1e-6) + '.', cents = ('0' + Math.round((Math.abs(tune) % 1) * 100) % 100).slice(-2);
  const tx = nx + 7, wx = g.textWidth(whole, 13);
  g.text(whole, tx, 19, { size: 13, color: blue, w: 1.1 + 0.5 * (fine ? 0 : hl[0]) });
  g.text(cents, tx + wx + 2.5, 19, { size: 13, color: fine ? g.enc(0, 'encBright') : blue, w: 1.1 + 0.5 * (fine ? hl[0] : 0) });
  if (fine) g.line(tx + wx + 2.5, 28.2, tx + wx + 2.5 + g.textWidth(cents, 13), 28.2, g.enc(0, 'encBright'), 1.2);
  // the whole kit with this key's region, or the exact position while zoomed in
  if (zoom) {
    const t = zoom === 'in' ? tin : tout, col = g.enc(zoom === 'in' ? 1 : 2, 'encBright');
    g.text((zoom === 'in' ? 'IN ' : 'OUT ') + t.toFixed(4), 276, 19.5, { size: 7.5, color: col, align: 'right' });
  } else {
    const ox = 150, ow = 122, span = total > 0 ? total : Math.max(tout, 0.001);
    g.line(144, 19, ox, 19, P.white, 1); g.line(ox + ow, 19, ox + ow + 6, 19, P.white, 1);
    if (s) g.wave(overview(s), ox, 13.5, ow, 11, P.white, { mirror: true, fill: true, gain: 1.1 });
    else g.line(ox, 19, ox + ow, 19, P.white, 1);
    // the frame slides to the key's region and flashes with its hits
    const a = c.ease('ds.oa', ox + (clamp(tin / span, 0, 1)) * ow, 0.06), b = c.ease('ds.ob', ox + (clamp(tout / span, 0, 1)) * ow, 0.06);
    g.rect(a - 0.5 - flash, 12.5 - flash, Math.max(2.5, b - a + 1) + 2 * flash, 13 + 2 * flash, flash > 0.3 ? g.enc(1, 'encBright') : P.white, { r: 1, w: 1.1 + 0.9 * flash });
  }
  modeIcon(g, clamp(Math.round(num(K.mode, 0)), 0, PLAY_MODES.length - 1), g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'));
  if (hl[3] > 0.02) {
    // the mode's name shows under its icon while it is changed
    g.ctx.globalAlpha = hl[3];
    g.text(PLAY_MODES[clamp(Math.round(num(K.mode, 0)), 0, PLAY_MODES.length - 1)], 312, 29.5, { size: 4.6, color: g.enc(3, 'encBright'), align: 'right' });
    g.ctx.globalAlpha = 1;
  }
}

export default {
  draw(g, c) {
    const P = g.pal, patch = c.patch || {}, s = sampleOf(c), sr = s ? s.sr || 44100 : 44100;
    const total = s ? s.L.length / sr : 0;
    const keys = keysOf(patch, total), K = keys[sel] || keys[0] || blankDrumKey(0, 0.5);
    const tin = Math.max(0, num(K.in, 0)), tout = Math.max(tin + MIN_LEN, num(K.out, tin + 0.25)), len = tout - tin;
    now = c.t || 0;

    // the window of the sample the lanes show: the region with a margin, or a close-up of one marker
    let t0, t1;
    if (zoom === 'in') { t0 = tin - ZOOM_W * 0.3; t1 = t0 + ZOOM_W; }
    else if (zoom === 'out') { t0 = tout - ZOOM_W * 0.7; t1 = t0 + ZOOM_W; }
    else { const m = Math.max(len * 0.125, 0.004); t0 = tin - m; t1 = tout + m; }
    const dt = lastT < 0 ? 1 : now - lastT;
    lastT = now;
    const w = view.v1 - view.v0, editing = now - editT < 0.6 && now >= editT;
    // another key shows its region at once (its hit has to be seen); zoom and edits glide
    if (view.id !== patch.sampleId || view.key !== sel || w <= 0 || dt > 0.5 || dt < 0) { view.v0 = t0; view.v1 = t1; }
    else if (zoom ? editing && view.zoom === zoom : false) { view.v0 = t0; view.v1 = t1; }
    else if (!(editing && !zoom && !view.zoom && view.key === sel && tin > view.v0 + w * 0.03 && tout < view.v1 - w * 0.03)) {
      // glide to the new framing; while a marker is being moved inside the window the window holds still
      const k = 1 - Math.exp(-dt * 13);
      view.v0 += (t0 - view.v0) * k; view.v1 += (t1 - view.v1) * k;
      if (Math.abs(view.v0 - t0) + Math.abs(view.v1 - t1) < (t1 - t0) * 0.002) { view.v0 = t0; view.v1 = t1; }
    }
    view.id = patch.sampleId; view.key = sel; view.zoom = zoom;
    const v0 = view.v0, vw = view.v1 - view.v0, tx = (t) => LX + ((t - v0) / vw) * LW;
    const xi = tx(tin), xo = tx(tout);

    // a hit on the selected key: flash, and a playhead running through the region as the voice plays it
    const an = c.a, mode = clamp(Math.round(num(K.mode, 0)), 0, PLAY_MODES.length - 1);
    if (newHit(an) && an.hitNote === BASE_NOTE + sel) { head.t0 = an.t - an.hit; head.rel = 0; head.key = sel; }
    let hx = -1, ha = 0, flash = 0;
    if (head.key === sel) {
      const el = an.t - head.t0, sp = Math.pow(2, (num(K.tune, 0) + num(c.p && c.p.tune, 0)) / 12), rv = num(K.rev, 0) >= 0.5;
      flash = el >= 0 && el < 0.6 ? Math.exp(-el / 0.07) : 0;
      // held and looped keys stop when the key comes up
      if (mode > 0 && !head.rel && el > 0.15 && an.notes.indexOf(BASE_NOTE + sel) < 0) head.rel = an.t;
      let d = el * sp;
      if (mode === 2 && d > len) d -= len * Math.floor(d / len);
      ha = head.rel ? Math.exp(-(an.t - head.rel) / 0.08) : 1;
      if (el >= 0 && d <= len && ha > 0.03) hx = tx(rv ? tout - d : tin + d);
      else if (el > 0.6) head.key = -1;
    }

    header(g, c, K, s, total, tin, tout, flash);

    // fades as shares of the region: the attack sits where playback starts
    const rev = num(K.rev, 0) >= 0.5, stack = num(K.stack, 0) >= 0.5;
    let fa = (clamp(num(K.fadeIn, 0), 0, 99) / 99) * len, fr = (clamp(num(K.fadeOut, 0), 0, 99) / 99) * len;
    if (fa + fr > len) { const q = len / (fa + fr); fa *= q; fr *= q; }
    const fIn = rev ? fr : fa, fOut = rev ? fa : fr;

    const cx = g.ctx;
    for (let ch = 0; ch < 2; ch++) {
      const y = LY[ch], data = s ? (ch ? s.R || s.L : s.L) : null;
      cx.save();
      cx.beginPath();
      if (cx.roundRect) cx.roundRect(LX, y, LW, LH, 3); else cx.rect(LX, y, LW, LH);
      cx.clip();
      g.rect(LX, y, LW, LH, P.light, { fill: true });
      const a = clamp(xi, LX, LX + LW), b = clamp(xo, LX, LX + LW);
      if (b > a) g.rect(a, y, b - a, LH, P.white, { fill: true });
      if (flash > 0.02 && b > a) { cx.globalAlpha = 0.7 * flash; g.rect(a, y, b - a, LH, g.enc(1, 'encBright'), { fill: true }); cx.globalAlpha = 1; }
      if (fIn > 0) g.poly([xi, y, tx(tin + fIn), y, xi, y + LH], P.light, { fill: true });
      if (fOut > 0) g.poly([xo, y, tx(tout - fOut), y, xo, y + LH], P.light, { fill: true });
      if (data) {
        const c0 = Math.max(0, Math.floor(v0 * sr)), c1 = Math.min(data.length, Math.ceil(view.v1 * sr));
        if (c1 - c0 > 2) {
          const x0 = tx(c0 / sr), x1 = tx(c1 / sr);
          g.wave(data, x0, y + 2, x1 - x0, LH - 4, P.bg, { start: c0, end: c1, mirror: true, fill: true, gain: 0.94 });
        }
      }
      g.line(LX, y + LH / 2, LX + LW, y + LH / 2, P.bg, 0.8);
      g.text(stack ? 'AB'[ch] : 'LR'[ch], LX + 3.5, y + 7, { size: 6, color: P.bg, w: 1.1 });
      if (ch === 0 && K.name && !zoom && b - a > 60) g.text(K.name, b - 4, y + 6.5, { size: 5, color: P.bg, align: 'right', w: 1 });
      if (hx >= 0) {
        // playhead with a short wake behind it
        const wake = Math.min(12, Math.abs(hx - (rev ? xo : xi)));
        cx.fillStyle = P.purple;
        cx.globalAlpha = 0.25 * ha; cx.fillRect(rev ? hx : hx - wake, y, wake, LH);
        cx.globalAlpha = ha; cx.fillRect(hx - 0.9, y, 1.8, LH);
        cx.globalAlpha = 1;
      }
      cx.restore();
    }
    const mh = c.shift ? NO_HL : c.hl;
    marker(g, xo, g.enc(2, mh[2] > 0 ? 'enc' : 'encDim'), zoom === 'out' ? 1.9 : 1.3, mh[2], tout, true);
    marker(g, xi, zoom === 'in' || mh[1] > 0 ? g.enc(1, 'encBright') : g.enc(1), (zoom === 'in' ? 1.9 : 1.3) + 1.5 * flash, mh[1], tin, false);
  },

  enc(i, ticks, c) {
    if (!c.patch || !c.app) return true;
    const K = editKey(c);
    editT = now;
    if (c.shift) {
      if (i === 0) K.rev = ticks > 0 ? 1 : 0;
      else if (i === 1) K.pan = clamp(Math.round(num(K.pan, 0)) + ticks, -50, 50);
      else if (i === 2) { const id = fadeSel ? 'fadeOut' : 'fadeIn'; K[id] = clamp(Math.round(num(K[id], 0)) + ticks, 0, 99); }
      else K.gain = clamp(Math.round(num(K.gain, 0)) + ticks, GAIN_LO, GAIN_HI);
    } else if (i === 0) {
      K.tune = Math.round(clamp(num(K.tune, 0) + ticks * (fine ? 0.01 : 1), -TUNE, TUNE) * 100) / 100;
    } else if (i === 3) {
      K.mode = clamp(Math.round(num(K.mode, 0)) + (ticks > 0 ? 1 : -1), 0, PLAY_MODES.length - 1);
    } else {
      // about one display column per detent, more when the encoder spins fast (detents per second)
      const total = secondsOf(c) || DRUM_SECONDS, w = view.v1 > view.v0 ? view.v1 - view.v0 : 0.5;
      const t = stamp(), rate = (Math.abs(ticks) * 1000) / Math.max(12, t - spinAt);
      spinAt = t;
      const step = (zoom ? w / LW : Math.max(w / LW, total / 1600)) * (rate < 30 ? 1 : rate < 60 ? 2 : rate < 110 ? 4 : 8);
      const tin = num(K.in, 0), tout = num(K.out, tin + MIN_LEN);
      if (i === 1) K.in = Math.round(clamp(tin + ticks * step, 0, Math.max(0, tout - MIN_LEN)) * 1e5) / 1e5;
      else K.out = Math.round(clamp(tout + ticks * step, tin + MIN_LEN, Math.max(total, tin + MIN_LEN)) * 1e5) / 1e5;
    }
    touch(c);
    return true;
  },

  encTap(i, c) {
    if (c.shift) {
      if (i === 1 && c.patch && c.app) { const K = editKey(c); K.stack = num(K.stack, 0) >= 0.5 ? 0 : 1; touch(c); }
      else if (i === 2) fadeSel = fadeSel ? 0 : 1;
    } else if (i === 0) fine = !fine;
    else if (i === 1) zoom = zoom === 'in' ? null : 'in';
    else if (i === 2) zoom = zoom === 'out' ? null : 'out';
    return true;
  },

  // the key pressed last is the one being edited; pending edits reach the engine before the hit
  note(index, down) {
    if (down && index >= 0 && index < 24) { sel = index; flush(); }
    return false;
  },
};
