// Tempo screen (tempo key): song bpm, sync mode, tape speed and the metronome.
// Tapping the tempo key while the screen shows is tap tempo; the arrow keys nudge the bpm while held.
// State: state.tempo = { bpm 40..200, sync 'free' | 'beat' | 'midi' | 'po' | '16th', metro 0..99, metroSound 0..3 }.
import { clamp } from '../../shared/constants.js';
import { tapeState, setTape, SPEED_MIN, SPEED_MAX } from '../modes/tape.js';

const BPM_MIN = 40, BPM_MAX = 200;
const SYNCS = ['free', 'beat', 'midi', 'po'];
const SYNC_TEXT = { free: ['FREE'], beat: ['BEAT', 'MATCH'], midi: ['MIDI', 'SYNC'], po: ['PULSE', 'SYNC'], '16th': ['1/16', 'SYNC'] };
const IPS = { studio: 15, vintage: 7.5, porta: 3.75, disc: 47.2 };   // nominal speed of each tape style
const NUDGE = 0.03;                 // bpm change while an arrow key is held
const SWING = 0.28;                 // pendulum amplitude in radians
const UNLIT = '#3f3933';
const MX = 153.5;                   // centre column

const checked = new WeakSet();
const int = (v, lo, hi, def) => (typeof v === 'number' && v === v ? clamp(Math.round(v), lo, hi) : def);
const trim = (v, digits) => String(+v.toFixed(digits));

/** state.tempo with every key present and in range. */
export function tempoState(app) {
  const s = app.state.tempo || (app.state.tempo = {});
  if (checked.has(s)) return s;
  s.bpm = typeof s.bpm === 'number' && s.bpm === s.bpm ? clamp(Math.round(s.bpm * 10) / 10, BPM_MIN, BPM_MAX) : 120;
  s.sync = SYNC_TEXT[s.sync] ? s.sync : 'free';
  s.metro = int(s.metro, 0, 99, 0);
  s.metroSound = int(s.metroSound, 0, 3, 0);
  checked.add(s);
  return s;
}

// ───────────── drawing ─────────────

/** Text that shrinks to fit maxW. */
function fit(g, str, x, y, size, maxW, color, align = 'center', big = false) {
  const w = g.textWidth(str, size);
  if (w > maxW) size *= maxW / w;
  if (big) g.bigNumber(str, x, y, size, color, { align }); else g.text(str, x, y, { size, color, align });
}

function miniMetronome(g, x, y, a, on) {
  const P = g.pal, col = on ? P.red : P.encDim[3];
  g.poly([x - 1.3, y - 5, x + 1.3, y - 5, x + 3.6, y + 3.4, x + 3.6, y + 5, x - 3.6, y + 5, x - 3.6, y + 3.4], P.encDim[3], { closed: true, w: 1 });
  const sx = Math.sin(a), cy = Math.cos(a);
  g.line(x, y + 4.4, x + sx * 8, y + 4.4 - cy * 8, col, 1);
  g.circle(x + sx * 6.4, y + 4.4 - cy * 6.4, 1.5, on ? col : P.bg, { fill: true });
  if (!on) g.circle(x + sx * 6.4, y + 4.4 - cy * 6.4, 1.5, col, { w: 0.9 });
}

function bigMetronome(g, a, on) {
  const P = g.pal, c = g.ctx, base = 92, top = 38, L = 50;
  g.poly([MX - 3.5, top, MX + 3.5, top, MX + 15.5, base - 4, MX + 15.5, base, MX - 15.5, base, MX - 15.5, base - 4], UNLIT, { closed: true, w: 1.5 });
  const sx = Math.sin(a), cy = Math.cos(a);
  g.line(MX, base - 1, MX + sx * L, base - 1 - cy * L, on ? P.red : P.encDim[3], 1.5);
  g.circle(MX + sx * L * 0.68, base - 1 - cy * L * 0.68, 3.2, on ? P.light : P.slate, { fill: true });
  c.fillStyle = UNLIT; c.beginPath(); c.arc(MX, base, 4.6, Math.PI, 0); c.fill();
}

