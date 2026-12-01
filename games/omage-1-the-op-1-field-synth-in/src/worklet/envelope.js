// ADSR amplitude envelope with exponential segments, rendered per sample.

const IDLE = 0, ATTACK = 1, DECAY = 2, SUSTAIN = 3, RELEASE = 4;

/** Map a 0..99 display value to seconds (1 ms .. ~12 s, perceptually even). */
export function envTime(v) {
  const x = (v > 0 ? (v < 99 ? v : 99) : 0) / 99;   // anything that is not a number counts as 0
  return 0.001 + 12 * x * x * x;
}

export class ADSR {
  constructor(sr) {
    this.sr = sr; this.stage = IDLE; this.v = 0;
    this.aRate = 1; this.dCoef = 0; this.rCoef = 0; this.sus = 1;
    this.sCoef = 1 - Math.exp(-1 / (0.005 * sr));   // how fast a held note follows sustain edits
    this.set(1, 30, 80, 20);
  }
  /** a, d, r in display units 0..99, s 0..99 (level). */
  set(a, d, s, r) {
    this.aRate = 1 / (envTime(a) * this.sr);
    this.dCoef = 1 - Math.exp(-4.6 / (envTime(d) * this.sr));
    this.rCoef = 1 - Math.exp(-4.6 / (envTime(r) * this.sr));
    this.sus = (s > 0 ? (s < 99 ? s : 99) : 0) / 99;
  }
  gate(on, retrigger = true) {
    if (on) { if (retrigger || this.stage === IDLE || this.stage === RELEASE) this.stage = ATTACK; } else if (this.stage !== IDLE) this.stage = RELEASE;
  }
  /** Fast release used for voice stealing. */
  kill() { this.stage = RELEASE; this.rCoef = 1 - Math.exp(-4.6 / (0.004 * this.sr)); }
  reset() { this.stage = IDLE; this.v = 0; }
  get active() { return this.stage !== IDLE; }
  get releasing() { return this.stage === RELEASE; }
  /** Write n envelope samples into out. Returns false when the envelope finished (voice can be freed). */
  render(out, n) {
    let v = this.v, stage = this.stage;
    if (!(v >= 0 && v <= 1)) { v = 0; stage = IDLE; }   // never carry a broken level on
    for (let i = 0; i < n; i++) {
      if (stage === ATTACK) {
        v += this.aRate;
        if (v >= 1) { v = 1; stage = DECAY; }
      } else if (stage === DECAY) {
        v += (this.sus - v) * this.dCoef;
        if (Math.abs(v - this.sus) < 1e-4) { v = this.sus; stage = SUSTAIN; }
      } else if (stage === RELEASE) {
        v -= v * this.rCoef;
        if (v < 1e-4) { v = 0; stage = IDLE; }
      } else if (stage === SUSTAIN) {
        // follows sustain edits while held, without a step
        if (v !== this.sus) { v += (this.sus - v) * this.sCoef; if (Math.abs(v - this.sus) < 1e-5) v = this.sus; }
      }
      out[i] = v;
    }
    this.v = v; this.stage = stage;
    return stage !== IDLE;
  }
}
