// ============================================================================
// 85_audio — score and sound design for «Дракон тысячи вершин». Zero assets: the
// whole 90-second stereo mix is synthesised sample by sample (seeded, deterministic)
// in Web Workers built from this file's own source, then played from one AudioBuffer
// kept locked to the picture clock.
//
//   main thread: gather() samples the film (camera, both dragons, weather) at 100 Hz
//                -> automation lanes + events (T, shot starts, splashes)
//   workers:     8 stem groups in parallel — strings/bed, erhu+dizi, guzheng+pipa,
//                percussion, brass/sheng/shimmer (music bus) · ambience, dragons,
//                events (sfx bus) -> dry + reverb-send buses
//   master:      2 FDN reverbs (music hall, mountain valley) -> roar ducking ->
//                underwater muffle -> HP -> glue compressor -> loudness normalise
//                (BS.1770, -16 LUFS) -> look-ahead limiter (-1.2 dBFS).
//                Everything is circular: tails past 90 s fold into the opening.
// Music is written in beats inside sections whose ends are film events/cuts, so the
// tempo of each section stretches if the director moves a time in 02_film.js.
// K.audio = { unlock(), sync(t, playing, hardSeek), toggleMute(), ready (Promise), mix, info, state() }
// Capture mode (?shot) does nothing unless the URL also has ?audio.
// ============================================================================
const AR = 100;   // automation rate (Hz)
const audio = K.audio = { unlock() {}, sync() {}, toggleMute() {}, ready: null, mix: null, info: null };

