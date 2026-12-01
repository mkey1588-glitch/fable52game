// The mixing desk: buses for the kinds of sound, a reverb send into the space the listener stands in, a gentle
// master compressor, a limiter and a soft ceiling, and the meters behind window.__audioProbe().
//   source -> bus (voices | steps | events | music | ambience) ----------------+
//   source -> rev -> [space sends] -> convolvers -> wet bus -------------------+-> sum -> comp -> limit -> ceiling -> out
export const BUSES = ['voices', 'steps', 'events', 'music', 'ambience', 'wet'];
export const SPACE_KINDS = ['room', 'lane', 'vault', 'hall', 'arena'];

export class Mixer {
  constructor(c) {
    this.c = c; const G = (v = 1) => { const g = c.createGain(); g.gain.value = v; return g; };
    this.out = G(0); this.out.connect(c.destination);
    // the ceiling: linear to 0.65, then bending over so that nothing can leave above 0.89
    const curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024 * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.65 ? a : 0.65 + 0.24 * Math.tanh((a - 0.65) / 0.24)); }
    this.ceil = c.createWaveShaper(); this.ceil.curve = curve; this.pre = G(0.5);                                   // the curve spans inputs of -2..2
    this.limit = c.createDynamicsCompressor(); this.set(this.limit, { threshold: -5, knee: 2, ratio: 20, attack: 0.002, release: 0.09 });
    this.comp = c.createDynamicsCompressor(); this.set(this.comp, { threshold: -22, knee: 14, ratio: 2.5, attack: 0.02, release: 0.3 });
    this.sum = G(0.85); this.sum.connect(this.comp); this.comp.connect(this.limit); this.limit.connect(this.pre); this.pre.connect(this.ceil); this.ceil.connect(this.out);
    this.bus = {}; this.meter = {};
    for (const k of BUSES) { this.bus[k] = G(1); this.bus[k].connect(this.sum); this.meter[k] = this.tap(this.bus[k]); }
    this.meter.master = this.tap(this.out);
    const sp = c.createChannelSplitter(2); this.out.connect(sp); this.meterL = this.tap(null); sp.connect(this.meterL.a, 0); this.meterR = this.tap(null); sp.connect(this.meterR.a, 1);
    // reverb: one input, a send and a convolver per kind of space; a convolver is only wired in while its send is open
    this.rev = G(1); this.space = {};
    for (const k of SPACE_KINDS) this.space[k] = { send: G(0), conv: null, on: false, w: 0 };
    this.hold = { peak: 0, on: false };
  }
  set(node, o) { for (const k in o) node[k].value = o[k]; }
  tap(node) { const a = this.c.createAnalyser(); a.fftSize = 16384; a.smoothingTimeConstant = 0; if (node) node.connect(a); return { a, d: new Float32Array(16384) }; }
  // the impulse response of a space has arrived from the worker
  setIR(kind, left, right) {
    const c = this.c, S = this.space[kind], b = c.createBuffer(2, left.length, c.sampleRate); b.copyToChannel(left, 0); b.copyToChannel(right, 1);
    S.conv = c.createConvolver(); S.conv.normalize = false; S.conv.buffer = b; S.send.connect(S.conv); S.conv.connect(this.bus.wet);
  }
  // weights 0..1 of each space; wet level overall
  setSpace(w, now) {
    for (const k of SPACE_KINDS) {
      const S = this.space[k], v = w[k] || 0; if (Math.abs(v - S.w) < 0.004 && (v > 0) === S.on) continue; S.w = v;
      if (v > 0.004 && !S.on && S.conv) { this.rev.connect(S.send); S.on = true; }
      S.send.gain.setTargetAtTime(v, now, 0.25);
      if (v <= 0.004 && S.on) { S.on = false; S.off = now + 1.5; }
    }
    for (const k of SPACE_KINDS) { const S = this.space[k]; if (!S.on && S.off && now > S.off) { S.off = 0; try { this.rev.disconnect(S.send); } catch (e) { /* was not connected */ } } }
  }
  fade(on, now) { this.out.gain.cancelScheduledValues(now); this.out.gain.setTargetAtTime(on ? 1 : 0, now, on ? 0.5 : 0.12); }
  // loudness of one meter over its last third of a second: [rms, peak]
  read(m) { m.a.getFloatTimeDomainData(m.d); let s = 0, p = 0; const d = m.d; for (let i = 0; i < d.length; i++) { const v = d[i]; s += v * v; const a = v < 0 ? -v : v; if (a > p) p = a; } return [Math.sqrt(s / d.length), p]; }
  // called every frame once a probe has been taken: keeps the highest output peak since the last probe
  track() { const m = this.meter.master, n = 2048, d = m.d; m.a.getFloatTimeDomainData(d); let p = this.hold.peak; for (let i = d.length - n; i < d.length; i++) { const a = d[i] < 0 ? -d[i] : d[i]; if (a > p) p = a; } this.hold.peak = p; }
  probe() {
    const rms = {}, r3 = (v) => +v.toFixed(4); let peak = 0;
    for (const k in this.meter) { const [r, p] = this.read(this.meter[k]); rms[k] = r3(r); if (k === 'master') peak = p; }
    const L = this.read(this.meterL)[0], R = this.read(this.meterR)[0]; peak = Math.max(peak, this.hold.peak); this.hold.peak = 0; this.hold.on = true;
    // brightness of the output: the frequency below which half of its energy lies would hide a hiss, so the centroid
    const a = this.meter.master.a, f = new Float32Array(a.frequencyBinCount); a.getFloatFrequencyData(f); let num = 0, den = 0; const hz = this.c.sampleRate / a.fftSize;
    for (let i = 2; i < f.length; i++) { const e = Math.pow(10, f[i] / 10); num += e * i * hz; den += e; }
    return { rms, peak: r3(peak), left: r3(L), right: r3(R), centroid: den > 1e-12 ? Math.round(num / den) : 0, reduction: +(this.comp.reduction + this.limit.reduction).toFixed(1) };
  }
}
