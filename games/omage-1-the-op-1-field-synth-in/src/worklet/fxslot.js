// One effect position (the patch effect of an instrument or the master effect) with click-free switching.
import FXS from './fx/index.js';

const BLOCK = 128;
const REBUILD_GAP = 64;   // blocks between two rebuilds of a failing effect

/**
 * Runs an effect in place. Switching it on or off crossfades between the dry and the processed signal;
 * after a type change the old effect fades out before the new one comes in.
 */
export class FxSlot {
  constructor(sr) {
    this.sr = sr;
    this.type = null; this.fx = null; this.on = false;
    this.mix = 0;                         // share of the processed signal, 0..1
    this.old = null; this.oldP = null;    // outgoing effect and the parameters it ran with
    this.up = 1 / (0.01 * sr); this.down = 1 / (0.03 * sr);
    this.dL = new Float32Array(BLOCK); this.dR = new Float32Array(BLOCK);
    this.cool = 0;
    this.fresh = true;                    // nothing has been heard yet: the first block needs no fade
  }

  /** Select the effect type (null = none). `params` = what the current effect is running with. */
  setType(type, params) {
    const fx = type && FXS[type] ? new FXS[type](this.sr) : null;
    if (this.mix > 0 && !this.old && this.fx) { this.old = this.fx; this.oldP = { ...params }; }
    if (!this.old) this.mix = 0;
    this.type = fx ? type : null; this.fx = fx;
  }

  setOn(on) {
    on = !!on;
    // a stale tail must not come back with the effect
    if (on && !this.on && this.mix === 0 && this.fx && this.fx.reset) this.fx.reset();
    this.on = on;
  }

  /** The effect threw: do without it. */
  fail() { this.fx = null; this.old = null; this.oldP = null; this.mix = 0; }

  /** The effect produced garbage: start it over from a clean state. */
  rebuild() {
    if (this.old) { this.old = null; this.oldP = null; this.mix = 0; }
    if (!this.fx || this.cool > 0) return;
    this.fx = new this.fx.constructor(this.sr);
    this.cool = REBUILD_GAP;
  }

  process(L, R, n, p, ctx) {
    let mix = this.mix, fx = this.fx;
    if (this.cool > 0) this.cool--;
    if (this.old) {
      if (mix > 0) { fx = this.old; p = this.oldP; } else { this.old = null; this.oldP = null; }
    }
    const target = this.on && fx && !this.old ? 1 : 0;
    if (this.fresh) { this.fresh = false; mix = this.mix = target; }
    if (!fx || (mix === 0 && target === 0)) return;
    if (mix === 1 && target === 1) { fx.process(L, R, n, p, ctx); return; }
    const dL = this.dL, dR = this.dR, step = target ? this.up : -this.down;
    for (let i = 0; i < n; i++) { dL[i] = L[i]; dR[i] = R[i]; }
    fx.process(L, R, n, p, ctx);
    for (let i = 0; i < n; i++) {
      mix += step; if (mix > 1) mix = 1; else if (mix < 0) mix = 0;
      L[i] = dL[i] + (L[i] - dL[i]) * mix; R[i] = dR[i] + (R[i] - dR[i]) * mix;
    }
    this.mix = mix;
  }
}