// ---------------------------------------------------------------- automation from the film
function gather() {
  const film = K.film, V3 = THREE.Vector3, n = Math.ceil(K.DUR * AR) + 2, ch = {}, W = K.world, st = W.sites;
  const lanes = ['storm', 'wind', 'rain', 'dusk', 'lant', 'camY', 'lakeP', 'fallsD', 'monD', 'treeP', 'camSpeed'];
  for (const k of ['r', 'g']) for (const s of ['D', 'Pan', 'Vr', 'Roar', 'Breath', 'Under', 'BodyD', 'BodyPan', 'Sp', 'FlameD', 'Vis', 'Rel']) lanes.push(k + s);
  for (const nm of lanes) ch[nm] = new Float32Array(n);
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, sm = K.smooth;
  const camV = new V3(), fwd = new V3(), right = new V3(), rel = new V3(), UP = new V3(0, 1, 0), tmp = new V3(), prevCam = new V3(), q = new V3();
  const fallsA = new V3(st.falls.x, st.falls.y, st.falls.z), fallsB = new V3(st.falls.x - 3, 0, st.falls.z + 8);
  const mons = [new V3(st.summit.x, st.summit.y + 8, st.summit.z), new V3(st.mid.x, st.mid.y + 4, st.mid.z), new V3(st.gate.x, st.gate.y + 4, st.gate.z)];
  const trees = [[st.summit, 34], [st.mid, 30], [st.gate, 30], [st.shore, 26], [st.bridgeA, 20]].map(([s, r]) => [new V3(s.x, s.y, s.z), r]);
  const segD = (p, a, b) => { tmp.copy(b).sub(a); const L2 = tmp.lengthSq() || 1; let u = rel.copy(p).sub(a).dot(tmp) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u; return rel.copy(a).addScaledVector(tmp, u).distanceTo(p); };
  const cuts = film.cuts.slice(), shotT = {}; for (const s of film.shots) shotT[s[1]] = s[0];
  const T = {}; for (const k in film.T) T[k] = film.T[k];
  const spl = film.splashes.map(s => ({ t0: s.t0, size: s.size, x: s.x, z: s.z, d: 100, pan: 0 }));
  const pts = { impact: { p: film.P.impact, t: T.impact }, ring: { p: film.P.ring, t: T.clash0 }, window: { p: null, t: T.window } }, PT = {};
  let C = null;
  const panOf = (p, d) => clamp(rel.copy(p).sub(C.pos).dot(right) / Math.max(1, d) * 1.2, -1, 1);
  for (let i = 0; i < n; i++) {
    const t = Math.min(K.DUR - 1e-3, i / AR), F = film.frame(t), E = K.env; C = F.cam;
    fwd.copy(C.tgt).sub(C.pos).normalize(); right.crossVectors(fwd, UP).normalize();
    ch.storm[i] = E.storm; ch.wind[i] = E.wind; ch.rain[i] = E.rain; ch.dusk[i] = E.dusk; ch.lant[i] = E.lanterns || 0;
    const y = C.pos.y; ch.camY[i] = y;
    const rh = Math.hypot((C.pos.x + 14) * .85, C.pos.z - 96);
    ch.lakeP[i] = (1 - sm(110, 280, rh)) * 10 / (10 + Math.max(0, y));
    ch.fallsD[i] = segD(C.pos, fallsA, fallsB);
    let md = 1e9; for (const m of mons) md = Math.min(md, m.distanceTo(C.pos)); ch.monD[i] = md;
    let tp = 0; for (const [p, r] of trees) tp = Math.max(tp, r / (r + Math.max(0, p.distanceTo(C.pos) - r))); ch.treeP[i] = tp;
    const cut = i > 0 && cuts.some(c => c > (i - 1) / AR && c <= t + 1e-6);
    if (i && !cut) camV.copy(C.pos).sub(prevCam).multiplyScalar(AR); else if (!i) camV.set(0, 0, 0);
    ch.camSpeed[i] = Math.min(150, camV.length()); prevCam.copy(C.pos);
    for (const [S, k, pos] of [[F.dragon, 'r', film.dragonPos], [F.rival, 'g', film.rivalPos]]) {
      const d = Math.max(1, S.p.distanceTo(C.pos));
      ch[k + 'D'][i] = d; ch[k + 'Pan'][i] = panOf(S.p, d); ch[k + 'Roar'][i] = S.roar; ch[k + 'Breath'][i] = S.breath; ch[k + 'Under'][i] = S.p.y < -1.5 ? 1 : 0;
      ch[k + 'Sp'][i] = S.speed; ch[k + 'Rel'][i] = Math.min(200, tmp.copy(S.vel).sub(camV).length()); ch[k + 'Vis'][i] = S.vis ? 1 : 0;
      ch[k + 'FlameD'][i] = S.breath > .01 ? Math.max(2, segD(C.pos, S.p, S.aim)) : 1e4;
      // the body trails the head along the path: nearest body point to the camera
      let bd = d, bp = ch[k + 'Pan'][i];
      for (let tau = .15; tau <= 3.01; tau += .15) { pos(t - tau, q); const dd = q.distanceTo(C.pos); if (dd < bd) { bd = dd; bp = panOf(q, dd); } }
      ch[k + 'BodyD'][i] = Math.max(1, bd); ch[k + 'BodyPan'][i] = bp;
    }
    for (const s of spl) if (Math.abs(t - s.t0) < .5 / AR) { q.set(s.x, 0, s.z); s.d = Math.max(3, q.distanceTo(C.pos)); s.pan = panOf(q, s.d); }
    for (const k in pts) { const P = pts[k]; if (Math.abs(t - P.t) < .5 / AR) { const p = P.p || F.dragon.p; const d = Math.max(3, p.distanceTo(C.pos)); PT[k] = { d, pan: panOf(p, d) }; } }
  }
  // radial velocity (m/s, + = receding), never across a cut
  for (const k of ['r', 'g']) {
    const D = ch[k + 'D'], V = ch[k + 'Vr'];
    for (let i = 1; i < n - 1; i++) { const t0 = (i - 1) / AR, t1 = (i + 1) / AR; const v = (D[i + 1] - D[i - 1]) * AR / 2, cut = cuts.some(c => c > t0 && c <= t1) || Math.abs(v) > 250; V[i] = cut ? V[i - 1] : v; }
    for (let i = 1; i < n; i++) V[i] = V[i - 1] + (V[i] - V[i - 1]) * .35;
  }
  // the fly-over at the key shot: the head's closest pass after the roar, the body sweeping overhead just after it
  { let best = 1e9; T.fly = T.key + 1.5; for (let i = Math.round(T.key * AR); i < Math.round((shotT.chase - .05) * AR); i++) if (ch.rD[i] < best) { best = ch.rD[i]; T.fly = i / AR; } T.fly = Math.min(shotT.chase - .6, T.fly + .45); }
  return { aut: ch, ev: { T, cuts, shotT, spl, PT, AR } };
}
// ============================================================================
// DSP — runs inside the workers (and as a main-thread fallback). Self-contained.
// ============================================================================
function DSP() {
  'use strict';
  const SRATE = 44100, DUR = 90, N = SRATE * DUR, TAU = Math.PI * 2, BL = 32;
  let AUT = null, EV = null, AR = 100, T = null;
  const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const pulse = (t, a, b, fi, fo) => smooth(a, a + fi, t) * (1 - smooth(b - fo, b, t));
  const curve = keys => t => { const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++; return lerp(keys[i][1], keys[i + 1][1], smooth(keys[i][0], keys[i + 1][0], t)); };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const dB = x => Math.pow(10, x / 20);
  const hash1 = (i, s) => { let n = Math.imul(i | 0, 374761393) + Math.imul(s | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i, s), hash1(i + 1, s), u); };
  function rng(seed) { let s = (Math.imul(seed | 0, 747796405) + 2891336453) | 0; if (!s) s = 1; return () => { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
  class Noise { constructor(seed) { this.s = (Math.imul(seed | 0, 1664525) + 1013904223) | 0 || 7; } w() { let s = this.s; s ^= s << 13; s ^= s >> 17; s ^= s << 5; this.s = s; return s * 4.656612873077393e-10; } }
  // TPT state-variable filter (Zavalishin). lp / bp (bpn = unity-peak) / hp
  class SVF {
    constructor() { this.ic1 = 0; this.ic2 = 0; this.lp = 0; this.bp = 0; this.hp = 0; this.set(1000, .707); }
    set(fc, q) { if (fc > SRATE * .46) fc = SRATE * .46; else if (fc < 8) fc = 8; const g = Math.tan(Math.PI * fc / SRATE); this.k = 1 / q; this.a1 = 1 / (1 + g * (g + this.k)); this.a2 = g * this.a1; this.a3 = g * this.a2; }
    run(x) { const v3 = x - this.ic2, v1 = this.a1 * this.ic1 + this.a2 * v3, v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3; this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2; this.bp = v1; this.lp = v2; this.hp = x - this.k * v1 - v2; return v2; }
  }
  const pan2 = p => { p = clamp(p, -1, 1); return [Math.cos((p + 1) * Math.PI / 4), Math.sin((p + 1) * Math.PI / 4)]; };
  // automation lane lookup (linear)
  function au(name, t) { const a = AUT[name], x = t * AR; if (x <= 0) return a[0]; const i = x | 0; if (i >= a.length - 1) return a[a.length - 1]; const f = x - i; return a[i] + (a[i + 1] - a[i]) * f; }
  const prox = (d, ref) => ref / (ref + d);
  // segments where a lane is above thr: [[t0, t1], ...]
  function segs(name, thr) { const a = AUT[name], out = []; let s = -1; for (let i = 0; i < a.length; i++) { const on = a[i] > thr; if (on && s < 0) s = i; if (!on && s >= 0) { out.push([s / AR, i / AR]); s = -1; } } if (s >= 0) out.push([s / AR, a.length / AR]); return out; }

  // ---------------------------------------------------------------- section buffers
  class Buf {
    constructor(t0, t1) { this.t0 = t0; this.i0 = Math.round(t0 * SRATE); this.n = Math.max(1, Math.ceil((t1 - t0) * SRATE)); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); }
    idx(t) { return Math.round(t * SRATE) - this.i0; }
    tm(k) { return (this.i0 + k) / SRATE; }
  }
  // add a Buf into an output bus (dry + reverb send), folding time circularly into [0, DUR)
  let KEEP = false, TAGS = {}, MUSIC = false;
  function mixTo(out, B, gd, gs, tag) {
    if (KEEP && tag) { const X = TAGS[tag] || (TAGS[tag] = new Float32Array(N)); let j = ((B.i0 % N) + N) % N; for (let k = 0; k < B.n; k++) { X[j] += (B.L[k] + B.R[k]) * .5 * gd; if (++j >= N) j = 0; } }
    const L = B.L, R = B.R, n = B.n, DL = out.D[0], DR = out.D[1], SL = out.S[0], SR = out.S[1];
    // music fades out with the picture: nothing it plays past the end may fold back into the opening
    if (MUSIC) { const kf = Math.max(0, Math.round((T.end - 1) * SRATE) - B.i0); for (let k = kf; k < n; k++) { const g = 1 - smooth(T.end - 1, T.end - .05, (B.i0 + k) / SRATE); L[k] *= g; R[k] *= g; } }
    let j = ((B.i0 % N) + N) % N;
    for (let k = 0; k < n; k++) { const l = L[k], r = R[k]; DL[j] += l * gd; DR[j] += r * gd; if (gs) { SL[j] += l * gs; SR[j] += r * gs; } if (++j >= N) j = 0; }
  }
  // in-place SVF over a Buf: out = cl*lp + cb*bpn + ch*hp ; fc / q may be functions of t
  const LP = [1, 0, 0], BP = [0, 1, 0], HP = [0, 0, 1];
  function filt(B, mode, fc, q) {
    const cl = mode[0], cb = mode[1], chh = mode[2], ff = typeof fc === 'function', qf = typeof q === 'function';
    for (const X of [B.L, B.R]) {
      const f = new SVF(); if (!ff && !qf) f.set(fc, q);
      for (let k = 0; k < B.n; k += BL) {
        if (ff || qf) { const t = B.tm(k); f.set(ff ? fc(t) : fc, qf ? q(t) : q); }
        const kk = Math.min(B.n, k + BL), kn = f.k * cb;
        for (let j = k; j < kk; j++) { f.run(X[j]); X[j] = cl * f.lp + kn * f.bp + chh * f.hp; }
      }
    }
  }
  function gainBuf(B, fn) { for (let k = 0; k < B.n; k += BL) { const g0 = fn(B.tm(k)), g1 = fn(B.tm(k + BL)), kk = Math.min(B.n, k + BL); for (let j = k; j < kk; j++) { const g = g0 + (g1 - g0) * (j - k) / BL; B.L[j] *= g; B.R[j] *= g; } } }
  // note envelope: sine-eased attack, optional exponential decay, squared release
  function env(tt, dur, att, rel, dec) {
    if (tt < 0) return 0; let a = tt < att ? Math.sin(tt / att * Math.PI / 2) : 1; a *= a;
    if (dec) a *= Math.exp(-tt / dec);
    if (tt > dur) { const u = (tt - dur) / rel; if (u >= 1) return 0; a *= (1 - u) * (1 - u); }
    return a;
  }

  // ---------------------------------------------------------------- oscillators
  // one band-limited (polyBLEP) saw voice, control at block rate: vibrato, drift, glide fn
  function sawVoice(B, t0, dur, f, o, seed) {
    const att = o.att ?? .05, rel = o.rel ?? .3, dec = o.dec || 0;
    const k0 = Math.max(0, B.idx(t0)), k1 = Math.min(B.n, B.idx(t0 + dur + rel)); if (k1 <= k0) return;
    const [gl0, gr0] = pan2(o.pan || 0), g = o.gain ?? 1, gl = gl0 * g, gr = gr0 * g;
    const r = rng(seed); let ph = r(); const vibR = (o.vibR || 5) * (.85 + .3 * r()), vibD = (o.vibD || 0) / 1200 * Math.LN2, vibP = r() * TAU, drift = o.drift || 0, ds = seed * 7 + 3, fm = o.fm;
    const L = B.L, R = B.R;
    for (let k = k0; k < k1; k += BL) {
      const t = B.tm(k), tt = t - t0, e0 = env(tt, dur, att, rel, dec), e1 = env(tt + BL / SRATE, dur, att, rel, dec);
      let ff = f * (1 + vibD * Math.sin(TAU * vibR * tt + vibP) * sat(tt / .5)) * (1 + drift * (vn(t * .8, ds) - .5));
      if (fm) ff *= fm(t);
      const inc = ff / SRATE, kk = Math.min(k + BL, k1), de = (e1 - e0) / BL; let e = e0;
      for (let j = k; j < kk; j++) {
        ph += inc; if (ph >= 1) ph -= 1;
        let v = 2 * ph - 1;
        if (ph < inc) { const x = ph / inc; v -= x + x - x * x - 1; } else if (ph > 1 - inc) { const x = (ph - 1) / inc; v -= x * x + x + x + 1; }
        v *= e; e += de; L[j] += v * gl; R[j] += v * gr;
      }
    }
  }
  // detuned ensemble of saws on one pitch
  function sawEns(B, t0, dur, f, o) {
    const nv = o.nv || 3, det = o.det ?? 10, sp = o.spread ?? .6, g = (o.gain ?? 1) / Math.sqrt(nv);
    for (let v = 0; v < nv; v++) {
      const u = nv > 1 ? v / (nv - 1) * 2 - 1 : 0, rr = hash1(v, o.seed || 1) - .5;
      sawVoice(B, t0 + Math.abs(rr) * (o.stagger || 0), dur, f * Math.pow(2, (u * det + rr * det * .4) / 1200), Object.assign({}, o, { gain: g, pan: clamp((o.pan || 0) + u * sp, -1, 1) }), (o.seed || 1) * 31 + v);
    }
  }
  // sine with optional FM (bells / glass): carrier f, modulator f*ratio, index decays
  function fmNote(B, t0, dur, f, o) {
    const k0 = Math.max(0, B.idx(t0)), k1 = Math.min(B.n, B.idx(t0 + dur)); if (k1 <= k0) return;
    const [gl0, gr0] = pan2(o.pan || 0), g = o.gain ?? 1, gl = gl0 * g, gr = gr0 * g, ratio = o.ratio || 2, I0 = o.index ?? 1, Id = o.idec || .4, dec = o.dec || 1, att = o.att || .004;
    let pc = 0, pm = 0; const ic = f / SRATE, im = f * ratio / SRATE, L = B.L, R = B.R;
    const beat = o.beat || 0; let pb = 0; const ib = (f + beat) / SRATE;
    for (let k = k0; k < k1; k++) {
      const tt = (k - k0) / SRATE; pc += ic; pm += im; pb += ib;
      const I = I0 * Math.exp(-tt / Id), e = sat(tt / att) * Math.exp(-tt / dec) * sat((dur - tt) / .05);
      let v = Math.sin(TAU * pc + I * Math.sin(TAU * pm)); if (beat) v = .6 * v + .4 * Math.sin(TAU * pb);
      v *= e; L[k] += v * gl; R[k] += v * gr;
    }
  }
  // mono line (legato with glides) -> control arrays per block, then ensemble saws + sine, filter follows loudness
  function line(B, notes, o) {
    const nb = Math.ceil(B.n / BL) + 2, Fq = new Float32Array(nb), Am = new Float32Array(nb), glide = o.glide ?? .08, att = o.att ?? .12, rel = o.rel ?? .45;
    let ni = 0;
    for (let b = 0; b < nb; b++) {
      const t = B.tm(b * BL);
      while (ni < notes.length - 1 && t >= notes[ni + 1][0]) ni++;
      const n = notes[ni], ts = n[0], te = n[0] + n[2]; let f = mtof(n[1]), a = 0;
      if (t >= ts) {
        const tt = t - ts, prev = ni > 0 ? notes[ni - 1] : null, leg = prev && ts - (prev[0] + prev[2]) < .06;
        if (leg && tt < glide) { const u = tt / glide, s = u * u * (3 - 2 * u); f = mtof(prev[1]) * Math.pow(mtof(n[1]) / mtof(prev[1]), s); }
        a = leg ? 1 - .22 * Math.sin(Math.PI * sat(tt / (glide * 2.2))) : Math.pow(Math.sin(Math.PI / 2 * sat(tt / att)), 2);
        const next = notes[ni + 1], nextLeg = next && next[0] - te < .06;
        if (!nextLeg && t > te) { const u = (t - te) / rel; a *= u >= 1 ? 0 : (1 - u) * (1 - u); }
        // swell inside long notes (horn bloom)
        a *= (n[3] ?? 1) * (1 + (o.bloom || 0) * smooth(0, Math.max(.3, n[2]), tt));
      }
      Fq[b] = f; Am[b] = a;
    }
    const nv = o.nv || 3, det = o.det ?? 6, g = (o.gain ?? 1) / Math.sqrt(nv + 1), vibD = (o.vibD || 0) / 1200 * Math.LN2, vibR = o.vibR || 5;
    const tmpL = new Float32Array(B.n), tmpR = new Float32Array(B.n);
    for (let v = 0; v <= nv; v++) {
      const sine = v === nv, u = nv > 1 ? (v / (nv - 1)) * 2 - 1 : 0, dm = sine ? 1 : Math.pow(2, u * det / 1200), [gl, gr] = pan2(sine ? (o.pan || 0) : (o.pan || 0) + u * (o.spread ?? .4));
      let ph = hash1(v, 99), na = 0; const r = rng(v + 5), vp = r() * TAU, vr = vibR * (.9 + .2 * r()), sg = sine ? (o.sine ?? .8) : 1;
      for (let b = 0; b < nb - 1; b++) {
        const k = b * BL; if (k >= B.n) break; const a0 = Am[b], a1 = Am[b + 1]; if (a0 === 0 && a1 === 0) { na = 0; continue; }
        na += BL / SRATE; const t = B.tm(k);
        const inc = Fq[b] * dm * (1 + vibD * Math.sin(TAU * vr * t + vp) * sat(na / .6)) / SRATE, kk = Math.min(B.n, k + BL);
        for (let j = k; j < kk; j++) {
          const a = a0 + (a1 - a0) * (j - k) / BL; ph += inc; if (ph >= 1) ph -= 1;
          let s;
          if (sine) s = Math.sin(TAU * ph) * sg;
          else { s = 2 * ph - 1; if (ph < inc) { const x = ph / inc; s -= x + x - x * x - 1; } else if (ph > 1 - inc) { const x = (ph - 1) / inc; s -= x * x + x + x + 1; } }
          s *= a * g; tmpL[j] += s * gl; tmpR[j] += s * gr;
        }
      }
    }
    // loudness-following low-pass (brass: brighter when louder) + body formant
    const cut = o.cut || (a => 400 + 2500 * a * a), fq = o.q ?? .9, form = o.formant || 0, ff = o.formF || 900;
    for (const [X, Y] of [[tmpL, B.L], [tmpR, B.R]]) {
      const f = new SVF(), f2 = new SVF(); f2.set(ff, 1.6);
      for (let b = 0; b < nb - 1; b++) {
        const k = b * BL; if (k >= B.n) break; f.set(cut(Am[b], B.tm(k)), fq); const kk = Math.min(B.n, k + BL);
        for (let j = k; j < kk; j++) { const y = f.run(X[j]); f2.run(y); Y[j] += y + form * f2.k * f2.bp; }
      }
    }
    return Am;
  }
  // formant filter bank over a Buf (choir / voice). vowel(t) -> [[f, amp] x4]
  const VOW = { a: [[780, 1], [1180, .55], [2800, .22], [3600, .1]], o: [[470, 1], [820, .45], [2800, .12], [3500, .05]], u: [[330, 1], [720, .22], [2500, .06], [3400, .03]],
    i: [[290, 1], [2150, .38], [2950, .25], [3800, .1]], e: [[420, 1], [1750, .4], [2600, .2], [3300, .1]] };
  function formants(B, vowel, shift = 1) {
    for (const X of [B.L, B.R]) {
      const fs = [new SVF(), new SVF(), new SVF(), new SVF()]; let amps = [1, 1, 1, 1];
      for (let k = 0; k < B.n; k += BL) {
        const V = vowel(B.tm(k));
        for (let i = 0; i < 4; i++) { const f = V[i][0] * shift; fs[i].set(f, f / (55 + f * .07)); amps[i] = V[i][1]; }
        const kk = Math.min(B.n, k + BL), g0 = amps[0] * fs[0].k, g1 = amps[1] * fs[1].k, g2 = amps[2] * fs[2].k, g3 = amps[3] * fs[3].k;
        for (let j = k; j < kk; j++) { const x = X[j]; fs[0].run(x); fs[1].run(x); fs[2].run(x); fs[3].run(x); X[j] = g0 * fs[0].bp + g1 * fs[1].bp + g2 * fs[2].bp + g3 * fs[3].bp; }
      }
    }
  }
  const vowelMix = (a, b, u) => a.map((p, i) => [p[0] * Math.pow(b[i][0] / p[0], u), lerp(p[1], b[i][1], u)]);
  // vowel automation from a list [[t0, t1, vowel], ...] (crossfades .8 s)
  function vowelTrack(list) {
    return t => { let cur = list[0], i = 0; for (let k = 0; k < list.length; k++) if (t >= list[k][0] - .4) { cur = list[k]; i = k; } const prev = list[Math.max(0, i - 1)]; const u = smooth(cur[0] - .4, cur[0] + .4, t); return vowelMix(VOW[prev[2]], VOW[cur[2]], u); };
  }

  // ---------------------------------------------------------------- percussion / impulses
  // membrane drum: pitch-dropping fundamental + fixed inharmonic modes + stick/skin noise
  function drum(B, t, o) {
    const k0 = B.idx(t), len = Math.ceil((o.len || 1.2) * SRATE); if (k0 >= B.n || k0 + len < 0) return;
    const [gl0, gr0] = pan2(o.pan || 0), g = o.g ?? 1, gl = gl0 * g, gr = gr0 * g, ns = new Noise(o.seed || 1), bp = new SVF(), lp = new SVF();
    bp.set(o.nf || 1400, o.nq || 1.1); lp.set(o.bf || 260, .8);
    const f0 = o.f, pd = o.pitch ?? .7, pr = o.pr || 22, d0 = Math.exp(-1 / ((o.dec || .5) * SRATE));
    const md = o.modes || [[1.59, .45, .25], [2.14, .3, .16], [2.65, .2, .11], [3.16, .12, .08]];
    const mc = [], ms = [], mr = [], mx = [], my = [];
    for (const m of md) { const w = TAU * f0 * m[0] / SRATE; mc.push(Math.cos(w)); ms.push(Math.sin(w)); mr.push(Math.exp(-1 / (m[2] * (o.dec || .5) / .5 * SRATE))); mx.push(0); my.push(m[1]); }
    let ph = 0, e0 = 1, en = 1; const dn = Math.exp(-1 / ((o.ndec || .025) * SRATE)), sk = o.skin ?? .5, st = o.stick ?? .35;
    const L = B.L, R = B.R;
    for (let j = 0; j < len; j++) {
      const k = k0 + j, tt = j / SRATE;
      ph += f0 * (1 + pd * Math.exp(-tt * pr)) / SRATE; e0 *= d0; en *= dn;
      let y = Math.sin(TAU * ph) * e0 * Math.min(1, j / 40);
      for (let m = 0; m < mc.length; m++) { const x = mx[m], yy = my[m], nx = (x * mc[m] - yy * ms[m]) * mr[m], ny = (x * ms[m] + yy * mc[m]) * mr[m]; mx[m] = nx; my[m] = ny; y += nx * Math.min(1, j / 60); }
      const w = ns.w() * en; bp.run(w); lp.run(ns.w() * Math.exp(-tt * 9));
      y += bp.bp * bp.k * st + lp.lp * sk * 2.5;
      if (k >= 0 && k < B.n) { L[k] += y * gl; R[k] += y * gr; }
    }
  }
  // sine thump with exponential pitch glide f0 -> f1
  function thump(B, t, f0, f1, dur, g, pan, ptc = .08, att = .004) {
    const k0 = B.idx(t), len = Math.ceil(dur * SRATE), [gl, gr] = pan2(pan || 0); let ph = 0;
    for (let j = 0; j < len; j++) { const k = k0 + j, tt = j / SRATE; ph += (f1 + (f0 - f1) * Math.exp(-tt / ptc)) / SRATE; const e = sat(tt / att) * Math.pow(1 - tt / dur, 2) * Math.exp(-tt / (dur * .35)); const y = Math.sin(TAU * ph) * e * g; if (k >= 0 && k < B.n) { B.L[k] += y * gl; B.R[k] += y * gr; } }
  }
  // filtered noise event with exponential cutoff sweep
  function nburst(B, t, dur, o) {
    const k0 = B.idx(t), len = Math.ceil(dur * SRATE), [gl0, gr0] = pan2(o.pan || 0), g = o.g ?? 1, gl = gl0 * g, gr = gr0 * g;
    const ns = new Noise(o.seed || 3), f = new SVF(), f0 = o.f0 || 1000, f1 = o.f1 ?? f0, q = o.q ?? .8, att = o.att ?? .005, dec = o.dec ?? dur * .3, mode = o.mode || LP, shape = o.shape;
    for (let j = 0; j < len; j += BL) {
      const tt = j / SRATE, u = tt / dur; f.set(f0 * Math.pow(f1 / f0, u), q);
      const kk = Math.min(len, j + BL), kn = f.k * mode[1];
      for (let i = j; i < kk; i++) {
        const t2 = i / SRATE, e = shape ? shape(t2 / dur) : sat(t2 / att) * Math.exp(-t2 / dec) * sat((dur - t2) / (dur * .15 + 1e-4));
        f.run(ns.w()); const y = (mode[0] * f.lp + kn * f.bp + mode[2] * f.hp) * e;
        const k = k0 + i; if (k >= 0 && k < B.n) { B.L[k] += y * gl; B.R[k] += y * gr; }
      }
    }
  }
  // poisson crackle stream: tiny decaying noise grains through a band-pass, rate(t) grains/s, amp(t)
  function crackle(B, t0, t1, rate, amp, o) {
    const k0 = Math.max(0, B.idx(t0)), k1 = Math.min(B.n, B.idx(t1)), ns = new Noise(o.seed || 5), r = rng(o.seed || 5), bp = new SVF(), hp = new SVF(); bp.set(o.f || 2500, o.q || 1.4); hp.set(o.hp || 500, .7);
    let ce = 0, cd = .9, pp = 0, rr = 0, aa = 0; const width = o.width ?? .8;
    for (let k = k0; k < k1; k += BL) {
      const t = B.tm(k); rr = rate(t) / SRATE; aa = amp(t); if (o.fmod) bp.set(o.fmod(t), o.q || 1.4);
      const kk = Math.min(k1, k + BL);
      for (let j = k; j < kk; j++) {
        if (r() < rr) { const x = r(); ce = aa * (.15 + .85 * x * x * x) * (r() < .08 ? 2.5 : 1); cd = Math.exp(-1 / ((.0006 + .003 * r()) * SRATE)); pp = (r() * 2 - 1) * width; }
        ce *= cd; hp.run(ns.w() * ce); const h = hp.hp; bp.run(h); const out = bp.bp * bp.k * .7 + h * .5;
        const gl = .7071 * (1 - pp), gr = .7071 * (1 + pp); B.L[j] += out * gl; B.R[j] += out * gr;
      }
    }
  }
  // resonant ringing modes excited by an impulse (ice cracks, glass)
  function ring(B, t, freqs, decs, amps, g, pan) {
    const k0 = B.idx(t), [gl, gr] = pan2(pan || 0); let mx = Math.max(...decs);
    const len = Math.ceil(mx * 5 * SRATE);
    for (let m = 0; m < freqs.length; m++) {
      const w = TAU * freqs[m] / SRATE, c = Math.cos(w), s = Math.sin(w), r = Math.exp(-1 / (decs[m] * SRATE)); let x = 0, y = amps[m] * g;
      for (let j = 0; j < len; j++) { const nx = (x * c - y * s) * r, ny = (x * s + y * c) * r; x = nx; y = ny; const k = k0 + j; if (k >= 0 && k < B.n) { B.L[k] += x * gl; B.R[k] += x * gr; } if (Math.abs(y) + Math.abs(x) < 1e-6) break; }
    }
  }

  // ============================================================================
  // INSTRUMENTS
  // ============================================================================
  const sawB = (p, inc) => { let v = 2 * p - 1; if (p < inc) { const x = p / inc; v -= x + x - x * x - 1; } else if (p > 1 - inc) { const x = (p - 1) / inc; v -= x * x + x + x + 1; } return v; };
  const PENT = [0, 2, 4, 7, 9];     // D gong mode: D E F# A B
  const isPent = m => PENT.includes(((m - 62) % 12 + 12) % 12);

  // Karplus–Strong string (guzheng / pipa). o: g, pan, dec (T60), bright 0..1, pos (pluck point), bend(tt) -> semitones,
  // strokes [[tt, amp]] (re-plucks of the same string: pipa tremolo), stop (damp after), body resonance
  function pluck(B, t, f, o) {
    const k0 = B.idx(t); if (k0 >= B.n) return;
    const dec = o.dec || 3, len = Math.min(o.len || dec * 1.15, 9), nS = Math.ceil(len * SRATE); if (k0 + nS <= 0) return;
    const M = 8192, mask = M - 1, buf = new Float32Array(M), ns = new Noise(o.seed || 1);
    const [gl0, gr0] = pan2(o.pan || 0), g = o.g ?? 1, gl = gl0 * g, gr = gr0 * g;
    const br = o.bright ?? .6, d = .5 - .42 * br, gp = Math.pow(10, -3 / (dec * f)), bend = o.bend, stop = o.stop ?? 1e9;
    let L = SRATE / f - d; const exN = Math.max(2, Math.round(SRATE / f));
    const ex = new Float32Array(exN), lpk = .15 + .8 * br; let s1 = 0, m = 0;
    for (let i = 0; i < exN; i++) { s1 += lpk * (ns.w() - s1); ex[i] = s1; m += s1; }
    m /= exN; const pp = Math.max(1, Math.round(exN * (o.pos ?? .13))), ex2 = new Float32Array(exN);
    for (let i = 0; i < exN; i++) ex2[i] = (ex[i] - m) - (i >= pp ? ex[i - pp] - m : 0);
    const strokes = o.strokes || [[0, 1]]; let si = 0, sStart = -1, sAmp = 0;
    const body = new SVF(); body.set(o.bodyF || 240, 1.3); const bodyG = o.body ?? .35;
    let w = 0, zp = 0, peak = 0; const BL_ = B.L, BR_ = B.R;
    for (let j = 0; j < nS; j++) {
      const tt = j / SRATE;
      if (bend && !(j & 31)) L = SRATE / (f * Math.pow(2, bend(tt) / 12)) - d;
      while (si < strokes.length && tt >= strokes[si][0]) { sStart = j; sAmp = strokes[si][1]; si++; }
      const x = sStart >= 0 && j - sStart < exN ? ex2[j - sStart] * sAmp : 0;
      const rp = w - L, i0 = Math.floor(rp), fr = rp - i0, z = buf[i0 & mask] * (1 - fr) + buf[(i0 + 1) & mask] * fr;
      const v = (1 - d) * z + d * zp; zp = z;
      const y = x + (tt < stop ? gp : .93) * v; buf[w & mask] = y; w++;
      body.run(y); let o2 = y + body.bp * body.k * bodyG;
      if (nS - j < 2205) o2 *= (nS - j) / 2205;
      const k = k0 + j; if (k >= 0 && k < B.n) { BL_[k] += o2 * gl; BR_[k] += o2 * gr; }
      const a = y < 0 ? -y : y; if (a > peak) peak = a;
      if (!(j & 1023)) { if (tt > .25 && si >= strokes.length && peak < 1.5e-4) break; peak = 0; }
    }
  }
  const zheng = (B, t, m, g, o = {}) => pluck(B, t, mtof(m), Object.assign({ g: g * .55, dec: 1.8 + 2.6 * clamp((76 - m) / 26, 0, 1), bright: .74, pos: .11, bodyF: 260, body: .3,
    pan: clamp((m - 68) / 28, -.6, .6), seed: ((t * 1000) | 0) ^ (m * 31) }, o));
  const pressBend = (semi, at, dur = .14) => tt => semi * smooth(at, at + dur, tt);
  const rouVib = (depth = .22, at = .35) => tt => depth * Math.sin(TAU * 5.2 * tt) * sat((tt - at) / .3);
  // pipa: bright short string, tremolo (lunzhi) = many strokes on one string
  function pipa(B, t0, dur, m, g, o = {}) {
    const rate = o.rate || 15, st = [], r = rng((t0 * 977 | 0) + m);
    if (o.single) st.push([0, 1]); else for (let tt = 0; tt < dur - .02; tt += (1 / rate) * (.9 + .2 * r())) st.push([tt, (.62 + .38 * r()) * (tt === 0 ? 1.25 : 1) * (o.cres ? lerp(o.cres[0], o.cres[1], tt / dur) : 1)]);
    pluck(B, t0, mtof(m), { g: g * .42, dec: o.dec || 1.3, bright: .88, pos: .085, bodyF: 540, body: .55, strokes: st, stop: dur + .04, len: dur + .5, pan: o.pan ?? 0, seed: (t0 * 1000 | 0) + m * 7 });
  }
  // guzheng glissando sweep over the pentatonic strings
  function gliss(B, t, m0, m1, dur, g, o = {}) {
    const lo = Math.min(m0, m1), hi = Math.max(m0, m1), ns = []; for (let m = lo; m <= hi; m++) if (isPent(m)) ns.push(m);
    if (m1 < m0) ns.reverse(); const n = ns.length;
    ns.forEach((m, i) => { const u = i / Math.max(1, n - 1); zheng(B, t + dur * (o.acc ? Math.pow(u, o.acc) : u), m, g * (o.shape ? o.shape(u) : .5 + .5 * u), { dec: o.dec || 1.5, pan: lerp(-.55, .55, (m - lo) / Math.max(1, hi - lo)) }); });
  }

  // expressive monophonic lead -> per-block pitch / amplitude lanes. notes: [t, midi, dur, vel, {scoop, grace, trill, fall, gl, vib}]
  function leadCtl(B, notes, o) {
    const nb = Math.ceil(B.n / BL) + 2, Fq = new Float32Array(nb), Am = new Float32Array(nb);
    const att = o.att ?? .08, rel = o.rel ?? .25, glide = o.glide ?? .1, vD = (o.vibD || 0) / 1200 * Math.LN2, vR = o.vibR || 5.5, vDel = o.vibDel ?? .22;
    let ni = 0, vph = 0;
    for (let b = 0; b < nb; b++) {
      const t = B.tm(b * BL);
      while (ni < notes.length - 1 && t >= notes[ni + 1][0]) ni++;
      const n = notes[ni], ts = n[0], te = ts + n[2], fl = n[4] || {};
      let f = mtof(n[1]), a = 0;
      if (t >= ts) {
        const tt = t - ts, prev = ni > 0 ? notes[ni - 1] : null, leg = prev && ts - (prev[0] + prev[2]) < .05;
        if (leg) { const iv = Math.abs(n[1] - prev[1]), gT = glide * (iv >= 3 ? 1.5 : .55) * (fl.gl || 1); if (tt < gT) { const u = tt / gT, s = u * u * (3 - 2 * u); f = mtof(prev[1] + (n[1] - prev[1]) * s); } }
        const sc = fl.scoop ?? (!leg ? o.scoop || 0 : 0); if (sc) f *= Math.pow(2, -sc / 12 * (1 - smooth(0, o.scoopT || .12, tt)));
        if (fl.grace) { if (tt < .05) f = mtof(n[1] + fl.grace); else if (tt < .075) f = mtof(n[1] + fl.grace * (1 - (tt - .05) / .025)); }
        if (fl.trill && tt > .15 && tt < n[2] - .1) f *= Math.pow(2, (Math.sin(TAU * 10.5 * tt) > 0 ? fl.trill : 0) / 12);
        if (fl.fall && t > te - .22) f *= Math.pow(2, -fl.fall / 12 * smooth(te - .22, te + .12, t));
        a = leg ? 1 - (o.legDip ?? .15) * Math.sin(Math.PI * sat(tt / (glide * 2))) : Math.pow(Math.sin(Math.PI / 2 * sat(tt / att)), 2);
        const next = notes[ni + 1], nextLeg = next && next[0] - te < .05;
        if (!nextLeg && t > te) { const u = (t - te) / rel; a *= u >= 1 ? 0 : (1 - u) * (1 - u); }
        a *= (n[3] ?? 1) * (1 + (o.swell || 0) * (smooth(0, Math.max(.4, n[2]), tt) - .5));
        const vt = leg ? tt + .12 : tt;
        f *= 1 + vD * Math.sin(vph) * sat((vt - vDel) / .35) * (fl.vib ?? 1);
      }
      vph += TAU * vR * (1 + .08 * Math.sin(t * .7)) * BL / SRATE;
      Fq[b] = f; Am[b] = a;
    }
    return { Fq, Am, nb };
  }
  // erhu: bowed two-string fiddle — saw + bow noise through a snakeskin body (thin fundamental, nasal formants), wide vibrato, portamento
  function erhu(B, notes, o = {}) {
    const { Fq, Am, nb } = leadCtl(B, notes, Object.assign({ att: .07, rel: .3, glide: .13, vibD: 36, vibR: 6.0, vibDel: .2, scoop: .9, scoopT: .11, swell: .3 }, o));
    const X = new Float32Array(B.n), ns = new Noise(o.seed || 9); let ph = 0, jit = 0;
    for (let b = 0; b < nb - 1; b++) { const k = b * BL; if (k >= B.n) break; const a0 = Am[b], a1 = Am[b + 1]; if (a0 < 1e-5 && a1 < 1e-5) continue;
      const kk = Math.min(B.n, k + BL);
      for (let j = k; j < kk; j++) { const a = a0 + (a1 - a0) * (j - k) / BL, w = ns.w(); jit = jit * .999 + w * .001; const inc = Fq[b] * (1 + jit * .5) / SRATE; ph += inc; if (ph >= 1) ph -= 1;
        X[j] = (sawB(ph, inc) * (1 + .1 * w) + w * (o.bow ?? .06)) * a; } }
    const sh = o.shift || 1, fs = [[880 * sh, 1.6, 1], [1650 * sh, 2.2, .75], [3000 * sh, 3, .42], [4700 * sh, 3.5, .16]], hp = new SVF(); hp.set(240 * sh, .7);
    const fb = fs.map(([f, q]) => { const s = new SVF(); s.set(f, q); return s; }), lp = new SVF(); lp.set(o.lp || 7500, .7);
    const [gl, gr] = pan2(o.pan || 0), g = o.g ?? 1;
    for (let j = 0; j < B.n; j++) { hp.run(X[j]); const h = hp.hp; let y = h * .3; for (let i = 0; i < 4; i++) { fb[i].run(h); y += fb[i].bp * fb[i].k * fs[i][2]; } y = lp.run(y) * g; B.L[j] += y * gl; B.R[j] += y * gr; }
  }
  // dizi: bamboo flute — few harmonics, breath noise at the pitch, chiff, and the dimo membrane buzz (nonlinear residue, band-passed high)
  function dizi(B, notes, o = {}) {
    const { Fq, Am, nb } = leadCtl(B, notes, Object.assign({ att: .04, rel: .12, glide: .045, vibD: 13, vibR: 5.3, vibDel: .25, legDip: .3 }, o));
    const ns = new Noise(o.seed || 19), bpN = new SVF(), hpN = new SVF(), mem = new SVF(), lp = new SVF(); hpN.set(2600, .7); mem.set(o.memF || 4300, 2.0); lp.set(11000, .7);
    let ph = 0, chiff = 0, prevA = 0; const [gl, gr] = pan2(o.pan || 0), g = o.g ?? 1, buzz = o.buzz ?? .6, brG = o.breath ?? .22;
    for (let b = 0; b < nb - 1; b++) { const k = b * BL; if (k >= B.n) break; const a0 = Am[b], a1 = Am[b + 1];
      if (a1 - prevA > .2) chiff = 1; prevA = a1; if (a0 < 1e-5 && a1 < 1e-5 && chiff < 1e-3) { for (let j = k; j < Math.min(B.n, k + BL); j++) { lp.run(0); mem.run(0); } continue; }
      bpN.set(Fq[b], 7); const kk = Math.min(B.n, k + BL), inc = Fq[b] / SRATE, trem = 1 + .07 * Math.sin(TAU * 5.3 * B.tm(k));
      for (let j = k; j < kk; j++) { const a = (a0 + (a1 - a0) * (j - k) / BL) * trem, w = ns.w(); ph += inc; if (ph >= 1) ph -= 1;
        const p = TAU * ph, s = Math.sin(p) + .33 * Math.sin(2 * p) + .16 * Math.sin(3 * p) + .07 * Math.sin(4 * p);
        bpN.run(w); hpN.run(w); chiff *= .9993; mem.run(Math.tanh(3.4 * s * a) - s * a * .95);
        let y = s * a * .55 + bpN.bp * bpN.k * a * brG + hpN.hp * (a * .03 + chiff * .1 * a) + mem.bp * mem.k * buzz * a;
        y = lp.run(y) * g; B.L[j] += y * gl; B.R[j] += y * gr; } }
  }
  // sheng reed: two slightly detuned narrow pulses
  function reed(B, t0, dur, f, o) {
    const att = o.att ?? .25, rel = o.rel ?? .4, k0 = Math.max(0, B.idx(t0)), k1 = Math.min(B.n, B.idx(t0 + dur + rel)); if (k1 <= k0) return;
    const [gl0, gr0] = pan2(o.pan || 0), g = o.g ?? 1, pw = o.pw ?? .28, r = rng(o.seed || 3);
    for (let v = 0; v < 2; v++) { let ph = r(); const det = Math.pow(2, (v ? 1 : -1) * (o.det ?? 3) / 1200), gl = gl0 * g * .5, gr = gr0 * g * .5;
      for (let k = k0; k < k1; k += BL) { const tt = B.tm(k) - t0, e0 = env(tt, dur, att, rel), e1 = env(tt + BL / SRATE, dur, att, rel), inc = f * det * (1 + .0015 * Math.sin(tt * 3.1 + v * 2)) / SRATE, kk = Math.min(k1, k + BL), de = (e1 - e0) / BL; let e = e0;
        for (let j = k; j < kk; j++) { ph += inc; if (ph >= 1) ph -= 1; let p2 = ph + pw; if (p2 >= 1) p2 -= 1; const y = (sawB(ph, inc) - sawB(p2, inc)) * e; e += de; B.L[j] += y * gl; B.R[j] += y * gr; } } }
  }
  // bank of decaying sinusoidal modes [f, T60, amp, att]; o.glide(tt) -> frequency factor
  function modes(B, t, list, g, pan, o = {}) {
    const k0 = B.idx(t), [gl, gr] = pan2(pan || 0), maxL = o.len || Math.max(...list.map(m => m[1])) * 1.05;
    const len = Math.min(Math.ceil(maxL * SRATE), B.n - k0); if (len <= 0) return;
    for (const [f, T60, amp, att = .001] of list) {
      if (f > SRATE * .45 || f < 15) continue;
      const l2 = Math.min(len, Math.ceil(T60 * 1.05 * SRATE)); let x = 0, y = 1, ed = amp * g, ea = 1; const rd = Math.exp(-6.91 / (T60 * SRATE)), ra = Math.exp(-1 / (att * SRATE));
      for (let j0 = 0; j0 < l2; j0 += BL) {
        const ff = f * (o.glide ? o.glide(j0 / SRATE) : 1), w = TAU * ff / SRATE, c = Math.cos(w), s = Math.sin(w), kk = Math.min(l2, j0 + BL);
        for (let j = j0; j < kk; j++) { const nx = x * c - y * s; y = x * s + y * c; x = nx; ed *= rd; ea *= ra; const e = ed * (1 - ea), k = k0 + j; if (k >= 0) { B.L[k] += x * e * gl; B.R[k] += x * e * gr; } }
      }
    }
  }
  // temple bell: hum / prime / tierce / quint / nominal... each a beating pair; struck with a wooden ram
  const BELLR = [[.5, 1, .55], [1, .78, .9], [1.19, .62, .55], [1.5, .45, .35], [2, .5, .6], [2.52, .32, .25], [2.67, .3, .3], [3.01, .24, .2], [4.03, .17, .14], [5.35, .11, .08], [6.6, .08, .05]];
  function bell(B, t, f, g, pan, o = {}) {
    const dec = o.dec || 9, list = [], r = rng(o.seed || (t * 100 | 0) + 3);
    for (const [rt, dk, am] of BELLR) { const ff = f * rt, bt = .3 + 1.1 * r(); list.push([ff, dec * dk, am * .55, .002], [ff + bt, dec * dk * .9, am * .45, .002]); }
    modes(B, t, list, g * .22, pan, { len: dec * 1.05 });
    thump(B, t, f * .9, f * .5, .25, g * .25, pan, .03, .002); nburst(B, t, .12, { f0: 900, q: .7, mode: LP, g: g * .22, pan, att: .001, dec: .03, seed: o.seed || 5 });
  }
  // big gong (daluo / tam-tam): dense inharmonic modes, high ones bloom late, pitch sinks a little
  const GONGR = [1, 1.47, 1.98, 2.43, 2.91, 3.39, 3.96, 4.52, 5.1, 5.83, 6.7, 7.4, 8.3, 9.5, 10.6, 12.2, 13.9, 15.8, 18.1, 20.7, 23.5, 27.1, 31.4, 36.0, 41.5, 47.0];
  function gong(B, t, f0, g, pan, o = {}) {
    const dec = o.dec || 8, r = rng(o.seed || (t * 100 | 0) + 7), list = [], bloom = o.bloom ?? .5;
    GONGR.forEach((rt, i) => { const u = i / GONGR.length; list.push([f0 * rt * (1 + .012 * (r() - .5)), dec * (1 - .72 * u) * (.8 + .4 * r()), (i ? .75 : 1) / Math.sqrt(1 + i * .55) * (.6 + .4 * r()), .002 + bloom * u * u * (.5 + r())]); });
    const drop = o.drop ?? .02;
    modes(B, t, list, g * .2, pan, { len: dec * 1.05, glide: tt => 1 - drop * (1 - Math.exp(-tt / 1.5)) });
    thump(B, t, f0 * 1.6, f0 * .95, 1.2, g * .4, pan, .05, .003);
    nburst(B, t, dec * .6, { f0: 3500, f1: 2500, q: .6, mode: HP, g: g * .045, pan, shape: u => sat(u * 8) * Math.pow(1 - u, 2.5), seed: o.seed || 11 });
  }
  // hand cymbals (bo / nao): inharmonic metal + bright noise
  function cym(B, t, g, o = {}) {
    const len = o.len || 2.2, r = rng((t * 1000 | 0) + 17), base = o.lo || 480;
    for (const p of o.pans || [-.45, .45]) { const list = []; for (let i = 0; i < 12; i++) list.push([base * Math.pow(1.29, i) * (.94 + .12 * r()), len * (.25 + .6 * r()) * (1 - i / 20), .3 + .7 * r(), .0005]);
      modes(B, t, list, g * .045, p, { len });
      nburst(B, t, len, { f0: o.nf || 7000, f1: (o.nf || 7000) * .7, q: .5, mode: HP, g: g * .42, pan: p, att: .001, dec: len * .28, seed: (t * 977 | 0) + (p > 0 ? 1 : 0) }); }
  }
  const swellCym = (B, t1, dur, g) => { for (const p of [-.5, .5]) nburst(B, t1 - dur, dur + .02, { f0: 2500, f1: 9000, q: .5, mode: HP, g, pan: p, shape: u => Math.pow(u, 3.5) * sat((1 - u) * 80), seed: (t1 * 100 | 0) + (p > 0 ? 1 : 0) }); };
  const chime = (B, t, f, g, pan) => modes(B, t, [[f, 3.4, 1, .0008], [f * 2.756, 1.8, .45, .0005], [f * 5.404, .85, .22, .0004], [f * 8.93, .4, .1, .0003]], g, pan);
  let DS = 5000;
  const dagu = (B, t, g, p = 0) => drum(B, t, { f: 51 + 5 * hash1(DS, 1), g: g * .75, pan: p, dec: .75, pitch: .55, pr: 14, nf: 700, nq: .9, stick: .2, skin: .9, bf: 180, len: 1.8, seed: DS++ });
  const tang = (B, t, g, p = 0, f = 0) => drum(B, t, { f: (f || 116) + 14 * hash1(DS, 2), g: g * .6, pan: p, dec: .3, pitch: .8, pr: 22, nf: 1900, nq: 1, stick: .55, skin: .45, bf: 480, len: .9, seed: DS++ });
  const bang = (B, t, g, p = 0) => drum(B, t, { f: 430 + 40 * hash1(DS, 3), g: g * .35, pan: p, dec: .05, pitch: .2, pr: 50, nf: 4200, nq: .9, stick: 1.6, skin: .1, bf: 1500, len: .2, ndec: .008, seed: DS++ });
  const clap = (B, t, g, p = 0) => { nburst(B, t, .05, { f0: 2600, q: 2, mode: BP, g: g * .6, pan: p, att: .0003, dec: .008, seed: DS++ }); modes(B, t, [[1250, .05, 1], [2900, .03, .5]], g * .08, p); };
  // thunder: optional near crack, several rolling bursts, sub
  function thunder(B, t, o) {
    const r = rng(o.seed || (t * 100 | 0)), dur = o.dur || 5, near = o.near || 0, g = o.g ?? 1, p = o.pan || 0;
    if (near > .2) { nburst(B, t, .09, { f0: 12000, q: .5, mode: LP, g: g * 1.6 * near, pan: p, att: .0004, dec: .025, seed: r() * 1e6 | 0 }); crackle(B, t, t + .8, tt => 900 * Math.exp(-(tt - t) / .2), tt => g * near * .8 * Math.exp(-(tt - t) / .3), { seed: r() * 1e6 | 0, f: 3000, q: .7, hp: 600, width: .5 }); }
    const nb = 3 + (r() * 4 | 0);
    for (let i = 0; i < nb; i++) { const t1 = t + .05 + Math.pow(r(), 1.5) * dur * .5, d1 = dur * (.3 + .5 * r()); nburst(B, t1, d1, { f0: 260 + 900 * near, f1: 80, q: .6, mode: LP, g: g * (.5 + .6 * r()) * (i ? .7 : 1.1), pan: clamp(p + (r() - .5) * .8, -1, 1), shape: u => sat(u * (6 + 20 * near)) * Math.pow(1 - u, 1.6) * (.55 + .45 * vn(u * 22, i * 7 + 3)), seed: r() * 1e6 | 0 }); }
    thump(B, t + .05, 50, 24, dur * .6, g * .5, p, .4, .05);
  }
  // red-crowned crane: hoarse trumpeting call
  function crane(B, t, o) {
    const dur = o.dur || .42, k0 = B.idx(t), len = Math.ceil(dur * SRATE), ns = new Noise(o.seed || 1), f1 = new SVF(), f2 = new SVF(), f3 = new SVF(), lp = new SVF(), [gl, gr] = pan2(o.pan || 0), g = o.g ?? 1;
    f1.set(1050, 3); f2.set(2200, 4); f3.set(3300, 5); lp.set(o.lp || 9000, .7); let ph = 0, rough = 0;
    for (let j = 0; j < len; j++) { const tt = j / SRATE, u = tt / dur, f0 = (o.f || 780) * (.82 + .26 * Math.sin(Math.PI * Math.min(1, u * 2.2)) - .06 * u);
      rough = rough * .9 + ns.w() * .1; ph += f0 * (1 + rough * .25) / SRATE; if (ph >= 1) ph -= 1;
      const src = (2 * ph - 1) * (1 + .4 * Math.sin(TAU * 38 * tt)) + ns.w() * .15, e = sat(tt / .02) * (u < .7 ? 1 : (1 - u) / .3);
      f1.run(src); f2.run(src); f3.run(src); const y = lp.run((f1.bp * f1.k + .7 * f2.bp * f2.k + .3 * f3.bp * f3.k) * e) * g;
      const k = k0 + j; if (k >= 0 && k < B.n) { B.L[k] += y * gl; B.R[k] += y * gr; } }
  }
  // small songbird: a few swept sine syllables
  function chirp(B, t, o) {
    const r = rng(o.seed || 1), n = o.n || 4, [gl, gr] = pan2(o.pan || 0), g = o.g ?? 1, fA = o.f || 3600 + 1800 * r(), up = r() < .5; let t0 = t;
    for (let s = 0; s < n; s++) { const d = .025 + .05 * r(), fa = fA * (.85 + .3 * r()), fb = fa * (up ? 1.4 : .7), k0 = B.idx(t0), len = Math.ceil(d * SRATE); let ph = 0;
      for (let j = 0; j < len; j++) { const u = j / len, e = Math.sin(Math.PI * u) ** 2 * g; ph += (fa + (fb - fa) * u) / SRATE; const y = (Math.sin(TAU * ph) + .12 * Math.sin(2 * TAU * ph)) * e, k = k0 + j; if (k >= 0 && k < B.n) { B.L[k] += y * gl; B.R[k] += y * gr; } }
      t0 += d + .02 + .07 * r(); }
  }

  // ============================================================================
  // THE SCORE — D gong-mode pentatonic (D E F# A B); the fight in D yu-mode.
  // Sections end on film events / cuts; music inside is written in beats.
  // ============================================================================
  let SEC = {}, CHT = [], HITS = [], S = {};
  const CHD = { D: [38, 50, 57, 62, 66, 69], Bm: [35, 47, 54, 59, 62, 66], G: [31, 43, 50, 55, 59, 62], Asus: [33, 45, 52, 57, 62, 64], A: [33, 45, 52, 57, 61, 64],
    Dm: [38, 50, 57, 62, 65, 69], Bb: [34, 46, 53, 58, 62, 65], C: [36, 48, 55, 60, 64, 67], F: [29, 41, 53, 57, 60, 65], Gmaj: [31, 43, 50, 55, 59, 62], Dcl: [26, 38, 50, 51, 57, 63] };
  const bt = (sec, b) => SEC[sec].t0 + b * SEC[sec].bt;
  const mel = (sec, notes, b0 = 0, tr = 0, vel = 1) => notes.map(n => [bt(sec, b0 + n[0]), n[1] + tr, n[2] * SEC[sec].bt, (n[3] ?? 1) * vel, n[4]]);
  const chordAt = t => { let c = CHT[0][1]; for (const p of CHT) if (t >= p[0] - 1e-6) c = p[1]; return c; };
  // hero theme (red loong) — a: 16 beats, b': 8 beats
  const HA = [[0, 69, 1, .85, { scoop: 1.6 }], [1, 74, 1.5, 1], [2.5, 76, .5, .85], [3, 78, 2, 1.05], [5, 76, .5, .85], [5.5, 74, .5, .85], [6, 71, 1, .9], [7, 69, 1, .9, { fall: .6 }],
    [8, 71, .75, .9, { scoop: 1 }], [8.75, 74, .25, .8], [9, 76, 1.5, 1], [10.5, 78, .5, .9], [11, 81, 2, 1.1], [13, 78, .5, .9], [13.5, 76, .5, .85], [14, 74, 2, 1, { fall: .4 }]];
  const HB = [[0, 81, 1, 1, { scoop: 1 }], [1, 83, .5, .9], [1.5, 81, .5, .85], [2, 86, 2, 1.15], [4, 83, .5, .9], [4.5, 81, .5, .85], [5, 78, 1, .95], [6, 76, .5, .85], [6.5, 78, .5, .9], [7, 81, 1, 1.05]];
  const toMin = m => { const pc = ((m - 62) % 12 + 12) % 12; return m + (pc === 4 ? -1 : pc === 9 ? 1 : 0); };      // F#->F, B->C : gong -> yu
  const HAm = HA.map(n => [n[0], toMin(n[1]), n[2], n[3], n[4]]);
  // rival theme (golden loong) — cold: the sinking semitone A -> Ab
  const RV = [[0, 62, 1, .9, { scoop: .5 }], [1, 69, 1.5, 1], [2.5, 68, .5, .9, { gl: 2 }], [3, 65, 1, .95], [4, 67, .75, .9], [4.75, 65, .25, .8], [5, 62, 3, 1, { fall: .8 }]];
  const RW = [[0, 62, 1, .85, { scoop: 1 }], [1, 69, 1.5, 1], [2.5, 71, .5, .9], [3, 66, 1, .95], [4, 67, .75, .9], [4.75, 66, .25, .8], [5, 62, 3, 1]];     // resolved, warm
  const HX = [[0, 74, 1], [1, 77, 1], [2, 79, 1], [3, 81, 1], [4, 83, 1], [5, 86, 1], [6, 88, 2, 1.1]];
  // 16th-note runs: [midi, steps, flags]
  const run16 = (sec, b0, arr, tr = 0, vel = 1) => { const o = []; let s = 0; for (const a of arr) { const st = a[1] || 1; o.push([bt(sec, b0 + s / 4), a[0] + tr, st / 4 * SEC[sec].bt * .96, vel * (s % 4 === 0 ? 1 : .85), a[2]]); s += st; } return o; };
  const FL1 = [[74], [76], [78], [81], [83], [86], [88], [86], [83], [81], [83], [86], [88, 4, { grace: 2 }], [90], [88], [86], [83], [81], [83], [86], [88], [86, 2], [83, 2], [86, 4, { trill: 2 }]];
  const FL2run = [[86], [83], [81], [78], [76], [74], [71], [69], [71, 2], [74, 2], [69, 4]];

  function makeSections() {
    S = EV.shotT; const c = (a, b, beats) => ({ t0: a, t1: b, bt: beats ? (b - a) / beats : 1 });
    SEC = { climb: c(T.rise, S.portrait, 32), broad: c(S.portrait, T.key, 16), fl1: c(S.chase, T.window, 8), fl2: c(T.window + .6, T.rival, 12), rival: c(T.rival, S.faceoff, 8),
      clash: c(S.clash, S.pursuit, 8), purs: c(S.pursuit, S.helix, 10), helix: c(S.helix, S.plunge, 8), storm: c(T.burst, T.charge, 12), part: c(S.part, T.lanterns, 8), lull: c(T.lanterns, T.end - 1, 12) };
    const H = [['climb', 0, 'D'], ['climb', 12, 'Bm'], ['climb', 16, 'G'], ['climb', 20, 'Asus'], ['climb', 24, 'G'], ['climb', 28, 'Asus'],
      ['broad', 0, 'D'], ['broad', 4, 'Bm'], ['broad', 8, 'G'], ['broad', 12, 'Asus'], ['broad', 16, 'D'],
      ['fl1', 0, 'D'], ['fl1', 4, 'G'], ['fl2', 0, 'Bm'], ['fl2', 4, 'G'], ['fl2', 8, 'Asus'], ['rival', 0, 'Dcl'],
      ['clash', 0, 'Dm'], ['clash', 4, 'Bb'], ['purs', 0, 'Dm'], ['purs', 2, 'C'], ['purs', 4, 'Bb'], ['purs', 6, 'C'], ['purs', 8, 'A'],
      ['helix', 0, 'Dm'], ['helix', 2, 'F'], ['helix', 4, 'Gmaj'], ['helix', 6, 'A'], ['helix', 8, 'Dm'],
      ['storm', 0, 'Dm'], ['storm', 4, 'Bb'], ['storm', 8, 'C'], ['storm', 12, 'A'], ['part', 0, 'D'], ['part', 2, 'Bm'], ['part', 4, 'G'], ['part', 6, 'D'],
      ['lull', 0, 'D'], ['lull', 3, 'Bm'], ['lull', 6, 'G'], ['lull', 9, 'D']];
    CHT = [[0, 'D'], [T.impact, 'D'], ...H.map(([s, b, ch]) => [bt(s, b), ch])].sort((a, b) => a[0] - b[0]);
    // trailer hits: on the cuts and the events (all read from the film)
    HITS = [[T.rise, 1.3, 'gong'], [S.spiral, .7], [S.summit, .75], [S.portrait, 1.05, 'crash'], [S.key, .8], [T.key, 1.2, 'gong'], [S.chase, .85, 'crash'], [S.sea, .55], [T.rival, .85, 'dark'],
      [S.gold, .6], [S.faceoff, .8], [S.clash, 1.15, 'crash'], [S.pursuit, .95, 'crash'], [S.helix, .9, 'crash'], [S.plunge, .6], [T.plunge, 1.45, 'gong'], [T.burst, 1.1, 'crash'], [T.burst + .3, .8],
      [S.storm, .85, 'crash'], [T.impact, 1.7, 'gong']];
  }
  // music level shapes shared by several jobs
  const quietAt = t => (t > T.window - .15 && t < T.window + .6) || (t > T.impact + .02 && t < T.rain0 + .6);

  // ---- strings / trailer bed ------------------------------------------------
  function jobPads(out) {
    const B = new Buf(-1, 91); let seed = 100;
    for (let i = 0; i < CHT.length; i++) {
      const [t0, nm] = CHT[i], t1 = i + 1 < CHT.length ? CHT[i + 1][0] : 90.5, notes = CHD[nm]; if (t1 - t0 < .05) continue;
      const slow = t1 - t0 > 3;
      for (const m of notes) sawEns(B, t0, t1 - t0, mtof(m), { nv: m < 45 ? 3 : 4, det: 9, att: slow ? .9 : .16, rel: .45, gain: .17 * (m < 36 ? .4 : m < 45 ? .7 : 1), spread: .8, vibD: 6, vibR: 4.6, drift: .004, seed: seed++ });
    }
    const cut = curve([[0, 900], [2.1, 1400], [2.3, 2800], [17, 3000], [17.3, 4200], [25, 5200], [26.5, 2000], [27.6, 3500], [36, 2600], [37.5, 900], [44, 1100], [47.2, 2200], [47.4, 3500], [59.4, 4500], [60.5, 2500],
      [63.2, 3200], [69.1, 5000], [69.3, 1500], [72, 1200], [75, 1800], [80, 1600], [87, 1400], [90, 900]]);
    filt(B, LP, cut, .6); filt(B, HP, 50, .6);
    const lvl = curve([[0, 0], [.6, 0], [1.4, .18], [2.15, .3], [2.25, .7], [4.5, .45], [6, .55], [17.1, .65], [17.3, .8], [24.9, .9], [25.05, 1], [26.4, .45], [27.5, .35], [27.65, .45], [31.3, .45], [T.window - .12, .4], [T.window - .05, 0],
      [T.window + .5, 0], [T.window + .9, .35], [36, .45], [37.5, .6], [44, .6], [47.2, .7], [47.4, .85], [59.4, .9], [60.4, .9], [60.6, .7], [63.2, .75], [69.15, 1], [69.25, 0], [70.8, 0], [72.5, .2], [75, .5], [80, .5], [86, .55], [90, .4]]);
    gainBuf(B, lvl);
    mixTo(out, B, .5, .35, 'pads');
  }
  function jobLow(out) {
    // drones (cello / bass sections and deep pads) for the darker half
    const B = new Buf(30, 91); let s = 300;
    for (const [t0, t1, m, v] of [[T.rival - .3, S.clash + .3, 26, 1], [T.rival - .3, S.clash + .3, 38, .6], [S.faceoff, S.clash + .2, 27, .35], [S.plunge + .6, T.burst + .15, 26, 1], [S.plunge + .6, T.burst + .15, 38, .6], [T.burst, T.impact + .05, 26, .8], [T.burst, T.impact + .05, 38, .5], [S.part, 89.6, 38, .4], [T.lanterns - 1, 89.6, 26, .3]])
      sawEns(B, t0, t1 - t0, mtof(m), { nv: 3, det: 7, att: 1.2, rel: t1 > T.impact - 1 && t1 < T.impact + 1 ? .03 : 1.2, gain: v * .22, spread: .5, vibD: 3, vibR: 3.3, drift: .004, seed: s++ });
    filt(B, LP, t => 160 + 120 * vn(t * .4, 3), .9);
    mixTo(out, B, .55, .15, 'drone');
    // sub swells and risers
    const R = new Buf(-1, 72), sub = (t0, t1, f, g) => { const k0 = R.idx(t0), k1 = R.idx(t1); let ph = 0; for (let k = Math.max(0, k0); k < Math.min(R.n, k1); k++) { const u = (k - k0) / (k1 - k0); ph += f / SRATE; const y = Math.sin(TAU * ph) * g * Math.pow(u, 2) * sat((1 - u) * 40); R.L[k] += y; R.R[k] += y; } };
    sub(.6, T.rise, 36.7, .12); sub(S.faceoff + .2, S.clash, 36.7, .4); sub(T.charge - .4, T.impact, 36.7, .5);
    for (const [t0, t1, g] of [[.9, T.rise, .16], [S.portrait - 1.8, S.portrait, .22], [S.faceoff + .4, S.clash, .3], [S.helix + .2, S.plunge - .05, .2], [T.charge - .6, T.impact, .42]])
      for (const p of [-.5, .5]) nburst(R, t0, t1 - t0 + .01, { f0: 400, f1: 8000, q: .9, mode: HP, g, pan: p, shape: u => Math.pow(u, 3) * sat((1 - u) * 90), seed: (t0 * 100 | 0) + (p > 0 ? 1 : 0) });
    mixTo(out, R, .7, .45, 'riser');
    // Shepard-like endless climb through the helix, and the charge
    const Sh = new Buf(S.helix - .2, T.impact + .1), np = 9, phs = new Float64Array(np);
    const shep = (t0, t1, sp, g) => { let x = 0; for (let k = Math.max(0, Sh.idx(t0)); k < Math.min(Sh.n, Sh.idx(t1)); k++) { const t = Sh.tm(k), u = sat((t - t0) / (t1 - t0)); x += sp * (.4 + .9 * u) / SRATE; let y = 0;
      for (let i = 0; i < np; i++) { const o = ((i + x) % np + np) % np, f = 55 * Math.pow(2, o), a = Math.exp(-Math.pow((o - 4.3) / 1.5, 2)); phs[i] += f / SRATE; y += a * (Math.sin(TAU * phs[i]) + .3 * Math.sin(2 * TAU * phs[i])); }
      const e = g * Math.pow(u, 1.2) * sat((t1 - t) / .01) * sat((t - t0) / .3); Sh.L[k] += y * e * (1 + .25 * Math.sin(t * 9)); Sh.R[k] += y * e * (1 - .25 * Math.sin(t * 9)); } };
    shep(S.helix, S.plunge - .02, .55, .12); shep(T.charge - .3, T.impact - .005, 1.3, .16);
    mixTo(out, Sh, .7, .4, 'shepard');
  }
  // tremolo strings: the face-off cluster, the storm, the clash's rising tone; string doubling of the themes
  function jobStrings(out) {
    const B = new Buf(S.faceoff - .2, T.impact + .3); let s = 500;
    const cl = [62, 63, 69, 70, 74, 75, 81];
    cl.forEach((m, i) => { const t0 = S.faceoff + i * (S.clash - S.faceoff) / 8; sawEns(B, t0, S.clash - .01 - t0, mtof(m), { nv: 3, det: 14, att: .8, rel: .03, gain: .11, spread: .9, vibD: 9, vibR: 5.5, seed: s++ }); });
    // the rising tone of the breath clash: a cluster gliding up an octave
    const gl = t => Math.pow(2, smooth(T.clash0, T.clash1, t));
    for (const m of [57, 62, 63, 69]) sawEns(B, T.clash0, T.clash1 - T.clash0 + .1, mtof(m), { nv: 3, det: 12, att: 1.5, rel: .25, gain: .1, spread: .9, fm: gl, seed: s++ });
    // storm tremolo: chord tones high + low
    for (let i = 0; i < CHT.length; i++) { const [t0, nm] = CHT[i], t1 = i + 1 < CHT.length ? CHT[i + 1][0] : 90; if (t1 <= T.burst || t0 >= T.impact) continue; const a = Math.max(t0, T.burst), b = Math.min(t1, T.impact);
      for (const m of CHD[nm].slice(3).map(x => x + 12).concat([CHD[nm][1]])) sawEns(B, a, b - a, mtof(m), { nv: 3, det: 10, att: .05, rel: b >= T.impact - .01 ? .02 : .12, gain: .12, spread: .9, vibD: 6, seed: s++ }); }
    let ph = 0;
    for (let k = 0; k < B.n; k++) { const t = B.tm(k); let rate = 0, depth = 0;
      if (t < S.clash) { const u = sat((t - S.faceoff) / (S.clash - S.faceoff)); rate = 5 + 12 * u * u; depth = .75; } else if (t > T.burst - .05) { rate = 13 + 4 * smooth(T.charge, T.impact, t); depth = .7; }
      ph += rate / SRATE; const am = 1 - depth * (.5 + .5 * Math.sin(TAU * ph)); B.L[k] *= am; B.R[k] *= am; }
    filt(B, LP, t => t < S.clash ? 500 * Math.pow(10, smooth(S.faceoff, S.clash, t)) : 4500 + 3000 * smooth(T.charge, T.impact, t), .7); filt(B, HP, 120, .7);
    gainBuf(B, t => t < S.clash ? Math.pow(smooth(S.faceoff, S.clash - .05, t), 1.5) : t < T.burst ? smooth(T.clash0, T.clash1, t) * .8 + .2 : .8 + .5 * smooth(T.charge, T.impact, t));
    mixTo(out, B, .6, .35, 'tremolo');
    // violins + cellos double the themes in the tutti / the fight
    const V = new Buf(16, 81), vo = { nv: 5, det: 11, gain: .2, vibD: 14, vibR: 5.6, glide: .08, att: .1, rel: .4, sine: .2, spread: .9, cut: a => 1500 + 4500 * a, q: .6 };
    line(V, mel('broad', HA), vo); line(V, mel('broad', HA, 0, -12), Object.assign({}, vo, { gain: .17, cut: a => 900 + 2500 * a }));
    line(V, mel('rival', RV, 0, -24), Object.assign({}, vo, { gain: .16, cut: a => 500 + 1400 * a, vibD: 6 }));
    line(V, mel('clash', RV, 0, -12), Object.assign({}, vo, { gain: .18, cut: a => 800 + 2500 * a }));
    line(V, mel('storm', HAm.slice(0, 8), 0, 0), Object.assign({}, vo, { gain: .16 }));
    line(V, mel('part', RW, 0, -12), Object.assign({}, vo, { gain: .13, cut: a => 700 + 1800 * a, vibD: 9 }));
    filt(V, HP, 90, .7);
    mixTo(out, V, .55, .5, 'violins');
  }

  // ---- erhu, zhonghu, dizi ----------------------------------------------------
  function jobLeads(out) {
    const E = new Buf(2, 90.5);
    const er = [].concat(mel('climb', HA, 8), mel('climb', HB, 24), mel('broad', HA, 0, 0, 1.12), mel('clash', HAm.slice(0, 8), 0, 0, 1.05), mel('purs', HAm.slice(0, 4), 4, 0, 1.05), mel('helix', HX, 0, 0, 1.05),
      mel('storm', HAm.slice(0, 8), 4, 12, .85), mel('part', RW, 0, 0, .9), mel('lull', HA.slice(0, 8), 0, 0, .75)).filter(n => n[0] < 89).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < er.length - 1; i++) if (er[i][0] + er[i][2] > er[i + 1][0] + .001) er[i][2] = er[i + 1][0] - er[i][0];    // monophonic
    erhu(E, er, { g: .5, pan: -.12, seed: 7 });
    mixTo(out, E, .7, .55, 'erhu');
    // zhonghu: the rival's voice, an octave lower, darker body, narrower colder vibrato
    const Z = new Buf(36, 48); erhu(Z, mel('rival', RV, 0, -12), { g: .62, pan: .2, shift: .72, vibD: 18, vibR: 6.8, lp: 4200, seed: 8 }); mixTo(out, Z, .7, .6, 'zhonghu');
    // dizi
    const Dz = new Buf(14, 90);
    const rainT = T.rain0 + 2.4, rd = [[0, 69, 1, .7, { grace: 2 }], [1, 74, 1.5, .8], [2.5, 76, .5, .75], [3, 78, 2.6, .85, { fall: .5 }]].map(n => [rainT + n[0] * .6, n[1], n[2] * .6, n[3], n[4]]);
    const pick = [66, 69, 71].map((m, i) => [S.chase - (3 - i) * .085, m, .08, .8]);
    const dz = [].concat(mel('climb', HB, 24, 0, .55), mel('broad', HA, 0, 12, .6), pick, run16('fl1', 0, FL1), mel('fl2', HA.slice(0, 8), 0, 12, .9), run16('fl2', 8, FL2run, 0, .85),
      [0, 1, 2, 3].map(b => [bt('purs', b + .5), 86, SEC.purs.bt * .2, .8]), rd).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < dz.length - 1; i++) if (dz[i][0] + dz[i][2] > dz[i + 1][0] + .001) dz[i][2] = dz[i + 1][0] - dz[i][0];
    dizi(Dz, dz, { g: .5, pan: .18, seed: 21 });
    mixTo(out, Dz, .6, .6, 'dizi');
  }

  // ---- guzheng and pipa ---------------------------------------------------------
  function jobPlucks(out) {
    const Z = new Buf(-.5, 91), P = new Buf(27, 70);
    // intro: a soft figure in the stillness, then a sweep up into the eruption
    for (const [t, m, b] of [[.95, 69, 0], [1.2, 74, 0], [1.42, 74, 2], [1.7, 78, 0]]) zheng(Z, t, m, .45, b ? { bend: pressBend(b, .12) } : { bend: rouVib(.18, .3) });
    gliss(Z, T.rise - .38, 62, 93, .36, .42, { acc: .8 });
    // climb: galloping guzheng (8th + two 16ths) on chord tones, bass on 1 and 3
    const tones = nm => { const a = CHD[nm].slice(2), o = a.concat(a.map(x => x + 12)).filter(m => m >= 57 && m <= 86).sort((x, y) => x - y); return [...new Set(o)]; };
    const gallop = (sec, b0, b1, g, gfn = () => 1) => { for (let b = b0; b < b1; b++) { const t = bt(sec, b), A = tones(chordAt(t + .01)), j = b % 4; const st = [0, .5, .75];
      st.forEach((s, i) => zheng(Z, bt(sec, b + s), A[(j + i) % A.length], g * gfn(b) * (i ? .75 : 1), { dec: 1.4 }));
      if (b % 2 === 0) zheng(Z, t, CHD[chordAt(t + .01)][0] + 12, g * gfn(b) * 1.1, { dec: 3.5, bright: .6 }); } };
    gallop('climb', 4, 32, .5, b => b < 8 ? .45 + .55 * (b - 4) / 4 : 1);
    gliss(Z, bt('climb', 7.4), 62, 86, bt('climb', 8) - bt('climb', 7.4) - .02, .45); gliss(Z, bt('climb', 23.4), 69, 93, bt('climb', 24) - bt('climb', 23.4) - .02, .5);
    // broad: big sweeps on every bar, broken-chord 8ths
    for (let bar = 0; bar < 4; bar++) gliss(Z, bt('broad', bar * 4) - .3, 50, 86, .29, .55, { acc: .9 });
    for (let b = 0; b < 16; b += .5) { const t = bt('broad', b), A = tones(chordAt(t + .01)); zheng(Z, t, A[(b * 2) % A.length], .38, { dec: 1.6 }); if (b % 2 === 0) zheng(Z, t, CHD[chordAt(t + .01)][0] + 12, .55, { dec: 3.5, bright: .55 }); }
    gliss(Z, T.key - .42, 57, 93, .4, .6);
    // flight: light 16th arpeggios; pipa tremolo
    for (const [sec, b0, b1] of [['fl1', 0, 8], ['fl2', 0, 12]]) for (let s = b0 * 4; s < b1 * 4; s++) { const b = s / 4, t = bt(sec, b), A = tones(chordAt(t + .01)); zheng(Z, t, A[[0, 2, 1, 3][s % 4] % A.length] + (s % 8 >= 4 ? 12 : 0), .42 * (s % 4 ? .7 : 1), { dec: .9 }); }
    for (const [sec, b, d, m] of [['fl1', 0, 2, 66], ['fl1', 2, 2, 69], ['fl1', 4, 2, 67], ['fl1', 6, 2, 71], ['fl2', 0, 2, 71], ['fl2', 2, 2, 74], ['fl2', 4, 2, 71], ['fl2', 6, 2, 74], ['fl2', 8, 2, 76], ['fl2', 10, 2, 74]]) {
      const t0 = bt(sec, b), dur = Math.min(d * SEC[sec].bt - .03, sec === 'fl1' ? T.window - .12 - t0 : 99); if (dur < .1) continue;
      pipa(P, t0, dur, m, .75, { pan: .3 }); pipa(P, t0 + .01, dur, m - 12, .4, { pan: -.3 }); }
    gliss(Z, T.window + .55, 93, 69, .5, .4, { acc: 1.2 });
    // pursuit: driving pipa ostinato in 16ths
    for (let s = 0; s < 40; s++) { const t = bt('purs', s / 4), r = CHD[chordAt(t + .01)][0] + 24; pipa(P, t, SEC.purs.bt / 4 * .8, r + [0, 12, 7, 12][s % 4], s % 4 ? .5 : .75, { single: true, dec: .5, pan: s % 2 ? .25 : -.25 }); }
    for (let s = 0; s < 32; s++) { const t = bt('clash', s / 4), r = CHD[chordAt(t + .01)][0] + 24; pipa(P, t, SEC.clash.bt / 4 * .8, r + [0, 7, 12, 7][s % 4], .38, { single: true, dec: .4, pan: .35 }); }
    // helix: spiralling glissandi upward every beat
    for (let b = 0; b < 8; b++) { const t = bt('helix', b), r = CHD[chordAt(t + .01)][0] + 12; gliss(Z, t, r + b, r + b + 36, SEC.helix.bt * .8, .42 + .04 * b, { acc: .85 }); }
    gliss(Z, S.plunge + .08, 96, 45, T.plunge - S.plunge - .3, .55, { acc: 1.3, shape: u => 1 - .5 * u });
    // storm: pipa tremolo dyads on the chord, crescendo through the charge
    for (let i = 0; i < CHT.length; i++) { const [t0, nm] = CHT[i], t1 = i + 1 < CHT.length ? CHT[i + 1][0] : 90; if (t1 <= T.burst + .2 || t0 >= T.impact) continue; const a = Math.max(t0, T.burst + .2), b = Math.min(t1, T.impact - .01), A = CHD[nm];
      for (const m of [A[3] + 12, A[4] + 12]) pipa(P, a, b - a, m, .45, { rate: 16, cres: t1 > T.charge ? [.7, 1.4] : [.9, 1.1], pan: m % 2 ? .3 : -.3 }); }
    // sun shower: the guzheng alone in the rain (rubato), then a rainbow sweep
    const r0 = T.rain0 + .6;
    for (const [dt, m, b, v] of [[0, 69, 0, .5], [.5, 74, 0, .45], [.9, 74, 2, .5], [1.62, 78, 0, .45], [2.0, 76, 0, .4], [2.35, 74, -1, .5], [3.25, 71, 0, .4], [3.55, 69, 0, .4], [3.9, 66, 0, .38], [4.35, 69, -1, .45]])
      zheng(Z, r0 + dt, m, v, b > 0 ? { bend: pressBend(b, .18), dec: 3.5 } : b < 0 ? { bend: rouVib(.25, .4), dec: 4.5 } : { dec: 3 });
    gliss(Z, T.rain0 + 3.7, 74, 98, 1.3, .22, { shape: u => .6 + .4 * Math.sin(Math.PI * u), dec: 2.5 });
    // parting: soft broken chords
    for (let b = 0; b < 8; b += .5) { const t = bt('part', b), A = CHD[chordAt(t + .01)]; zheng(Z, t, [A[1] + 12, A[2] + 12, A[3] + 12, A[4] + 12][(b * 2) % 4], .22, { dec: 2.2 }); }
    // lullaby: broken chords in 8ths, a last arpeggio before the bell, a sweep into the final gong
    for (let b = 0; b < 9; b += .5) { const t = bt('lull', b), A = CHD[chordAt(t + .01)]; zheng(Z, t, [A[1], A[2], A[3], A[4], A[5], A[3]][Math.round(b * 2) % 6], .45, { dec: 2.6 }); }
    for (let i = 0; i < 6; i++) zheng(Z, T.coil - .9 + i * .14, [62, 66, 69, 74, 78, 81][i], .3, { dec: 3.5 });
    gliss(Z, T.end - 1.95, 62, 86, .5, .25, { dec: 3 });
    mixTo(out, Z, .62, .5, 'guzheng'); mixTo(out, P, .6, .45, 'pipa');
  }

  // ---- percussion: war drums, hits, cymbals, gongs, the temple bell -------------
  function jobPerc(out) {
    const B = new Buf(-.5, 90.5), Hb = new Buf(-.5, 92), G = new Buf(-.5, 99); DS = 3000;
    const rest = t => HITS.some(([h]) => t > h - .1 && t < h - 1e-4) || quietAt(t);
    for (const [t, g, kind] of HITS) {
      dagu(Hb, t, g * 1.05, -.3); dagu(Hb, t + .007, g, .3); tang(Hb, t, g * .7, 0);
      thump(Hb, t, 100, 32, 2.0 * Math.min(1.25, g), .3 * g, 0, .07);
      nburst(Hb, t, 1.2, { f0: 5000, f1: 300, q: .7, mode: LP, g: .35 * g, att: .002, dec: .2, seed: DS++ });
      if (kind === 'crash' || kind === 'gong') cym(Hb, t, g * .9, { len: 2.4, lo: 420 });
      if (kind === 'gong') gong(G, t, t === T.impact ? 52 : t === T.plunge ? 49 : 58, g * 1.1, 0, { dec: t === T.impact ? 11 : 8, bloom: .6 });
      if (kind === 'dark') gong(G, t, 46, .7, 0, { dec: 7, bloom: .9, drop: .03 });
    }
    // patterns, 16 steps per bar: X dagu, x tanggu, o bangu, c xiaobo (choked), C crash, k clapper
    const bar = (sec, b0, p, g = 1) => { const st = SEC[sec].bt / 4; for (let i = 0; i < 16; i++) { const t = bt(sec, b0) + i * st; if (rest(t)) continue; const acc = i % 4 === 0 ? 1 : .78;
      const a = p.d?.[i], b = p.t?.[i], c = p.c?.[i], o = p.o?.[i];
      if (a === 'X') dagu(B, t, g * acc); if (b === 'x') tang(B, t, g * acc * .85, i % 2 ? .3 : -.3); if (b === 'X') tang(B, t, g * 1.1, 0);
      if (c === 'c') cym(B, t, g * .35, { len: .28, lo: 1050, nf: 8000, pans: [.5] }); if (c === 'C') cym(B, t, g * .8, { len: 2, lo: 460 });
      if (o === 'o') bang(B, t, g * acc * .8, -.4); if (o === 'k') clap(B, t, g * .8, .2); } };
    const GAL = 'x.xxx.xxx.xxx.xx';
    bar('climb', 4, { t: GAL }, .45);
    for (let b0 = 8; b0 < 28; b0 += 4) bar('climb', b0, { d: 'X.......X.......', t: GAL, c: '....c.......c...', o: '..o.......o..o..' }, .8);
    bar('climb', 28, { d: 'X.......X...X.X.', t: 'xxxxxxxxxxxxxxxx', c: '....c.......c...' }, .9);
    for (let b0 = 0; b0 < 16; b0 += 4) bar('broad', b0, { d: 'X.......X.....X.', t: '....x.......x.xx', c: b0 % 8 ? '..c...c...c...c.' : 'C.c...c...c...c.', o: '.....k.......k..' }, 1);
    { let t = S.chase - 1.1, dt = .09; while (t < S.chase - .04) { dagu(B, t, .25 + .55 * smooth(S.chase - 1.1, S.chase, t), (hash1(DS, 4) - .5) * .5); t += dt; dt = Math.max(.045, dt * .94); } }
    for (const [sec, b0] of [['fl1', 0], ['fl1', 4], ['fl2', 0], ['fl2', 4], ['fl2', 8]]) bar(sec, b0, { t: '..x...x...x..x.x', o: 'o.o.o.oo.o.o.ooo', c: '..c...c...c...c.' }, .5);
    for (let b0 = 0; b0 < 8; b0 += 2) { const t = bt('rival', b0); if (!rest(t)) dagu(B, t, .42, 0); }
    // face-off: accelerating heartbeat on the big drum
    { let t = S.faceoff + .35; while (t < S.clash - .12) { const u = sat((t - S.faceoff) / (S.clash - S.faceoff)), per = .78 - .5 * u; dagu(B, t, .35 + .4 * u); dagu(B, t + per * .3, .22 + .3 * u); t += per; } }
    // the fight
    for (const b0 of [0, 4]) bar('clash', b0, { d: 'X..X..X.X..X.X..', t: 'xxXxxxXxxxXxxxXx', c: 'c.c.c.c.c.c.c.c.' }, 1);
    for (const b0 of [0, 4]) bar('purs', b0, { d: 'X.xX.xX.X.xX.xXx'.replace(/x/g, '.'), t: 'xxxxxxxxxxxxxxxx', c: '..c...c...c...c.', o: 'o..o..o.o..o..oo' }, 1.05);
    bar('purs', 8, { d: 'X.X.', t: 'xxxxxxxx' }, 1.1);
    for (const b0 of [0, 4]) bar('helix', b0, { d: 'X...X...X...X...', t: 'x.xxx.xxx.xxx.xx', c: 'C.......C.......' }, 1.05);
    { const t0 = S.plunge + .1, t1 = T.plunge - .25; let t = t0, i = 0; while (t < t1) { tang(B, t, .5 + .3 * (t - t0) / (t1 - t0), (i % 2 ? .4 : -.4), 150 - 70 * (t - t0) / (t1 - t0)); t += .07; i++; } }
    dagu(B, T.plunge + 1.0, .5); dagu(B, T.plunge + 1.25, .32); dagu(B, T.plunge + 2.1, .5); dagu(B, T.plunge + 2.35, .32);
    for (let b0 = 0; b0 < 12; b0 += 4) bar('storm', b0, { d: 'X..x..X.X..x.X..'.replace(/x/g, '.'), t: 'x.x.xxx.x.x.xxx.', c: (b0 ? 'C' : '.') + '.c.c.c.c.c.c.c.', o: '.o..o..o.o..o..o' }, 1.05);
    { let t = T.charge, dt = .1; while (t < T.impact - .03) { const u = sat((t - T.charge) / (T.impact - T.charge)); tang(B, t, .45 + .65 * u, (hash1(DS, 9) - .5) * .8); if (u > .4 && hash1(DS, 11) < .4) dagu(B, t, .6 * u); t += dt; dt = Math.max(.035, dt * .93); } }
    swellCym(Hb, S.clash, 1.6, .2); swellCym(Hb, T.impact, 1.0, .35); swellCym(Hb, T.rise, 1.2, .12);
    // the temple bell (stillness, lanterns, the coil) and the final gong
    bell(G, .4, 146.8, .5, -.25, { dec: 9, seed: 41 });
    bell(G, T.lanterns, 146.8, .45, .2, { dec: 9, seed: 42 }); bell(G, T.coil, 110, .45, -.15, { dec: 10, seed: 43 });
    gong(G, T.end - 1.5, 55, .75, 0, { dec: 9, bloom: .8, seed: 44 });
    gainBuf(G, t => t > T.end - 1.5 ? 1 - .75 * smooth(T.end - 1.2, T.end + 1.5, t) : 1);
    mixTo(out, B, .55, .3, 'drums'); mixTo(out, Hb, .58, .35, 'hits'); mixTo(out, G, .55, .7, 'gong');
  }

  // ---- low brass, the distant horn, sheng, chimes ---------------------------------
  function jobBrass(out) {
    const B = new Buf(16, 81);
    const bo = { nv: 4, det: 8, gain: .5, glide: .07, att: .1, rel: .35, bloom: .5, sine: .5, spread: .5, cut: a => 200 + 2000 * a * a * a, q: 1.0, formant: .6, formF: 520 };
    // tutti: root + fifth swells each bar
    const sw = []; for (let bar = 0; bar < 4; bar++) { const t = bt('broad', bar * 4), r = CHD[chordAt(t + .01)][0] + 12; sw.push([t, r, SEC.broad.bt * 4 - .05, .85]); }
    line(B, sw, bo); line(B, sw.map(n => [n[0], n[1] + 7, n[2], n[3] * .8]), Object.assign({}, bo, { gain: .38 }));
    line(B, [[T.key, 50, S.chase - T.key - .3, 1]], Object.assign({}, bo, { gain: .5, rel: .6 })); line(B, [[T.key, 57, S.chase - T.key - .3, 1]], Object.assign({}, bo, { gain: .35, rel: .6 }));
    // the fight: the rival's theme in the low brass, rising head motifs in the helix, the hero (minor) in the storm
    const fight = [].concat(mel('clash', RV, 0, -12), mel('purs', [[0, 62, 1], [1, 69, 1.5], [2.5, 68, .5]], 0, -12), mel('purs', [[0, 62, 1], [1, 69, 1.5], [2.5, 68, .5]], 4, -16), mel('purs', [[0, 57, 2, 1.1]], 8, -12),
      mel('helix', [[0, 50, 1], [1, 57, 1], [2, 53, 1], [3, 60, 1], [4, 55, 1], [5, 62, 1], [6, 57, 2, 1.15]]), mel('storm', HAm.slice(0, 8), 0, -12), mel('storm', [[8, 60, 4, 1]]),
      [[T.charge, 45, T.impact - T.charge - .02, 1.2]]).sort((a, b) => a[0] - b[0]);
    for (const n of fight) if (n[0] < T.impact && n[0] + n[2] > T.impact - .02) n[2] = T.impact - .02 - n[0];
    line(B, fight, Object.assign({}, bo, { rel: .12 })); line(B, fight.map(n => [n[0], n[1] - 12, n[2], n[3]]), Object.assign({}, bo, { gain: .42, rel: .12 }));
    mixTo(out, B, .5, .35, 'brass');
    // impact stab
    const St = new Buf(T.impact - .1, T.impact + 2); let s = 1500;
    for (const m of [26, 38, 45, 50, 51, 57, 62, 63]) sawEns(St, T.impact, .35, mtof(m), { nv: 3, det: 16, att: .006, rel: .6, gain: .2, spread: .8, seed: s++, dec: .9 });
    filt(St, LP, t => 300 + 6000 * Math.exp(-(t - T.impact) / .2), 1.2); mixTo(out, St, .8, .5, 'brass');
    // the distant horn at the parting
    const Hn = new Buf(S.part - .5, T.lanterns + 2);
    line(Hn, mel('part', [[0, 57, 3.6, .9], [4, 62, 3.6, 1]]), { nv: 3, det: 5, gain: .4, vibD: 5, vibR: 4.6, glide: .2, att: .5, rel: 1.2, bloom: .4, sine: .9, spread: .3, cut: a => 280 + 1100 * a * a, q: .8, formant: .5, formF: 700 });
    mixTo(out, Hn, .25, 1.1, 'horn');
    // sheng: bright open chords in the flight and the tutti, cold clusters for the rival, the face-off, underwater
    const Sg = new Buf(16, 90); s = 2000;
    const OPEN = { D: [62, 69, 74, 76], G: [62, 67, 74, 79], Bm: [66, 71, 74, 78], Asus: [64, 69, 74, 76] };
    for (const sec of ['broad', 'fl1', 'fl2']) for (let i = 0; i < CHT.length; i++) { const [t0, nm] = CHT[i], t1 = i + 1 < CHT.length ? CHT[i + 1][0] : 90; if (t0 < SEC[sec].t0 - .01 || t0 >= SEC[sec].t1 - .01 || !OPEN[nm]) continue;
      const e = Math.min(t1, SEC[sec].t1) - .02, cutW = sec === 'fl1' ? Math.min(e, T.window - .12) : e; for (const m of OPEN[nm]) reed(Sg, t0, cutW - t0, mtof(m), { g: sec === 'broad' ? .07 : .055, att: .12, rel: .25, pan: (m - 70) / 14, seed: s++ }); }
    const CL = [[0, [50, 57, 64]], [2, [50, 51, 57, 62]], [4, [48, 55, 57, 63]], [6, [50, 51, 57, 62, 63]]];
    for (const [b, ns] of CL) for (const m of ns) reed(Sg, bt('rival', b), SEC.rival.bt * 2, mtof(m), { g: .085, att: .9, rel: .6, pan: (m - 56) / 10, det: 5, seed: s++ });
    for (const m of [50, 51, 57, 58, 62, 63]) reed(Sg, S.faceoff, S.clash - S.faceoff - .02, mtof(m), { g: .07, att: 2.2, rel: .04, pan: (m - 56) / 10, det: 6, seed: s++ });
    for (const m of [50, 57, 62]) reed(Sg, T.plunge + .3, T.burst - T.plunge - .2, mtof(m), { g: .09, att: .8, rel: .3, seed: s++ });
    for (const m of [62, 69, 74, 78]) reed(Sg, bt('lull', 0), SEC.lull.bt * 9, mtof(m), { g: .035, att: 2.5, rel: 2, pan: (m - 70) / 12, seed: s++ });
    filt(Sg, LP, 2800, .7); filt(Sg, HP, 110, .7);
    mixTo(out, Sg, .5, .5, 'sheng');
    // chimes as music: stillness, the rainbow, the lanterns
    const Ch = new Buf(-.5, 91), r = rng(555), sc = [86, 88, 90, 93, 95, 98];
    const dens = curve([[0, 1.2], [2.1, 1.2], [2.3, 0], [72.5, 0], [73.3, 3], [75.5, .5], [80, .6], [86, .9], [89, .3], [91, 0]]);
    for (let t = -.4; t < 90.5; t += .05) if (r() < dens(t) * .05) chime(Ch, t, mtof(sc[(r() * 6) | 0]) * (1 + .006 * (r() - .5)), .05 + .05 * r(), r() * 1.8 - .9);
    mixTo(out, Ch, .45, .9, 'chimes');
  }

  // ============================================================================
  // SOUND DESIGN
  // ============================================================================
  // ---- the valley: wind, lake, waterfall, camera rush, rain, leaves, sky lanterns (circular)
  function jobAmb(out) {
    const B = new Buf(0, 90), n1 = new Noise(11), n2 = new Noise(12), n3 = new Noise(13), n4 = new Noise(14);
    const bL = new SVF(), bR = new SVF(), wL = new SVF(), wR = new SVF(), fl = new SVF(), fr = new SVF(), fb = new SVF(), lk = new SVF(), lk2 = new SVF(), rh = new SVF(), rl = new SVF(), ru = new SVF();
    fl.set(2400, .6); fr.set(2400, .6); fb.set(380, .8); lk.set(420, .7); rh.set(4200, .6); rl.set(900, .7); ru.set(1800, .7); let brL = 0, brR = 0;
    for (let k = 0; k < B.n; k += BL) {
      const t = B.tm(k), st = au('storm', t), wi = au('wind', t), gu = vn(t * .33, 5) * .65 + vn(t * 1.3, 9) * .35, gv = vn(t * .33 + 7.7, 5) * .65 + vn(t * 1.3 + 3, 9) * .35;
      const wl = dB(-50 + 28 * Math.sqrt(clamp(wi * .55 + st * .6, 0, 1.3))) * (.4 + 1.2 * gu * gu), wr = wl * (.4 + 1.2 * gv * gv) / (.4 + 1.2 * gu * gu);
      bL.set(240 + 900 * gu + 600 * st, .7 + 1.4 * gu); bR.set(240 + 900 * gv + 600 * st, .7 + 1.4 * gv);
      const wf = 650 + 900 * vn(t * .21, 13), ws = st * st * .4 * smooth(.5, .9, gu); wL.set(wf, 16); wR.set(wf * 1.13, 16);
      const fd = au('fallsD', t), fall = (au('camY', t) < 240 ? .05 : .015) + .9 * Math.pow(45 / (45 + fd), 1.4), lake = au('lakeP', t) * (.5 + .5 * vn(t * .6, 21)), rush = clamp((au('camSpeed', t) - 10) / 70, 0, 1);
      const rn = au('rain', t);
      ru.set(900 + 2500 * rush, .6); lk2.set(700 + 500 * vn(t * 2, 31), 2);
      const kk = Math.min(B.n, k + BL);
      for (let j = k; j < kk; j++) {
        const a = n1.w(), b = n2.w(), c = n3.w(), d = n4.w(); brL = brL * .996 + a * .05; brR = brR * .996 + b * .05;
        bL.run(a); bR.run(b); wL.run(a); wR.run(b); fl.run(c); fr.run(d); fb.run(c + d); lk.run(a + d); lk2.run(b); rh.run(c - a); rl.run(d); ru.run(a + b);
        const wsL = (bL.bp * bL.k * .8 + brL * .14) * wl + wL.bp * wL.k * ws * wl * 1.6, wsR = (bR.bp * bR.k * .8 + brR * .14) * wr + wR.bp * wR.k * ws * wr * 1.6;
        const fa = (fl.lp * .25 + fb.bp * fb.k * .22) * fall, fbb = (fr.lp * .25 + fb.bp * fb.k * .22) * fall;
        const lap = lk.lp * .18 * lake + lk2.bp * lk2.k * .05 * lake * (.5 + .5 * Math.sin(t * 4.1 + 2 * Math.sin(t * 1.3)));
        const rr = ru.bp * ru.k * rush * .045, rain = rh.hp * rn * .05 + rl.lp * rn * .1;
        B.L[j] += wsL + fa + lap + rr + rain; B.R[j] += wsR + fbb + lap * .9 + rr * .9 + rain * .95;
      }
    }
    filt(B, HP, 45, .7);
    // lake: little laps and plips
    { const r = rng(77); for (let t = 0; t < 90; t += .08) { const lp = au('lakeP', t); if (lp > .03 && r() < .12) { nburst(B, t, .12 + .2 * r(), { f0: 500 + 900 * r(), q: 1.2, mode: BP, g: .12 * lp, pan: r() * 1.6 - .8, shape: u => Math.sin(Math.PI * u) * (1 - u), seed: r() * 1e6 | 0 }); }
      if (lp > .03 && r() < .05) { const k0 = B.idx(t), f0 = 500 + 700 * r(), pn = r() * 1.6 - .8, [gl, gr] = pan2(pn); let ph = 0; for (let j = 0; j < 1600; j++) { const tt = j / SRATE; ph += f0 * (1 + 2.5 * tt / .036) / SRATE; const y = Math.sin(TAU * ph) * Math.exp(-tt / .012) * .06 * lp; const kq = k0 + j; if (kq < B.n) { B.L[kq] += y * gl; B.R[kq] += y * gr; } } } } }
    // rain: droplets on leaves, roofs and water
    crackle(B, T.rain0 - .2, T.rain1 + .5, t => 2500 * au('rain', t), t => .22 * au('rain', t), { seed: 81, f: 5200, q: .8, hp: 1500 });
    crackle(B, T.rain0 - .2, T.rain1 + .5, t => 60 * au('rain', t), t => .5 * au('rain', t), { seed: 82, f: 1500, q: 1.2, hp: 400 });
    // leaves rustling in the gusts
    crackle(B, 0, 90, t => { const g = vn(t * .33, 5) * .65 + vn(t * 1.3, 9) * .35; return 900 * au('treeP', t) * Math.pow(g, 2.5) * (.4 + au('wind', t)); }, t => .07 * au('treeP', t) * (1 + au('storm', t)), { seed: 83, f: 4200, q: .7, hp: 1800 });
    // sky lanterns: soft paper flutter
    { const r = rng(91); for (let t = T.lanterns; t < 90; t += .04) { const l = au('lant', t); if (r() < l * .12) nburst(B, t, .05 + .07 * r(), { f0: 600 + 700 * r(), q: 1.4, mode: BP, g: .05 * l, pan: r() * 1.6 - .8, shape: u => Math.sin(Math.PI * u) * (.6 + .4 * Math.sin(u * 40)), seed: r() * 1e6 | 0 }); } }
    mixTo(out, B, 1, .15, 'amb');
  }
  // ---- birds: small birds by day, cranes; a flock fleeing at the eruption; none in the storm
  function jobBirds(out) {
    const B = new Buf(-.5, 91), r = rng(4321);
    const calm = t => 1 - smooth(.06, .2, au('storm', t)) * (t > 30 ? 1 : 0);
    const dens = t => (t < T.rival ? 1.1 : t > T.rain1 ? .5 * (1 - au('dusk', t) * .6) : 0) * calm(t) * (.35 + .65 * au('treeP', t) + .3 * au('lakeP', t));
    for (let t = -.4; t < 90.5; t += .1) if (r() < dens(t) * .06) chirp(B, t, { g: (.025 + .05 * r()) * (.5 + au('treeP', Math.max(0, t))), pan: r() * 1.8 - .9, n: 2 + (r() * 6 | 0), seed: r() * 1e6 | 0 });
    for (let i = 0; i < 22; i++) { const t = T.rise + .1 + Math.pow(r(), 1.5) * 1.6; chirp(B, t, { g: .04 + .04 * r(), pan: r() * 1.8 - .9, n: 2 + (r() * 3 | 0), f: 3000 + 2500 * r(), seed: r() * 1e6 | 0 }); }
    for (let i = 0; i < 70; i++) { const t = T.rise + .05 + Math.pow(r(), 1.7) * 1.8; nburst(B, t, .06, { f0: 500 + 800 * r(), f1: 400, q: .9, mode: BP, g: .035 + .04 * r(), pan: r() * 1.8 - .9, shape: u => Math.sin(Math.PI * u) ** 2, seed: r() * 1e6 | 0 }); }
    for (const [t, g, n] of [[1.0, .1, 2], [8.6, .16, 3], [14.3, .1, 2], [33.4, .18, 3], [78.0, .1, 2], [82.4, .14, 3], [85.6, .08, 2]]) { if (calm(t) < .5) continue; const pn = r() * 1.2 - .6;
      for (let i = 0; i < n; i++) { crane(B, t + i * .62, { g, pan: pn, f: 760 + 40 * r(), dur: .38 + .08 * r(), lp: 6000, seed: r() * 1e6 | 0 }); crane(B, t + i * .62 + .3, { g: g * .8, pan: -pn * .6, f: 830 + 40 * r(), dur: .3 + .08 * r(), lp: 5000, seed: r() * 1e6 | 0 }); } }
    mixTo(out, B, .8, .5, 'birds');
  }
  // ---- monastery: wind chimes in the gusts, small distant bells
  function jobChimes(out) {
    const B = new Buf(-.5, 91), r = rng(99), sc = [86, 88, 90, 93, 95, 98, 100];
    for (let t = 0; t < 90; t += .05) { const gu = vn(t * .33, 5) * .65 + vn(t * 1.3, 9) * .35, prox = clamp(50 / (50 + au('monD', t)), .1, 1), rate = (.3 + 3 * Math.pow(gu, 3) * (au('wind', t) + au('storm', t))) * prox;
      if (r() < rate * .05) { const n = 1 + (r() * 3 | 0); for (let i = 0; i < n; i++) chime(B, t + i * (.03 + .05 * r()), mtof(sc[(r() * 7) | 0]) * (1 + .01 * (r() - .5)), (.025 + .03 * r()) * (.5 + prox), r() * 1.6 - .8); } }
    for (const t of [6.8, 12.4, 15.9, 21.5, 34.6, 76.5, 83.6]) modes(B, t, [[523, 4, 1, .001], [523 * 2.71, 2.4, .5, .001], [523 * 5.1, 1.2, .25, .001], [526, 3.6, .8, .001]], .06 * clamp(60 / (60 + au('monD', t)), .2, 1), .4 - (t % 3) * .3);
    mixTo(out, B, .6, .8, 'chimes2');
  }

  // ---- the dragons ------------------------------------------------------------
  // layered roar driven by the film's roar curve; distance, pan, doppler from the camera; muffled under water
  function roar(B, seg, who, o) {
    const [t0, t1] = seg, k0 = Math.max(0, B.idx(t0 - .05)), k1 = Math.min(B.n, B.idx(t1 + .1)); if (k1 <= k0) return;
    const ns = new Noise(o.seed), F = [new SVF(), new SVF(), new SVF(), new SVF()], air = new SVF(), br = new SVF(), cm = new Float32Array(256); let ci = 0;
    let p1 = 0, p2 = 0, p3 = 0, p4 = 0, pf = 0, ps = 0, pm = 0, pe = 0, jit = 0, fry = 0, y0 = 0; const base = o.f0, FM = o.formants, FA = o.famps;
    for (let k = k0; k < k1; k += BL) {
      const t = B.tm(k), r = au(who + 'Roar', t), d = au(who + 'D', t), pan = au(who + 'Pan', t), vr = au(who + 'Vr', t), und = au(who + 'Under', t);
      const dop = clamp(343 / (343 + vr), .6, 1.6), u = sat((t - t0) / (t1 - t0));
      const contour = .78 + .5 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.2)), .7) - .15 * u + .08 * (vn(t * 2.7, o.seed) - .5);
      const f = base * contour * dop, open = .7 + .45 * r;
      for (let i = 0; i < 4; i++) F[i].set(FM[i] * open * Math.sqrt(dop), o.fq[i]);
      br.set(1200 * open, .7); air.set(und > .5 ? 350 : clamp(16000 * prox(d, 160), 900, 16000), .7);
      const g = r * clamp(Math.pow(prox(d, 45), .7) * 1.7, o.gmin || .3, 1.25) * o.g, [gl, gr] = pan2(pan * .9), kk = Math.min(k1, k + BL);
      if (g < 1e-4) { for (let j = k; j < kk; j++) ns.w(); continue; }
      const g0 = FA[0] * F[0].k, g1 = FA[1] * F[1].k, g2 = FA[2] * F[2].k, g3 = FA[3] * F[3].k;
      for (let j = k; j < kk; j++) {
        const w = ns.w(); jit = jit * .995 + w * .005;
        const inc = f * (1 + jit * .6) / SRATE;
        p1 += inc; if (p1 >= 1) p1 -= 1; p2 += inc * .5 * 1.004; if (p2 >= 1) p2 -= 1; p3 += inc * 4.7; if (p3 >= 1) p3 -= 1; p4 += inc * 2.02; if (p4 >= 1) p4 -= 1; pf += (29 + 6 * r) / SRATE; if (pf >= 1) pf -= 1;
        fry = fry * .96 + w * .04;
        let src = (2 * p1 - 1) + .7 * (2 * p2 - 1) + .5 * (2 * p4 - 1) * (.4 + .6 * r);
        src *= .62 + .38 * Math.sin(TAU * pf + fry * 9) + fry * 1.5;
        if (o.shriek) src += o.shriek * Math.sin(TAU * p3 + 2 * Math.sin(TAU * p1));
        if (o.screech) { const si = o.screech * (1 + .22 * Math.sin(Math.PI * u * 1.7) - .12 * u + .015 * Math.sin(TAU * pf)) / SRATE; ps += si; if (ps >= 1) ps -= 1; pm += si * 1.5; if (pm >= 1) pm -= 1; y0 = Math.sin(TAU * ps + 1.2 * Math.sin(TAU * pm)) * (.5 + .5 * r); } else y0 = 0;
        br.run(w); src += br.bp * br.k * (.28 + .25 * r);
        F[0].run(src); F[1].run(src); F[2].run(src); F[3].run(src);
        let y = g0 * F[0].bp + g1 * F[1].bp + g2 * F[2].bp + g3 * F[3].bp + y0 * .35;
        y = Math.tanh(y * o.drive) / o.drive * 1.4;
        if (o.comb) { const dly = cm[(ci + 256 - o.comb) & 255]; y += dly * .55; cm[ci] = y; ci = (ci + 1) & 255; }
        if (o.elec) { pe += (o.elecF || 62) / SRATE; if (pe >= 1) pe -= 1; y *= 1 + o.elec * ((pe < .5 ? 1 : -1) * (.6 + .4 * fry * 8)); }   // the electric edge: buzzing ring modulation
        y += Math.sin(TAU * p2) * (o.sub || 0);
        y = air.run(y) * g;
        B.L[j] += y * gl; B.R[j] += y * gr;
      }
    }
  }
  // fire torrent (red) — layered noise bands with turbulence
  function fire(B, seg, who, o) {
    const [t0, t1] = seg, k0 = Math.max(0, B.idx(t0)), k1 = Math.min(B.n, B.idx(t1 + .2)), ns = new Noise(o.seed), nr = new Noise(o.seed + 1), lp = new SVF(), bp = new SVF(), hp = new SVF(), air = new SVF();
    lp.set(380, .8); bp.set(1100, .7); hp.set(3600, .7);
    for (let k = k0; k < k1; k += BL) {
      const t = B.tm(k), b = au(who + 'Breath', t), d = Math.min(au(who + 'FlameD', t), au(who + 'D', t)), pan = au(who + 'Pan', t) * .5, g = b * clamp(prox(d, 35) * 1.8, .1, 1.3) * o.g;
      const tu = .6 + .55 * vn(t * 11, o.seed) + .3 * vn(t * 31, o.seed + 1), [gl, gr] = pan2(pan); air.set(clamp(18000 * prox(d, 200), 1500, 18000), .7);
      const kk = Math.min(k1, k + BL);
      for (let j = k; j < kk; j++) { const w = ns.w(), w2 = nr.w(); lp.run(w); bp.run(w2); hp.run(w); let y = (lp.lp * 1.6 + bp.bp * bp.k * .9 * tu + hp.hp * .3) * g * tu; y = air.run(y); B.L[j] += y * gl * (1 + .15 * w2); B.R[j] += y * gr * (1 + .15 * w); }
    }
    crackle(B, t0, t1 + .5, t => 60 * au(who + 'Breath', t), t => au(who + 'Breath', t) * clamp(prox(Math.min(au(who + 'FlameD', t), au(who + 'D', t)), 35) * 1.8, 0, 1.2) * .45, { seed: o.seed + 5, f: 3000, q: 1 });
    const g = clamp(prox(Math.min(au(who + 'FlameD', t0 + .3), au(who + 'D', t0 + .3)), 35) * 1.8, .1, 1.2) * o.g / .55;
    nburst(B, t0 + .05, 1.2, { f0: 200, f1: 900, q: .7, mode: LP, g: .8 * g, att: .08, dec: .5, seed: o.seed + 7 }); thump(B, t0 + .1, 60, 30, .9, .45 * g, 0, .2, .05);
  }
  // golden lightning breath: electric hum (buzz harmonics with arcing jitter), dense zaps, sizzle
  function lightning(B, seg, who, o) {
    const [t0, t1] = seg, k0 = Math.max(0, B.idx(t0)), k1 = Math.min(B.n, B.idx(t1 + .25)), ns = new Noise(o.seed), bp = new SVF(), hs = new SVF(), air = new SVF(); hs.set(6500, .7);
    let p = 0, arc = 0;
    for (let k = k0; k < k1; k += BL) {
      const t = B.tm(k), b = au(who + 'Breath', t), d = Math.min(au(who + 'FlameD', t), au(who + 'D', t)), pan = au(who + 'Pan', t) * .5, g = b * clamp(prox(d, 35) * 1.8, .1, 1.3) * o.g, [gl, gr] = pan2(pan);
      bp.set(1400 + 900 * vn(t * 7, 3), 1.5); air.set(clamp(18000 * prox(d, 200), 1500, 18000), .7); const f = 98 * (1 + .04 * (vn(t * 13, 5) - .5)), kk = Math.min(k1, k + BL);
      for (let j = k; j < kk; j++) { const w = ns.w(); p += f / SRATE; if (p >= 1) p -= 1; arc = arc * .997 + (Math.abs(w) > .985 ? 1 : 0) * .4;
        const buzz = Math.tanh(4 * (sawB(p, f / SRATE) + .6 * Math.sin(TAU * 3 * p))) * (.55 + arc); bp.run(buzz + w * .3); hs.run(w);
        let y = (buzz * .25 + bp.bp * bp.k * .5 + hs.hp * .25 * (.4 + arc)) * g; y = air.run(y); B.L[j] += y * gl; B.R[j] += y * gr; }
    }
    crackle(B, t0, t1 + .4, t => 220 * sat(au(who + 'Breath', t) + .1), t => clamp(prox(Math.min(au(who + 'FlameD', t), au(who + 'D', t)), 35) * 1.8, 0, 1.2) * .55 * sat(au(who + 'Breath', t) * 1.5), { seed: o.seed + 3, f: 5500, q: 1.5, hp: 2000 });
    const r = rng(o.seed + 9); for (let t = t0; t < t1; t += .03) if (r() < .12) nburst(B, t, .06, { f0: 9000, f1: 2000, q: .6, mode: HP, g: .25 * au(who + 'Breath', t) * o.g, pan: r() * 1.4 - .7, att: .0005, dec: .012, seed: r() * 1e6 | 0 });
  }
  // body whoosh on close passes: relative speed of the nearest body point, its distance and side
  function bodyWhoosh(B, k, o) {
    const ns = new Noise(o.seed), f = new SVF(), lo = new SVF(), sc = new SVF(); lo.set(150, .8); sc.set(3200, 1.5);
    for (let i = 0; i < B.n; i += BL) { const t = B.tm(i), bd = au(k + 'BodyD', t), sp = au(k + 'Rel', t), vis = au(k + 'Vis', t);
      const w = vis * clamp((sp - 6) / 45, 0, 1.6) * Math.pow(14 / (14 + bd), 1.6), g = w * o.g, kk = Math.min(B.n, i + BL);
      if (g < 2e-4) { for (let j = i; j < kk; j++) ns.w(); continue; }
      f.set(200 + 2400 * Math.min(1, w * 1.4), .8); const [gl, gr] = pan2(au(k + 'BodyPan', t));
      for (let j = i; j < kk; j++) { const x = ns.w(); f.run(x); lo.run(x); sc.run(x); const y = (f.bp * f.k * .8 + lo.lp * 1.3 + sc.bp * sc.k * .12 * Math.sin(t * 90) ** 2) * g; B.L[j] += y * gl; B.R[j] += y * gr; } }
  }
  function jobDragons(out) {
    const Ro = new Buf(0, 90.5), Br = new Buf(20, 90.5), Wh = new Buf(0, 90.5); let s = 20000;
    const RED = { f0: 50, formants: [230, 540, 1100, 2300], famps: [1, .75, .45, .2], fq: [3, 4, 5, 6], drive: 2.2, sub: .25, g: 1.1, seed: 31 };
    const GOLD = { f0: 118, formants: [560, 1450, 2900, 4900], famps: [.8, 1, .65, .35], fq: [4, 6, 8, 9], drive: 3, sub: 0, shriek: .4, screech: 2600, comb: 61, elec: .35, elecF: 64, g: .78, gmin: .6, seed: 37 };
    for (const sg of segs('rRoar', .004)) roar(Ro, sg, 'r', RED);
    for (const sg of segs('gRoar', .004)) roar(Ro, sg, 'g', GOLD);
    mixTo(out, Ro, 1, .4, 'roar');
    for (const sg of segs('rBreath', .004)) fire(Br, sg, 'r', { g: .55, seed: s += 11 });
    for (const sg of segs('gBreath', .004)) lightning(Br, sg, 'g', { g: .5, seed: s += 11 });
    // the clash: where the breaths meet — a rising scream at the ring's centre
    { const d = EV.PT.ring ? EV.PT.ring.d : 60, pn = EV.PT.ring ? EV.PT.ring.pan : 0, gD = clamp(prox(d, 50) * 1.6, .25, 1), k0 = Br.idx(T.clash0), k1 = Br.idx(T.clash1 + .3), [gl, gr] = pan2(pn * .6); let a1 = 0, a2 = 0;
      for (let k = k0; k < k1; k++) { const t = Br.tm(k), u = sat((t - T.clash0) / (T.clash1 - T.clash0)), f = 180 * Math.pow(2, 2.6 * Math.pow(u, 1.3)); a1 += f / SRATE; a2 += f * 1.5 * 1.004 / SRATE;
        const e = (.2 + .8 * u * u) * sat((T.clash1 + .3 - t) / .3) * sat((t - T.clash0) / .2), y = (Math.sin(TAU * a1 + 1.4 * Math.sin(TAU * a2)) * .2) * e * gD; Br.L[k] += y * gl; Br.R[k] += y * gr; } }
    mixTo(out, Br, 1, .3, 'breath');
    bodyWhoosh(Wh, 'r', { g: .7, seed: 61 }); bodyWhoosh(Wh, 'g', { g: .6, seed: 62 });
    // fly-over at the key shot: the body passes overhead
    { const tf = T.fly, k0 = Wh.idx(tf - 1.3), k1 = Wh.idx(tf + 1.4), ns = new Noise(63), f = new SVF(), lo = new SVF(); lo.set(130, .8);
      for (let k = k0; k < k1; k += BL) { const t = Wh.tm(k), u = (t - tf), e = Math.exp(-u * u / (u < 0 ? .3 : .45)), [gl, gr] = pan2(au('rBodyPan', t)); f.set(300 + 2300 * e, .8); const kk = Math.min(k1, k + BL);
        for (let j = k; j < kk; j++) { const x = ns.w(); f.run(x); lo.run(x); const y = (f.bp * f.k * .9 + f.hp * .2 * e + lo.lp * 1.5) * e * .55; Wh.L[j] += y * gl; Wh.R[j] += y * gr; } } }
    // the Sky Window: rushing air through the rock, a hollow resonance, a low whum
    { const tw = T.window, k0 = Wh.idx(tw - .9), k1 = Wh.idx(tw + 1.2), ns = new Noise(64), f = new SVF(), cb = new Float32Array(2048); let ci = 0; const dl = Math.round(SRATE / 92);
      for (let k = k0; k < k1; k += BL) { const t = Wh.tm(k), u = t - tw, e = Math.exp(-u * u / (u < 0 ? .12 : .3)); f.set(250 + 2600 * e, .9); const kk = Math.min(k1, k + BL);
        for (let j = k; j < kk; j++) { const x = ns.w(); f.run(x); let y = f.bp * f.k * e; y += cb[(ci - dl + 2048) & 2047] * .7; cb[ci] = y; ci = (ci + 1) & 2047; const pn = clamp(u * 1.5, -1, 1); Wh.L[j] += y * .5 * (1 - pn * .6); Wh.R[j] += y * .5 * (1 + pn * .6); } }
      thump(Wh, tw - .03, 70, 35, 1, .35, 0, .1, .02); }
    mixTo(out, Wh, 1, .3, 'whoosh');
  }

  // ---- water events, thunder, the collision ------------------------------------
  function splash(B, sp, g0, o = {}) {
    const t = sp.t0, g = g0 * clamp(Math.pow(prox(sp.d, 40), .6) * 1.6, .35, 1.3), p = sp.pan * .7, sz = sp.size; let s = (t * 1000 | 0);
    nburst(B, t, .08, { f0: 9000, q: .5, mode: LP, g: g * .9, pan: p, att: .0005, dec: .03, seed: s++ });
    for (const q of [-.5, .5]) nburst(B, t, 2.4 * sz, { f0: 7000, f1: 350, q: .6, mode: LP, g: g * 1.1, pan: clamp(p + q, -1, 1), att: .003, dec: .6 * sz, seed: s++ });
    nburst(B, t + .02, 1.6 * sz, { f0: 6000, f1: 3000, q: .6, mode: HP, g: g * .45, pan: p, att: .01, dec: .4 * sz, seed: s++ });
    thump(B, t, 85, 24, 1.4 * sz, g * .9, p, .12, .004);
    // the column rises and falls back: dense spatter decaying, then streaming
    crackle(B, t + .25, t + 1.2 + 2.2 * sz, tt => 1400 * Math.exp(-(tt - t - .3) / (.9 * sz)), tt => g * .6 * Math.exp(-(tt - t - .3) / (1.1 * sz)), { seed: s++, f: 1800, q: .8, hp: 300 });
    nburst(B, t + .4, 2.5 * sz, { f0: 1400, f1: 600, q: .6, mode: LP, g: g * .35, pan: p, shape: u => sat(u * 4) * Math.pow(1 - u, 2), seed: s++ });
  }
  function jobEvents(out) {
    const B = new Buf(0, 90.5), U = new Buf(0, 90.5); let s = 40000;
    const sp = EV.spl;
    splash(B, sp[0], .9); splash(B, sp[1], 1.05); splash(B, sp[2], .8); splash(B, sp[3], .75);
    // the plunge: sub drop; the boiling, glowing water: steam sizzle and bubbles; under water until the burst
    thump(B, T.plunge, 70, 16, 3.4, 1.2, 0, .5, .004);
    crackle(B, T.plunge + .25, T.burst + 1.2, t => 900 * pulse(t, T.plunge + .25, T.burst + 1.2, .4, .8), t => .35 * pulse(t, T.plunge + .25, T.burst + 1.2, .4, .8), { seed: s++, f: 6500, q: .7, hp: 3000 });
    nburst(B, T.plunge + .2, T.burst - T.plunge + 1.2, { f0: 5500, f1: 4500, q: .6, mode: HP, g: .12, shape: u => sat(u * 5) * Math.pow(1 - u, .8), seed: s++ });
    nburst(U, T.plunge + .1, T.burst - T.plunge, { f0: 180, f1: 120, q: .7, mode: LP, g: .7, shape: u => sat(u * 8) * sat((1 - u) * 10) * (.7 + .3 * vn(u * 20, 5)), seed: s++ });
    { const r = rng(s++); for (let t = T.plunge + .1; t < T.burst; t += .02) if (r() < .35) { const k0 = U.idx(t), f0 = 180 + 600 * r(), g = .05 + .1 * r(), pn = r() * 1.6 - .8, [gl, gr] = pan2(pn), len = Math.ceil((.03 + .05 * r()) * SRATE); let ph = 0;
      for (let j = 0; j < len; j++) { const tt = j / SRATE; ph += f0 * (1 + 3 * tt / (len / SRATE)) / SRATE; const y = Math.sin(TAU * ph) * Math.sin(Math.PI * j / len) * g, k = k0 + j; if (k < U.n) { U.L[k] += y * gl; U.R[k] += y * gr; } } } }
    // thunder follows the storm (none during the face-off roars); the collision crack
    { const r = rng(s++); let t = 38.5; while (t < 74) { const st = au('storm', t); if (st > .3 && !(t > 45.2 && t < 47.2) && Math.abs(t - T.impact) > 1.2) thunder(B, t, { g: .25 + .55 * st * st, near: st > .9 ? .45 * r() : 0, pan: r() * 1.6 - .8, dur: 4 + 3 * r(), seed: r() * 1e6 | 0 }); t += lerp(7, 2.6, st) * (.7 + .6 * r()); } }
    const ip = EV.PT.impact || { d: 60, pan: 0 }, ig = clamp(prox(ip.d, 60) * 1.8, .6, 1.2);
    thunder(B, T.impact, { g: 1.3 * ig, near: 1, pan: ip.pan * .5, dur: 6.5, seed: 777 });
    for (const p of [-.7, .7]) nburst(B, T.impact, 2.6, { f0: 16000, f1: 1200, q: .5, mode: LP, g: 2.0 * ig, pan: p, att: .0008, dec: .9, seed: s++ });
    thump(B, T.impact, 80, 20, 4, 2.2 * ig, 0, .35, .003);
    // the silence ringing afterwards
    { const k0 = B.idx(T.impact + .1); let p1 = 0, p2 = 0; for (let j = 0; j < 4 * SRATE; j++) { const tt = j / SRATE, k = k0 + j; if (k >= B.n) break; p1 += 3150 / SRATE; p2 += 3870 / SRATE; const e = sat((tt - .1) / .4) * Math.exp(-tt / 1.6) * .012; B.L[k] += Math.sin(TAU * p1) * e; B.R[k] += Math.sin(TAU * p2) * e * .7; } }
    // the dragons streaming water after the bursts
    for (const [t, p] of [[T.burst, sp[2].pan], [T.burst + .3, sp[3].pan]]) crackle(B, t + .5, t + 3.5, tt => 300 * Math.exp(-(tt - t) / 1.2), tt => .3 * Math.exp(-(tt - t) / 1.2), { seed: s++, f: 1500, q: .8, hp: 400, width: .4 });
    mixTo(out, B, 1, .3, 'events'); mixTo(out, U, 1, .2, 'under');
  }

  // ---------------------------------------------------------------- groups (rendered in parallel)
  const GROUPS = [
    { bus: 'm', jobs: [jobPads, jobLow] },
    { bus: 'm', jobs: [jobStrings] },
    { bus: 'm', jobs: [jobLeads] },
    { bus: 'm', jobs: [jobPlucks] },
    { bus: 'm', jobs: [jobPerc] },
    { bus: 'm', jobs: [jobBrass] },
    { bus: 's', jobs: [jobAmb, jobBirds, jobChimes] },
    { bus: 's', jobs: [jobDragons] },
    { bus: 's', jobs: [jobEvents] },
  ];
  function stems(g, aut, ev, keep) {
    AUT = aut; EV = ev; AR = ev.AR; T = ev.T; KEEP = !!keep; TAGS = {}; MUSIC = GROUPS[g].bus === 'm'; makeSections();
    const out = { D: [new Float32Array(N), new Float32Array(N)], S: [new Float32Array(N), new Float32Array(N)] }, ms = {};
    for (const j of GROUPS[g].jobs) { const t0 = Date.now(); j(out); ms[j.name] = Date.now() - t0; }
    return { out, bus: GROUPS[g].bus, ms, tags: TAGS };
  }
  // ---------------------------------------------------------------- master
  // FDN reverb, 8 lines, Hadamard feedback, damping, input diffusion; circular (pre-rolls the end)
  function fdn(inL, inR, outL, outR, o) {
    const base = [1433, 1601, 1867, 2053, 2251, 2399, 2617, 2797].map(x => Math.round(x * o.size)), M = 8192, mask = M - 1;
    const lines = base.map(() => new Float32Array(M)), gains = base.map(l => Math.pow(10, -3 * l / (o.rt * SRATE))), lpS = new Float32Array(8), dmp = 1 - Math.exp(-TAU * o.damp / SRATE);
    const apL = [142, 107, 379, 277].map(l => ({ b: new Float32Array(512), l, i: 0 })), apR = [151, 113, 367, 293].map(l => ({ b: new Float32Array(512), l, i: 0 }));
    const pre = Math.round(o.pre * SRATE), preB = [new Float32Array(16384), new Float32Array(16384)]; let pi = 0, wi = 0;
    const hpL = new SVF(), hpR = new SVF(); hpL.set(o.hp || 140, .7); hpR.set(o.hp || 140, .7);
    const v = new Float32Array(8), s8 = 1 / Math.sqrt(8), PRE = 6 * SRATE;
    const ap = (A, x) => { const j = (A.i - A.l) & 511, d = A.b[j], y = -.7 * x + d; A.b[A.i] = x + .7 * y; A.i = (A.i + 1) & 511; return y; };
    for (let c = -PRE; c < N; c++) {
      const i = c < 0 ? c + N : c;
      let xl = inL[i], xr = inR[i]; hpL.run(xl); hpR.run(xr); xl = hpL.hp; xr = hpR.hp;
      preB[0][pi] = xl; preB[1][pi] = xr; const pj = (pi - pre) & 16383; xl = preB[0][pj]; xr = preB[1][pj]; pi = (pi + 1) & 16383;
      for (const A of apL) xl = ap(A, xl); for (const A of apR) xr = ap(A, xr);
      for (let k = 0; k < 8; k++) { const y = lines[k][(wi - base[k]) & mask]; lpS[k] += dmp * (y - lpS[k]); v[k] = lpS[k] * gains[k]; }
      // fast Walsh–Hadamard
      for (let h = 1; h < 8; h <<= 1) for (let a = 0; a < 8; a += h << 1) for (let b = a; b < a + h; b++) { const x = v[b], y = v[b + h]; v[b] = x + y; v[b + h] = x - y; }
      const oL = lpS[0] - lpS[2] + lpS[4] - lpS[6], oR = lpS[1] - lpS[3] + lpS[5] - lpS[7];
      for (let k = 0; k < 8; k++) lines[k][wi] = v[k] * s8 + (k & 1 ? xr : xl) * .35;
      wi = (wi + 1) & mask;
      if (c >= 0) { outL[i] += oL * o.g; outR[i] += oR * o.g; }
    }
  }
  // BS.1770 K-weighted integrated loudness (gated, 400 ms blocks / 75 % overlap)
  function kLoud(L, R, a = 0, b = L.length) {
    const bq = (b0, b1, b2, a1, a2) => ({ b0, b1, b2, a1, a2, x1: 0, x2: 0, y1: 0, y2: 0 });
    const mk = (fc, G, Q, hs) => { const A = Math.pow(10, G / 40), w0 = TAU * fc / SRATE, c = Math.cos(w0), al = Math.sin(w0) / (2 * Q); if (hs) { const sA = Math.sqrt(A), a0 = (A + 1) - (A - 1) * c + 2 * sA * al; return bq(A * ((A + 1) + (A - 1) * c + 2 * sA * al) / a0, -2 * A * ((A - 1) + (A + 1) * c) / a0, A * ((A + 1) + (A - 1) * c - 2 * sA * al) / a0, 2 * ((A - 1) - (A + 1) * c) / a0, ((A + 1) - (A - 1) * c - 2 * sA * al) / a0); } const a0 = 1 + al; return bq((1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0); };
    const run = (f, x) => { const y = f.b0 * x + f.b1 * f.x1 + f.b2 * f.x2 - f.a1 * f.y1 - f.a2 * f.y2; f.x2 = f.x1; f.x1 = x; f.y2 = f.y1; f.y1 = y; return y; };
    const blk = Math.round(.1 * SRATE), nb = Math.floor((b - a) / blk), e = new Float64Array(nb);
    for (const X of [L, R]) { const h = mk(1681.974450955533, 3.999843853973347, .7071752369554196, true), p = mk(38.13547087602444, 0, .5003270373238773, false); for (let bi = 0; bi < nb; bi++) { let s = 0; for (let i = a + bi * blk, ie = i + blk; i < ie; i++) { const y = run(p, run(h, X[i])); s += y * y; } e[bi] += s / blk; } }
    const gates = []; for (let i = 0; i + 4 <= nb; i++) { const z = (e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / 4; gates.push(z); }
    const L_ = z => -0.691 + 10 * Math.log10(z + 1e-20);
    const g1 = gates.filter(z => L_(z) > -70); if (!g1.length) return -99;
    const m1 = g1.reduce((s, z) => s + z, 0) / g1.length, thr = L_(m1) - 10, g2 = g1.filter(z => L_(z) > thr);
    return L_(g2.reduce((s, z) => s + z, 0) / g2.length);
  }
  function master(parts, keepBuses, aut, ev) {
    AUT = aut; EV = ev; AR = ev.AR; T = ev.T; makeSections();
    const t0 = Date.now(), mDL = new Float32Array(N), mDR = new Float32Array(N), mSL = new Float32Array(N), mSR = new Float32Array(N), sDL = new Float32Array(N), sDR = new Float32Array(N), sSL = new Float32Array(N), sSR = new Float32Array(N);
    for (const p of parts) { const m = p.bus === 'm', DL = m ? mDL : sDL, DR = m ? mDR : sDR, SL = m ? mSL : sSL, SR_ = m ? mSR : sSR, a = p.D[0], b = p.D[1], c = p.S[0], d = p.S[1]; for (let i = 0; i < N; i++) { DL[i] += a[i]; DR[i] += b[i]; SL[i] += c[i]; SR_[i] += d[i]; } }
    const blockGain = (arrs, fn) => { for (let i = 0; i < N; i += 64) { const g = fn(i / SRATE), e = Math.min(N, i + 64); if (g === 1) continue; for (const X of arrs) for (let j = i; j < e; j++) X[j] *= g; } };
    // the music fades with the picture BEFORE the reverb, so the hall rings on across the loop seam into the stillness of t = 0
    const fe = t => 1 - smooth(T.end - 1, T.end - .05, t);
    blockGain([mDL, mDR, mSL, mSR], fe);
    // music hall; it breathes in for the Sky Window hush
    const mRL = new Float32Array(N), mRR = new Float32Array(N); fdn(mSL, mSR, mRL, mRR, { size: 1.3, rt: 3.0, damp: 6500, pre: .03, g: .2, hp: 160 });
    blockGain([mRL, mRR], curve([[0, 1], [T.window - .12, 1], [T.window, .25], [T.window + .5, .25], [T.window + .9, 1], [90, 1]]));
    // the valley: longer, darker, later
    const sRL = new Float32Array(N), sRR = new Float32Array(N); fdn(sSL, sSR, sRL, sRR, { size: 1.8, rt: 4.4, damp: 4000, pre: .07, g: .17, hp: 120 });
    const tRev = Date.now() - t0;
    const L = new Float32Array(N), R = new Float32Array(N);
    // music ducks under the dragons' voices (curve x proximity, from the film)
    const loudOf = (k, t) => au(k + 'Roar', t) * clamp(Math.pow(prox(au(k + 'D', t), 45), .7) * 1.7, .3, 1.25) + .5 * au(k + 'Breath', t) * clamp(prox(Math.min(au(k + 'FlameD', t), au(k + 'D', t)), 35) * 1.8, .1, 1.3);
    const duck = t => 1 - .38 * clamp(Math.max(loudOf('r', t), loudOf('g', t)), 0, 1);
    const MG = curve([[0, 1], [S.chase - .3, 1], [S.chase + .2, 1.35], [T.rival - .5, 1.35], [T.rival + .5, 1], [90, 1]]);
    const SG = curve([[0, .6], [.7, 1], [T.impact - .05, 1], [T.impact, 2.8], [T.impact + 1.5, 1.6], [T.impact + 3, 1], [T.end - .8, 1], [90, .6]]);
    for (let i = 0; i < N; i += 64) { const t = i / SRATE, mg = MG(t) * duck(t), sg = SG(t); for (let j = i; j < Math.min(N, i + 64); j++) { L[j] = (mDL[j] + mRL[j]) * mg + (sDL[j] + sRL[j]) * sg; R[j] = (mDR[j] + mRR[j]) * mg + (sDR[j] + sRR[j]) * sg; } }
    let buses = null; if (keepBuses) { const mus = new Float32Array(N), sfx = new Float32Array(N); for (let i = 0; i < N; i++) { mus[i] = (mDL[i] + mDR[i]) * .5; sfx[i] = (sDL[i] + sDR[i]) * .5; } buses = { mus, sfx }; }
    // under the lake: everything muffled from just after the plunge until the burst
    { const ta = T.plunge + .05, tb = T.burst + .2, fc = curve([[0, 20000], [T.plunge + .12, 20000], [T.plunge + .45, 380], [T.burst - .06, 480], [T.burst + .08, 20000], [90, 20000]]);
      for (const X of [L, R]) { const f = new SVF(); for (let i = Math.round(ta * SRATE); i < Math.min(N, Math.round(tb * SRATE)); i += 32) { const t = i / SRATE, c = fc(t), w = smooth(ta, ta + .03, t) * (1 - smooth(tb - .03, tb, t)), mk = 1 + .4 * (1 - c / 20000); f.set(c, .9);
        for (let j = i; j < Math.min(N, i + 32); j++) { const x = X[j]; X[j] = x + (f.run(x) * mk - x) * w; } } } }
    // a little air: +3 dB shelf above ~6 kHz
    for (const X of [L, R]) { const f = new SVF(); f.set(6000, .6); for (let i = 0; i < N; i++) { f.run(X[i]); X[i] += .4 * f.hp; } }
    // DC / subsonic high-pass 20 Hz (2nd order, circular pre-roll)
    for (const X of [L, R]) { const f = new SVF(); f.set(20, .707); for (let i = N - SRATE; i < N; i++) f.run(X[i]); for (let i = 0; i < N; i++) { f.run(X[i]); X[i] = f.hp; } }
    // pre-gain to a known level, then glue compression (stereo-linked RMS, 2:1 above -12 dBFS, soft knee)
    let lu = kLoud(L, R), g0 = dB(-17.5 - lu);
    { let env = 0; const aA = Math.exp(-1 / (.012 * SRATE)), aR = Math.exp(-1 / (.25 * SRATE)), thr = -12, ratio = 2, knee = 6; let gs = 1;
      for (let i = 0; i < N; i++) { const l = L[i] * g0, r = R[i] * g0, p = (l * l + r * r) * .5; env = p > env ? aA * env + (1 - aA) * p : aR * env + (1 - aR) * p;
        if (!(i & 15)) { const x = 10 * Math.log10(env + 1e-12), over = x - thr; let gr = 0; if (over > knee / 2) gr = over * (1 - 1 / ratio); else if (over > -knee / 2) gr = (over + knee / 2) * (over + knee / 2) / (2 * knee) * (1 - 1 / ratio); gs = dB(-gr); }
        L[i] = l * gs; R[i] = r * gs; } }
    // loudness normalise + look-ahead limiter (-1.2 dBFS sample peak), iterate for -16 LUFS
    const ceil = dB(-1.2), W = 96, Lo = new Float32Array(N), Ro = new Float32Array(N), need = new Float32Array(N), mn = new Float32Array(N), dq = new Int32Array(N);
    let gain = dB(-16 - kLoud(L, R)), lout = 0;
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])) * gain; need[i] = p > ceil ? ceil / p : 1; }
      let h = 0, tl = 0;
      for (let i = N - 1; i >= 0; i--) { const v = need[i]; while (tl > h && need[dq[tl - 1]] >= v) tl--; dq[tl++] = i; while (dq[h] > i + W) h++; mn[i] = need[dq[h]]; }
      let acc = W, g = 1; const rel = 1 - Math.exp(-1 / (.12 * SRATE));
      for (let i = 0; i < N; i++) { acc += mn[i] - (i >= W ? mn[i - W] : 1); const b = Math.min(1, acc / W); g = b < g ? b : g + (b - g) * rel; const s = gain * g; Lo[i] = L[i] * s; Ro[i] = R[i] * s; }
      for (let i = 0; i < N; i++) { if (Lo[i] > ceil) Lo[i] = ceil; else if (Lo[i] < -ceil) Lo[i] = -ceil; if (Ro[i] > ceil) Ro[i] = ceil; else if (Ro[i] < -ceil) Ro[i] = -ceil; }
      lout = kLoud(Lo, Ro); if (Math.abs(lout + 16) < .15) break; gain *= dB(-16 - lout);
    }
    return { L: Lo, R: Ro, info: { lufs: lout, preLufs: lu, msMaster: Date.now() - t0, msReverb: tRev }, buses };
  }
  return { stems, master, N, SRATE, NG: GROUPS.length };
}

