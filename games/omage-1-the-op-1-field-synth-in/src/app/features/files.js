// Files: WAV encode / decode, downloads, audio import (file picker, drag and drop) and state backup.
//   app.files.saveWav(name, L, R, sr, {float})   download a stereo WAV: 16 bit PCM, or 32 bit float
//   app.files.pickAudio()                         file picker -> {name, L, R, sr, file} | null
//   app.files.pickFile(accept)                    file picker -> File | null
//   app.files.decode(file | ArrayBuffer)          any audio the browser can read -> {L, R, sr}
//   app.files.loadSample(inst, {L, R, sr})        store as a user sample and give it to the sampler patch
//   app.files.exportState() / importState(file)   backup / restore: the state and the user samples it uses
// Audio dropped on the page goes to the current instrument when its engine is a sampler (trimmed to
// 6 s for the synth sampler, 12 s for the drum sampler), otherwise it becomes the file source of the
// input screen. A dropped backup file is restored after a confirmation.
import { DEFS } from '../../shared/defs/index.js';
import { storage } from '../storage.js';

export const SAMPLE_SECONDS = { synth: 6, drum: 12 };
const BACKUP_KIND = 'tape-synth-backup', OLD_BACKUP_KIND = 'synth-backup';   // the old kind: state only
const AUDIO_EXT = /\.(wav|wave|aif|aiff|aifc|mp3|m4a|aac|mp4|ogg|oga|opus|flac|webm|caf)$/i;
const AUDIO_ACCEPT = 'audio/*,.wav,.aif,.aiff,.mp3,.m4a,.aac,.ogg,.opus,.flac';
const LE = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;

/** Last file handed to the browser: {name, size, type, blob}. */
export const downloads = { last: null, count: 0 };

// ───────────── wav ─────────────

