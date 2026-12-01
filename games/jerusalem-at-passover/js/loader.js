// Asset directory resolution, byte-accurate downloads and the loading screen.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { $, el, formatBytes } from './util.js';

const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/';
export const DEFAULT_ASSETS = 'assets';
export const FIXTURE_ASSETS = 'assets-fixture';

function safeDir(dir) {
  // Only a relative directory on this site: no scheme, no parent hops, no absolute paths.
  if (!dir || !/^[A-Za-z0-9_\-./]+$/.test(dir) || dir.startsWith('/') || dir.includes('..') || dir.includes('//')) return null;
  return dir.replace(/\/+$/, '');
}

/**
 * Finds the asset directory: ?assets=<dir>, else "assets", falling back to the fixture
 * when assets/manifest.json is not there.
 */
export async function resolveAssets() {
  const requested = safeDir(new URLSearchParams(window.location.search).get('assets'));
  const candidates = requested ? [requested] : [DEFAULT_ASSETS, FIXTURE_ASSETS];
  let lastError = null;
  for (const base of candidates) {
    try {
      const res = await fetch(`${base}/manifest.json`, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${base}/manifest.json: HTTP ${res.status}`);
      const manifest = await res.json();
      if (!manifest || !Array.isArray(manifest.layers)) throw new Error(`${base}/manifest.json has no "layers" list`);
      return { base, manifest };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('No asset manifest found');
}

async function fetchBytes(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  // With a content-encoding the length header counts compressed bytes, so it cannot be a total.
  const total = res.headers.get('content-encoding') ? 0 : Number(res.headers.get('content-length')) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = await res.arrayBuffer();
    if (onProgress) onProgress(buf.byteLength, buf.byteLength);
    return buf;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    if (onProgress) onProgress(loaded, total);
  }
  const out = new Uint8Array(loaded);
  let offset = 0;
  for (const c of chunks) { out.set(c, offset); offset += c.byteLength; }
  if (onProgress) onProgress(loaded, loaded);
  return out.buffer;
}

export class Assets {
  constructor(base, manifest) {
    this.base = base;
    this.manifest = manifest;
    // A manifest that says when it was generated lets data files be cached for a long time:
    // every export gets fresh URLs.
    const stamp = manifest && (manifest.generated || manifest.build);
    this.stamp = stamp ? `?v=${encodeURIComponent(String(stamp))}` : '';
    this.gltfLoader = new GLTFLoader();
    this.draco = new DRACOLoader();
    this.draco.setDecoderPath(DRACO_PATH);
    this.gltfLoader.setDRACOLoader(this.draco);
    this._gltfCache = new Map();
  }

  url(file) { return `${this.base}/${file}${this.stamp}`; }

  bytes(file, onProgress) { return fetchBytes(this.url(file), onProgress); }

  async json(file, onProgress) {
    const buf = await this.bytes(file, onProgress);
    return JSON.parse(new TextDecoder().decode(buf));
  }

  async gltf(file, onProgress) {
    const buf = await this.bytes(file, onProgress);
    return this.gltfLoader.parseAsync(buf, `${this.base}/`);
  }

  /** Shared-prototype files are requested once however many prototypes point at them. */
  gltfCached(file, onProgress) {
    if (!this._gltfCache.has(file)) this._gltfCache.set(file, this.gltf(file, onProgress));
    return this._gltfCache.get(file);
  }

  /** The model is loaded: let go of the Draco decoder's worker threads. */
  release() {
    this.draco.dispose();
    this._gltfCache.clear();
  }

  /** Content lengths for a list of files, so overall progress can be weighted by bytes. */
  async sizes(files) {
    const out = new Map();
    await Promise.all(files.map(async (file) => {
      try {
        const res = await fetch(this.url(file), { method: 'HEAD' });
        const n = Number(res.headers.get('content-length'));
        if (res.ok && n > 0 && !res.headers.get('content-encoding')) out.set(file, n);
      } catch { /* unknown size: equal weight */ }
    }));
    return out;
  }
}

/** The loading screen: one row per download with real byte counts, and an overall bar. */
export class LoadingScreen {
  constructor() {
    this.root = $('#loading');
    this.bar = $('#load-bar');
    this.stage = $('#load-stage');
    this.list = $('#load-list');
    this.error = $('#load-error');
    this.rows = new Map();
    this.track = this.bar.parentElement;
  }

  setStage(text) { this.stage.textContent = text; }

  add(id, label, expectedBytes = 0) {
    const fill = el('i');
    const size = el('span', { class: 'sz', text: expectedBytes ? formatBytes(expectedBytes) : '' });
    const node = el('li', null, el('span', { text: label }), el('span', { class: 'lb' }, fill), size);
    this.list.append(node);
    this.rows.set(id, { node, fill, size, loaded: 0, total: expectedBytes, weight: expectedBytes || 400000, fraction: 0 });
  }

  progress(id, loaded, total) {
    const row = this.rows.get(id);
    if (!row) return;
    row.loaded = loaded;
    if (total) row.total = total;
    // Unknown total (compressed transfer): approach the end asymptotically rather than lie.
    row.fraction = row.total ? Math.min(1, loaded / row.total) : 1 - Math.exp(-loaded / 3e6);
    row.fill.style.width = `${(row.fraction * 100).toFixed(1)}%`;
    row.size.textContent = row.total && loaded < row.total
      ? `${formatBytes(loaded)}`
      : formatBytes(row.total || loaded);
    this._overall();
  }

  done(id) {
    const row = this.rows.get(id);
    if (!row) return;
    row.fraction = 1;
    row.fill.style.width = '100%';
    row.node.classList.add('done');
    this._overall();
  }

  fail(id, message) {
    const row = this.rows.get(id);
    if (row) {
      row.fraction = 1;
      row.node.classList.add('failed');
      row.size.textContent = 'failed';
      this._overall();
    }
    this.error.hidden = false;
    this.error.append(el('p', null, el('b', { text: 'A part of the model could not be loaded.' }), message));
  }

  fatal(title, detail) {
    this.root.classList.remove('done', 'gone');    // an error after the screen was dismissed brings it back
    this.root.removeAttribute('aria-hidden');
    this.error.hidden = false;
    this.error.replaceChildren(el('p', null, el('b', { text: title }), detail));
    this.setStage('');
    this.bar.style.width = '0%';
  }

  /**
   * Brings the screen back over a view that has stopped (the graphics context was lost), with
   * a plain message and, if there is something the visitor can do, a button.
   */
  interrupt(title, detail, action = null) {
    this.root.classList.remove('done', 'gone');
    this.root.removeAttribute('aria-hidden');
    this.list.hidden = true;
    this.track.hidden = true;
    this.setStage('');
    this.error.hidden = false;
    this.error.replaceChildren(el('p', null, el('b', { text: title }), detail),
      ...(action ? [el('p', { class: 'load-action' }, el('button', { type: 'button', class: 'btn primary', text: action.label, onclick: action.run }))] : []));
  }

  _overall() {
    let sum = 0;
    let weight = 0;
    for (const row of this.rows.values()) { sum += row.fraction * row.weight; weight += row.weight; }
    const percent = weight ? (sum / weight) * 100 : 0;
    this.bar.style.width = `${percent}%`;
    this.track.setAttribute('aria-valuenow', String(Math.round(percent)));
  }

  get hadErrors() { return !this.error.hidden; }

  /** Everything has arrived: the bars stand full, at rest, under a last line of status. */
  settle(stage) {
    this.root.classList.add('settled');
    this.bar.style.width = '100%';
    this.track.setAttribute('aria-valuenow', '100');
    this.setStage(stage);
  }

  /** Fades the screen out. Resolves when it has gone (or shortly after, if no transition runs). */
  finish() {
    this.bar.style.width = '100%';
    this.track.setAttribute('aria-valuenow', '100');
    return new Promise((resolve) => {
      let done = false;
      let timer = 0;
      // (whatever became of the fade, the screen is gone when this resolves)
      const go = () => { if (!done) { done = true; clearInterval(timer); this.root.classList.add('gone'); resolve(); } };
      this.root.classList.add('done');
      this.root.setAttribute('aria-hidden', 'true');
      // (asked of the screen itself, not of a clock: where frames come slowly the fade starts
      // late, and a timer would bring the opening card up over a screen still half there)
      const gone = () => { if (Number(getComputedStyle(this.root).opacity) < 0.02) go(); };
      this.root.addEventListener('transitionend', gone);
      timer = setInterval(gone, 60);
      setTimeout(go, 900);
    });
  }
}
