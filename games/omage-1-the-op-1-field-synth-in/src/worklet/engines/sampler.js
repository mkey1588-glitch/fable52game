// Sampler voice: reads ctx.sample with 4-point Hermite interpolation at a speed set by the key
// (A4 = recorded speed), loops with a cross-fade while the key is held and plays on to the end after
// release. Any jump the cross-fade cannot cover (retrigger, moved markers) is hidden by a decaying offset.
// Upward transposition is not band-limited: bright recordings alias the way hardware samplers do.
import { BASE_HZ, MAX_SECONDS, SPAN } from '../../shared/defs/engine-sampler.js';

const LEVEL = 1, KNEE = 0.85, ROOM = 1 - KNEE;
const lim = (v) => (v > 0 ? (v < SPAN ? v : SPAN) : 0);

// The sample is read with 4-point Hermite interpolation, clamped at both ends. The render loop does it in
// place (im, i0, i1, i2 = the four frames, fr = the fraction): a helper called per sample would put its
// position and its result on the heap whenever the call is not inlined.

/** Linear up to the knee, then bending towards full scale (gain can push the sample into it). */
function soft(x) {
  if (x > KNEE) { const d = (x - KNEE) / ROOM; return KNEE + (ROOM * d) / (1 + d); }
  if (x < -KNEE) { const d = (-x - KNEE) / ROOM; return -KNEE - (ROOM * d) / (1 + d); }
  return x;
}

export default class SamplerVoice {
  constructor(sr) {
    this.sr = sr;
    this.pos = 0; this.on = false; this.held = false; this.loop = false; this.fresh = false;
    this.gain = LEVEL;
    this.dcL = 0; this.dcR = 0; this.lastL = 0; this.lastR = 0; this.jump = false;
    this.dck = Math.exp(-1 / (0.003 * sr));
    this.tLast = -1;
  }

  noteOn(freq, vel, p, ctx) {
    this.held = true; this.loop = true;
    if (ctx.legato && this.on) return;
    const t = ctx.time || 0;
    // the voice was idle: nothing to stay continuous with
    if (t - this.tLast > 0.05 || t < this.tLast) { this.lastL = 0; this.lastR = 0; this.dcL = 0; this.dcR = 0; }
    this.on = true; this.fresh = true; this.jump = true;
  }

  noteOff() { this.held = false; }

