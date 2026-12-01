// The shared lake: the other surfers, the pieces of light to catch, bumps between surfers, the board of scores.
// The server (tools/room.py, or the same contract online) is the referee; this file only shows and reports.
import * as THREE from 'three';
import { Hero, loadBoard } from './hero.js';

// Three surfers to choose from, each with her or his own body (same style, same skeleton), and six colours for each:
// eighteen looks, so a crowded lake is a varied one. A look is one number: body + 3 x colour. (`src`: the colours
// painted on that body's top and trousers, which the shader replaces by the chosen ones.)
export const BODIES = [
  { name: 'Maya', model: 'assets/hero.glb', src: { top: [0.807, 0.179, 0.119], pants: [0.989, 0.861, 0.647] } },
  { name: 'Noa', model: 'assets/hero2.glb', src: { top: [0.149, 0.263, 0.259], pants: [0.978, 0.729, 0.549] } },
  { name: 'Yuna', model: 'assets/hero3.glb', src: { top: [0.818, 0.449, 0.111], pants: [0.228, 0.06, 0.125] } },
];
export const COLORS = [
  { name: 'Coral', top: '#e87561', pants: '#fcf0d4' }, { name: 'Lagoon', top: '#5f928b', pants: '#e9d3b1' }, { name: 'Marigold', top: '#e2a63f', pants: '#8d5367' },
  { name: 'Lilac', top: '#a78bd0', pants: '#f3e7d3' }, { name: 'Sky', top: '#6aa5dd', pants: '#31496c' }, { name: 'Rose', top: '#e98fb1', pants: '#70425f' },
];
// (the first look of each body is the one it was painted in: Maya in coral, Noa in lagoon, Yuna in marigold)
export const lookOf = (b, k) => ((b % 3) + 3) % 3 + 3 * (((k % COLORS.length) + COLORS.length) % COLORS.length);
export const CHARS = Array.from({ length: BODIES.length * COLORS.length }, (_, c) => { const b = c % 3, k = Math.floor(c / 3), col = COLORS[(k + b) % COLORS.length];
  return { name: BODIES[b].name, body: b, color: k, colorName: col.name, top: col.top, pants: col.pants, model: BODIES[b].model, src: BODIES[b].src }; });