function midiSocket(g, x, y, r, ring, dots) {
  const ga = 0.26, nx = Math.sin(ga) * r, ny = Math.cos(ga) * r;
  g.arc(x, y, r, Math.PI / 2 + ga, Math.PI / 2 - ga + Math.PI * 2, ring, 1.3);
  g.poly([x - nx, y + ny, x - nx, y + ny - r * 0.24, x + nx, y + ny - r * 0.24, x + nx, y + ny], ring, { w: 1.3 });
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i * Math.PI) / 4;
    g.circle(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, Math.max(0.9, r * 0.11), dots, { fill: true });
  }
}

/** Beat match: what the internal clock drives (tape, midi, sync pulse). */
function clockTargets(g, beat, following) {
  const P = g.pal, col = P.white;
  g.circle(MX - 6.5, 45, 5.5, following ? col : P.light, { w: 1.3 });
  g.circle(MX + 6.5, 45, 5.5, following ? col : P.light, { w: 1.3 });
  g.line(MX - 6.5, 50.5, MX + 6.5, 50.5, following ? col : P.light, 1.3);
  midiSocket(g, MX, 71, 8, col, col);
  const up = beat === null ? 1 : ((Math.floor(beat) % 4) + 4) % 4;
  for (let i = 0; i < 4; i++) g.circle(MX - 9.75 + i * 6.5, i === up ? 91 : 97, 1.6, col, { fill: true });
}

/** A pocket-sized device hanging on the sync line; its keys run with the pulses. */
function pocketDevice(g, beat) {
  const P = g.pal, x = MX - 13, y = 44, w = 26, h = 56;
  g.rect(MX - 6, y - 9, 12, 13, P.dark, { r: 4.5, w: 1.6 });
  g.rect(x, y, w, h, P.dark, { fill: true, r: 2.5 });
  for (let i = 0; i < 5; i++) {
    g.line(x + 3.6 + i * 4.2, y + 3.4, x + 5.6 + i * 4.2, y + 3.4, P.light, 0.8);
    g.line(x + 3.6 + i * 4.2, y + 23, x + 5.6 + i * 4.2, y + 23, P.light, 0.8);
  }
  g.rect(x + 3, y + 6.5, w - 6, 13, P.light, { fill: true, r: 1 });
  const step = beat === null ? -1 : ((Math.floor(beat * 4) % 16) + 16) % 16;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const kx = x + 4.15 + c * 5.9, ky = y + 29.5 + r * 6.5, lit = r * 4 + c === step;
      if (r === 0 && c >= 2) {
        g.rect(kx - 2.3, ky - 2.3, 4.6, 4.6, P.light, { fill: true, r: 1 });
        g.circle(kx, ky, 1.5, P.enc[0], { fill: true });
      } else {
        g.circle(kx, ky, 2.4, lit ? P.encBright[0] : P.enc[0], { fill: true });
        g.rect(kx - 1, ky - 1, 2, 2, lit ? P.white : P.light, { fill: true });
      }
    }
  }
}

/** Four pulses to the beat; the running one is lit. */
function pulseTrain(g, beat) {
  const P = g.pal, x0 = MX - 28, y0 = 84, pw = 14, ph = 18;
  const cur = beat === null ? -1 : ((Math.floor(beat * 4) % 4) + 4) % 4;
  g.line(x0 - 4, y0, x0, y0, P.enc[1], 1.3);
  for (let i = 0; i < 4; i++) {
    const x = x0 + i * pw;
    g.poly([x, y0, x + 3, y0, x + 3, y0 - ph, x + 8, y0 - ph, x + 8, y0, x + pw, y0], i === cur ? P.white : P.enc[1], { w: 1.3 });
  }
  g.line(x0 + 4 * pw, y0, x0 + 4 * pw + 4, y0, P.enc[1], 1.3);
  for (let i = 0; i <= 1; i++) g.line(x0 + 5.5 + i * 56, y0 + 5, x0 + 5.5 + i * 56, y0 + 9, P.slate, 1);
}

// ───────────── feature ─────────────

