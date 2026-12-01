// Wake (two luminous rails spreading in a V), landing rings, spray, and the audio mixer.
import * as THREE from 'three';
import { PAL } from './world.js';

export class Wake {
  // one ribbon per rail; samples drift sideways with age so the two lines open into a V
  constructor(scene, field) {
    this.field = field; this.max = 140; this.rails = [];
    // a V of fine lines: an inner pair from the rails and a fainter outer pair that opens wider, like a Kelvin wake
    // engraved like the waves on an old sea chart: several parallel lines per side, each opening wider and paler
    const CFG = []; [[1, 1], [1.32, 0.72], [1.7, 0.5], [2.15, 0.32]].forEach(([k, a]) => { CFG.push([-1, k, a], [1, k, a]); });
    for (const [side, spreadK, alphaK] of CFG) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(this.max * 2 * 3), a = new Float32Array(this.max * 2);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aA', new THREE.BufferAttribute(a, 1));
      const idx = [];
      for (let i = 0; i < this.max - 1; i++) { const p = i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
      geo.setIndex(idx);
      const mat = new THREE.ShaderMaterial({
        uniforms: { uC: { value: PAL.wake }, uBoost: { value: 0 } },
        vertexShader: 'attribute float aA; varying float vA; varying float vS; void main(){ vS = float(gl_VertexID % 2); vec4 mv = modelViewMatrix * vec4(position,1.); vA = aA * smoothstep(1.5, 9.0, -mv.z); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform vec3 uC; uniform float uBoost; varying float vA; varying float vS; void main(){ float e = 1. - abs(vS * 2. - 1.); e = smoothstep(0., 1., e) * (0.55 + 0.45 * e); gl_FragColor = vec4(uC * (0.98 + uBoost * .25), vA * e * (0.38 + uBoost * .18));\n#include <colorspace_fragment>\n}',
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2;
      mesh.layers.set(1);
      scene.add(mesh);
      this.rails.push({ mesh, s: [], side, spreadK, alphaK });
    }
    this.acc = 0; this.boost = 0;
  }
  // p: board centre, fwd/right: unit vectors, on: touching water, speed
  update(dt, t, p, fwd, right, on, speed) {
    this.acc += dt;
    this.boost = Math.max(0, this.boost - dt * 0.35);
    for (const r of this.rails) r.mesh.material.uniforms.uBoost.value = this.boost;
    if (this.acc > 0.045) {
      this.acc = 0;
      for (const r of this.rails) {
        if (on && speed > 2) {
          const x = p.x + right.x * 0.17 * r.side - fwd.x * 0.8, z = p.z + right.z * 0.17 * r.side - fwd.z * 0.8;
          r.s.unshift({ x, z, dx: right.x * r.side, dz: right.z * r.side, t, gap: false, v: speed });
        } else if (r.s.length && !r.s[0].gap) r.s.unshift({ gap: true, t });
        if (r.s.length > this.max) r.s.length = this.max;
      }
    }
    for (const r of this.rails) {
      const pos = r.mesh.geometry.attributes.position.array, A = r.mesh.geometry.attributes.aA.array;
      let n = 0;
      if (on && speed > 2) r.head = { x: p.x + right.x * 0.17 * r.side - fwd.x * 0.7, z: p.z + right.z * 0.17 * r.side - fwd.z * 0.7, dx: right.x * r.side, dz: right.z * r.side, t, gap: false, v: speed };
      else r.head = null;
      for (let i = 0; i < this.max; i++) {
        const s = i === 0 ? (r.head || { gap: true }) : r.s[i - 1];
        let x = 0, y = -50, z = 0, a = 0, w = 0, dx = 0, dz = 0;
        if (s && !s.gap && !((i === 0 ? null : (i === 1 ? r.head : r.s[i - 2]))?.gap) && (i > 0 || r.s[0] && !r.s[0].gap)) {
          const age = t - s.t;
          // the lines open quickly then slow down (the wave loses energy), thin all along, and melt away in ~4 s
          const spread = r.spreadK * (s.v * 0.16) * (1 - Math.exp(-age * 0.9)) / 0.9;
          x = s.x + s.dx * spread; z = s.z + s.dz * spread;
          y = this.field.height(x, z) + 0.025;
          // cartoon wake: each line is drawn in dashes that are born one after another and fade away as they open
          const ph = s.t * 1.15 + r.spreadK * 0.37, dash = Math.sin(Math.PI * (ph - Math.floor(ph)));
          a = Math.pow(Math.max(0, 1 - age / 3.2), 1.8) * 0.42 * r.alphaK * Math.min(1, age * 6 + 0.25) * Math.pow(dash, 0.7);
          w = 0.035 + age * 0.03;
          // ribbon width across the line: use the lateral direction
          dx = s.dx * w; dz = s.dz * w;
        }
        pos[n * 6] = x - dx; pos[n * 6 + 1] = y; pos[n * 6 + 2] = z - dz;
        pos[n * 6 + 3] = x + dx; pos[n * 6 + 4] = y; pos[n * 6 + 5] = z + dz;
        A[n * 2] = a; A[n * 2 + 1] = a;
        n++;
      }
      r.mesh.geometry.attributes.position.needsUpdate = true; r.mesh.geometry.attributes.aA.needsUpdate = true;
    }
  }
}

// tiny luminous spray droplets (takeoff, landing, hard carves)
export class Spray {
  constructor(scene) {
    this.N = 220; this.p = [];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.N * 3), 3));
    geo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(this.N), 1));
    this.pts = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color(0xfff0e2) } },
      vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position,1.); gl_PointSize = 26. / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(uC, vA * 0.45 * smoothstep(.5, .0, d));\n#include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false,
    }));
    this.pts.frustumCulled = false; this.pts.layers.set(1);
    scene.add(this.pts);
  }
  burst(pos, dir, n, power) {
    for (let i = 0; i < n; i++) {
      if (this.p.length >= this.N) this.p.shift();
      const a = Math.random() * Math.PI * 2, r = Math.random();
      this.p.push({ x: pos.x, y: pos.y + 0.05, z: pos.z,
        vx: Math.cos(a) * r * 2.2 * power + dir.x * power * 2, vy: (1.5 + Math.random() * 2.6) * power,
        vz: Math.sin(a) * r * 2.2 * power + dir.z * power * 2, life: 0.6 + Math.random() * 0.7, age: 0 });
    }
  }
  update(dt) {
    const P = this.pts.geometry.attributes.position.array, A = this.pts.geometry.attributes.aA.array;
    this.p = this.p.filter(q => (q.age += dt) < q.life);
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i];
      if (!q) { P[i * 3 + 1] = -99; A[i] = 0; continue; }
      q.vy -= 16 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.y < 0) { q.y = 0; q.vy *= -0.2; }
      P[i * 3] = q.x; P[i * 3 + 1] = q.y; P[i * 3 + 2] = q.z; A[i] = (1 - q.age / q.life) * 0.8;
    }
    this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.aA.needsUpdate = true;
  }
}

