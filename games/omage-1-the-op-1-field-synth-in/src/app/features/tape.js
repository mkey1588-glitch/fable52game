// Tape support that needs app hooks: tape audio in IndexedDB (eight tapes), loading the tape when the
// audio engine starts, shifted transport keys, undo / redo, record-and-play, key lights, the tape browser.
//
// IndexedDB store 'tape':  '<tape>/<track>/<chunk>' -> Int16Array (interleaved L R),  '<tape>/takes' -> takes.
import { clamp } from '../../shared/constants.js';
import { storage, health } from '../storage.js';
import {
  NUM_TAPES, NAME_MAX, STYLES, GRIDS, GRID_NAMES, defaultName, emptyTakes,
  tapeState, tapeRt, setTape, hostSettings, releaseKey,
} from '../modes/tape.js';

const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';
const warn = (e) => console.warn('tape storage', e);

function cleanTakes(v) {
  const out = emptyTakes();
  if (!Array.isArray(v)) return out;
  for (let t = 0; t < 4; t++) {
    if (!Array.isArray(v[t])) continue;
    for (const k of v[t]) if (k && k.end > k.start) out[t].push({ start: +k.start, end: +k.end });
  }
  return out;
}

// ───────────── drawings of the four machines (box 110 x 88 at x, y) ─────────────

function reelMarks(g, cx, cy, r0, r1, a, color, w) {
  for (let k = 0; k < 3; k++) {
    const b = a + k * 2.0944, s = Math.sin(b), c = Math.cos(b);
    g.line(cx + s * r0, cy - c * r0, cx + s * r1, cy - c * r1, color, w);
  }
}

function deck(g, x, y) {
  const W = g.pal.white;
  g.rect(x + 20, y + 27, 70, 55, W, { r: 3 });
  g.line(x + 20, y + 58, x + 90, y + 58, W);
  g.rect(x + 27, y + 82, 8, 3, W); g.rect(x + 75, y + 82, 8, 3, W);
}

function headBlock(g, x, y) {
  const W = g.pal.white, D = g.pal.slate;
  g.poly([x + 23, y + 35, x + 39, y + 51, x + 71, y + 51, x + 87, y + 35], D);
  g.poly([x + 48, y + 43, x + 62, y + 43, x + 65, y + 48, x + 62, y + 53, x + 48, y + 53, x + 45, y + 48], '#000', { fill: true });
  g.poly([x + 48, y + 43, x + 62, y + 43, x + 65, y + 48, x + 62, y + 53, x + 48, y + 53, x + 45, y + 48], W, { closed: true });
  g.circle(x + 39, y + 51, 1.8, W); g.circle(x + 71, y + 51, 1.8, W);
}

function meter(g, x, y, w, h, lean) {
  g.rect(x, y, w, h, g.pal.white);
  g.line(x + w / 2, y + h - 0.8, x + w / 2 + lean, y + 1.4, g.pal.slate);
}