export function install(app) {
  const st = () => tempoState(app);
  st();

  // beat position between telemetry frames
  const clock = { beat: 0, rate: 2, at: 0, has: false };
  app.teleHooks.push((tele) => {
    if (!tele || typeof tele.beat !== 'number' || tele.beat !== tele.beat) return;
    const now = performance.now() / 1000, nominal = (tele.bpm > 0 ? tele.bpm : st().bpm) / 60;
    const dt = now - clock.at, db = tele.beat - clock.beat;
    if (clock.has && dt > 0.004 && dt < 0.5 && db >= 0 && db < 4) clock.rate += (db / dt - clock.rate) * 0.25;
    else clock.rate = nominal;
    clock.beat = tele.beat; clock.at = now; clock.has = true;
  });
  const beatNow = (now) => (clock.has && now - clock.at < 0.5 ? clock.beat + (now - clock.at) * clock.rate : null);

  // bpm: the arrow keys bend it while held, without changing the stored tempo
  const held = { left: false, right: false };
  const nudge = () => (held.right ? 1 : 0) - (held.left ? 1 : 0);
  const playBpm = () => st().bpm * (1 + nudge() * NUDGE);
  const sendBpm = () => app.send({ t: 'set', path: 'tempo.bpm', v: playBpm() });
  function setBpm(v) {
    const s = st();
    v = clamp(Math.round(v * 10) / 10, BPM_MIN, BPM_MAX);
    if (v === s.bpm) return;
    s.bpm = v; sendBpm(); app.store.touch();
  }
  function nudgeKey(id, down) {
    if (held[id] === down) return;
    held[id] = down; sendBpm();
  }
  const set = (key, v) => { if (st()[key] !== v) app.set('tempo.' + key, v); };

  // tap tempo: the mean of the last few intervals
  let taps = [], tapAt = 0;
  function tap() {
    const now = performance.now() / 1000;
    if (taps.length && now - taps[taps.length - 1] > 2) taps = [];
    taps.push(now); tapAt = now;
    if (taps.length > 5) taps.shift();
    if (taps.length < 2) return;
    const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
    if (iv > 0.2) setBpm(Math.round(60 / iv));
  }

  function draw(g) {
    const P = g.pal, s = st(), tp = tapeState(app), now = performance.now() / 1000;
    const beat = beatNow(now), tele = beat === null ? null : app.tele, metroOn = s.metro > 0;
    const swing = beat === null ? 0 : SWING * Math.cos(Math.PI * beat);
    const speed = tp.speed, bpm = playBpm(), n = nudge();

    // title row: song bpm, link, tape speed
    fit(g, 'SONG BPM', 22, 16, 9.5, 72, now - tapAt < 0.12 ? P.white : P.encBright[0], 'left');
    const lc = s.sync === 'free' ? UNLIT : s.sync === 'midi' ? P.red : P.enc[1];
    const lw = g.textWidth('LINK', 6.5) / 2 + 4;
    g.circle(102, 16, 3, lc, { fill: true }); g.circle(198, 16, 3, lc, { fill: true });
    g.line(105, 16, 150 - lw, 16, lc, 1.2); g.line(150 + lw, 16, 195, 16, lc, 1.2);
    g.text('LINK', 150, 16, { size: 6.5, color: lc, align: 'center' });
    fit(g, 'TAPE SPEED', 205, 16, 9.5, 84, P.light, 'left');
    miniMetronome(g, 304, 16, swing, metroOn);

    // song bpm and what the tape really plays
    g.rect(13, 26, 99, 123, P.purple);
    g.line(13, 88, 112, 88, P.purple);
    fit(g, trim(bpm, 1), 62.5, 57, 32, 84, n ? P.white : P.encBright[0], 'center', true);
    if (n) g.text(n < 0 ? '←' : '→', n < 0 ? 19 : 106, 34, { size: 6, color: P.white, align: 'center' });
    fit(g, 'PLAY BPM', 62.5, 102, 9, 80, P.slate);
    fit(g, (bpm * speed).toFixed(1), 62.5, 128, 17, 84, P.light, 'center', true);

    // sync mode
    if (s.sync === 'free') bigMetronome(g, swing, metroOn);
    else if (s.sync === 'beat') clockTargets(g, beat, !!(tele && tele.follow));
    else if (s.sync === 'midi') {
      g.text('EXT CLOCK', MX, 43, { size: 5.5, color: P.light, align: 'center' });
      midiSocket(g, MX, 71, 11, P.slate, P.light);
    } else {
      if (s.sync === 'po') pocketDevice(g, beat);
      else { g.text('SYNC OUT', MX, 43, { size: 5.5, color: P.light, align: 'center' }); pulseTrain(g, beat); }
      g.text('L SYNC / R MIX', MX, 109, { size: 4.2, color: P.slate, align: 'center' });
    }
    g.rect(115, 117, 77, 32, P.enc[1], { r: 5, w: 1.5 });
    const txt = SYNC_TEXT[s.sync];
    if (txt.length === 1) g.text(txt[0], MX, 133, { size: 9, color: P.white, align: 'center' });
    else {
      g.text(txt[0], MX, 127, { size: 8.5, color: P.white, align: 'center' });
      g.text(txt[1], MX, 139.5, { size: 8.5, color: P.white, align: 'center' });
    }

    // tape speed: ratio, and how fast the tape of this style runs
    g.rect(195, 26, 99, 123, P.purple);
    g.line(195, 88, 294, 88, P.purple); g.line(195, 117, 294, 117, P.purple); g.line(243, 88, 243, 149, P.purple);
    fit(g, trim(speed, 2) + ':1', 244.5, 57, 32, 84, P.light, 'center', true);
    const ips = (IPS[tp.styles[tp.cur]] || IPS.studio) * speed, cms = ips * 2.54;
    fit(g, cms >= 10 ? String(Math.round(cms)) : trim(cms, 1), 219, 102.5, 9.5, 40, P.light);
    fit(g, ips >= 10 ? trim(ips, 1) : trim(ips, 2), 219, 133, 9.5, 40, P.light);
    g.text('CMS', 268.5, 102.5, { size: 9.5, color: P.slate, align: 'center' });
    g.text('IPS', 268.5, 133, { size: 9.5, color: P.slate, align: 'center' });

    // metronome level and sound
    g.line(304, 26, 304, 149, P.purple, 1.3);
    if (metroOn) g.line(304, 149 - (s.metro / 99) * 123, 304, 149, P.red, 1.6);
    g.text(String(s.metroSound + 1), 304, 155, { size: 4, color: metroOn ? P.enc[3] : P.slate, align: 'center' });
  }

  const view = {
    tempo: true,
    draw,
    enc(i, ticks) {
      const s = st();
      if (i === 0) {
        if (app.shift) setBpm(s.bpm + ticks * 0.1);
        else setBpm((ticks > 0 ? Math.floor(s.bpm + 1e-6) : Math.ceil(s.bpm - 1e-6)) + ticks);
      } else if (i === 1) {
        if (app.shift) { if (ticks > 0) set('sync', '16th'); else if (s.sync === '16th') set('sync', 'po'); }
        else set('sync', SYNCS[clamp((s.sync === '16th' ? 3 : SYNCS.indexOf(s.sync)) + ticks, 0, 3)]);
      } else if (i === 2) {
        const sp = clamp(Math.abs(tapeState(app).speed) || 1, SPEED_MIN, SPEED_MAX);
        if (app.shift) setTape(app, 'speed', clamp(Math.round(sp * 100) + ticks, SPEED_MIN * 100, SPEED_MAX * 100) / 100);
        else setTape(app, 'speed', 2 ** (clamp(Math.round(12 * Math.log2(sp)) + ticks, -24, 12) / 12));
      } else set('metro', clamp(s.metro + ticks, 0, 99));
    },
    encTap(i) {
      if (i !== 3) return;
      const n = (st().metroSound + 1) % 4;
      set('metroSound', n);
      app.flash('SOUND ' + (n + 1), 0.6);
    },
    key(id, down) {
      if (id === 'left' || id === 'right') { nudgeKey(id, down); return true; }
      // a T key goes on to the mode underneath, which still sees this screen while it handles the key
      if (down && /^t[1-4]$/.test(id)) queueMicrotask(() => { if (app.overlay === view) app.closeOverlay(); });
      return false;
    },
  };

  const open = () => { taps = []; app.openOverlay(view); };
  app.openTempo = open;

  app.keyHooks.push((id, down) => {
    if ((id === 'left' || id === 'right') && !down) { nudgeKey(id, false); return false; }
    if (id !== 'tempo') return false;
    if (down) { if (app.overlay === view) tap(); else open(); }
    return true;
  });

  let lit = false;
  app.drawHooks.push(() => {
    const on = app.overlay === view;
    if (on !== lit) { lit = on; app.lights.setLit('tempo', 'lit', on); }
  });
}
