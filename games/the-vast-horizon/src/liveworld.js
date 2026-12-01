// Live world: a typed (or spoken) word becomes a short visual story that transforms the whole universe.
// An art director (LLM via fal OpenRouter) writes the story in beats and the prompt of every element; Z-Image Turbo paints
// each element, H3 Max brings several of them to life (seamless loops). Everything arrives softly and leaves softly.
import * as THREE from 'three';
import { keyImage } from './cutworker.js';

export const AUTO_WORDS = ['coral dawn', 'lavender mist', 'pink salt desert', 'jellyfish garden', 'pale gold and pearl',
  'drowned forest', 'glass temple', 'whale migration', 'cherry blossoms in the fog', 'copper moon'];

// where the lake's server is: the same origin, or (static hosting) the address in config.js, or ?api=
const API = (new URLSearchParams(location.search).get('api') || window.LAKE_API || '') + '/api/gen';
const NOVID = new URLSearchParams(location.search).has('novid');   // quick tests: no living loops

// three lanes, so a slow living loop never holds back a picture: pictures (3), H3 loops (2), the director (2).
// Waiting jobs go by priority, and those of a story that was replaced by a newer word are dropped before they cost anything.
const LANES = { img: { max: 3, n: 0, q: [] }, vid: { max: 2, n: 0, q: [] }, llm: { max: 2, n: 0, q: [] } };
const laneOf = k => k === 'animate' ? 'vid' : ['scene', 'story', 'director'].includes(k) ? 'llm' : 'img';
let curSid = 0;
function release(L) {
  L.n--;
  while (L.q.length) { const w = L.q.shift(); if (w.sid != null && w.sid !== curSid) { w.rej(new Error('stale')); continue; } L.n++; w.res(); break; }
}
async function post(kind, word, seed, extra = {}, o = {}) {
  const L = LANES[laneOf(kind)];
  if (L.n < L.max) L.n++;
  else await new Promise((res, rej) => { L.q.push({ res, rej, pri: o.pri ?? 5, sid: o.sid }); L.q.sort((a, b) => a.pri - b.pri); });
  try { return await rawPost(kind, word, seed, extra); } finally { release(L); }
}
let lastCall = -1e9;
// a shared lake: every request carries the room's world version (the server then generates each thing once for everyone)
let ROOM = null, WORDS = null;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// wake the image model (a tiny picture) when a word is about to come after a quiet while, so the first pictures are fast
export function warm() { if (performance.now() - lastCall < 45000) return; rawPost('warm', 'x', 1).catch(() => {}); }
async function rawPost(kind, word, seed, extra = {}) {
  lastCall = performance.now();
  const sh = ROOM && kind !== 'warm' ? { room: ROOM, ...(['scene', 'story', 'director'].includes(kind) && WORDS ? { words: WORDS } : {}) } : {};
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, word, seed, ...extra, ...sh }) });
  if (!r.ok) throw new Error(kind + ' ' + r.status);
  return r.json();
}
export const loadVideo = url => new Promise((res, rej) => {
  const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.loop = true; v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.oncanplay = () => { v.oncanplay = null; v.play().catch(() => {}); const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; res(t); };
  v.onerror = rej; v.src = url; v.load();
});
const loadImg = url => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = url; });