// ---------------------------------------------------------------- orchestration (main thread)
function render() {
  const t0 = performance.now(), { aut, ev } = gather(), tGather = performance.now() - t0, NG = 9;
  const src = '(' + DSP.toString() + ')', boot = `const api = ${src}();\nself.onmessage = e => { const m = e.data; if (m.cmd === 'stems') { const r = api.stems(m.g, m.aut, m.ev, m.keep); self.postMessage({ g: m.g, bus: r.bus, ms: r.ms, D: r.out.D, S: r.out.S, tags: r.tags }, [r.out.D[0].buffer, r.out.D[1].buffer, r.out.S[0].buffer, r.out.S[1].buffer].concat(Object.values(r.tags).map(x => x.buffer))); } else if (m.cmd === 'master') { const r = api.master(m.parts, m.keep, m.aut, m.ev); const tr = [r.L.buffer, r.R.buffer]; if (r.buses) tr.push(r.buses.mus.buffer, r.buses.sfx.buffer); self.postMessage({ L: r.L, R: r.R, info: r.info, buses: r.buses }, tr); } };`;
  let url = null; try { url = URL.createObjectURL(new Blob([boot], { type: 'text/javascript' })); } catch (e) { url = null; }
  const keep = K.SHOT;
  const finish = (r, msStems) => {
    const info = Object.assign({ msGather: Math.round(tGather), msStems, msTotal: Math.round(performance.now() - t0), sr: 44100 }, r.info);
    audio.mix = { L: r.L, R: r.R, sr: 44100, buses: r.buses, tags: r.tags, events: ev, aut: keep ? aut : null }; audio.info = info; return audio.mix;
  };
  const viaWorkers = () => new Promise((res, rej) => {
    const ws = [], parts = [], msStems = {}, tags = {}; let done = 0;
    for (let g = 0; g < NG; g++) {
      const w = new Worker(url); ws.push(w); w.onerror = e => rej(e.message || e);
      w.onmessage = e => { const m = e.data; parts[m.g] = { bus: m.bus, D: m.D, S: m.S }; Object.assign(msStems, m.ms); Object.assign(tags, m.tags); if (g) w.terminate(); if (++done === NG) {
        const tS = Math.round(performance.now() - t0), mw = ws[0];
        mw.onmessage = e2 => { mw.terminate(); res(finish(Object.assign(e2.data, { tags }), Object.assign(msStems, { wallStems: tS }))); };
        const tr = []; for (const p of parts) tr.push(p.D[0].buffer, p.D[1].buffer, p.S[0].buffer, p.S[1].buffer);
        mw.postMessage({ cmd: 'master', parts, keep, aut, ev }, tr);
      } };
      w.postMessage({ cmd: 'stems', g, aut, ev, keep });
    }
  });
  const inline = () => new Promise(res => setTimeout(() => { const api = DSP(), parts = [], ms = {}, tg = {}; for (let g = 0; g < api.NG; g++) { const r = api.stems(g, aut, ev, keep); parts.push({ bus: r.bus, D: r.out.D, S: r.out.S }); Object.assign(ms, r.ms); Object.assign(tg, r.tags); } res(finish(Object.assign(api.master(parts, keep, aut, ev), { tags: tg }), ms)); }, 50));
  return (url ? viaWorkers().catch(e => { console.warn('audio worker failed, rendering inline', e); return inline(); }) : inline());
}

