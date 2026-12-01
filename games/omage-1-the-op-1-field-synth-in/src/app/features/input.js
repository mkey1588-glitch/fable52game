// Input (the input key): where external audio comes from, its gain and the recording threshold.
//   press            input on / off: the source is heard and the tape can record it
//   shift + press    the input screen: blue source, ochre option, gray threshold, orange gain
// Sources: 'line'  built-in microphone or line in (ochre: stereo / mono)
//          'radio' an audio file playing in a loop (ochre: move through the file, tap: pick a file)
//          'usb'   any audio input device (ochre: choose the device, tap: scan)
//          'out'   the instrument's own output (resampling)
// State: state.input = { source, monitor, gain (linear), db, threshold (0..1), thr (0..99, 0 = off),
//                        stereo, device, deviceName, radioName }
// API:   app.input = { source, on, level, screenOpen, open(), toggle(), setSource(id), loadFile(file),
//                      startSampling(inst, seconds), stopSampling(), cancelSampling() }
// A finished recording ('sampled' event) is stored as a user sample and given to the sampler patch.
import { clamp } from '../../shared/constants.js';
import { storage } from '../storage.js';

const SOURCES = ['line', 'radio', 'usb', 'out'];
const ON_TEXT = { line: 'INPUT ON', radio: 'FILE IN ON', usb: 'USB IN ON', out: 'OUT-IN ON' };
const DB_MIN = -24, DB_MAX = 36;
const METER_DB = 48;                // the meter and the threshold marker span this many dB below full scale
const UNLIT = '#3f3933';
const X = [80, 128, 176, 224];      // icon columns
const LABEL_Y = 104;
const MX = 298, M_TOP = 32, M_BOT = 134;
const RADIO_KEY = 'input.radio', RADIO_MAX = 48 * 1024 * 1024;

