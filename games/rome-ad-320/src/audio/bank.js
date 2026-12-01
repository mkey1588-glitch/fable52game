// The sound bank: asks the audio worker for sounds as they are needed and keeps them as AudioBuffers.
// Nothing is rendered until someone wants it; a sound asked for before it exists is rendered at once and can be
// played a moment late by whoever asked (see Engine.fire).
export class Bank {
  constructor(c, onIR) {
    this.c = c; this.sounds = new Map();               // name -> { v: variants, bufs: [AudioBuffer], asked: Set, last, loop }
    this.variants = null; this.samples = 0; this.pending = 0; this.waiters = new Map(); this.errors = [];
    this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e) => {
      const m = e.data;
      if (m.ready) { this.variants = m.ready; const w = this.early; this.early = null; if (w) for (const [n, p] of w) this.want(n, p); return; }
      if (m.ir) { onIR(m.ir, m.left, m.right); return; }
      this.pending--;
      if (m.error) { this.errors.push(m.name + ': ' + m.error); return; }
      const S = this.sounds.get(m.name), b = new AudioBuffer({ length: m.data.length, sampleRate: m.sr, numberOfChannels: 1 }); b.copyToChannel(m.data, 0);
      S.bufs[m.v] = b; S.loop = m.loop; S.ready++; this.samples += m.data.length;
      const w = this.waiters.get(m.name); if (w) { this.waiters.delete(m.name); for (const f of w) f(); }
    };
    this.worker.onerror = (e) => { this.errors.push('worker: ' + e.message); };
  }
  // make sure at least one variant of a sound is on its way (pri: higher is sooner); all = every variant
  want(name, pri = 1, all = false) {
    if (!this.variants) { (this.early || (this.early = [])).push([name, pri]); return; }
    const n = this.variants[name]; if (!n) return;
    let S = this.sounds.get(name); if (!S) this.sounds.set(name, S = { v: n, bufs: new Array(n).fill(null), asked: new Set(), ready: 0, last: -1, loop: false });
    const list = [];
    for (let v = 0; v < (all ? n : 1); v++) if (!S.asked.has(v)) { S.asked.add(v); list.push([name, v, pri - v * 0.01]); }
    if (!list.length && S.asked.size < n && S.ready >= S.asked.size) { const v = S.asked.size; S.asked.add(v); list.push([name, v, Math.min(pri, 0.5)]); }   // one more variant, at leisure
    if (list.length) { this.pending += list.length; this.worker.postMessage({ want: list }); }
  }
  // a rendered variant to play, or null (then it is asked for, urgently); v: a fixed variant if given
  get(name, v) {
    const S = this.sounds.get(name);
    if (!S || !S.ready) { this.want(name, 10); return null; }
    if (v !== undefined) { const b = S.bufs[v % S.v]; if (b) return b; if (!S.asked.has(v % S.v)) { S.asked.add(v % S.v); this.pending++; this.worker.postMessage({ want: [[name, v % S.v, 10]] }); } }
    else if (S.ready < S.v) this.want(name, 1);
    let k = Math.floor(Math.random() * S.v); for (let i = 0; i < S.v; i++) { const j = (k + i) % S.v; if (S.bufs[j] && (j !== S.last || S.ready === 1)) { S.last = j; return S.bufs[j]; } }
    return S.bufs.find((b) => b) || null;
  }
  isLoop(name) { const S = this.sounds.get(name); return !!(S && S.loop); }
  // run fn once the sound exists
  when(name, fn) { const S = this.sounds.get(name); if (S && S.ready) { fn(); return; } let w = this.waiters.get(name); if (!w) this.waiters.set(name, w = []); w.push(fn); this.want(name, 10); }
  ir(kind, sr) { this.worker.postMessage({ ir: kind, sr }); }
  stats() { let ready = 0; for (const S of this.sounds.values()) ready += S.ready; return { sounds: this.sounds.size, variants: ready, pending: this.pending, megabytes: +(this.samples * 4 / 1048576).toFixed(1), errors: this.errors.slice(0, 3) }; }
}