// key the flat background out, trim to the content: a premultiplied texture with real alpha (see cutworker.js).
// The heavy pixel work runs in a worker, so nothing stutters while the pictures of a new world arrive.
let cutW = null, cutId = 0; const cutJobs = new Map();
try {
  cutW = new Worker(new URL('./cutworker.js', import.meta.url), { type: 'module' });
  cutW.onmessage = e => { const j = cutJobs.get(e.data.id); cutJobs.delete(e.data.id); j?.(e.data.out); };
  cutW.onerror = () => { cutW = null; for (const j of cutJobs.values()) j(undefined); cutJobs.clear(); };
} catch { cutW = null; }
export async function cutout(img, mode) {
  let out;
  if (cutW && typeof createImageBitmap === 'function') {
    const bmp = await createImageBitmap(img);
    out = await new Promise(res => { const id = ++cutId; cutJobs.set(id, res); cutW.postMessage({ id, bmp, mode }, [bmp]); });
  }
  if (out === undefined) out = keyImage(img, mode);   // no worker here: same work on the main thread
  if (!out) return null;
  const t = new THREE.DataTexture(out.data, out.w, out.h, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
  t.userData.crop = out.crop; t.userData.pad = out.pad; t.userData.pm = true; t.needsUpdate = true;
  return t;
}

// a land band (hills, cliffs, glaciers...) painted on white: everything below its silhouette is opaque
export function cutoutStrip(img) {
  const W = Math.min(2048, img.width), H = Math.round(img.height * W / img.width);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data, top = new Float32Array(W);
  // the land is the painted mass that sits on the bottom edge: going up each column, it ends where a real band of white
  // paper begins (a painted lake, mist, or far hills floating above it are not part of it)
  const gap = Math.max(6, Math.round(H * 0.035));
  for (let x = 0; x < W; x++) { let y = H - 1, run = 0, last = H; for (; y >= 0; y--) { const i = (y * W + x) * 4;
    if (Math.hypot(1 - p[i] / 255, 1 - p[i + 1] / 255, 1 - p[i + 2] / 255) > 0.07) { run = 0; last = y; } else if (++run >= gap) break; } top[x] = last; }
  const sm = new Float32Array(W); for (let x = 0; x < W; x++) { let a = 0, n = 0; for (let k = -4; k <= 4; k++) { const j = Math.min(W - 1, Math.max(0, x + k)); a += top[j]; n++; } sm[x] = a / n; }
  let y0 = H; for (let x = 0; x < W; x++) y0 = Math.min(y0, sm[x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p[(y * W + x) * 4 + 3] = Math.max(0, Math.min(1, (y - sm[x] + 3) / 6)) * 255;
  g.putImageData(d, 0, 0);
  // a land that stops short of the picture's sides would leave an empty slit where two cards of the band meet (they
  // are laid mirrored, edge against edge, all around the lake): the band is cut to where the land really begins and ends
  let xa = 0, xb = W - 1; const lim = Math.floor(W * 0.18), bare = x => sm[x] > H - 7;
  while (xa < lim && bare(xa)) xa++; while (xb > W - 1 - lim && bare(xb)) xb--;
  const o = document.createElement('canvas'); y0 = Math.max(0, Math.floor(y0) - 8); o.width = xb - xa + 1; o.height = H - y0;
  o.getContext('2d').drawImage(c, xa, y0, o.width, H - y0, 0, 0, o.width, H - y0);
  const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// palette from the generated sky: horizon band, middle, top, brightest
function palette(img) {
  const W = 64, H = 27, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data;
  const avg = (ya, yb) => { let r = 0, gg = 0, b = 0, n = 0; for (let y = Math.floor(ya * H); y < Math.ceil(yb * H); y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; r += p[i]; gg += p[i + 1]; b += p[i + 2]; n++; } return [r / n / 255, gg / n / 255, b / n / 255]; };
  let best = 0, glow = [1, 1, 1];
  for (let i = 0; i < p.length; i += 4) { const l = p[i] + p[i + 1] + p[i + 2]; if (l > best) { best = l; glow = [p[i] / 255, p[i + 1] / 255, p[i + 2] / 255]; } }
  const col = a => new THREE.Color().setRGB(a[0], a[1], a[2], THREE.SRGBColorSpace);
  return { hor: col(avg(0.85, 1)), mid: col(avg(0.4, 0.6)), top: col(avg(0, 0.15)), glow: col(glow) };
}

export class LiveWorld {
  constructor({ sky, scenery, getPlayer, onPalette, onWord, canType }) {
    Object.assign(this, { sky, scenery, getPlayer, onPalette, onWord: onWord || (() => {}), canType: canType || (() => true) });
    this.word = ''; this.text = ''; this.skyFade = -1; this.autoI = Math.floor(Math.random() * AUTO_WORDS.length);
    this.history = []; this.storyId = 0; this.prev = {}; this.onLine = () => {}; this.onOutfit = () => {}; this.onLand = () => {}; this.onEnv = () => {};
    this.ui(); this.mic();
  }
  // ------------------------------------------------------------------ the word, typed in the middle of the screen
  ui() {
    const el = document.getElementById('word'); if (!el) return;
    this.el = el; this.tEl = el.querySelector('.t'); this.caret = el.querySelector('.caret');
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !this.canType()) return;
      const k = e.key, has = this.text.length > 0;
      const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (k === 'Enter') { if (has) { eat(); this.submit(); } return; }
      if (k === 'Backspace') { if (has) { eat(); this.text = this.text.slice(0, -1); this.tEl.lastChild?.remove(); this.touch(); this.phSync(); } return; }
      if (k === 'Escape') { if (has) { eat(); this.text = ''; this.tEl.textContent = ''; this.touch(); this.phSync(); } return; }
      if (k === ' ' && !has) return;                                  // space on an empty word stays the jump
      if (k.length !== 1 || this.text.length >= 40 || this.sending) return;
      eat(); this.addChar(k);
    }, true);
    this.touch(); this.invite();
  }
  // the invitation: until a first word is sent, a faint suggestion breathes beside the caret (a different one each time)
  invite() {
    const el = this.phEl = this.el.querySelector('.ph'); if (!el) return;
    const H = ['a forest of red maples', 'whales at dawn', 'a glass desert', 'jellyfish lanterns', 'a storm of cherry blossoms', 'a drowned city', 'snow', 'the inside of a seashell'];
    let i = Math.floor(Math.random() * H.length);
    const show = () => { if (this.everSent) return; el.textContent = H[i++ % H.length]; this.phOn = true; this.phSync();
      setTimeout(() => { this.phOn = false; this.phSync(); setTimeout(show, 1600); }, 4800); };
    setTimeout(show, 2800);
  }
  phSync() { const el = this.phEl; if (!el) return; const free = !this.text && !this.sending; el.style.display = free ? '' : 'none'; el.classList.toggle('on', free && !!this.phOn && !this.everSent); }
  addChar(k) { this.text += k; const c = document.createElement('span'); c.className = 'c'; c.textContent = k; this.tEl.appendChild(c); this.touch(); this.phSync(); this.onType?.(this.text.length); if (this.text.length === 1) warm(); }
  touch() { this.typedAt = performance.now(); this.el.classList.remove('quiet'); }
  submit() {
    const word = this.text.trim(); if (!word) return;
    // the lake's server cannot be reached (it lives on one machine, which may be asleep): she can still surf, and is told so
    if (window.__lakeAsleep) { this.onSubmit?.(word); const el = document.getElementById('wname');
      if (el) { el.textContent = 'The lake is resting. Words will wake it soon.'; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 5200); }
      setTimeout(() => { this.text = ''; this.tEl.textContent = ''; this.phSync(); }, 500); return; }
    this.sending = true; this.caret.classList.add('hide'); this.everSent = true; this.phSync(); this.onSubmit?.(word);
    // the letters fly into the horizon, one after the other, shrinking toward the vanishing point
    const box = this.el.getBoundingClientRect(), cx = box.left + box.width / 2;
    [...this.tEl.children].forEach((c, i) => { const r = c.getBoundingClientRect(); c.style.setProperty('--i', i); c.style.setProperty('--dx', `${(cx - (r.left + r.width / 2)) * 0.85}px`); });
    requestAnimationFrame(() => [...this.tEl.children].forEach(c => c.classList.add('go')));
    setTimeout(() => { const p = document.getElementById('pulse'); p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); this.onWord(word); }, 1500);
    setTimeout(() => { this.text = ''; this.tEl.textContent = ''; this.sending = false; this.caret.classList.remove('hide'); this.phSync(); }, 3200 + this.text.length * 60);
    // on a shared lake the word goes to the lake (it comes back as the new world, for everyone); a word typed on the title
    // screen waits for the arrival on the lake
    if (this.net && !this.net.off) this.net.whenOn().then(() => this.net.sendWord(word)).catch(() => this.make(word)); else this.make(word);
  }
  // ------------------------------------------------------------------ speaking: a few words heard are written and sent by themselves
  mic() {
    const btn = document.getElementById('mic'), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!btn) return; if (!SR) { btn.style.display = 'none'; return; }
    let rec = null, on = false, lastSend = 0, pending = '';
    const start = () => {
      rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = ev => { for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) pending = ev.results[i][0].transcript.trim(); trySend(); };
      rec.onend = () => { if (on) try { rec.start(); } catch {} };
      try { rec.start(); } catch {}
    };
    // the story needs time to unfold: at most one spoken world every 20 s, the latest words win
    const trySend = () => {
      if (!pending || this.sending || this.text) return;
      const wait = 20000 - (performance.now() - lastSend);
      if (wait > 0) { clearTimeout(this._micT); this._micT = setTimeout(trySend, wait); return; }
      const words = pending.split(/\s+/).slice(-5).join(' '); pending = ''; lastSend = performance.now();
      [...words].forEach((ch, i) => setTimeout(() => this.addChar(ch), i * 70));
      setTimeout(() => this.submit(), words.length * 70 + 900);
    };
    btn.addEventListener('click', e => { e.stopPropagation(); on = !on; btn.classList.toggle('on', on); if (on) start(); else { try { rec?.stop(); } catch {} } });
    btn.addEventListener('pointerdown', e => e.stopPropagation());
  }
  // quiet the caret while playing, bright on the title or while typing
  tick(playing) { if (this.el) this.el.classList.toggle('quiet', playing && !this.text && performance.now() - (this.typedAt || 0) > 4000); }
  auto() { this.lastAt = performance.now(); if ((this.fails || 0) >= 2) return;
    if (this.net?.on && (this.net.n > 1 || this.net.world.words?.length)) return;   // on a shared lake the world only changes with the surfers' words
    this.make(AUTO_WORDS[this.autoI++ % AUTO_WORDS.length], true); }
  // where things are laid out: around her (solo), or around the group, the same place for everyone (shared lake)
  anc(k) { const sh = this.sh; if (!sh || !this.net?.on) return Promise.resolve(this.getPlayer());
    return this.net.anchor(sh.ver, k).then(a => ({ pos: new THREE.Vector3(a[0], 0, a[1]), yaw: a[2] })).catch(() => this.getPlayer()); }
  rng(k) { return this.sh ? mulberry32((this.sh.seed ^ Math.imul(k + 1, 2654435761)) >>> 0) : Math.random; }
  // ------------------------------------------------------------------ a new world
  // sh: the shared world of the lake { ver, seed, words, elapsed } (same seed and same requests for every surfer)
  async make(word, auto = false, sh = null) {
    const id = ++this.storyId; curSid = id; this.word = word; this.lastAt = performance.now();
    this.sh = sh; ROOM = sh ? sh.ver : null; WORDS = sh ? sh.words : null;
    const seed = sh ? sh.seed : Math.floor(Math.random() * 1e9), t0 = performance.now(), mine = () => id === this.storyId, o = pri => ({ sid: id, pri });
    const history = this.history.slice(); this.history.push(word);
    if (auto) this.onWord(word, true);
    this.scenery.stalePools();
    const cut = (r, mode) => Promise.all(r.images.map(loadImg)).then(ims => Promise.all(ims.map(i => cutout(i, mode)))).then(a => a.filter(Boolean));
    // within seconds: the light (sky + cloud banks) and the first things of the new world, painted from the raw word;
    // meanwhile the fast director writes the opening (air, light, scale...) and the rich one the rest of the story
    const jobs = [
      post('sky', word, seed, {}, o(0)).then(async r => { const img = await loadImg(r.images[0]); if (mine()) this.applySky(img); }),
      post('clouds', word, seed + 1, {}, o(1)).then(async r => { const t = await cut(r, 'black'); if (mine()) this.scenery.setClouds(t); }),
      this.instant(word, seed, id),
      post('scene', word, seed, { history }, o(0)).then(scene => mine() && this.play(scene, word, seed, auto, id, history)),
    ];
    const res = await Promise.allSettled(jobs);
    if (res[3].status === 'rejected' && mine()) { console.warn('director failed, simple world', res[3].reason); await this.simple(word, seed).catch(() => {}); }
    this.fails = res.some(r => r.status === 'fulfilled') ? 0 : (this.fails || 0) + 1;
    console.log(`[live] "${word}" done in ${Math.round(performance.now() - t0)} ms`);
  }
  // the raw word becomes three things right away: what stands, what floats, what looms; everything already there transforms into them
  instant(word, seed, id) {
    const S = this.scenery, mine = () => id === this.storyId, P = () => this.anc('i');
    const one = (kind, prompt, k) => post(kind, prompt, seed + 50 + k, {}, { sid: id, pri: 2 }).then(r => loadImg(r.images[0])).then(img => cutout(img, 'white'));
    return Promise.allSettled([
      one('el_tall', `${word}, a tall standing form`, 0).then(async tx => { if (!tx || !mine()) return; const p = await P(); if (!mine()) return; S.R = this.rng(901); S.addToPool('stand', tx); S.setStands([tx], p.pos); S.addPath(tx, 6, p.pos, p.yaw); S.R = Math.random; console.log('[live] instant: stand'); }),
      one('el_sq', `a small ${word} floating on calm water`, 1).then(async tx => { if (!tx || !mine()) return; const p = await P(); if (!mine()) return; S.addToPool('float', tx); S.setFloats([tx], p.pos); console.log('[live] instant: float'); }),
      one('el_wide', `${word}, a wide monumental form`, 2).then(async tx => { if (!tx || !mine()) return; const p = await P(); if (!mine()) return; const R = this.rng(903); S.addToPool('far', tx); S.morphFar([tx]);
        [-1, 1].forEach(sd => { const f = [-Math.sin(p.yaw), -Math.cos(p.yaw)], r = [Math.cos(p.yaw), -Math.sin(p.yaw)], a = 260 + R() * 120, l = sd * (110 + R() * 110);
          S.addIsland(tx, p.pos.x + f[0] * a + r[0] * l, p.pos.z + f[1] * a + r[1] * l, 28 + R() * 22); }); console.log('[live] instant: far'); }),
    ]);
  }
  // ------------------------------------------------------------------ the story: beats that appear, transform and dissolve
  async play(scene, word, seed, auto, id, history) {
    const mine = () => id === this.storyId, S = this.scenery;
    console.log(`[live] "${scene.name}" — ${scene.blend || ''} (${scene.ms} ms)`, scene);
    this.spec = scene; this.onSpec?.(scene); this.videos = 0; this.groundVids = 0;
    if (scene.particles) S.atmos?.setParticles(scene.particles.type, scene.particles.color);
    // (her clothes stay her own: each surfer chose her colours)
    if (scene.env) this.onEnv(scene.env);
    const b0 = scene.beat || (scene.beats || [])[0];
    if (b0) this.prefetch(b0, 0, word, seed, auto, id);
    // the rich model continues the story, knowing the opening that is already on screen
    const opening = { name: scene.name, blend: scene.blend, env: scene.env, beat: b0 && { line: b0.line, elements: (b0.elements || []).map(e => ({ kind: e.kind, image_prompt: e.image_prompt })) } };
    const storyP = post('story', word, seed, { history, opening }, { sid: id, pri: 0 }).then(st => {
      if (!mine()) return null;
      console.log(`[live] story (${st.ms} ms)`, st);
      if (st.land) post('land', st.land, seed + 3, {}, { sid: id, pri: 4 }).then(async r => { const img = await loadImg(r.images[0]); if (!mine()) return; const t = cutoutStrip(img); this.onLand(t); S.setLand(t); }).catch(() => {});
      (st.beats || []).slice(0, 3).forEach((b, i) => this.prefetch(b, i + 1, word, seed, auto, id));
      return st;
    }).catch(e => { console.warn('story failed', e); return null; });
    // (someone who arrives on a shared lake in the middle of a story joins it at the beat the others are living)
    const skip = this.sh ? Math.max(0, Math.min(3, Math.floor(((this.sh.elapsed || 0) - 16000) / BEAT))) : 0;
    let tBeat = performance.now();
    if (b0 && !skip) { await Promise.race([this.ready(b0), sleep(9000)]); if (!mine()) return; this.startBeat(b0, 0); tBeat = performance.now(); }
    const st = await storyP; if (!st || !mine()) return;
    const beats = (st.beats || []).slice(0, 3);
    for (let i = Math.max(0, skip - 1); i < beats.length; i++) {
      const b = beats[i], wait = skip && i === skip - 1 ? 0 : Math.max(0, tBeat + BEAT - performance.now());
      await Promise.race([Promise.all([this.ready(b), sleep(wait)]), sleep(wait + 14000)]);
      if (!mine()) return;
      tBeat = performance.now(); this.startBeat(b, i + 1);
    }
  }
  ready(b) { return Promise.allSettled((b.elements || []).filter(e => e._img).map(e => e._img)); }
  prefetch(b, bi, word, seed, auto, id) {
    const o = pri => ({ sid: id, pri });
    if (b.sky) b._sky = post('sky', b.sky, seed + 100 + bi, {}, o(3 + bi)).then(r => loadImg(r.images[0])).catch(() => null);
    (b.elements || []).slice(0, 7).forEach((e, i) => {
      e.kind = FRAME[e.kind] ? e.kind : 'float';
      e._img = post(FRAME[e.kind], e.image_prompt || e.subject || word, seed + 10 + bi * 10 + i, {}, o(3 + bi))
        .then(async r => { const img = await loadImg(r.images[0]); return { url: r.images[0], tx: await cutout(img, 'white') }; }).catch(() => null);
      // the sky is where a living loop shows best (Lovis: "more videos in the sky"): whatever hangs or glides up there
      // always comes alive, and the sky is served first: five loops a world at most, three of them at most on the lake
      const sky = e.kind === 'sky_giant' || e.kind === 'creature';
      if (sky && !e.animate) { e.animate = true; e.video_prompt = e.video_prompt || (e.kind === 'creature' ? 'It glides slowly forward, its body undulating, in one smooth seamless cycle.' : 'It breathes and turns very slowly in the air, in one smooth seamless cycle.'); }
      if (e.animate && !auto && !NOVID && this.videos < 5 && (sky || this.groundVids < 3)) { this.videos++; if (!sky) this.groundVids++;
        e._vid = e._img.then(r => r && post('animate', word, seed, { image_url: r.url, motion: e.video_prompt }, o(bi))).then(v => v && loadVideo(v.video)).catch(() => null); }
    });
  }
  startBeat(b, bi) {
    const S = this.scenery;
    this.onLine(b.line || '', bi);
    if (b.env) this.onEnv(b.env, true);
    if (b._sky) b._sky.then(img => img && this.storyId === this._sid(b) && this.applySky(img));
    const kinds = new Set((b.elements || []).filter(e => e._img).map(e => e.kind));
    // what leaves: everything of the previous beat that does not stay, except what this beat transforms in place
    const MORPH = ['horizon', 'sky_giant', 'swarm', 'float'];
    for (const [k, h] of Object.entries(this.prev)) {
      if (h.stays) continue;
      if (MORPH.includes(k) && kinds.has(k)) continue;
      S.retire(h.list); if (k === 'sky_giant') S.giant = null; if (k === 'swarm') S.swarm = null; delete this.prev[k];
    }
    const ROLE = { ring: 'stand', path: 'stand', giant: 'stand', float: 'float', swarm: 'float', horizon: 'far', island: 'far', animated_landmark: 'far', underwater: 'under', creature: 'fly' };
    (b.elements || []).forEach((e, ei) => e._img && e._img.then(async r => {
      if (!r || !r.tx || this.storyId !== this._sid(b)) return;
      const p = await this.anc('b' + bi); if (this.storyId !== this._sid(b)) return;
      const P2 = p.pos, Y2 = p.yaw, n = e.count || 6, tx = r.tx, R = S.R = this.rng(bi * 100 + ei);
      const fx = -Math.sin(Y2), fz = -Math.cos(Y2), rx = Math.cos(Y2), rz = -Math.sin(Y2);
      let list = [];
      if (e.kind === 'horizon') { const old = this.prev.horizon?.list?.filter(m => !m.userData.dead) || []; if (old.length) { S.morphList(old, tx); list = old; } else list = [S.addFar(tx, P2, Y2, 0), S.addFar(tx, P2, Y2, 2)]; }
      else if (e.kind === 'sky_giant') list = [S.setSkyGiant(tx, Y2) || S.giant];
      else if (e.kind === 'swarm') { S.setSwarm(tx, n, e.motion || 'drift', P2); list = S.swarm.slice(); }
      else if (e.kind === 'ring') list = S.addRing(tx, n, P2, Y2);
      else if (e.kind === 'path') list = S.addPath(tx, n, P2, Y2);
      else if (e.kind === 'float') S.setFloats([tx], P2);
      else if (e.kind === 'underwater') list = S.addUnder(tx, n, P2, Y2);
      else if (e.kind === 'island') { const k = Math.max(1, Math.min(3, e.count || 2)); for (let i = 0; i < k; i++) { const sd = i % 2 ? 1 : -1, a = 230 + R() * 220, l = sd * (110 + R() * 160);
        list.push(S.addIsland(tx, P2.x + fx * a + rx * l, P2.z + fz * a + rz * l, 38 + R() * 46)); } }
      else if (e.kind === 'giant') { const k = Math.max(2, Math.min(6, e.count || 4)); for (let i = 0; i < k; i++) { const sd = i % 2 ? 1 : -1, a = 130 + i * 65 + R() * 30, l = sd * (40 + R() * 34);
        const m = S.makeStand(tx, P2.x + fx * a + rx * l, P2.z + fz * a + rz * l, 22 + R() * 24, { far: 900, hazeAmt: 0.5, nearFade: 30, delay: i * 1.2 }); m.userData.r = -100; S.pillars.push(m); list.push(m); } }
      else if (e.kind === 'creature') { list = [S.spawnFlyer(tx, P2, Y2, 130 + R() * 60), S.spawnFlyer(tx, P2, Y2, 85 + R() * 40)]; if ((e.count || 1) > 1) list.push(S.spawnFlyer(tx, P2, Y2, 60 + R() * 30)); }   // a small flight of them
      else if (e.kind === 'animated_landmark') list = [S.setAnimatedLandmark(tx, P2, Y2)];
      list = list.filter(Boolean); S.R = Math.random;
      // every picture also joins the world's pool: what keeps appearing along the way is drawn from all of them
      if (ROLE[e.kind]) S.addToPool(ROLE[e.kind], tx);
      if (e.kind === 'ring' || e.kind === 'path' || e.kind === 'giant') S.standTex = S.pool.stand;
      if (e.kind === 'float') S.floatTex = S.pool.float;
      const prevK = this.prev[e.kind]; const merged = prevK && MORPH.includes(e.kind) ? Array.from(new Set([...prevK.list, ...list])) : list;
      if (prevK && !MORPH.includes(e.kind)) S.retire(prevK.list);
      this.prev[e.kind] = { list: merged, stays: !!e.stays };
      if (e._vid) e._vid.then(vt => {
        if (!vt || this.storyId !== this._sid(b)) return;
        // (the creature keeps its loop: those of its kind that cross the sky later are alive too)
        if (e.kind === 'creature') { tx.userData.live = [vt, tx.userData.crop]; list.forEach(m => S.flyerVideo(m, vt, tx.userData.crop)); } else S.videoize(list, vt, tx.userData.crop);
        console.log(`[live] alive: ${e.kind}`);
      });
    }));
    b._id = this.storyId;
  }
  _sid(b) { return b._id ?? this.storyId; }
  // fallback when the director is unavailable: the fixed recipe
  async simple(word, seed) {
    const cut = (r, mode) => Promise.all(r.images.map(loadImg)).then(ims => Promise.all(ims.map(i => cutout(i, mode)))).then(a => a.filter(Boolean)), P = this.getPlayer().pos, Y = this.getPlayer().yaw;
    await Promise.allSettled([
      post('far', word, seed + 2).then(async r => { const t = await cut(r, 'white'); const had = this.scenery.morphFar(t); if (had < 3) t.slice(0, 3 - had).forEach((tx, k) => this.scenery.addFar(tx, P, Y, k + had)); }),
      post('float', word, seed + 4).then(async r => this.scenery.setFloats(await cut(r, 'white'), P)),
      post('stand', word, seed + 5).then(async r => this.scenery.setStands(await cut(r, 'white'), P)),
    ]);
  }
  applySky(img) {
    const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; t.needsUpdate = true;
    const u = this.sky.material.uniforms;
    if (this.skyFade >= 0) { u.tSky.value = u.tSkyB.value; }   // a transition was running: settle it first
    u.tSkyB.value = t; u.uMix.value = 0; this.skyFade = 0;
    this.onPalette(palette(img), SKY_T);
  }
  update(dt) {
    if (this.skyFade < 0) return;
    // the new sky opens from the sun outward, through a painted, noisy front (see makeSky)
    this.skyFade = Math.min(1, this.skyFade + dt / SKY_T);
    const u = this.sky.material.uniforms; u.uMix.value = this.skyFade;
    if (this.skyFade >= 1) { u.tSky.value = u.tSkyB.value; u.uMix.value = 0; this.skyFade = -1; }
  }
}
const SKY_T = 8, BEAT = +(new URLSearchParams(location.search).get('beat') || 26) * 1000;   // (?beat=8: a quicker story, to film a world in full)
const FRAME = { horizon: 'el_wide', sky_giant: 'el_wide', creature: 'el_wide', animated_landmark: 'el_wide', underwater: 'el_wide', island: 'el_wide', giant: 'el_tall', ring: 'el_tall', path: 'el_tall', float: 'el_sq', swarm: 'el_sq' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