const MACHINES = {
  studio(g, x, y, t) {
    const W = g.pal.white, D = g.pal.slate;
    deck(g, x, y);
    for (const cx of [x + 37, x + 73]) {          // closed reels
      g.circle(cx, y + 22, 17.5, '#000', { fill: true });
      g.circle(cx, y + 22, 17.5, W); g.circle(cx, y + 22, 12.5, D); g.circle(cx, y + 22, 5, W);
      reelMarks(g, cx, y + 22, 10.2, 12.5, t * 0.8, W, 1);
      g.circle(cx, y + 22, 1, W, { fill: true });
    }
    headBlock(g, x, y);
    g.line(x + 45, y + 48, x + 65, y + 48, D);
    for (let i = 0; i < 4; i++) meter(g, x + 25 + i * 11, y + 62, 8, 6.5, i % 2 ? 1.6 : -1.8);
    for (let i = 0; i < 3; i++) { g.line(x + 73 + i * 5, y + 62, x + 73 + i * 5, y + 68.5, D); g.line(x + 71.6 + i * 5, y + 64 + i, x + 74.4 + i * 5, y + 64 + i, W, 1.4); }
    for (let i = 0; i < 8; i++) g.rect(x + 25 + i * 7.7, y + 73.5, 5, 3.6, D);
  },
  vintage(g, x, y, t) {
    const W = g.pal.white, D = g.pal.slate;
    deck(g, x, y);
    for (const cx of [x + 37, x + 73]) {          // open reels: three spokes
      g.circle(cx, y + 22, 17.5, '#000', { fill: true });
      g.circle(cx, y + 22, 17.5, W); g.circle(cx, y + 22, 15, D);
      reelMarks(g, cx, y + 22, 6, 15, t * 0.5, W, 3.2);
      g.circle(cx, y + 22, 6, '#000', { fill: true }); g.circle(cx, y + 22, 6, W);
      reelMarks(g, cx, y + 22, 2, 4, t * 0.5 + 1.05, W, 1);
    }
    headBlock(g, x, y);
    g.circle(x + 50, y + 48, 0.9, D, { fill: true }); g.circle(x + 60, y + 48, 0.9, D, { fill: true });
    meter(g, x + 25, y + 62, 14, 9, -3); meter(g, x + 42, y + 62, 14, 9, 2.4);
    for (let i = 0; i < 8; i++) g.rect(x + 62 + (i % 4) * 6.2, y + 62 + (i >> 2) * 6.2, 4.2, 4.2, D);
    g.rect(x + 25, y + 74.5, 31, 3.4, D);
    g.rect(x + 25 + (t * 3) % 27, y + 74.5, 4, 3.4, W, { fill: true });
  },
  porta(g, x, y, t) {
    const W = g.pal.white, D = g.pal.slate;
    g.rect(x + 8, y + 15, 94, 64, W, { r: 4 });
    g.rect(x + 59, y + 21, 37, 23, W, { r: 2 });  // cassette well
    g.rect(x + 64.5, y + 27, 26, 11, D, { r: 5.5 });
    for (const cx of [x + 71, x + 84]) { g.circle(cx, y + 32.5, 3, W); reelMarks(g, cx, y + 32.5, 1, 3, t * 1.2, W, 1); }
    for (let i = 0; i < 4; i++) meter(g, x + 14 + i * 10.6, y + 21, 8, 5.5, i % 2 ? -1.4 : 1.2);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const kx = x + 18 + col * 10.6, ky = y + 33.5 + row * 8;
        g.circle(kx, ky, 2.5, W); g.line(kx, ky, kx + (col % 2 ? 1.6 : -1.3), ky - 1.9, D);
      }
    }
    for (let i = 0; i < 5; i++) {                  // faders
      const fx = x + 16 + i * 9;
      g.line(fx, y + 51, fx, y + 73, D);
      g.rect(fx - 2.6, y + 55 + ((i * 7) % 12), 5.2, 3.2, W, { fill: true });
    }
    g.line(x + 61, y + 52, x + 96, y + 52, D); g.rect(x + 76, y + 50.2, 4, 3.6, W, { fill: true });
    for (let i = 0; i < 5; i++) g.rect(x + 61 + i * 7.2, y + 61, 5.6, 12, i === 0 ? D : W, { r: 1 });
  },
  disc(g, x, y, t) {
    const W = g.pal.white, D = g.pal.slate;
    g.rect(x + 23, y + 11, 64, 68, W, { r: 7 });
    g.rect(x + 30, y + 18, 36, 14, W, { r: 1.5 });  // display: level bars and a moving time line
    for (let i = 0; i < 7; i++) { const h = 2 + ((i * 5 + Math.floor(t * 4)) % 7); g.line(x + 34 + i * 2.6, y + 29.5, x + 34 + i * 2.6, y + 29.5 - h, D, 1.2); }
    g.line(x + 54, y + 27, x + 62, y + 27, W); g.line(x + 54, y + 23, x + 59, y + 23, D);
    g.circle(x + 76, y + 25, 4.2, W); g.circle(x + 76, y + 25, 1.2, D, { fill: true });
    for (let i = 0; i < 3; i++) g.rect(x + 31 + i * 9, y + 37, 6, 4, D, { r: 1 });
    g.rect(x + 62, y + 37.5, 16, 3, D, { r: 1.5 });
    g.line(x + 23, y + 46, x + 87, y + 46, D);
    g.circle(x + 55, y + 62, 12.5, D); g.circle(x + 55, y + 62, 4, W);
    g.arc(x + 55, y + 62, 9, t * 0.9, t * 0.9 + 1.1, W, 1.2);
    g.rect(x + 87, y + 55, 5, 5, W);
    g.curve(x + 92, y + 57.5, x + 101, y + 57, x + 96, y + 76, x + 106, y + 81, D);
  },
};