// ---------------------------------------------------------------- playback, locked to the picture
let ctx = null, out = null, buffer = null, src = null, srcG = null, startCtx = 0, startOff = 0, muted = false, lastT = 0, lastPlay = false, restarts = 0;
const DUR = K.DUR, wrap = x => ((x % DUR) + DUR) % DUR;
function ensureBuffer() { if (buffer || !audio.mix || !ctx) return !!buffer; const m = audio.mix; buffer = ctx.createBuffer(2, m.L.length, m.sr); buffer.copyToChannel(m.L, 0); buffer.copyToChannel(m.R, 1); return true; }
function stopSrc(fade) { if (!src) return; const now = ctx.currentTime, g = srcG.gain, s = src; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + fade); try { s.stop(now + fade + .02); } catch (e) { /* already stopped */ } src = null; srcG = null; }
function startSrc(t) {
  stopSrc(.03); const now = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buffer; s.loop = true; s.loopStart = 0; s.loopEnd = DUR; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + .03);
  s.connect(g); g.connect(out); s.start(now, wrap(t)); src = s; srcG = g; startCtx = now; startOff = t; restarts++;
}
function sync(t, playing, hard) {
  lastT = t; lastPlay = playing;
  if (!ctx || ctx.state !== 'running' || !ensureBuffer()) return;
  if (!playing) { stopSrc(.05); return; }
  if (!src) { startSrc(t); return; }
  let d = wrap(startOff + (ctx.currentTime - startCtx)) - t; if (d > DUR / 2) d -= DUR; if (d < -DUR / 2) d += DUR;
  if (Math.abs(d) > (hard ? .05 : .08)) startSrc(t);
}
function unlock() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC({ latencyHint: 'interactive' }); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume().then(() => sync(lastT, lastPlay, true)).catch(() => {});
}
audio.state = () => ({ ctx: ctx ? ctx.state : 'none', ready: !!audio.mix, playing: !!src, pos: src ? wrap(startOff + (ctx.currentTime - startCtx)) : null, filmT: lastT, muted, restarts });
function toggleMute() { muted = !muted; if (ctx && out) { const now = ctx.currentTime; out.gain.cancelScheduledValues(now); out.gain.setValueAtTime(out.gain.value, now); out.gain.linearRampToValueAtTime(muted ? 0 : 1, now + .08); } }

K.reg('audio', {
  init() {
    if (K.SHOT && !K.q.has('audio')) return;      // capture mode: silent, zero cost
    audio.unlock = unlock; audio.sync = sync; audio.toggleMute = toggleMute;
    audio.ready = render().then(m => { if (lastPlay) sync(lastT, lastPlay, true); return m; }).catch(e => { K.fail('audio.render', e); throw e; });
  },
  update() {},
});