// The score: a dozen pieces in the same hand (ElevenLabs music on fal). The voyage starts on one of them at random and
// drifts from one to the next in long crossfades; when night falls in the world, the night pieces take over.
const MUSIC = { day: ['music', 'music/day_harp', 'music/day_guitar', 'music/day_kalimba', 'music/day_cello', 'music/day_flute', 'music/day_handpan', 'music/dusk_synth'],
  night: ['music_night', 'music/night_vibes', 'music/night_piano', 'music/night_glass'] };

// The key of each piece (its tonic as a pitch class, 0 = C; its mode), measured on the recordings, and the pitch of the
// little bells at their own speed (Hz): the game's small notes (a letter typed, a piece of light caught) are tuned to the
// piece that is playing, on its five-note scale, so they sing with the music instead of over it.
const KEYS = { 'music': [0, 'maj'], 'music_night': [0, 'min'], 'music/day_cello': [0, 'min'], 'music/day_flute': [7, 'maj'], 'music/day_guitar': [9, 'maj'],
  'music/day_handpan': [0, 'maj'], 'music/day_harp': [2, 'maj'], 'music/day_kalimba': [4, 'maj'], 'music/dusk_synth': [9, 'min'],
  'music/night_glass': [2, 'maj'], 'music/night_piano': [2, 'maj'], 'music/night_vibes': [2, 'maj'] };
const PITCH = { bell: 592.7, chime_a: 1573.4, chime_b: 2800.2, chime_bank: 700.3 };