// ───────────── feature ─────────────

export function install(app) {
  const st = () => tapeState(app), r = tapeRt(app);
  st();
  app.initHooks.push((init) => { init.tape = hostSettings(app); });

  // ── storage ──
  const pending = new Map();        // key -> value to store, null = delete
  const waiters = [];               // resolved by the next 'tapeSaved'
  let chain = Promise.resolve(), timer = 0, gen = 0, busy = false;
  let noPosUntil = Infinity;        // the host's position is not the tape's before load() has handed the tape over
  const tagOf = (m) => (Number.isInteger(m.tape) && m.tape >= 0 && m.tape < NUM_TAPES ? m.tape : st().cur);

  /** Write everything received so far; resolves when it is on disk. */
  function flush() {
    clearTimeout(timer); timer = 0;
    if (pending.size) {
      const puts = [], dels = [];
      for (const [k, v] of pending) { if (v === null) dels.push(k); else puts.push([k, v]); }
      pending.clear();
      chain = chain.then(async () => {
        for (let i = 0; i < puts.length; i += 8) await storage.putMany('tape', puts.slice(i, i + 8));
        for (const k of dels) await storage.del('tape', k);
        if (puts.some((e) => e[1] instanceof Int16Array)) storage.keep();   // there is a recording to lose now
      }).catch(warn);
    }
    return chain;
  }
  const later = () => { if (!timer) timer = setTimeout(flush, 300); };

  app.eventHooks.push((m) => {
    if (m.name === 'tapeChunk') {
      pending.set(`${tagOf(m)}/${m.track | 0}/${m.index | 0}`, m.data || null);
      if (pending.size >= 24) flush(); else later();
    } else if (m.name === 'tapeTakes') {
      const n = tagOf(m), tracks = cleanTakes(m.tracks);
      if (n === st().cur) r.takes = tracks;
      r.used[n] = tracks.some((t) => t.length > 0);
      pending.set(`${n}/takes`, tracks); later();
    } else if (m.name === 'tapeSaved') {
      flush();
      for (const w of waiters.splice(0)) w();
    }
  });

  /** Read tape n from storage and hand it to the audio host. */
  async function load(n) {
    const my = ++gen;
    let chunks = [], takes = null;
    try {
      await flush();
      const keys = await storage.keys('tape', `${n}/`);
      if (keys.includes(`${n}/takes`)) takes = await storage.get('tape', `${n}/takes`);
      const ids = keys.filter((k) => k.split('/').length === 3);
      for (let i = 0; i < ids.length && my === gen; i += 16) {
        const part = ids.slice(i, i + 16), data = await Promise.all(part.map((k) => storage.get('tape', k)));
        for (let j = 0; j < part.length; j++) {
          const p = part[j].split('/');
          if (data[j] instanceof Int16Array) chunks.push({ track: +p[1], index: +p[2], data: data[j] });
        }
      }
    } catch (e) { warn(e); chunks = []; takes = null; }
    if (my !== gen) return;
    const s = st();
    takes = cleanTakes(takes);
    if (n === s.cur) r.takes = takes;
    r.used[n] = chunks.length > 0;
    noPosUntil = performance.now() + 600;
    app.send({ t: 'set', path: 'tape.style', v: s.styles[n] });
    app.send({ t: 'tape', cmd: 'load', tape: n, chunks, takes, sec: s.secs[n] || 0 }, chunks.map((c) => c.data.buffer));
  }

  /** Save the loaded tape, then make tape n the loaded one. */
  async function switchTo(n) {
    const s = st();
    n = clamp(n | 0, 0, NUM_TAPES - 1);
    if (busy || n === s.cur) return false;
    busy = true;
    try {
      if (app.audio.ready) {
        const tp = app.tele && app.tele.tape;
        if (tp && typeof tp.sec === 'number') s.secs[s.cur] = tp.sec;
        app.send({ t: 'tape', cmd: 'dump', tape: s.cur });
        await new Promise((res) => { waiters.push(res); setTimeout(res, 2000); });
      }
      await flush();
      s.cur = n; r.takes = emptyTakes(); r.recFrom = -1;
      app.store.touch();
      await load(n);
    } finally { busy = false; }
    return true;
  }

  function eraseTape(n) {
    const s = st();
    s.names[n] = defaultName(n); s.secs[n] = 0; r.used[n] = false;
    for (const k of [...pending.keys()]) if (k.startsWith(`${n}/`)) pending.delete(k);
    if (n === s.cur) { r.takes = emptyTakes(); app.send({ t: 'tape', cmd: 'clear' }); }
    chain = chain.then(() => storage.delPrefix('tape', `${n}/`)).catch(warn);
    app.store.touch();
    app.flash(`TAPE ${n + 1} ERASED`);
  }

  app.readyHooks.push(() => { load(st().cur); });

  // the page may not come back (tab closed or discarded, phone locked): ask for what is not saved yet
  const saveNow = () => { if (app.audio.ready && !busy) app.send({ t: 'tape', cmd: 'dump', tape: st().cur }); flush(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  window.addEventListener('pagehide', saveNow);

  // before audio starts: which tapes hold audio, and the takes of the loaded one for the screen
  (async () => {
    try {
      for (let n = 0; n < NUM_TAPES; n++) {
        const keys = await storage.keys('tape', `${n}/`);
        if (gen === 0 || n !== st().cur) r.used[n] = keys.some((k) => k.split('/').length === 3);
      }
      const cur = st().cur, tk = await storage.get('tape', `${cur}/takes`);
      if (tk && gen === 0 && cur === st().cur) r.takes = cleanTakes(tk);
    } catch (e) { /* no storage: the tape still works for this session */ }
  })();

  // ── telemetry: position per tape, loop points set on the audio side, key lights ──
  const lit = { rec: null, play: null };
  function lights() {
    const tp = app.tele && app.tele.tape, blink = performance.now() % 500 < 250;
    const rec = r.recKey || !!(tp && (tp.recording || ((tp.counting || tp.armed) && blink)));
    const play = !!(tp && (tp.playing || tp.counting));
    if (rec !== lit.rec) { lit.rec = rec; app.lights.setLit('rec', 'lit', rec); }
    if (play !== lit.play) { lit.play = play; app.lights.setLit('play', 'lit', play); }
  }
  const relight = () => { lit.rec = lit.play = null; lights(); };
  app.lightHooks.push(relight);

  app.teleHooks.push((tele) => {
    const tp = tele && tele.tape;
    if (!tp) return;
    const s = st(), now = performance.now();
    if (!tp.playing && !tp.moving && !busy && now > noPosUntil && typeof tp.sec === 'number' && Math.abs(tp.sec - s.secs[s.cur]) > 0.005) {
      s.secs[s.cur] = tp.sec; app.store.touch();
    }
    if (now > r.hold && typeof tp.loopIn === 'number' && typeof tp.loopOut === 'number' && tp.loopIn === tp.loopIn && tp.loopOut === tp.loopOut) {
      const a = tp.loopIn, b = tp.loopOut;
      if (Math.abs(a - s.loopIn) > 1e-4 || Math.abs(b - s.loopOut) > 1e-4) { s.loopIn = a; s.loopOut = b; app.store.touch(); }
    }
    lights();
  });

  // ── keys that the global transport would otherwise take ──
  let tapeKey = false, armKey = false, playAt = 0;
  // Record stays on after the key is let go in two cases, until stop or another tap on record:
  // a tap on its own (so it can be used with one finger or a mouse), and a recording started from
  // standstill with record held. Record pressed while the tape already plays is a punch-in for as long as it is held.
  let recHeld = false, recSolo = false, recFromStop = false, recStarted = false, recLatched = false, recSkipUp = false;
  const tapeRuns = () => { const tp = app.tele && app.tele.tape; return !!(tp && (tp.playing || tp.counting)); };
  function unlatch() {
    if (!recLatched) return;
    recLatched = false; r.recKey = false;
    app.send({ t: 'tape', cmd: 'rec', on: false }); queueMicrotask(relight);
  }
  app.keyHooks.push((id, down) => {
    if (!down) {
      releaseKey(app, id);
      if (id === 'tape') tapeKey = false;
      else if (id === 'rec') {
        if (armKey) { armKey = false; return true; }
        recHeld = false;
        // record pressed again while it was on: a tap on its own switches it off, held with keys it stays on
        if (recSkipUp) { recSkipUp = false; if (recSolo) unlatch(); recSolo = false; return true; }
        if (recSolo || (recFromStop && recStarted)) {
          if (recSolo) app.flash(tapeRuns() ? 'RECORDING' : 'RECORD READY');
          recSolo = false; recLatched = true; queueMicrotask(relight);
          return true;                      // keep record on
        }
        r.recKey = false; queueMicrotask(relight);
      }
      return false;
    }
    if (id !== 'rec' && recHeld) recSolo = false;
    if (id === 'stop') unlatch();
    if (id === 'play' && recHeld && recFromStop) recStarted = true;
    if (id === 'tape') {
      if (app.shift) { toggleBrowser(); return true; }
      tapeKey = true;
      return false;
    }
    if ((id === 'left' || id === 'right') && tapeKey && app.state.mode === 'tape') {
      app.send({ t: 'tape', cmd: id === 'left' ? 'undo' : 'redo' });
      app.flash(id === 'left' ? 'UNDO' : 'REDO', 0.5);
      return true;
    }
    if (id === 'rec') {
      if (app.shift) {
        const tp = app.tele && app.tele.tape;
        armKey = true;
        app.send({ t: 'tape', cmd: 'arm', on: !(tp && tp.armed) });
        return true;
      }
      if (recLatched) { recHeld = true; recSolo = true; recSkipUp = true; return true; }   // decided on release
      r.recKey = true; recHeld = true; recSolo = true; recFromStop = !tapeRuns(); recStarted = false;
      queueMicrotask(relight);
      return false;
    }
    if (id === 'play' && app.shift) { app.send({ t: 'tape', cmd: 'play', reverse: true }); return true; }
    if (id === 'stop' && app.shift) {
      const i = (GRIDS.indexOf(st().grid) + 1) % GRIDS.length;
      setTape(app, 'grid', GRIDS[i]);
      app.flash('GRID ' + GRID_NAMES[i]);
      return true;
    }
    return false;
  });

  // holding record and playing a note starts the tape, so playing begins the recording
  const note = app.note;
  app.note = function (index, down, vel) {
    if (down && recHeld) recSolo = false;
    if (down && r.recKey) {
      const tp = app.tele && app.tele.tape, now = performance.now();
      if (!(tp && (tp.playing || tp.counting)) && now > playAt) { playAt = now + 250; app.send({ t: 'tape', cmd: 'play' }); if (recHeld && recFromStop) recStarted = true; }
    }
    return note.call(app, index, down, vel);
  };

  // ── tape browser ──
  function browser() {
    let sel = st().cur, eraseArm = -1, eraseUntil = 0, edit = null;   // edit = {chars, pos} while renaming
    const commit = () => {
      const s = st(), name = edit.chars.join('').replace(/\s+/g, ' ').trim();
      s.names[sel] = name || defaultName(sel);
      edit = null; app.store.touch();
    };
    return {
      tapeBrowser: true,
      draw(g, t) {
        const s = st(), pal = g.pal;
        const style = STYLES.find((x) => x.id === s.styles[sel]) || STYLES[0];
        g.text('TAPE', 12, 11, { size: 6, color: pal.slate });
        MACHINES[style.id](g, 18, 22, t);
        g.text(style.name, 73, 120, { size: 6, color: g.enc(0, 'encBright'), align: 'center' });
        const si = STYLES.indexOf(style);
        for (let i = 0; i < STYLES.length; i++) g.circle(64 + i * 6, 129, 1.5, g.enc(0, i === si ? 'encBright' : 'encDim'), { fill: true });

        for (let i = 0; i < NUM_TAPES; i++) {
          const y = 22 + i * 13.4, on = i === sel;
          if (on) g.rect(150, y - 6.2, 160, 12.4, pal.darker, { fill: true, r: 2 });
          g.text(String(i + 1), 157, y, { size: 6.5, color: on ? pal.white : g.enc(1, 'encDim') });
          if (on && edit) {
            for (let j = 0; j < NAME_MAX; j++) {
              const cx = 176 + j * 8.4, cur = j === edit.pos;
              if (edit.chars[j] !== ' ') g.text(edit.chars[j], cx, y, { size: 6.5, align: 'center', color: cur ? g.enc(1, 'encBright') : pal.white });
              g.line(cx - 3, y + 5.2, cx + 3, y + 5.2, cur ? g.enc(0, 'encBright') : pal.dark, cur ? 1.4 : 1);
            }
          } else g.text(s.names[i], 172, y, { size: 6.5, color: on ? pal.white : g.enc(1, 'encBright') });
          if (i === s.cur) g.icon('tape', 297, y, 10, on ? pal.white : pal.light);
          else if (r.used[i]) g.circle(297, y, 1.5, pal.slate, { fill: true });
        }

        const armed = eraseArm === sel && performance.now() < eraseUntil;
        const tips = edit ? ['DONE', 'NEXT', 'DELETE', 'CANCEL'] : ['RENAME', 'LOAD', 'NEW', armed ? 'TAP AGAIN' : 'ERASE'];
        for (let i = 0; i < 4; i++) {
          const x = 14 + i * 76, hot = i === 3 && armed && (t * 3) % 1 < 0.5;
          g.circle(x, 141.5, 2.6, g.enc(i, hot ? 'encBright' : 'enc'), { fill: true });
          g.text(tips[i], x + 6, 141.5, { size: 5, color: hot ? g.enc(3, 'encBright') : pal.light });
        }
      },
      enc(i, ticks) {
        const s = st();
        if (edit) {
          if (i === 0) edit.pos = clamp(edit.pos + ticks, 0, NAME_MAX - 1);
          else if (i === 1) {
            const n = CHARS.length, k = Math.max(0, CHARS.indexOf(edit.chars[edit.pos]));
            edit.chars[edit.pos] = CHARS[(((k + ticks) % n) + n) % n];
          }
          return;
        }
        if (i === 0) {
          const n = STYLES.length, k = Math.max(0, STYLES.findIndex((x) => x.id === s.styles[sel]));
          s.styles[sel] = STYLES[(((k + ticks) % n) + n) % n].id;
          if (sel === s.cur) app.send({ t: 'set', path: 'tape.style', v: s.styles[sel] });
          app.store.touch();
        } else if (i === 1) { sel = clamp(sel + ticks, 0, NUM_TAPES - 1); eraseArm = -1; }
      },
      encTap(i) {
        const s = st();
        if (edit) {
          if (i === 0) commit();
          else if (i === 1) edit.pos = Math.min(NAME_MAX - 1, edit.pos + 1);
          else if (i === 2) { edit.chars.splice(edit.pos, 1); edit.chars.push(' '); }
          else if (i === 3) edit = null;
          return;
        }
        if (i === 0) { edit = { chars: s.names[sel].padEnd(NAME_MAX, ' ').slice(0, NAME_MAX).split(''), pos: 0 }; eraseArm = -1; }
        else if (i === 1) {
          if (busy) return;
          if (sel !== s.cur) { app.flash(s.names[sel]); switchTo(sel); }
          app.closeOverlay();
        } else if (i === 2) {
          if (busy) return;
          const n = r.used.findIndex((u) => !u);
          if (n < 0) { app.flash('NO EMPTY TAPE'); return; }
          s.names[n] = defaultName(n); s.secs[n] = 0; app.store.touch();
          app.flash(`NEW TAPE ${n + 1}`);
          if (n !== s.cur) switchTo(n);
          app.closeOverlay();
        } else if (i === 3) {
          const now = performance.now();
          if (eraseArm !== sel || now > eraseUntil) { eraseArm = sel; eraseUntil = now + 3000; return; }
          eraseArm = -1;
          if (!busy) eraseTape(sel);
        }
      },
    };
  }

  function toggleBrowser() {
    if (app.overlay && app.overlay.tapeBrowser) { app.closeOverlay(); return; }
    if (app.state.mode !== 'tape') app.setMode('tape');
    app.openOverlay(browser());
  }

  r.switchTo = switchTo; r.eraseTape = eraseTape; r.flush = flush; r.openBrowser = toggleBrowser;
}
