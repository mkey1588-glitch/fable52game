// Tiber bridges, parametric. kind 'bridge'; ctx.site.opts = { len, width, arches, type: 'stone' | 'timber' }.
// Local frame: +x along the deck, origin at mid-span, y = 0 = water level, upstream is -z.
// Stone: hump-backed deck on segmental/semicircular arches, travertine rings and piers, tufa and peperino
// spandrels, pointed upstream cutwaters, flood arches through the piers, basalt roadway between raised
// footways, parapets, approach ramps. Timber: the Pons Sublicius, an all-timber pile bridge (no iron).
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { bridgeStone, bridgeStoneFar } from './bridge_stone.js';
import { bridgeTimber } from './bridge_timber.js';

// Shared layout: deck profile, spans, piers.
export function layout(ctx) {
  const o = (ctx.site && ctx.site.opts) || {}, len = o.len || 120, W = o.width || 8, type = o.type === 'timber' ? 'timber' : 'stone';
  const r = ctx.site && ctx.site.rect, rl = r ? r[2] - len / 2 : 16, rampL = rl > 4 && rl < 40 ? rl : 16;
  const abut = 5, crown = type === 'timber' ? abut + Math.min(1.6, len * 0.014) : abut + Math.min(4, len * 0.045);
  const end = (sg) => { const t = ctx.groundY ? ctx.groundY(sg * (len / 2 + rampL), 0) : 0; return t > 1 ? Math.max(2.6, Math.min(abut, t)) : 3.6; };
  const yA = end(-1), yB = end(1), half = len / 2;
  const Y = (x) => {                                            // top of the roadway
    const a = Math.abs(x);
    if (a <= half) return abut + (crown - abut) * (1 - Math.pow(a / half, 1.6));
    const t = Math.min(1, (a - half) / rampL); return abut + ((x < 0 ? yA : yB) - abut) * t;
  };
  const n = Math.max(1, Math.round(o.arches || len / 26)), tp = n > 1 ? Math.max(3.2, Math.min(8, 0.24 * len / n)) : 0, s = (len - (n - 1) * tp) / n;
  const ys = 1.0, arches = [], piers = [];
  for (let i = 0; i < n; i++) {
    const x0 = -half + i * (s + tp), xc = x0 + s / 2, rise = Math.min(s / 2, Y(xc) - 1.3 - ys), R = (s * s / 4 + rise * rise) / (2 * rise);
    arches.push({ x0, x1: x0 + s, xc, rise, R, cy: ys + rise - R, apex: ys + rise });
    if (i < n - 1) {
      const xp = x0 + s + tp / 2, fw = Math.max(1.3, tp * 0.42), sill = 2.6, top = Y(xp) - 1.5, sp = Math.min(top - fw / 2, sill + 1.8);
      piers.push({ x: xp, tp, flood: sp > sill + 0.25 ? { w: fw, sill, sp } : null });
    }
  }
  const xs = [-half - rampL, -half];                           // stations of the roadway (piecewise straight)
  const ns = Math.max(8, Math.round(len / 9)); for (let i = 1; i <= ns; i++) xs.push(-half + len * i / ns);
  xs.push(half + rampL);
  return { len, W, type, rampL, abut, crown, yA, yB, half, Y, n, tp, s, ys, arches, piers, xs };
}

export function build(ctx) {
  const L = layout(ctx), g = new Geo(1 << 13), far = ctx.lod === 'far';
  if (L.type === 'timber') bridgeTimber(g, L, far); else if (far) bridgeStoneFar(g, L); else bridgeStone(g, L);
  const { xs, Y, W, half, rampL } = L, hw = W / 2 - 0.45, decks = [];
  for (let i = 0; i < xs.length - 1; i++) {                    // the roadway: one plane per straight piece
    const xa = xs[i], xb = xs[i + 1], a = (Y(xb) - Y(xa)) / (xb - xa);
    decks.push({ poly: [[xa, -hw], [xb, -hw], [xb, hw], [xa, hw]], plane: [a, 0, Y(xa) - a * xa] });
  }
  const anchors = {
    deckA: [-half - rampL, Y(-half - rampL), 0], deckB: [half + rampL, Y(half + rampL), 0], crown: [0, Y(0), 0],
    abutA: [-half, Y(-half), 0], abutB: [half, Y(half), 0],
    // clear waterways for boats: [x centre, y of the soffit apex, half clear width]
    spans: L.type === 'timber' ? L.bents.slice(0, -1).map((x, i) => [(x + L.bents[i + 1]) / 2, L.Y((x + L.bents[i + 1]) / 2) - 1.0, (L.bents[i + 1] - x) / 2 - 0.5])
      : L.arches.map((a) => [a.xc, a.apex, (a.x1 - a.x0) / 2 - 0.6]),
    piers: L.type === 'timber' ? L.bents.map((x) => [x, 0, 0]) : L.piers.map((p) => [p.x, 0, 0]),
    view: [half * 0.5, Y(0) + 9, -W / 2 - Math.max(40, L.len * 0.45)],
  };
  const res = { anchors, decks, lights: [], info: { len: L.len, width: W, type: L.type, arches: L.n, crownY: L.crown } };
  if (far) res.far = g; else res.near = g;
  return res;
}