const num = (v) => typeof v === 'number' && v === v;
const meterPos = (a) => (a > 0 ? clamp(1 + (20 * Math.log10(a)) / METER_DB, 0, 1) : 0);
const thrAmp = (thr) => (thr > 0 ? Math.pow(10, ((thr / 99 - 1) * METER_DB) / 20) : 0);
const clock = (sec) => { const s = Math.max(0, Math.floor(sec || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const plain = (name) => String(name || '').replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[^\x20-\x7e]/g, '').replace(/[_]+/g, ' ').trim().toUpperCase();

// ───────────── icons (centred on x) ─────────────

function jackIcon(g, x, col, on) {
  const P = g.pal;
  g.line(x, 88.5, x, 97, UNLIT, 1.3);
  g.circle(x, 55.6, 1.5, col);
  g.poly([x - 1.5, 56.4, x - 1.3, 59, x + 1.3, 59, x + 1.5, 56.4], col);
  g.rect(x - 1.4, 59, 2.8, 9.4, col);
  g.line(x - 1.4, 62, x + 1.4, 62, col); g.line(x - 1.4, 64.6, x + 1.4, 64.6, col);
  g.rect(x - 2.9, 68.4, 5.8, 3.6, col);
  g.rect(x - 4.3, 72, 8.6, 16.5, col, { r: 1.4 });
  g.line(x - 3.1, 76, x + 3.1, 76, on ? P.red : P.encDim[3], 1.7);
}

function radioIcon(g, x, col, on, turn) {
  const P = g.pal, c = g.ctx, l = x - 10.5, top = 59;
  // strap
  c.strokeStyle = UNLIT; c.lineWidth = 1.3; c.beginPath();
  c.moveTo(x + 10.5, 63); c.bezierCurveTo(x + 18, 61, x + 21, 80, x + 16, 84); c.bezierCurveTo(x + 13, 86, x + 12, 76, x + 10.5, 72); c.stroke();
  g.line(x + 8, top, l + 1, top - 8.5, col, 1.1);
  g.circle(x + 8, top, 1, col, { fill: true });
  g.rect(l, top, 21, 31, col, { r: 2.5, w: 1.2 });
  // scale marks and the dial
  g.line(l + 3, top + 4, l + 9, top + 4, col); g.line(l + 3, top + 7, l + 7, top + 7, col);
  g.circle(x + 5.4, top + 5.8, 3.4, UNLIT, { w: 1.2 });
  const a = turn * Math.PI * 2 - Math.PI / 2;
  g.line(x + 5.4, top + 5.8, x + 5.4 + Math.cos(a) * 2.6, top + 5.8 + Math.sin(a) * 2.6, on ? P.red : P.encDim[3], 1.5);
  // speaker
  c.fillStyle = col; c.beginPath();
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const px = l + 4.2 + k * 4.2, py = top + 13.4 + r * 4.4; c.moveTo(px + 1, py); c.arc(px, py, 1, 0, Math.PI * 2); }
  c.fill();
}

function usbIcon(g, x, col, on) {
  const P = g.pal;
  g.line(x, 88, x, 97, UNLIT, 1.3);
  g.rect(x - 3.6, 54.5, 7.2, 9.5, col);
  g.rect(x - 2.4, 57, 1.7, 1.7, col, { fill: true }); g.rect(x + 0.7, 57, 1.7, 1.7, col, { fill: true });
  g.rect(x - 5.8, 64, 11.6, 24, col, { r: 2.2, w: 1.2 });
  const a = on ? P.red : P.encDim[3];
  g.line(x, 82, x, 71.5, a, 1.5);
  g.poly([x - 2.8, 74.2, x, 70.4, x + 2.8, 74.2], a, { fill: true });
}

function earIcon(g, x, col, on) {
  const P = g.pal, c = g.ctx, ex = x + 2;
  c.strokeStyle = col; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath();
  c.arc(ex, 66, 9.6, Math.PI * 1.04, Math.PI * 0.12);
  c.bezierCurveTo(ex + 8, 75, ex + 4.6, 76, ex + 3.8, 81);
  c.bezierCurveTo(ex + 3, 87, ex - 4, 88, ex - 5, 83.4);
  c.stroke();
  c.beginPath(); c.arc(ex, 66.6, 5, Math.PI * 1.08, Math.PI * 1.98); c.stroke();
  const a = on ? P.red : P.encDim[3];
  g.line(x - 21, 74.4, x - 12, 74.4, a, 1.5);
  g.poly([x - 12.4, 70.6, x - 6.6, 74.4, x - 12.4, 78.2], a, { fill: true });
}

const ICONS = [jackIcon, radioIcon, usbIcon, earIcon];

export function install(app) {
  let checked = null;
  let conn = null;          // the open source: {src, off(), stream?}
  let gen = 0;              // bumped on every open / close: late async results are dropped
  let reopenT = 0;
  let msg = null;           // {a, b, err} two lines under the sources
  let level = 0, hold = 0, holdT = 0, trigT = 0;
  let devices = [];
  let sampling = null;      // {inst, opened}
  let lit = null;
  const radio = { el: null, node: null, url: null, name: '', restored: false };

  /** state.input with every key present and in range. */
  function st() {
    const s = app.state.input || (app.state.input = {});
    if (checked !== s) {
      if (checked) closeSource();     // the whole state was replaced
      s.source = SOURCES.includes(s.source) ? s.source : 'line';
      s.db = num(s.db) ? clamp(Math.round(s.db * 10) / 10, DB_MIN, DB_MAX) : 0;
      s.gain = Math.pow(10, s.db / 20);
      s.thr = num(s.thr) ? clamp(Math.round(s.thr), 0, 99) : 50;
      s.threshold = thrAmp(s.thr);
      s.stereo = s.stereo !== false;
      s.monitor = false;    // a source is only opened by the player
      checked = s;
    }
    return s;
  }

  const screenOpen = () => app.overlay === view;
  const setMsg = (a, b, err) => { msg = a ? { a, b: b || '', err: !!err } : null; };

  function fail(err, src) {
    const n = (err && err.name) || '';
    let toast = 'INPUT FAILED';
    if (src === 'radio' && n === 'NotAllowedError') { setMsg('THE BROWSER BLOCKED PLAYBACK', 'PRESS INPUT AGAIN', true); toast = 'PRESS AGAIN'; }
    else if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') { setMsg('MICROPHONE ACCESS DENIED', 'ALLOW IT IN THE BROWSER, THEN PRESS INPUT', true); toast = 'MIC DENIED'; }
    else if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') { setMsg('NO INPUT DEVICE FOUND', 'CONNECT ONE, THEN PRESS INPUT', true); toast = 'NO DEVICE'; }
    else if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') { setMsg('INPUT DEVICE IS BUSY', 'CLOSE OTHER APPS THAT USE IT', true); toast = 'DEVICE BUSY'; }
    else if (n === 'NotSupportedError') { setMsg('CANNOT PLAY THIS FILE', 'TAP OCHRE TO PICK ANOTHER', true); toast = 'CANNOT PLAY'; }
    else if (n === 'NoApi') { setMsg('NO AUDIO INPUT IN THIS BROWSER', 'IT NEEDS A SECURE (HTTPS) PAGE', true); toast = 'NO INPUT API'; }
    else if (n === 'NoAudio') { setMsg('AUDIO IS NOT RUNNING YET', 'PRESS INPUT AGAIN', true); toast = 'NO AUDIO YET'; }
    else setMsg('INPUT FAILED', plain((err && err.message) || '').slice(0, 44), true);
    if (!screenOpen()) app.flash(toast, 1.6);
  }

  async function audioReady() {
    const a = app.audio;
    if (a.ready) return true;
    if (a.starting) { try { await a.starting; } catch (e) { return false; } }
    return !!a.ready;
  }

  // ───────────── audio file source ─────────────
  function setRadio(blob, name) {
    if (radio.url) URL.revokeObjectURL(radio.url);
    if (!radio.el) { radio.el = new Audio(); radio.el.loop = true; radio.el.preload = 'auto'; }
    radio.url = URL.createObjectURL(blob); radio.name = name;
    radio.el.src = radio.url; radio.el.load();
  }

  async function restoreRadio() {
    if (radio.restored) return;
    radio.restored = true;
    const r = await storage.get('misc', RADIO_KEY).catch(() => null);
    if (r && r.data && !radio.url) setRadio(new Blob([r.data], { type: r.type || '' }), r.name || st().radioName || 'FILE');
  }

  /** Use an audio file as the looping file source (and select that source). */
  async function loadFile(file) {
    if (!file) return false;
    const s = st(), name = file.name || 'AUDIO';
    const active = s.monitor || !!conn;
    closeSource();
    setRadio(file, name);
    radio.restored = true;
    s.radioName = name;
    if (num(file.size) && file.size <= RADIO_MAX && file.arrayBuffer) file.arrayBuffer().then((data) => storage.put('misc', RADIO_KEY, { name, type: file.type || '', data })).catch(() => { /* not kept for the next visit */ });
    else storage.del('misc', RADIO_KEY).catch(() => {});
    if (s.source !== 'radio') app.set('input.source', 'radio'); else app.store.touch();
    setMsg(null);
    if (active) return setOn(true, true);
    if (!screenOpen()) app.flash('INPUT FILE SET', 1.2);
    return true;
  }

  async function pickRadio() {
    if (!app.files || !app.files.pickFile) return;
    const f = await app.files.pickFile();
    if (f) await loadFile(f);
  }

  function seekRadio(ticks) {
    const el = radio.el, d = el && el.duration;
    if (!radio.url) { setMsg('NO AUDIO FILE', 'TAP OCHRE OR DROP A FILE HERE'); return; }
    if (!(d > 0) || d === Infinity) return;
    const step = app.shift ? 0.1 : Math.max(1, Math.min(5, d / 60));
    el.currentTime = (((el.currentTime + ticks * step) % d) + d) % d;
  }

  // ───────────── devices ─────────────
  async function scanDevices() {
    const md = navigator.mediaDevices;
    if (!md || !md.enumerateDevices) { devices = []; return devices; }
    try { devices = (await md.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId !== 'communications').map((d) => ({ id: d.deviceId, label: d.label || '' })); }
    catch (e) { devices = []; }
    return devices;
  }

  const deviceText = (d, i) => plain(d.label).replace(/^DEFAULT\s*-\s*/, '').slice(0, 30) || (d.id === 'default' ? 'DEFAULT DEVICE' : `DEVICE ${i + 1}`);

  function stepDevice(ticks) {
    const s = st(), n = devices.length;
    if (!n || (n === 1 && !devices[0].id)) { scanDevices(); setMsg('NO DEVICES LISTED YET', 'TURN THE INPUT ON TO ALLOW ACCESS'); return; }
    let i = devices.findIndex((d) => d.id === s.device);
    i = (((Math.max(i, 0) + ticks) % n) + n) % n;
    s.device = devices[i].id; s.deviceName = deviceText(devices[i], i);
    app.store.touch(); setMsg(null);
    if (conn && conn.src === 'usb') reopenSoon();
  }

  // ───────────── open / close ─────────────
  // iOS: the playback session the engine runs in cannot record, so the session changes while a microphone is open
  const session = (type) => { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (e) { /* not supported */ } };

  function closeSource() {
    gen++;
    clearTimeout(reopenT);
    session('playback');
    const c = conn; conn = null;
    if (!c) return;
    try { c.off(); } catch (e) { /* already disconnected */ }
    if (c.stream) for (const tr of c.stream.getTracks()) tr.stop();
    if (c.src === 'radio' && radio.el) radio.el.pause();
  }

  /** Open the selected source and connect it to the audio engine. Resolves true when audio can flow. */
  async function openSource() {
    const s = st(), src = s.source;
    closeSource();
    const my = gen;
    if (src === 'out') { setMsg(null); return true; }
    try {
      if (!(await audioReady())) throw Object.assign(new Error('audio'), { name: 'NoAudio' });
      if (my !== gen) return false;
      const ctx = app.audio.ctx;
      if (src === 'radio') {
        if (!radio.url) await restoreRadio();
        if (my !== gen) return false;
        if (!radio.url) { setMsg('NO AUDIO FILE', 'TAP OCHRE OR DROP A FILE HERE'); if (!screenOpen()) app.flash('NO INPUT FILE', 1.4); return false; }
        if (!radio.node) radio.node = ctx.createMediaElementSource(radio.el);
        conn = { src, off: app.audio.connectInput(radio.node) };
        await radio.el.play();
      } else {
        const md = navigator.mediaDevices;
        if (!md || !md.getUserMedia) throw Object.assign(new Error('no input api'), { name: 'NoApi' });
        const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 } };
        if (src === 'usb' && s.device) audio.deviceId = { exact: s.device };
        let stream;
        session('play-and-record');
        try { stream = await md.getUserMedia({ audio }); }
        catch (e) {
          if (!(e && e.name === 'OverconstrainedError' && audio.deviceId)) throw e;
          delete audio.deviceId; s.device = '';
          stream = await md.getUserMedia({ audio });
        }
        if (my !== gen) { for (const tr of stream.getTracks()) tr.stop(); return false; }
        const node = ctx.createMediaStreamSource(stream);
        let out = node;
        if (src === 'line' && !s.stereo) {
          // a one-channel node folds left and right together
          out = ctx.createGain(); out.channelCount = 1; out.channelCountMode = 'explicit'; out.channelInterpretation = 'speakers';
          node.connect(out);
        }
        const off = app.audio.connectInput(out);
        conn = { src, stream, off: () => { off(); if (out !== node) node.disconnect(); } };
        for (const tr of stream.getAudioTracks()) tr.addEventListener('ended', () => { if (conn && conn.stream === stream) lost(); });
        scanDevices();     // device names are readable once access is granted
      }
      if (my !== gen) return false;
      setMsg(null);
      return true;
    } catch (e) {
      if (my !== gen) return false;
      closeSource(); fail(e, src);
      return false;
    }
  }

  function lost() {
    closeSource();
    if (st().monitor) app.set('input.monitor', false);
    setMsg('THE INPUT DEVICE WENT AWAY', 'PRESS INPUT TO TRY AGAIN', true);
    if (!screenOpen()) app.flash('INPUT LOST', 1.4);
  }

  async function setOn(on, quiet) {
    const s = st();
    if (on) {
      if (!(await openSource())) { if (s.monitor) app.set('input.monitor', false); return false; }
    } else if (!sampling) closeSource();
    app.set('input.monitor', !!on);
    if (!quiet) app.flash(on ? ON_TEXT[s.source] : 'INPUT OFF', 0.7);
    return true;
  }

  const toggle = () => setOn(!st().monitor);
  function reopenSoon() {
    closeSource();
    reopenT = setTimeout(() => { if (st().monitor) setOn(true, true); }, 260);
  }

  function setSource(id) {
    const s = st();
    if (!SOURCES.includes(id) || s.source === id) return;
    setMsg(null);
    app.set('input.source', id);
    if (id === 'usb') scanDevices();
    if (id === 'radio') restoreRadio();
    if (s.monitor) reopenSoon(); else if (!sampling) closeSource();
  }

  // ───────────── sampling ─────────────
  async function startSampling(inst = app.inst, seconds) {
    const s = st(), sec = seconds > 0 ? seconds : inst === 'drum' ? 12 : 6;
    let opened = false;
    if (s.source !== 'out' && !(conn && conn.src === s.source)) {
      if (!(await openSource())) return false;
      opened = !s.monitor;
    }
    if (!app.audio.ready) return false;
    sampling = { inst, opened };
    app.send({ t: 'sampler', cmd: 'start', inst, seconds: sec, source: s.source === 'out' ? 'out' : 'input', threshold: s.threshold });
    return true;
  }
  function endSampling() {
    const q = sampling; sampling = null;
    if (q && q.opened && !st().monitor) closeSource();
  }
  function stopSampling() { app.send({ t: 'sampler', cmd: 'stop' }); }
  function cancelSampling() { app.send({ t: 'sampler', cmd: 'cancel' }); endSampling(); }

  app.eventHooks.push((m) => {
    if (m.name !== 'sampled') return;
    endSampling();
    if (!m.L || m.L.length < 32) { app.flash('NOTHING SAMPLED', 1.2); return; }
    if (!app.files || !app.files.loadSample) return;
    app.files.loadSample(m.inst === 'drum' ? 'drum' : 'synth', { L: m.L, R: m.R || m.L, sr: m.sr })
      .then((id) => { if (id) app.flash('SAMPLED', 0.8); })
      .catch((e) => { console.warn('sample not stored', e); app.flash('NOT STORED', 1.4); });
  });

  app.teleHooks.push((tl) => {
    const v = +tl.input || 0, now = performance.now() / 1000;
    level = v > level ? v : level * 0.8;
    if (v >= hold || now > holdT) { hold = v; holdT = now + 0.9; }
    const th = st().threshold;
    if (th > 0 && v >= th) trigT = now + 0.3;
  });

  // ───────────── screen ─────────────
  function fit(g, str, x, y, size, maxW, color) {
    const w = g.textWidth(str, size);
    g.text(str, x, y, { size: w > maxW ? (size * maxW) / w : size, color, align: 'center' });
  }

  function label(s, i) {
    if (i === 0) return s.stereo ? 'STEREO' : 'MONO';
    if (i === 1) { const n = plain(radio.name || s.radioName); return n ? (n.length > 9 ? n.slice(0, 8) + '.' : n) : 'FILE'; }
    return i === 2 ? 'USB' : 'OUT-IN';
  }

  function infoLine(s) {
    if (msg) return msg;
    if (s.source === 'line') return { a: s.monitor ? 'MICROPHONE / LINE IN' : '', b: '' };
    if (s.source === 'radio') {
      const el = radio.el, d = el && el.duration;
      if (!radio.url && !s.radioName) return { a: 'AUDIO FILE AS A SOURCE', b: 'TAP OCHRE OR DROP A FILE HERE' };
      const n = plain(radio.name || s.radioName).slice(0, 30);
      return { a: n, b: d > 0 && d !== Infinity ? `${clock(el.currentTime)} / ${clock(d)}` : radio.url ? '' : 'PRESS INPUT TO PLAY IT' };
    }
    if (s.source === 'usb') {
      const i = devices.findIndex((d) => d.id === s.device);
      return { a: i >= 0 ? deviceText(devices[i], i) : s.deviceName || 'DEFAULT DEVICE', b: devices.length > 1 ? `${(i < 0 ? 0 : i) + 1} / ${devices.length}` : '' };
    }
    return { a: 'RECORDS WHAT YOU HEAR', b: '' };
  }

  function draw(g, t) {
    const P = g.pal, s = st(), sel = SOURCES.indexOf(s.source), on = !!s.monitor;
    const now = performance.now() / 1000;

    // input state, and the sampler when it is waiting or recording
    g.circle(15, 15, 5.6, on ? P.light : P.slate);
    g.line(16.8, 13.2, 12, 18, on ? P.red : P.slate, 1.1);
    g.circle(16.8, 13.2, 1.7, on ? P.red : P.slate, { fill: true });
    g.text(on ? 'ON' : 'OFF', 25, 15, { size: 6, color: on ? P.light : P.slate });
    const smp = app.tele && app.tele.sampler;
    if (smp && smp.state === 'armed') { if (Math.floor(t * 3) % 2 === 0) g.text('WAITING', 48, 15, { size: 6, color: P.red }); }
    else if (smp && smp.state === 'rec') g.text(`SAMPLING ${(+smp.sec || 0).toFixed(1)}`, 48, 15, { size: 6, color: P.red });

    // sources
    const el = radio.el, dur = el && el.duration;
    const turn = dur > 0 && dur !== Infinity ? el.currentTime / dur : 0;
    for (let i = 0; i < 4; i++) {
      const cur = i === sel, col = cur ? P.light : P.slate;
      ICONS[i](g, X[i], col, cur, turn);
      const option = cur && i < 2;       // the ochre encoder edits this label
      fit(g, label(s, i), X[i], LABEL_Y, 7, 44, option ? P.encBright[1] : col);
    }
    g.line(X[sel] - 9, LABEL_Y + 10.5, X[sel] + 9, LABEL_Y + 10.5, P.encBright[0], 2);

    const info = infoLine(s);
    if (info.a) fit(g, info.a, 152, 127, 5.5, 236, info.err ? P.red : sel === 1 || sel === 2 ? P.encBright[1] : P.slate);
    if (info.b) fit(g, info.b, 152, 138, 5, 236, info.err ? P.light : P.slate);

    // gain, level, threshold
    g.text((s.db >= 0 ? '+' : '-') + Math.abs(s.db).toFixed(1), 307, 17.5, { size: 10, color: P.red, align: 'right' });
    const span = M_BOT - M_TOP;
    g.line(MX, M_TOP, MX, M_BOT, UNLIT, 1.5);
    const lv = meterPos(level);
    if (lv > 0) g.line(MX, M_BOT - lv * span, MX, M_BOT, P.red, 1.8);
    const hp = meterPos(hold);
    if (hp > lv + 0.02) g.line(MX - 2, M_BOT - hp * span, MX + 2, M_BOT - hp * span, hold >= 0.999 ? P.white : P.encDim[3], 1.2);
    const fired = now < trigT, ty = M_BOT - (s.thr / 99) * span, tc = s.thr === 0 ? P.slate : fired ? P.white : P.light;
    g.line(MX - 10, ty, MX + 6.5, ty, tc, 1);
    g.circle(MX - 10, ty, 2.6, tc, { fill: true });
    g.text('TRIG', 307, 144, { size: 6.5, color: s.thr === 0 ? P.slate : fired ? P.white : P.light, align: 'right' });
  }

  const view = {
    input: true,
    draw,
    enc(i, ticks) {
      const s = st();
      if (i === 0) setSource(SOURCES[clamp(SOURCES.indexOf(s.source) + ticks, 0, 3)]);
      else if (i === 1) {
        if (s.source === 'line') { s.stereo = ticks < 0; app.store.touch(); if (conn && conn.src === 'line') reopenSoon(); }
        else if (s.source === 'radio') seekRadio(ticks);
        else if (s.source === 'usb') stepDevice(ticks);
      } else if (i === 2) {
        s.thr = clamp(s.thr + ticks, 0, 99);
        app.set('input.threshold', thrAmp(s.thr));
      } else {
        s.db = clamp(Math.round((s.db + ticks * (app.shift ? 0.1 : 0.5)) * 10) / 10, DB_MIN, DB_MAX);
        app.set('input.gain', Math.pow(10, s.db / 20));
      }
    },
    encTap(i) {
      const s = st();
      if (i === 0) toggle();
      else if (i === 1) {
        if (s.source === 'line') { s.stereo = !s.stereo; app.store.touch(); if (conn && conn.src === 'line') reopenSoon(); }
        else if (s.source === 'radio') pickRadio();
        else if (s.source === 'usb') scanDevices().then((d) => setMsg(d.length ? `${d.length} AUDIO DEVICE${d.length > 1 ? 'S' : ''}` : 'NO AUDIO DEVICES', d.length > 1 ? 'TURN OCHRE TO CHOOSE' : ''));
      } else if (i === 2) { s.thr = s.thr ? 0 : 50; app.set('input.threshold', thrAmp(s.thr)); }
      else { s.db = 0; app.set('input.gain', 1); }
    },
    key(id, down) {
      if (id === 'mic') { if (down) app.closeOverlay(); return true; }
      // a T key goes on to the mode underneath
      if (down && /^t[1-4]$/.test(id)) queueMicrotask(() => { if (app.overlay === view) app.closeOverlay(); });
      return false;
    },
  };

  function open() {
    const s = st();
    if (s.source === 'usb') scanDevices();
    if (s.source === 'radio') restoreRadio();
    app.openOverlay(view);
  }

  app.keyHooks.push((id, down) => {
    if (id !== 'mic') return false;
    if (down) { if (app.shift) open(); else toggle(); }
    return true;
  });

  app.drawHooks.push(() => {
    const on = !!st().monitor || screenOpen();
    if (on !== lit) { lit = on; app.lights.setLit('mic', 'lit', on); }
  });

  if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', () => { scanDevices(); });
  }

  st();
  app.input = {
    get source() { return st().source; },
    get on() { return !!st().monitor; },
    get level() { return level; },
    get screenOpen() { return screenOpen(); },
    get message() { return msg; },
    get devices() { return devices; },
    sources: SOURCES,
    open, toggle, setOn, setSource, loadFile,
    startSampling, stopSampling, cancelSampling,
  };
}