  render(outL, outR, n, freq, p, ctx) {
    const s = ctx.sample, k = this.dck;
    const N = s && s.L ? Math.min(s.length || s.L.length, Math.floor(MAX_SECONDS * (s.sr || this.sr))) : 0;
    this.tLast = ctx.time || 0;
    let dcL = this.dcL, dcR = this.dcR, lastL = this.lastL, lastR = this.lastR, jump = this.jump;
    const ready = N >= 16;
    let on = this.on && ready, pos = this.pos, want = this.loop;

    // region in frames
    const SL = on ? s.L : null, SR = on ? s.R || s.L : null, last = N - 1, u = N / SPAN;
    let a = lim(p.start) * u, b = lim(p.end) * u;
    if (b > last) b = last;
    if (a > b) a = b;
    let li = lim(p.loopIn) * u, lo = lim(p.loopOut) * u;
    li = li < a ? a : li > b ? b : li;
    lo = lo < li ? li : lo > b ? b : lo;
    const len = lo - li, rev = p.direction >= 0.5, d = rev ? -1 : 1;

    let rate = (freq / BASE_HZ) * Math.pow(2, ((p.tune || 0) + (p.fine || 0) / 100) / 12) * (((s && s.sr) || this.sr) / this.sr);
    rate = rate > 32 ? 32 : rate > 0.01 ? rate : 0.01;

    // loop cross-fade length in frames: at least a few milliseconds, at most the audio beside the loop
    const canLoop = len >= 4 && len > rate * 2;
    let F = 0;
    if (canLoop) {
      const room = rev ? last - lo : li, min = 64 * (rate > 1 ? rate : 1);
      F = ((p.fade || 0) / 99) * len;
      if (F < min) F = min;
      if (F > len) F = len;
      if (F > room) F = room;
      if (F < 4) F = 0;
    }
    const X = rev ? li : lo, E = rev ? a : b, iF = F > 0 ? 1 / F : 0, edge = 96 * rate, iEdge = 1 / edge;
    if (this.fresh && on) { pos = rev ? b : a; this.fresh = false; }

    const held = this.held;
    if (want && !held) {
      // released: finish a cross-fade that is under way (one last wrap), otherwise leave the loop now
      const q = (pos - X) * d + F;
      if (!(canLoop && F > 0 && q > 0 && q < F)) { want = false; jump = true; }
    }
    let loop = want && canLoop;

    const g1 = LEVEL * Math.pow(10, (p.gain || 0) / 20), gStep = (g1 - this.gain) / n;
    let g = this.gain;

    for (let i = 0; i < n; i++) {
      let yl = 0, yr = 0;
      if (on) {
        if (loop) {
          let q = (pos - X) * d;
          if (q >= 0) {
            pos -= d * len; q -= len;
            if (q >= 0) { pos = X - d * len; jump = true; } else if (F === 0) jump = true;
            if (!held) { loop = false; want = false; }
          }
        }
        const dist = (E - pos) * d;
        if ((dist <= 0 && !loop) || pos < 0 || pos > last) on = false;
        else {
          let i0 = pos | 0, fr = pos - i0, im = i0 > 0 ? i0 - 1 : 0, i1 = i0 < last ? i0 + 1 : last, i2 = i0 + 1 < last ? i0 + 2 : last;
          let x0 = SL[i0], hc = (SL[i1] - SL[im]) * 0.5, hv = x0 - SL[i1], hw = hc + hv, ha = hw + hv + (SL[i2] - x0) * 0.5;
          yl = ((ha * fr - (hw + ha)) * fr + hc) * fr + x0;
          if (SR === SL) yr = yl;
          else {
            x0 = SR[i0]; hc = (SR[i1] - SR[im]) * 0.5; hv = x0 - SR[i1]; hw = hc + hv; ha = hw + hv + (SR[i2] - x0) * 0.5;
            yr = ((ha * fr - (hw + ha)) * fr + hc) * fr + x0;
          }
          if (loop) {
            if (F > 0) {
              const q = (pos - X) * d + F;
              if (q > 0) {
                const t = q * iF, tb = 1 - t, wa = 1 - t * (0.5 + 0.5 * t), wb = 1 - tb * (0.5 + 0.5 * tb), p2 = pos - d * len;
                // the same read at the other end of the loop
                i0 = p2 | 0; fr = p2 - i0; im = i0 > 0 ? i0 - 1 : 0; i1 = i0 < last ? i0 + 1 : last; i2 = i0 + 1 < last ? i0 + 2 : last;
                x0 = SL[i0]; hc = (SL[i1] - SL[im]) * 0.5; hv = x0 - SL[i1]; hw = hc + hv; ha = hw + hv + (SL[i2] - x0) * 0.5;
                yl = yl * wa + (((ha * fr - (hw + ha)) * fr + hc) * fr + x0) * wb;
                if (SR === SL) yr = yl;
                else {
                  x0 = SR[i0]; hc = (SR[i1] - SR[im]) * 0.5; hv = x0 - SR[i1]; hw = hc + hv; ha = hw + hv + (SR[i2] - x0) * 0.5;
                  yr = yr * wa + (((ha * fr - (hw + ha)) * fr + hc) * fr + x0) * wb;
                }
              }
            }
          } else if (dist < edge) { const e = dist * iEdge; yl *= e; yr *= e; }
          pos += d * rate;
        }
      }
      g += gStep;
      yl = soft(yl * g); yr = soft(yr * g);
      if (jump) { dcL = lastL - yl; dcR = lastR - yr; jump = false; }
      yl += dcL; yr += dcR; dcL *= k; dcR *= k;
      outL[i] = lastL = yl; outR[i] = lastR = yr;
    }

    if (dcL < 1e-9 && dcL > -1e-9) dcL = 0;
    if (dcR < 1e-9 && dcR > -1e-9) dcR = 0;
    if (ready) this.on = on;
    this.pos = pos; this.loop = want; this.jump = jump; this.gain = g1;
    this.dcL = dcL; this.dcR = dcR; this.lastL = lastL; this.lastR = lastR;
  }
}