function wavHeader(dv, frames, ch, sr, bits, float) {
  const bps = bits >> 3, dataLen = frames * ch * bps, head = float ? 58 : 44;
  const tag = (o, s) => { for (let i = 0; i < 4; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  tag(0, 'RIFF'); dv.setUint32(4, head - 8 + dataLen, true); tag(8, 'WAVE');
  tag(12, 'fmt '); dv.setUint32(16, float ? 18 : 16, true);
  dv.setUint16(20, float ? 3 : 1, true); dv.setUint16(22, ch, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * bps, true);
  dv.setUint16(32, ch * bps, true); dv.setUint16(34, bits, true);
  let o = 36;
  if (float) { dv.setUint16(36, 0, true); tag(38, 'fact'); dv.setUint32(42, 4, true); dv.setUint32(46, frames, true); o = 50; }
  tag(o, 'data'); dv.setUint32(o + 4, dataLen, true);
  return head;
}

const toInt16 = (x) => { const v = Math.round(x * 32767); return v > 32767 ? 32767 : v < -32768 ? -32768 : v; };

/**
 * WAV file bytes from float channels (R may be null for mono).
 * opts: {float: true} for 32 bit float, {bits: 24} for 24 bit PCM, default 16 bit PCM.
 */
export function encodeWav(L, R, sr, opts = {}) {
  const float = !!opts.float || opts.bits === 32, bits = float ? 32 : opts.bits === 24 ? 24 : 16;
  const ch = R ? 2 : 1, n = L.length, bps = bits >> 3;
  const head = float ? 58 : 44, buf = new ArrayBuffer(head + n * ch * bps), dv = new DataView(buf);
  wavHeader(dv, n, ch, Math.round(sr), bits, float);
  if (float) {
    const f = new Float32Array(n * ch);
    if (R) for (let i = 0, o = 0; i < n; i++) { f[o++] = L[i]; f[o++] = R[i]; } else f.set(L);
    if (LE) new Uint8Array(buf, head).set(new Uint8Array(f.buffer));
    else for (let i = 0; i < f.length; i++) dv.setFloat32(head + i * 4, f[i], true);
  } else if (bits === 16) {
    if (LE) {
      const d = new Int16Array(buf, head, n * ch);
      if (R) for (let i = 0, o = 0; i < n; i++) { d[o++] = toInt16(L[i]); d[o++] = toInt16(R[i]); }
      else for (let i = 0; i < n; i++) d[i] = toInt16(L[i]);
    } else for (let i = 0, o = head; i < n; i++) { dv.setInt16(o, toInt16(L[i]), true); o += 2; if (R) { dv.setInt16(o, toInt16(R[i]), true); o += 2; } }
  } else {
    const d = new Uint8Array(buf, head);
    for (let i = 0, o = 0; i < n; i++) {
      for (let c = 0; c < ch; c++) {
        let v = Math.round((c ? R[i] : L[i]) * 8388607);
        v = v > 8388607 ? 8388607 : v < -8388608 ? -8388608 : v;
        d[o++] = v & 255; d[o++] = (v >> 8) & 255; d[o++] = (v >> 16) & 255;
      }
    }
  }
  return buf;
}

/** WAV file bytes from interleaved 16 bit stereo (no conversion). */
export function wavFromInt16(pcm, sr, ch = 2) {
  const frames = Math.floor(pcm.length / ch), buf = new ArrayBuffer(44 + frames * ch * 2), dv = new DataView(buf);
  wavHeader(dv, frames, ch, Math.round(sr), 16, false);
  if (LE) new Int16Array(buf, 44, frames * ch).set(pcm.subarray(0, frames * ch));
  else for (let i = 0; i < frames * ch; i++) dv.setInt16(44 + i * 2, pcm[i], true);
  return buf;
}

/**
 * Read a WAV file: 8 / 16 / 24 / 32 bit PCM and 32 / 64 bit float, any channel count.
 * Returns {sr, bits, float, frames, channels: [Float32Array, ...]}. Throws on anything else.
 */
export function decodeWav(buffer) {
  const u8 = buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), size = dv.byteLength;
  const tag = (o) => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
  if (size < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('not a wav file');
  let p = 12, fmt = null, off = -1, len = 0;
  while (p + 8 <= size) {
    const id = tag(p), n = dv.getUint32(p + 4, true);
    if (id === 'fmt ' && n >= 16) {
      fmt = { code: dv.getUint16(p + 8, true), ch: dv.getUint16(p + 10, true), sr: dv.getUint32(p + 12, true), bits: dv.getUint16(p + 22, true) };
      if (fmt.code === 0xfffe && n >= 26) fmt.code = dv.getUint16(p + 32, true);   // extensible: the sub format
    } else if (id === 'data') { off = p + 8; len = Math.min(n, size - off); break; }
    p += 8 + n + (n & 1);
  }
  if (!fmt || off < 0) throw new Error('wav file without audio');
  const { code, ch, sr, bits } = fmt, bps = bits >> 3;
  const float = code === 3;
  if (!ch || !sr || !((code === 1 && (bits === 8 || bits === 16 || bits === 24 || bits === 32)) || (float && (bits === 32 || bits === 64)))) throw new Error('unsupported wav format');
  const frames = Math.floor(len / (bps * ch)), channels = [];
  for (let c = 0; c < ch; c++) channels.push(new Float32Array(frames));
  for (let c = 0; c < ch; c++) {
    const d = channels[c], step = bps * ch;
    let o = off + c * bps;
    if (float && bits === 32) for (let i = 0; i < frames; i++, o += step) d[i] = dv.getFloat32(o, true);
    else if (float) for (let i = 0; i < frames; i++, o += step) d[i] = dv.getFloat64(o, true);
    else if (bits === 16) for (let i = 0; i < frames; i++, o += step) d[i] = dv.getInt16(o, true) / 32768;
    else if (bits === 24) for (let i = 0; i < frames; i++, o += step) d[i] = ((u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16)) << 8 >> 8) / 8388608;
    else if (bits === 32) for (let i = 0; i < frames; i++, o += step) d[i] = dv.getInt32(o, true) / 2147483648;
    else for (let i = 0; i < frames; i++, o += step) d[i] = (u8[o] - 128) / 128;
  }
  return { sr, bits, float, frames, channels };
}

// ───────────── audio helpers ─────────────

/** Any channel layout to stereo: mono is doubled, surround is folded down. */
export function toStereo(channels) {
  const n = channels.length, len = n ? channels[0].length : 0;
  if (n === 0) return { L: new Float32Array(0), R: new Float32Array(0) };
  if (n === 1) return { L: channels[0], R: channels[0].slice() };
  if (n === 2) return { L: channels[0], R: channels[1] };
  const L = new Float32Array(len), R = new Float32Array(len);
  if (n === 6) {
    // L R C LFE Ls Rs
    const [a, b, c, , sl, sr] = channels, k = Math.SQRT1_2;
    for (let i = 0; i < len; i++) { L[i] = (a[i] + k * c[i] + k * sl[i]) * 0.6; R[i] = (b[i] + k * c[i] + k * sr[i]) * 0.6; }
  } else {
    const nl = Math.ceil(n / 2), nr = Math.floor(n / 2);
    for (let c = 0; c < n; c++) { const d = c & 1 ? R : L, s = channels[c], g = 1 / (c & 1 ? nr : nl); for (let i = 0; i < len; i++) d[i] += s[i] * g; }
  }
  return { L, R };
}

/** Cut to at most `seconds`; a cut end gets a short fade so it does not click. */
export function trimSample(s, seconds) {
  const max = Math.round(seconds * s.sr);
  if (s.L.length <= max) return s;
  const L = s.L.slice(0, max), R = (s.R || s.L).slice(0, max), f = Math.min(max, Math.round(s.sr * 0.005));
  for (let i = 0; i < f; i++) { const g = i / f; L[max - 1 - i] *= g; R[max - 1 - i] *= g; }
  return { L, R, sr: s.sr };
}

const pad = (n) => String(n).padStart(2, '0');
/** Date stamp for file names: 20250131-0930 */
export function stamp(d = new Date()) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

/** Hand a file to the browser through a temporary link. */
export function download(data, name, type = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  downloads.last = { name, size: blob.size, type: blob.type, blob }; downloads.count++;
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return blob;
}

function b64FromBytes(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
function bytesFromB64(str) {
  const s = atob(str), u8 = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
  return u8;
}

const isAudioFile = (f) => (f.type || '').startsWith('audio/') || AUDIO_EXT.test(f.name || '');
const isBackupFile = (f) => /\.json$/i.test(f.name || '') || f.type === 'application/json';

export function install(app) {
  let dragUntil = 0, dragLabel = '';

  // ───────────── decode ─────────────
  function decodeWith(ctx, data) {
    return new Promise((resolve, reject) => {
      const p = ctx.decodeAudioData(data, resolve, reject);
      if (p && p.catch) p.catch(reject);
    });
  }

  /** File, Blob or ArrayBuffer -> {L, R, sr} (stereo, at the audio engine's rate when the browser decodes it). */
  async function decode(src) {
    const data = src instanceof ArrayBuffer ? src : await src.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    let ctx = app.audio.ctx, own = null;
    try {
      if (!ctx) { if (OAC) ctx = new OAC(2, 1, app.audio.sampleRate); else if (AC) ctx = own = new AC(); }
      if (!ctx) throw new Error('no decoder');
      const ab = await decodeWith(ctx, data.slice(0));
      const ch = [];
      for (let c = 0; c < ab.numberOfChannels; c++) ch.push(ab.getChannelData(c).slice());
      return { ...toStereo(ch), sr: ab.sampleRate };
    } catch (e) {
      // formats the browser refuses but the built-in reader knows (some 24 bit and float files)
      const w = decodeWav(data);
      return { ...toStereo(w.channels), sr: w.sr };
    } finally { if (own && own.close) own.close(); }
  }

  // ───────────── pick ─────────────
  function pickFile(accept = AUDIO_ACCEPT) {
    return new Promise((resolve) => {
      const el = document.createElement('input');
      el.type = 'file'; el.accept = accept; el.style.display = 'none';
      let done = false;
      const finish = (f) => { if (done) return; done = true; el.remove(); resolve(f || null); };
      el.addEventListener('change', () => finish(el.files && el.files[0]));
      el.addEventListener('cancel', () => finish(null));
      document.body.appendChild(el);
      el.click();
    });
  }

  async function pickAudio() {
    const file = await pickFile(AUDIO_ACCEPT);
    if (!file) return null;
    try { return { name: file.name, ...(await decode(file)), file }; }
    catch (e) { app.flash('CANNOT READ FILE', 1.6); return null; }
  }

  // ───────────── samples ─────────────
  const isSampler = (inst) => { const p = app.patch(inst); return !!(p && p.engine && p.engine.type === 'sampler'); };

  /** Give audio to the sampler of `inst` (trimmed to its limit). Returns the new sample id, or null. */
  async function loadSample(inst, sample) {
    if (!isSampler(inst) || !sample || !sample.L || !sample.L.length || !app.samples) return null;
    const p = app.patch(inst);
    const s = trimSample({ L: sample.L, R: sample.R || sample.L.slice(), sr: sample.sr || app.audio.sampleRate }, SAMPLE_SECONDS[inst] || 6);
    const id = await app.samples.saveUser(s);
    p.sampleId = id;
    if (inst === 'drum') delete p.keys;   // the new audio gets an even key layout
    else {
      // whole sample, no loop
      for (const q of DEFS.engine.sampler.params) {
        if (q.id === 'start') p.engine.params.start = q.min;
        else if (q.id === 'end' || q.id === 'loopIn' || q.id === 'loopOut') p.engine.params[q.id] = q.max;
      }
    }
    if (app.patch(inst) === p) app.sendPatch(inst); else app.store.touch();
    return id;
  }

  async function importAudio(file) {
    const inst = app.inst;
    const toInput = app.input && app.input.loadFile && (app.input.screenOpen || !isSampler(inst));
    if (toInput) { await app.input.loadFile(file); return 'input'; }
    if (!isSampler(inst)) { app.flash('NO SAMPLER HERE', 1.4); return null; }
    app.flash('LOADING', 4);
    try {
      const id = await loadSample(inst, await decode(file));
      app.flash(id ? 'SAMPLE LOADED' : 'CANNOT LOAD', 1.2);
      return id;
    } catch (e) { app.flash('CANNOT READ FILE', 1.6); return null; }
  }

  // ───────────── backup ─────────────
  async function exportState(opts = {}) {
    app.store.flush();
    const state = JSON.parse(JSON.stringify(app.state)), samples = {};
    for (const inst of ['synth', 'drum']) {
      for (const p of (state[inst] && state[inst].slots) || []) {
        const id = p && p.sampleId;
        if (typeof id !== 'string' || !id.startsWith('user:') || samples[id]) continue;
        const s = await storage.get('samples', id).catch(() => null);
        if (!s || !s.L) continue;
        const n = s.L.length, R = s.R || s.L, pcm = new Int16Array(n * 2);
        for (let i = 0, o = 0; i < n; i++) { pcm[o++] = toInt16(s.L[i]); pcm[o++] = toInt16(R[i]); }
        samples[id] = { sr: s.sr, frames: n, fmt: 's16le', data: b64FromBytes(new Uint8Array(pcm.buffer)) };
      }
    }
    const name = `synth-backup-${stamp()}.json`;
    const json = JSON.stringify({ kind: BACKUP_KIND, v: 1, date: new Date().toISOString(), state, samples });
    const blob = new Blob([json], { type: 'application/json' });
    if (opts.download !== false) { download(blob, name); app.flash('BACKUP SAVED', 1.2); }
    return { name, blob, samples: Object.keys(samples).length };
  }

  /** Restore a backup (File, Blob, JSON text or parsed object). opts.reload = false keeps the page running. */
  async function importState(file, opts = {}) {
    let b = file;
    try {
      if (b && typeof b.text === 'function') b = await b.text();
      if (typeof b === 'string') b = JSON.parse(b);
    } catch (e) { b = null; }
    const s = b && (b.kind === BACKUP_KIND || b.kind === OLD_BACKUP_KIND) && b.state;
    if (!s || s.v !== 1 || !s.synth || !s.drum) { app.flash('NOT A BACKUP FILE', 1.6); return false; }
    for (const id of Object.keys(b.samples || {})) {
      const r = b.samples[id];
      if (!id.startsWith('user:') || !r || typeof r.data !== 'string') continue;
      try {
        const u8 = bytesFromB64(r.data), pcm = new Int16Array(u8.buffer, 0, u8.length >> 1), n = pcm.length >> 1;
        const L = new Float32Array(n), R = new Float32Array(n);
        for (let i = 0, o = 0; i < n; i++) { L[i] = pcm[o++] / 32767; R[i] = pcm[o++] / 32767; }
        await storage.put('samples', id, { L, R, sr: r.sr || 44100 });
        if (app.samples && app.samples.cache) app.samples.cache.delete(id);
      } catch (e) { /* a damaged sample does not stop the restore */ }
    }
    // through the store, so the restored state gets the same repairs as a saved one
    app.store.state = s; app.store.flush();
    app.store.state = app.store.load();
    if (opts.reload === false) {
      app.send({ t: 'allOff' });
      app.send({ t: 'init', state: app.initState() });
      for (const inst of ['synth', 'drum']) for (const h of app.patchHooks) h(inst);
      app.closeOverlay(); app.refreshLights();
      app.flash('RESTORED', 1.2);
    } else { app.flash('RESTORED', 2); setTimeout(() => location.reload(), 350); }
    return true;
  }

  // ───────────── drag and drop ─────────────
  const hasFiles = (e) => { const t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; };

  async function handleFiles(files) {
    const backup = files.find(isBackupFile), audio = files.find(isAudioFile);
    if (backup) { if (window.confirm('Restore this backup? The current sounds and settings are replaced.')) await importState(backup); return; }
    if (audio) await importAudio(audio);
    else if (files.length) app.flash('NOT AN AUDIO FILE', 1.4);
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('dragover', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'copy';
      dragUntil = performance.now() / 1000 + 0.35;
      dragLabel = app.input && (app.input.screenOpen || !isSampler(app.inst)) ? 'DROP: INPUT FILE' : app.inst === 'drum' ? 'DROP: DRUM SAMPLE' : 'DROP: SYNTH SAMPLE';
    });
    window.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); dragUntil = 0;
      handleFiles(Array.from(e.dataTransfer.files || [])).catch((err) => { console.warn('drop failed', err); app.flash('CANNOT READ FILE', 1.6); });
    });
  }

  app.drawHooks.push((g, t) => {
    if (t >= dragUntil) return;
    const P = g.pal;
    g.rect(0, 0, 320, 160, 'rgba(0,0,0,0.78)', { fill: true });
    g.ctx.setLineDash([5, 4]);
    g.rect(40, 34, 240, 92, P.light, { r: 8, w: 1.2 });
    g.ctx.setLineDash([]);
    g.line(160, 58, 160, 80, P.red, 1.5);
    g.poly([153, 73, 160, 81, 167, 73], P.red, { w: 1.5 });
    g.line(146, 87, 174, 87, P.light, 1.5);
    g.text(dragLabel, 160, 104, { size: 7, color: P.white, align: 'center' });
  });

  app.files = {
    saveWav(name, L, R, sr, opts) { return download(encodeWav(L, R, sr, opts), /\.wav$/i.test(name) ? name : name + '.wav', 'audio/wav'); },
    pickAudio, pickFile, decode, loadSample, importAudio, handleFiles,
    exportState, importState,
    encodeWav, decodeWav, wavFromInt16, download, downloads,
  };
}