export class Audio {
  constructor() { this.ctx = null; this.buf = {}; this.loops = {}; this.ready = false; this.muted = false; }
  async init(base) {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 2.4;
    const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    this.master.connect(comp); comp.connect(this.ctx.destination); this.out = comp;
    // ?recaudio: tap the mix into a MediaRecorder so takes can be muxed with their real sound
    if (new URLSearchParams(location.search).has('recaudio')) {
      const dst = this.ctx.createMediaStreamDestination(); comp.connect(dst);
      const rec = new MediaRecorder(dst.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 160000 });
      const chunks = []; rec.ondataavailable = e => chunks.push(e.data); rec.start(250);
      window.__audioT0 = performance.now();
      window.__stopAudio = () => new Promise(r => { rec.onstop = async () => {
        const b = new Blob(chunks); const buf = new Uint8Array(await b.arrayBuffer()); let s = '';
        for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768));
        r(btoa(s)); }; rec.stop(); });
    }
    const names = ['water_loop', 'wind_loop', 'air_shimmer', 'takeoff', 'land_soft', 'land_hard', 'chime_a', 'chime_b', 'chime_bank', 'carve', 'bell'];
    this.base = base;
    await Promise.all(names.map(n => this.load(n, `${base}sfx/${n}.mp3`)));
    for (const [n, v] of [['water_loop', 0], ['wind_loop', 0.0], ['air_shimmer', 0.0]]) {
      if (!this.buf[n]) continue;
      const s = this.ctx.createBufferSource(); s.buffer = this.buf[n]; s.loop = true;
      const g = this.ctx.createGain(); g.gain.value = v;
      if (!n.startsWith('music')) {
        // soft, rounded water and wind: low-pass whose cutoff follows the speed
        const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 800; f.Q.value = 0.5;
        s.connect(f); f.connect(g); this.filters = this.filters || {}; this.filters[n] = f;
      } else s.connect(g);
      g.connect(this.master); s.start();
      this.loops[n] = g;
    }
    this.ready = true;
  }
  // night: 0 day .. 1 night in the current world; level: how loud the score is right now
  musicTick(dt, night, level) {
    if (!this.ready) return;
    const M = this.mus || (this.mus = { cur: null, mood: null, busy: false, last: null, cache: new Map(), bad: new Set() });
    const mood = M.mood === 'night' ? (night < 0.35 ? 'day' : 'night') : (night > 0.6 ? 'night' : 'day');
    if (M.cur) { M.cur.age += dt; M.cur.g.gain.setTargetAtTime(level, this.ctx.currentTime, 2.5); }
    // a new piece: at the start, when day turns to night (or back), and a little before the current one ends
    if (M.busy || (M.cur && !(mood !== M.mood && M.cur.age > 10) && M.cur.age < M.cur.dur - 12)) return;
    M.busy = true;
    const list = MUSIC[mood].filter(n => n !== M.last && !M.bad.has(n)), name = list[Math.floor(Math.random() * list.length)] || MUSIC[mood][0];
    this.loadMusic(name).then(buf => {
      M.busy = false; if (!buf) { M.bad.add(name); return; }
      const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true;
      const g = this.ctx.createGain(); g.gain.value = 0; s.connect(g); g.connect(this.master); s.start();
      const old = M.cur;   // the old piece fades under the new one (about ten seconds), then stops
      if (old) { old.g.gain.setTargetAtTime(0, this.ctx.currentTime, 3.2); setTimeout(() => { try { old.s.stop(); old.s.disconnect(); old.g.disconnect(); } catch {} }, 16000); }
      M.cur = { s, g, age: 0, dur: buf.duration, name }; M.mood = mood; M.last = name;
    });
  }
  async loadMusic(name) {
    const M = this.mus; if (M.cache.has(name)) return M.cache.get(name);
    try { const r = await fetch(`${this.base}${name}.mp3`); if (!r.ok) throw new Error(name);
      const b = await this.ctx.decodeAudioData(await r.arrayBuffer()); M.cache.clear(); M.cache.set(name, b); return b; } catch { return null; }
  }
  async load(n, url) {
    try { const r = await fetch(url); this.buf[n] = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { /* missing sound is not fatal */ }
  }
  play(n, vol = 1, rate = 1, lp = 0) {
    if (!this.ready || !this.buf[n]) return;
    const s = this.ctx.createBufferSource(); s.buffer = this.buf[n]; s.playbackRate.value = rate;
    const g = this.ctx.createGain(); g.gain.value = vol;
    if (lp) { const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; s.connect(f); f.connect(g); } else s.connect(g);
    g.connect(this.master); s.start();
  }
  // a small note in the key of the piece that is playing: deg = a step of its five-note scale (0 the tonic, 5 the
  // tonic above...), oct = octaves above or below the sample's own register
  note(n, vol = 0.1, deg = 0, oct = 0) {
    const k = KEYS[this.mus?.cur?.name], f0 = PITCH[n]; if (!k || !f0) return this.play(n, vol, Math.pow(2, oct));
    const pent = k[1] === 'min' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9], d = ((deg % 5) + 5) % 5;
    let f = 261.63 * Math.pow(2, (k[0] + pent[d]) / 12); const base = f0 * Math.pow(2, oct);
    while (f < base / Math.SQRT2) f *= 2; while (f > base * Math.SQRT2) f /= 2;
    this.play(n, vol, f / f0 * Math.pow(2, Math.floor(deg / 5)));
  }
  cutoff(n, hz) { if (this.ready && this.filters?.[n]) this.filters[n].frequency.setTargetAtTime(hz, this.ctx.currentTime, 0.3); }
  level(n, v, tc = 0.25) { if (this.ready && this.loops[n]) this.loops[n].gain.setTargetAtTime(v, this.ctx.currentTime, tc); }
  toggleMute() { if (!this.ready) return; this.muted = !this.muted; this.master.gain.setTargetAtTime(this.muted ? 0 : 2.4, this.ctx.currentTime, 0.1); }
}