export async function dress(hero, c) {
  const ch = CHARS[c] || CHARS[0];
  try { await hero.setModel(ch.model); } catch { try { await hero.setModel(CHARS[0].model); } catch {} }
  const src = (hero.url === ch.model ? ch : CHARS[0]).src;
  hero.uni.uTop0.value.fromArray(src.top); hero.uni.uPants0.value.fromArray(src.pants);
  hero.setOutfit(ch.top, ch.pants);
  hero.root.traverse(m => m.layers.enable(3));
}
const API = (new URLSearchParams(location.search).get('api') || window.LAKE_API || '');
const TRICKS = ['', 'spin', 'salto', 'vrille'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Net {
  // ctx: { scene, camera, grad, audio, getState() -> [x,y,z,yaw,speed,grounded,trick,trickP,trickDir,steer], me() -> {pos, grounded},
  //        setScore(n), onWorld(world, elapsedMs), onRam(event, mine), onCoin(pos), layer }
  constructor(ctx) {
    Object.assign(this, ctx);
    let id = null; try { id = sessionStorage.getItem('pid'); } catch {}
    if (!id) { id = Math.random().toString(36).slice(2, 12); try { sessionStorage.setItem('pid', id); } catch {} }
    this.id = id; this.char = 0; try { this.char = (+localStorage.getItem('char') || 0) % CHARS.length; } catch {}
    { const qc = new URLSearchParams(location.search).get('char'); if (qc !== null) this.char = (+qc || 0) % CHARS.length; }
    this.on = false; this.off = false; this.fails = 0; this.unsent = 0; this.take = []; this.evLast = 0;
    this.me_ = { score: 0, label: '', rank: 1 }; this.n = 1; this.top = []; this.group = null; this.world = { ver: 0, words: [] };
    this.others = new Map(); this.coins = new Map(); this.t = 0; this.pend = ''; this.radarOn = new URLSearchParams(location.search).has('radar');
    this.buildCoins(); this.buildBoard();
  }
  setChar(c) { this.char = ((c % CHARS.length) + CHARS.length) % CHARS.length; try { localStorage.setItem('char', this.char); } catch {} }
  start() { if (this.timer || this.off) return; this.timer = setInterval(() => this.poll(), 100); this.poll();
    // a window that is hidden or closed stops talking to the lake: it says so, and her surfer leaves the water at once
    // (instead of standing still for a few seconds before she vanishes); her name and score wait for her
    if (!this.byeSet) { this.byeSet = true; const bye = () => { if (this.on && !this.off) try { navigator.sendBeacon(API + '/api/room', JSON.stringify({ id: this.id, away: 1 })); } catch {} };
      document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); }); addEventListener('pagehide', bye); } }
  gain(n) { this.unsent += n; }
  // resolves once she is on the lake; rejects if there is no lake here (solo voyage)
  whenOn() { return new Promise((res, rej) => { const t0 = performance.now(), t = setInterval(() => { if (this.on) { clearInterval(t); res(); } else if (this.off || performance.now() - t0 > 8000) { clearInterval(t); rej(new Error('no lake')); } }, 50); }); }
  async poll() {
    if (this.busy || this.off || document.hidden) return; this.busy = true;
    const sent = this.unsent, take = this.take; this.unsent = 0; this.take = [];
    try {
      const r = await fetch(API + '/api/room', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: this.id, c: this.char, st: this.getState(), gain: sent, take, ev: this.evLast }) });
      if (!r.ok) throw new Error('room ' + r.status);
      const d = await r.json(); if (d.error) throw new Error(d.error);
      this.on = true; this.fails = 0; this.failT = 0; this.apply(d);
    } catch (e) {
      this.unsent += sent;
      // no lake server here (plain static hosting): the game stays a solo voyage
      // (a lake that is waking up does not answer for a few seconds: wait a while before giving up)
      if (++this.fails > (this.on ? 80 : 6) && performance.now() - (this.failT || (this.failT = performance.now())) > (this.on ? 8000 : 20000)) { this.off = true; this.on = false; clearInterval(this.timer); this.board.classList.remove('on'); for (const id of [...this.others.keys()]) this.drop(id); }
    }
    this.busy = false;
  }
  async sendWord(word, auto) {
    const r = await fetch(API + '/api/word', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: this.id, word, auto }) });
    if (!r.ok) throw new Error('word ' + r.status);
    const d = await r.json(); if (d.closed) this.onClosed?.(); else if (d.refused) this.onRefused?.(word); else if (d.ok && d.soon) this.onQueued?.(word, d.in); return d;
  }
  // before joining (title screen): how many surfers are on the lake, the best of the day
  async peek() { const r = await fetch(API + '/api/word', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ peek: 1 }) }); if (!r.ok) throw new Error('peek'); return r.json(); }
  async anchor(ver, k) {
    const r = await fetch(API + '/api/anchor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: this.id, ver, k }) });
    const d = await r.json(); if (!d.a) throw new Error('anchor'); return d.a;
  }
  // ------------------------------------------------------------------ what the server says
  apply(d) {
    if (!this.joined) { this.joined = true; this.onJoin?.(d); }
    this.me_ = d.me; this.pub = d.me.id; this.n = d.n; this.top = d.top; this.group = d.group; this.best = d.best?.[0]; this.pack = d.pack; this.setFar(d.far || []);
    this.setScore(d.me.score + this.unsent);
    const seen = new Set(), cap = this.nearCap ?? (this.nearCap = +(new URLSearchParams(location.search).get('near') || 12));
    if (d.players.length > cap) { d.far = (d.far || []).concat(d.players.slice(cap).map(p => [p[1], Math.round(p[4][0]), Math.round(p[4][2])])); d.players = d.players.slice(0, cap); this.setFar(d.far); }
    for (const [id, c, label, score, st] of d.players) {
      seen.add(id);
      let o = this.others.get(id);
      if (!o) { o = { id, c, pos: new THREE.Vector3(st[0], st[1], st[2]), yaw: st[3], hero: null, w: 0 }; this.others.set(id, o); this.spawn(o); }
      o.st = st; o.at = performance.now(); o.label = label; o.score = score;
      if (o.c !== c) { o.c = c; if (o.hero) dress(o.hero, c); o.beam?.material.uniforms.uC.value.set(CHARS[c].top); }
    }
    for (const id of [...this.others.keys()]) if (!seen.has(id)) this.drop(id);
    const cs = new Set();
    for (const [id, x, z] of d.coins) { cs.add(id); if (!this.coins.has(id) && !this.taken?.has(id)) this.addCoin(id, x, z); }
    for (const [id, c] of this.coins) if (!cs.has(id) && !c.gone) { c.gone = 1; }
    if (d.world.ver !== this.world.ver) { this.world = d.world; this.onWorld(d.world, Math.max(0, d.t - d.world.t0)); }
    for (const e of d.ev || []) this.event(e);
    this.evLast = d.evLast;
    this.drawBoard();
  }
  event(e) {
    if (e.k === 'ram') {
      const mine = e.by === this.pub ? 1 : e.to === this.pub ? -1 : 0, other = this.others.get(mine > 0 ? e.to : e.by);
      this.onRam(e, mine, other); this.lastRam = e; console.log('[net] ram', JSON.stringify(e));
      // the others answer a bump too (a wobble for the one who is bumped, a little hop for the one who bumps), and the
      // points taken fly from one to the other as motes of light
      const by = this.others.get(e.by), to = this.others.get(e.to);
      to?.hero?.react('hit'); if (by?.hero && by.st?.[5] > 0.5) by.hero.react('win');
      if (e.n) { const me = this.me(), from = e.to === this.pub ? me?.pos : to?.pos, dest = e.by === this.pub ? me : by; if (from && dest?.pos && from.distanceTo(this.camera.position) < 90) this.motes(from, dest, e.n); }
      if (mine && e.n) this.toast(mine > 0 ? `+${e.n}` : `−${e.n}`, mine > 0 ? `taken from ${other?.label || 'a surfer'}` : `taken by ${other?.label || 'a surfer'}`, mine > 0);
    } else if (e.k === 'coin') {
      const c = this.coins.get(e.id); if (c && !c.gone) c.gone = 1;   // someone else caught it
    }
  }
  // ------------------------------------------------------------------ the other surfers
  // A body is costly to make (a copy of the model, its painting, its outline): the surfers who leave the screen lend
  // theirs to those who arrive, and the new ones are made one at a time, so a crowded lake never makes the game stumble.
  spawn(o) { this.spawnQ = (this.spawnQ || Promise.resolve()).then(() => this.spawn1(o)).catch(() => {}).then(() => new Promise(r => setTimeout(r, 24))); }
  async spawn1(o) {
    if (this.others.get(o.id) !== o) return;
    const pool = this.pool || (this.pool = []);
    let k = pool.findIndex(p => p.c === o.c); if (k < 0) k = pool.findIndex(p => p.c % 3 === o.c % 3); if (k < 0 && pool.length > 6) k = 0;   // her own look, or her kind of body in another colour, or (when many wait) any, dressed again
    let b = k >= 0 ? pool.splice(k, 1)[0] : null;
    if (!b) {
      const h = new Hero();
      h.animBase = 'assets/'; h.animNames = ['balance', 'jump_open'];
      try { await dress(h, o.c); await loadBoard(h, 'assets/board.glb', this.grad).catch(() => {}); } catch { return; }
      if (!h.model) return;
      const el = document.createElement('div'); el.className = 'plab';
      // a thin column of light in her colour: the others are found at a glance, even far away
      const beam = new THREE.Mesh(this.coinGeo.pbeam || (this.coinGeo.pbeam = new THREE.PlaneGeometry(0.34, 11).translate(0, 5.5, 0)), this.coinMat.beam.clone());
      beam.material.uniforms.uC = { value: new THREE.Color((CHARS[o.c] || CHARS[0]).top) };
      beam.material.fragmentShader = beam.material.fragmentShader.replace('vec3(1.0, 0.84, 0.55)', 'uC').replace('uniform float uK;', 'uniform float uK; uniform vec3 uC;');
      beam.frustumCulled = false; beam.renderOrder = 6;
      b = { hero: h, el, beam, c: o.c };
    }
    let c = o.c; if (b.c !== c) { await dress(b.hero, c); b.c = c; }
    if (this.others.get(o.id) !== o) { pool.push(b); return; }   // (she left while her body was being made)
    if (o.c !== c) { c = o.c; dress(b.hero, c); }
    b.beam.material.uniforms.uC.value.set((CHARS[c] || CHARS[0]).top);
    const h = b.hero; h.root.position.copy(o.pos); h.root.rotation.y = o.yaw; this.scene.add(h.root); this.scene.add(b.beam);
    b.el._t = ''; b.el.style.opacity = 0; document.body.appendChild(b.el);
    o.hero = h; o.el = b.el; o.beam = b.beam;
  }
  drop(id) {
    const o = this.others.get(id); if (!o) return; this.others.delete(id);
    if (!o.hero) return;
    this.scene.remove(o.hero.root); this.scene.remove(o.beam); o.el.remove();
    const pool = this.pool || (this.pool = []);
    if (pool.length < 18) pool.push({ hero: o.hero, el: o.el, beam: o.beam, c: o.c }); else o.beam.material.dispose();
  }
  stepOthers(dt) {
    const now = performance.now(), D = THREE.MathUtils.damp, cam = this.camera, v = new THREE.Vector3(), edge = {};
    for (const o of this.others.values()) {
      const s = o.st; if (!s) continue;
      // where she must be now: her last known state, carried forward along her heading
      const age = Math.min(0.4, (now - o.at) / 1000), fx = -Math.sin(s[3]), fz = -Math.cos(s[3]);
      const tx = s[0] + fx * s[4] * age, tz = s[2] + fz * s[4] * age, k = 1 - Math.exp(-dt * 9);
      if (Math.hypot(tx - o.pos.x, tz - o.pos.z) > 60) { o.pos.set(tx, s[1], tz); o.yaw = s[3]; }
      o.pos.x += (tx - o.pos.x) * k; o.pos.z += (tz - o.pos.z) * k; o.pos.y += (s[1] - o.pos.y) * (1 - Math.exp(-dt * 14));
      let dy = s[3] - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy * k;
      const h = o.hero; if (!h) continue;
      h.root.position.copy(o.pos); h.root.rotation.y = o.yaw;
      const grounded = s[5] > 0.5, kind = TRICKS[s[6] | 0] || '', steer = s[9] || 0, carve = Math.min(1, Math.abs(steer));
      o.bank = D(o.bank || 0, grounded ? -Math.sign(steer) * carve * 0.3 : 0, 5, dt);
      h.bank.rotation.set(0, 0, o.bank, 'YXZ');
      h.trick.rotation.set(0, 0, 0);
      if (kind) {
        const p = s[7], e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, a = e * Math.PI * 2 * (s[8] || 1);
        h.trick.position.y = 0.85;
        if (kind === 'spin') h.trick.rotation.y = a; if (kind === 'salto') h.trick.rotation.x = a; if (kind === 'vrille') h.trick.rotation.z = -a;
        h.trick.children.forEach(c => c.position.y = -0.85 + (c === h.body ? 0.07 : 0));
      } else { h.trick.position.y = 0; h.trick.children.forEach(c => c.position.y = c === h.body ? 0.07 : 0); }
      const tg = { stand: 0, crouch: 0, carveL: 0, carveR: 0, arch: 0, open: 0, tuck: 0, grab: 0 };
      if (!grounded) { const mid = kind ? Math.sin(Math.PI * Math.min(1, s[7] * 1.15)) : 0; if (kind === 'salto') tg.tuck = 0.75 * mid; else tg.grab = 0.9 * mid; tg.open = 1 - tg.tuck - tg.grab; }
      else if (s[4] < 4) tg.stand = 1;
      else { tg.crouch = 0.75; if (steer > 0) tg.carveR = carve; else tg.carveL = carve; }
      for (const n in h.w) h.w[n] = D(h.w[n], tg[n], 7, dt);
      h.t = this.t + (o.ph ?? (o.ph = Math.random() * 20));
      h.live = { glide: grounded ? Math.min(1, s[4] / 15) * (1 - 0.6 * carve) : 0, air: grounded ? 0 : 1, fall: 0, near: 0, dip: 0, steer, trickP: kind ? s[7] : -1, trickKind: kind, trickDir: s[8] || 1 };
      h.applyPose();
      // her beacon, and her name above her; when she is out of the frame, the name waits at the edge of the screen on her side
      const d = cam.position.distanceTo(o.pos);
      if (o.beam) { o.beam.position.set(o.pos.x, o.pos.y + 2.3, o.pos.z); o.beam.lookAt(cam.position.x, o.pos.y + 2.3, cam.position.z); o.beam.material.uniforms.uK.value = 0.55 * THREE.MathUtils.smoothstep(d, 18, 90); }
      if (o.el) {
        v.set(o.pos.x, o.pos.y + 2.25, o.pos.z).project(cam);
        const behind = v.z > 1; if (behind) { v.x = -v.x; v.y = -v.y; }
        const off = behind || Math.abs(v.x) > 0.94 || Math.abs(v.y) > 0.9;
        if (off) { const m = Math.max(Math.abs(v.x) / 0.9, Math.abs(v.y) / 0.84, 1e-3); v.x /= m; v.y /= m; if (behind && Math.abs(v.y) < 0.84) v.y = -0.84; }
        o.el.classList.toggle('edge', off);
        // (out of sight: only the nearest surfer on each side is named, so names never pile up in a corner)
        const side = v.x < 0 ? 'L' : 'R'; if (off && d < 70 && (!edge[side] || d < edge[side].d)) edge[side] = { d, o };
        o.el.style.opacity = off ? (d < 70 && this.edgeNear?.[side]?.o === o ? 0.6 : 0) : d < 420 ? 0.5 + 0.4 * (1 - THREE.MathUtils.smoothstep(d, 30, 160)) : 0;
        o.el.style.transform = `translate(-50%, ${off ? '-50%' : '-100%'}) translate(${(v.x * 0.5 + 0.5) * innerWidth}px, ${(0.5 - v.y * 0.5) * innerHeight}px)`;
        const far = d > 45 ? `${Math.round(d)} m` : '', txt = `${o.label}|${o.score}|${far}|${off}`;
        if (o.el._t !== txt) { o.el._t = txt; o.el.innerHTML = `<i style="--a:${CHARS[o.c]?.top};--b:${CHARS[o.c]?.pants}"></i>${esc(o.label)}<b>${off || far ? far : o.score.toLocaleString('en-US')}</b>`; }
      }
    }
    this.edgeNear = edge;
  }
  // ------------------------------------------------------------------ the radar: where the others, the pieces and the edge of the current are
  drawRadar() {
    if (!this.radarOn) return;
    const cv = this.radar || (this.radar = document.getElementById('radar')); if (!cv) return;
    const me = this.me(); cv.classList.toggle('on', !!me && this.on && this.show !== false || (!!me && this.on && this.n > 1));
    if (!me) return;
    const S = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!S) return; if (cv.width !== S) cv.width = cv.height = S;
    const g = cv.getContext('2d'), R = S / 2, RANGE = 150, k = (R - 6) / RANGE, yaw = this.myYaw || 0, c = Math.cos(yaw), sn = Math.sin(yaw);
    // world (x, z) -> radar, her heading up
    const to = (x, z) => { const dx = x - me.pos.x, dz = z - me.pos.z; return [R + (dx * c - dz * sn) * k, R + (dx * sn + dz * c) * k]; };
    g.clearRect(0, 0, S, S);
    g.save(); g.beginPath(); g.arc(R, R, R - 1, 0, 6.2832); g.clip();
    g.fillStyle = 'rgba(58, 30, 46, 0.30)'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(255, 246, 232, 0.10)'; g.lineWidth = Math.max(1, S / 220);
    for (const r of [50, 100]) { g.beginPath(); g.arc(R, R, r * k, 0, 6.2832); g.stroke(); }
    // the edge of the current that keeps the surfers together (beyond it the board leans back toward the others)
    if (this.group && this.n > 1) { const [gx, gy] = to(this.group[0], this.group[1]); g.setLineDash([S / 40, S / 40]); g.strokeStyle = 'rgba(255, 236, 205, 0.55)'; g.lineWidth = Math.max(1.2, S / 150);
      g.beginPath(); g.arc(gx, gy, (this.packR || 78) * k, 0, 6.2832); g.stroke(); g.setLineDash([]); }
    g.fillStyle = 'rgba(255, 205, 110, 0.95)';
    for (const co of this.coins.values()) { if (co.gone) continue; const [x, y] = to(co.g.position.x, co.g.position.z); g.beginPath(); g.arc(x, y, S / 70, 0, 6.2832); g.fill(); }
    g.restore();
    for (const o of this.others.values()) {
      let [x, y] = to(o.pos.x, o.pos.z); const dx = x - R, dy = y - R, d = Math.hypot(dx, dy), lim = R - S / 22;
      if (d > lim) { x = R + dx / d * lim; y = R + dy / d * lim; }
      g.beginPath(); g.arc(x, y, S / 26, 0, 6.2832); g.fillStyle = CHARS[o.c]?.top || '#fff'; g.fill(); g.lineWidth = Math.max(1.5, S / 110); g.strokeStyle = 'rgba(255, 250, 242, 0.95)'; g.stroke();
    }
    g.fillStyle = '#fffaf2'; g.beginPath(); g.moveTo(R, R - S / 16); g.lineTo(R + S / 30, R + S / 28); g.lineTo(R, R + S / 60); g.lineTo(R - S / 30, R + S / 28); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255, 244, 230, 0.30)'; g.lineWidth = Math.max(1, S / 180); g.beginPath(); g.arc(R, R, R - 1, 0, 6.2832); g.stroke();
  }
  // the surfers beyond the nearest dozen: one thin light each, in their colour, where they are
  setFar(list) {
    const F = this.farBeams || (this.farBeams = []);
    if (!this.farMat) this.farMat = CHARS.map(ch => { const m = this.coinMat.beam.clone(); m.uniforms.uC = { value: new THREE.Color(ch.top) }; m.uniforms.uK.value = 0.5;
      m.fragmentShader = m.fragmentShader.replace('vec3(1.0, 0.84, 0.55)', 'uC').replace('uniform float uK;', 'uniform float uK; uniform vec3 uC;'); return m; });
    const geo = this.coinGeo.fbeam || (this.coinGeo.fbeam = new THREE.PlaneGeometry(0.5, 13).translate(0, 6.5, 0));
    for (let i = 0; i < list.length; i++) {
      let m = F[i]; if (!m) { m = F[i] = new THREE.Mesh(geo, this.farMat[0]); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); }
      m.material = this.farMat[list[i][0] % CHARS.length]; m.position.set(list[i][1], 0.4, list[i][2]); m.visible = true;
    }
    for (let i = list.length; i < F.length; i++) F[i].visible = false;
  }
  // ------------------------------------------------------------------ pieces of light
  buildCoins() {
    // a piece: a golden coin turning on itself above the water (solid, so it reads on any sky), a soft halo around it and a
    // thin column of light above it, seen from afar
    const coin = new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uK; varying vec2 vUv;
        void main(){ vec2 p = vUv * 2. - 1.; float r = length(p); if (r > 1.) discard;
          float edge = smoothstep(1.0, 0.94, r), rim = smoothstep(0.80, 0.86, r), inner = 1. - smoothstep(0.62, 0.68, r);
          // a small four-pointed star struck in the middle
          vec2 q = abs(p); float star = 1. - smoothstep(0.0, 0.05, min(q.x, q.y) * (1.6 + 5.0 * max(q.x, q.y)) - 0.10) ; star *= 1. - smoothstep(0.42, 0.5, max(q.x, q.y));
          vec3 gold = mix(vec3(1.0, 0.72, 0.22), vec3(1.0, 0.86, 0.45), inner);
          vec3 c = mix(gold, vec3(1.0, 0.95, 0.74), max(rim, star)) * (0.92 + 0.3 * (1. - r));
          gl_FragColor = vec4(c * 1.15, edge * uK);
          #include <colorspace_fragment>
        }` });
    const halo = new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uK; varying vec2 vUv;
        void main(){ float r = length(vUv * 2. - 1.); float a = exp(-r * r / 0.16) * 0.55 + exp(-r * r / 0.02) * 0.4;
          gl_FragColor = vec4(max(vec3(1.0, 0.78, 0.42) * a * uK * smoothstep(1.0, 0.7, r), 0.), 1.);   // (never a NaN: one bad pixel in the bright buffer becomes a black block in the bloom)
          #include <colorspace_fragment>
        }` });
    const beam = new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uK; varying vec2 vUv;
        void main(){ float x = abs(vUv.x * 2. - 1.); float a = exp(-x * x / 0.05) * pow(clamp(1. - vUv.y, 0., 1.), 1.3) * 0.85;
          gl_FragColor = vec4(max(vec3(1.0, 0.84, 0.55) * a * uK, 0.), 1.);
          #include <colorspace_fragment>
        }` });
    this.coinMat = { coin, halo, beam };
    this.coinGeo = { coin: new THREE.CircleGeometry(0.9, 32), halo: new THREE.PlaneGeometry(6.4, 6.4), beam: new THREE.PlaneGeometry(1.5, 24).translate(0, 12, 0) };
    this.taken = new Set();
  }
  addCoin(id, x, z) {
    const g = new THREE.Group(), coin = new THREE.Mesh(this.coinGeo.coin, this.coinMat.coin.clone()), halo = new THREE.Mesh(this.coinGeo.halo, this.coinMat.halo.clone()), beam = new THREE.Mesh(this.coinGeo.beam, this.coinMat.beam.clone());
    coin.position.y = halo.position.y = 1.35; beam.position.y = 0.3;
    g.add(halo, beam, coin); g.position.set(x, 0, z); halo.renderOrder = 6; beam.renderOrder = 6; coin.renderOrder = 7; g.traverse(m => { m.frustumCulled = false; });
    this.scene.add(g); this.coins.set(id, { g, coin, halo, beam, k: 0, ph: Math.random() * 6.28, gone: 0 });
  }
  stepCoins(dt) {
    const me = this.me(), cam = this.camera, wp = new THREE.Vector3();
    for (const [id, c] of this.coins) {
      c.k = c.gone ? c.k - dt * 2.5 : Math.min(1, c.k + dt * 0.8);
      if (c.gone && c.k <= 0) { this.scene.remove(c.g); c.coin.material.dispose(); c.halo.material.dispose(); c.beam.material.dispose(); this.coins.delete(id); continue; }
      const e = THREE.MathUtils.smoothstep(c.k, 0, 1), pulse = 0.85 + 0.15 * Math.sin(this.t * 2.4 + c.ph), up = c.gone === 2 ? (1 - c.k) * 2.4 : 0;
      const y = 1.35 + Math.sin(this.t * 1.6 + c.ph) * 0.14 + up;
      c.coin.position.y = c.halo.position.y = y;
      // the coin turns on its vertical axis (always a little open toward the eye), the halo and the beam face the camera
      const yawCam = Math.atan2(cam.position.x - c.g.position.x, cam.position.z - c.g.position.z);
      c.coin.rotation.y = yawCam + Math.sin(this.t * 1.9 + c.ph) * 1.15 + (c.gone === 2 ? (1 - c.k) * 9 : 0);
      c.coin.scale.setScalar((0.6 + 0.4 * e) * (c.gone === 2 ? 1 + (1 - c.k) * 0.8 : 1));
      c.halo.lookAt(cam.position); c.halo.scale.setScalar(c.gone === 2 ? 1 + (1 - c.k) * 1.8 : 1);
      c.beam.lookAt(cam.position.x, c.beam.getWorldPosition(wp).y, cam.position.z);
      c.coin.material.uniforms.uK.value = e; c.halo.material.uniforms.uK.value = e * pulse; c.beam.material.uniforms.uK.value = e * 0.85;
      if (!c.gone && me && Math.hypot(c.g.position.x - me.pos.x, c.g.position.z - me.pos.z) < 2.9 && me.pos.y < 4.2) {
        c.gone = 2; this.take.push(id); this.taken.add(id); this.onCoin(c.g.position);   // caught: it rises spinning and bursts, the server confirms the points
      }
    }
  }
  // ------------------------------------------------------------------ the board of scores
  buildBoard() {
    const b = this.board = document.getElementById('board'); if (!b) { this.board = document.createElement('div'); return; }
    b.innerHTML = '<div class="head"></div><div class="rows"></div><div class="best"></div>'; this.rowsEl = b.querySelector('.rows'); this.headEl = b.querySelector('.head'); this.bestEl = b.querySelector('.best'); this.rows = new Map();
    this.toastEl = document.getElementById('toast');
  }
  drawBoard() {
    if (!this.rowsEl) return;
    const top = this.top.slice(0, 5), meIn = top.some(r => r[0] === this.pub);
    const list = top.map((r, i) => ({ id: r[0], c: r[1], label: r[2], score: r[3], rank: i + 1 }));
    if (!meIn) list.push({ id: this.pub, c: this.char, label: this.me_.label, score: this.me_.score, rank: this.me_.rank });
    this.headEl.textContent = this.n > 1 ? `${this.n} SURFERS ON THE LAKE` : 'ALONE ON THE LAKE';
    const live = new Set();
    list.forEach((r, i) => {
      live.add(r.id);
      let el = this.rows.get(r.id);
      if (!el) { el = document.createElement('div'); el.className = 'row'; el.innerHTML = '<span class="rk"></span><span class="dot"></span><span class="nm"></span><span class="sc"></span>'; el.style.opacity = 0; this.rowsEl.appendChild(el); this.rows.set(r.id, el); requestAnimationFrame(() => { el.style.opacity = ''; }); }
      el.classList.toggle('me', r.id === this.pub);
      el.style.transform = `translateY(${i * 100}%)`;
      el.children[0].textContent = r.rank; el.children[1].style.cssText = `--a:${CHARS[r.c]?.top};--b:${CHARS[r.c]?.pants}`;
      if (el.children[2].textContent !== r.label) el.children[2].textContent = r.label;
      const sc = r.id === this.pub ? r.score + this.unsent : r.score, txt = sc.toLocaleString('en-US') + (r.id === this.pub && this.pend ? ` <em>${this.pend}</em>` : '');
      if (el._sc !== txt) { if (el._n !== undefined && sc !== el._n) { el.children[3].classList.remove('bump'); void el.children[3].offsetWidth; el.children[3].classList.add('bump'); } el._sc = txt; el._n = sc; el.children[3].innerHTML = txt; }
    });
    for (const [id, el] of this.rows) if (!live.has(id)) { el.remove(); this.rows.delete(id); }
    this.rowsEl.style.height = `${list.length * 3.6}vh`;
    { const bt = this.best, txt = bt && bt[0] > 0 ? `BEST TODAY  ·  ${bt[1]}  ·  ${bt[0].toLocaleString('en-US')}` : ''; if (this.bestEl._t !== txt) { this.bestEl._t = txt; this.bestEl.textContent = txt; this.bestEl.style.display = txt ? '' : 'none'; } }
    this.board.classList.toggle('on', this.on && this.show !== false);
  }
  // points changing hands: a few motes of light that leave one surfer and curve to the other
  motes(from, dest, n) {
    const L = this.moteL || (this.moteL = []), k = Math.min(7, 2 + Math.floor(n / 60));
    for (let i = 0; i < k; i++) { const m = new THREE.Mesh(this.coinGeo.halo, this.coinMat.halo.clone()); m.material.uniforms = { uK: { value: 0 } };
      m.frustumCulled = false; m.renderOrder = 7; this.scene.add(m);
      L.push({ m, from: from.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.9 + Math.random() * 0.7, (Math.random() - 0.5) * 0.7)), dest, t: -i * 0.07, d: 0.62 + Math.random() * 0.2, h: 0.9 + Math.random() * 0.9, sz: 0.085 + Math.random() * 0.04 }); }
  }
  stepMotes(dt) {
    const L = this.moteL; if (!L || !L.length) return;
    for (const o of L) { o.t += dt; const p = Math.min(1, Math.max(0, o.t / o.d)), e = p * p * (3 - 2 * p), to = o.dest.pos;
      o.m.position.set(o.from.x + (to.x - o.from.x) * e, o.from.y + (to.y + 1.1 - o.from.y) * e + o.h * Math.sin(Math.PI * p), o.from.z + (to.z - o.from.z) * e);
      o.m.quaternion.copy(this.camera.quaternion); o.m.scale.setScalar(o.sz * (1 - 0.5 * e)); o.m.material.uniforms.uK.value = o.t < 0 ? 0 : 1.5 * Math.sin(Math.PI * Math.min(1, p * 1.15)); }
    for (let i = L.length - 1; i >= 0; i--) if (L[i].t >= L[i].d) { this.scene.remove(L[i].m); L[i].m.material.dispose(); L.splice(i, 1); }
  }
  toast(big, small, good) {
    const el = this.toastEl; if (!el) return;
    el.innerHTML = `<b>${esc(big)}</b><span>${esc(small)}</span>`; el.classList.toggle('good', !!good); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  }
  update(dt) { this.t += dt; if (!this.on) return; this.stepOthers(dt); this.stepCoins(dt); this.stepMotes(dt); this.drawRadar();
    if (this.farBeams) for (const m of this.farBeams) if (m.visible) m.lookAt(this.camera.position.x, 0.4, this.camera.position.z); }
}