// Thin threads of water peeling off both rails while she glides: each droplet is drawn as a short streak along its
// velocity (a fine line, not a dot), very translucent, so the board seems to slice the mirror.
export class Threads {
  constructor(scene) {
    this.N = 260; this.p = []; this.acc = 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.N * 6), 3));
    geo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(this.N * 2), 1));
    this.lines = new THREE.LineSegments(geo, new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color(0xfff4ea) } },
      vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ gl_FragColor = vec4(uC, vA);\n#include <colorspace_fragment>\n}',
      transparent: true, depthWrite: false,
    }));
    this.lines.frustumCulled = false; this.lines.layers.set(1);
    scene.add(this.lines);
  }
  // pos: board centre on the water; fwd/right: board frame; speed m/s; carve 0..1; turn -1..1 (which rail digs in)
  update(dt, on, pos, fwd, right, speed, carve, turn) {
    if (on && speed > 4) {
      this.acc += dt * (18 + speed * 1.1 + carve * 40);
      while (this.acc >= 1) {
        this.acc -= 1;
        if (this.p.length >= this.N) this.p.shift();
        const s = Math.random() < 0.5 + 0.35 * turn ? 1 : -1;            // the outer rail throws more in a carve
        const along = -0.1 - Math.random() * 0.7, out = 0.6 + Math.random() * 1.6 + carve * 1.5;
        this.p.push({ x: pos.x + right.x * s * 0.24 + fwd.x * along, y: 0.03, z: pos.z + right.z * s * 0.24 + fwd.z * along,
          vx: right.x * s * out - fwd.x * (0.5 + Math.random()), vy: 0.5 + Math.random() * 0.9 + carve * 0.6, vz: right.z * s * out - fwd.z * (0.5 + Math.random()),
          life: 0.35 + Math.random() * 0.45, age: 0 });
      }
    }
    const P = this.lines.geometry.attributes.position.array, A = this.lines.geometry.attributes.aA.array;
    this.p = this.p.filter(q => (q.age += dt) < q.life);
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i], o = i * 6;
      if (!q) { P[o + 1] = P[o + 4] = -99; A[i * 2] = A[i * 2 + 1] = 0; continue; }
      q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.y < 0) { q.y = 0; q.vy = 0; q.vx *= 0.5; q.vz *= 0.5; }
      const k = 0.07;                                                      // streak length = 70 ms of motion
      P[o] = q.x; P[o + 1] = q.y; P[o + 2] = q.z; P[o + 3] = q.x - q.vx * k; P[o + 4] = Math.max(0, q.y - q.vy * k); P[o + 5] = q.z - q.vz * k;
      const f = q.age / q.life, a = Math.sin(Math.PI * Math.min(1, f * 1.4)) * 0.34;
      A[i * 2] = a; A[i * 2 + 1] = 0;
    }
    this.lines.geometry.attributes.position.needsUpdate = true; this.lines.geometry.attributes.aA.needsUpdate = true;
  }
}
