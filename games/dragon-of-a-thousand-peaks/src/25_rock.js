// ============================================================================
// 25_rock — the karst: every pillar of K.world.spires as bedded, jointed, stained limestone.
//   geometry : a cylinder grid per pillar following K.world.spireR + relief (beds, blocks, joints, chimneys,
//              real ledge shelves, undercuts, caves, carvings), soil caps, secondary towers, boulders, dripstone
//   material : baked tileable limestone set (albedo / normal+cavity+roughness), world triplanar at two scales,
//              a non-repeating stratigraphic column in world Y, streak stains, calcite, lichen, moss, damp
//   features : natural arch through needleW · colossus + niche wall + rock-cut stair grooves on Temple Peak ·
//              leaning needle with a chockstone at wallR · caves with dripstone · needleE is columnar basalt
//   exports  : K.rock = { R, topY, inside, ledges, flakes, caves, features, mat, tex, ... } (see the end of the file)
// ============================================================================
const W = K.world, { sat, lerp, smooth, clamp } = K, TAU = Math.PI * 2, DEG = Math.PI / 180;
const rock = K.rock = { ledges: [], flakes: [], caves: [], features: {}, tex: {} };
const wrapPi = t => { t = (t + Math.PI) % TAU; if (t < 0) t += TAU; return t - Math.PI; };
const ih = (a, b) => K.hash(a, b);

// ---------------------------------------------------------------- stratigraphic column (global, horizontal beds)
const SY0 = -40, SDY = 0.05, SN = 8192, SSPAN = SN * SDY, SM = SN * 2;
const bY0 = [], bY1 = [], bP = [], bTint = [], bVal = [], bKind = [], bL = [], bQ = [], bOff = [];
const bedIx = new Uint16Array(SM);
{
  const r = K.rng(90210), end = SY0 + SSPAN; let y = SY0;
  const push = (t, p, tint, val, kind) => {
    if (y + t > end - .3) t = end - y;
    bY0.push(y); y += t; bY1.push(y); bP.push(clamp(p, -1.1, 1)); bTint.push(sat(tint)); bVal.push(sat(val)); bKind.push(kind);
    bL.push(kind === 0 ? 4 + r() * 5 : kind === 1 ? 2.5 + t * (1 + r() * 2) : kind === 2 ? 2.5 + r() * 3 : 4);
    bQ.push([.35, .45, .25, .15][kind]); bOff.push(r() * 50);
  };
  while (y < end - 1e-6) {
    const mk = r(), mp = (r() - .5) * .8, mt = r(), mv = .4 + r() * .5, yEnd = Math.min(end, y + 6 + r() * 15);
    const kind = mk < .28 ? 0 : mk < .72 ? 1 : 2;                       // 0 massive cliff-former, 1 blocky, 2 thin-bedded
    while (y < yEnd - .2 && y < end - 1e-6) {
      if (kind === 0) push(3.5 + r() * 5.5, mp + .3 + r() * .3, mt + (r() - .5) * .2, mv + (r() - .5) * .2, 0);
      else if (kind === 1) push(.9 + r() * 2.2, mp + (r() - .5) * .55, mt + (r() - .5) * .35, mv + (r() - .5) * .3, 1);
      else push(.5 + r() * .8, mp - .15 + (r() - .5) * .3, mt + (r() - .5) * .4, mv + (r() - .5) * .35, 2);
    }
    if (y < end - 1e-6) push(.3 + r() * .45, mp - .55 - r() * .4, .3 * r(), .12 + .2 * r(), 3);   // recessive parting (shaly, damp, mossy)
  }
  let b = 0; for (let i = 0; i < SM; i++) { const yy = SY0 + (i + .5) * SDY * .5; while (b < bY1.length - 1 && yy >= bY1[b]) b++; bedIx[i] = b; }
}
const bedOf = y => { let i = Math.floor((y - SY0) * 40) % SM; if (i < 0) i += SM; return bedIx[i]; };

// ---------------------------------------------------------------- per-pillar parameters
const PP = [], HERO_CS = { temple: .66, gate: .7, wallL: .72, wallR: .72, needleE: .8, needleW: .8, shelf: 1.1, isle: .42 };
const CAM = { x: -58, z: 184 };
function mkP(s, o = {}) {
  const hero = s.i < 8 || !!o.hero, dCam = Math.hypot(s.x - CAM.x, s.z - CAM.z), r = K.rng(s.seed * 977 + 13);
  const P = { s, hero, dCam, Rref: s.r * .85, w: .012 * s.h, led: o.tower ? [] : W.spireLedges(s), joints: [], caves: [], fineTh: [], fineY: [], mods: [], rimW: 2.2, rimH: hero ? .7 : 2, y0: -8, lx: 0, lz: 0 };
  Object.assign(P, o);
  if (P.cs === undefined) P.cs = hero ? HERO_CS[s.name] : dCam < 600 ? 3.4 : dCam < 1200 ? 6 : dCam < 2000 ? 10 : 15;
  if (P.amp === undefined) P.amp = hero ? 1 : clamp(P.cs / 3, 1.15, 3);
  P.circ = TAU * P.Rref; P.arcK = Math.max(1, Math.round(P.circ * .18)) / .18 / TAU;   // arc coordinate that closes exactly on the streak textures
  // chimneys (wide, deep) and cracks (narrow) — vertical joints running through many beds
  const nCh = o.tower ? 0 : hero ? 6 + (r() * 4 | 0) : 3 + (r() * 3 | 0), nCr = Math.round(P.circ / ((hero ? 4.5 : 8) * P.amp));
  const keep = o.keepOut || [];
  for (let i = 0; i < nCh + nCr; i++) {
    const ch = i < nCh, span = (s.h - P.y0) * (ch ? .3 + r() * .5 : .1 + r() * .35), y0 = P.y0 + r() * (s.h - P.y0 - span * .8), a = (r() - .5) * P.circ, hw = (ch ? 1.0 + r() * 1.7 : .22 + r() * .4) * P.amp, depth = (ch ? 1.2 + r() * 1.6 : .3 + r() * .6) * P.amp;
    const deg = a / P.Rref / DEG; if (keep.some(k => deg > k[0] && deg < k[1] && (ch || k[2]))) continue;
    P.joints.push({ a, hw, depth, y0, y1: y0 + span, ch });
  }
  PP[s.i] = P; return P;
}
function bucketJoints(P) {
  const NB = 96; P.jb = Array.from({ length: NB }, () => []);
  for (const j of P.joints) { const t0 = (j.a - j.hw) / P.Rref, t1 = (j.a + j.hw) / P.Rref; for (let b = Math.floor((t0 + Math.PI) / TAU * NB); b <= Math.floor((t1 + Math.PI) / TAU * NB); b++) { const l = P.jb[((b % NB) + NB) % NB]; if (!l.includes(j)) l.push(j); } }
}
const vor2 = (x, z, o) => {   // jittered-grid Voronoi: o.id cell hash, o.d1, o.d2
  const xi = Math.floor(x), zi = Math.floor(z); let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const px = xi + i + ih(xi + i, zi + j), pz = zi + j + ih(xi + i + 57, zi + j + 113), d = Math.hypot(px - x, pz - z); if (d < d1) { d2 = d1; d1 = d; id = ih(xi + i + 7, zi + j + 3); } else if (d < d2) d2 = d; }
  o.id = id; o.d1 = d1; o.d2 = d2; return o;
};
const _v = {};

// Temple Peak: halls, galleries and the cliff stair are pinned to the south and east faces using spireR, so there the
// relief is held within about a metre of it (returns the allowed [lo, hi] offsets from spireR, or null outside)
const _zn = [0, 0];
function templeZone(y, th) {
  if (y < 52 || th < -58 * DEG || th > 150 * DEG) return null;
  const k = smooth(52, 57, y) * smooth(-58 * DEG, -48 * DEG, th) * (1 - smooth(140 * DEG, 150 * DEG, th)); if (k <= 0) return null;
  const mid = smooth(53.5, 55, y) * (1 - smooth(60.5, 62, y)) * smooth(44 * DEG, 50 * DEG, th) * (1 - smooth(118 * DEG, 124 * DEG, th));   // the mid-terrace platform
  _zn[0] = lerp(-4, -1, k); _zn[1] = lerp(lerp(4, .85, k), -.06, mid); return _zn;
}

// ---------------------------------------------------------------- THE displaced shape
// masks written by R() for the vertex being evaluated: macro occlusion, stain, moss, calcite
let gAO = 1, gSt = 0, gMo = 0, gCa = 0, gShelf = 1, gTal = 0;
function R(s, y, th) {
  if (y > s.h) return 0;
  const P = PP[s.i]; th = wrapPi(th);
  const amp = P.amp, arc = th * P.Rref;
  // --- ledges become real shelves: the smooth step of spireR is squeezed into a horizontal tread at the ledge height
  //     (only along ~2/3 of the perimeter — elsewhere the step stays a steep ramp, so the tiers are not perfect rings)
  const led = P.led, a = 2 * P.w; let yq = y, below = 1e9, above = 1e9, kb = -1; gShelf = 1;
  for (let k = 0; k < led.length; k++) {
    const d = y - led[k]; if (d < -40 || d > a) continue;
    const sh = smooth(.28, .46, K.noise2(arc * .045 + k * 5.3, s.seed + k * 1.7)), w = P.w * sh;
    if (d < 0) { if (-d < below) { below = -d; kb = k; gShelf = sh; } if (-d < a) yq = led[k] - a + (d + a) * (a - w) / a; }
    else { if (d < above) { above = d; gShelf = sh; } yq = led[k] + w + d * (a - w) / a; }
  }
  const r0 = P.base ? P.base(yq, th) : W.spireR(s, Math.max(0, yq), th);
  let d = 0; gAO = 1; gSt = 0; gMo = 0; gCa = 0; gTal = P.tower ? 0 : 1 - smooth(.085, .15, y / s.h);
  if (P.columnar) {
    // --- columnar jointing: polygonal columns, each proud or recessed, broken by cross joints; chaotic entablature bands
    const ck = arc / P.cw, k = Math.floor(ck), f = ck - k, hk = ih(k + 911, s.seed), hk2 = ih(k + 77, s.seed + 5);
    const ent = smooth(.62, .75, K.noise2(y * .045 + 3.1, s.seed));
    let dc = (hk - .5) * 1.25;
    const seg = Math.floor((y + hk2 * 40) / (2.2 + 3 * hk)), hs = ih(seg + k * 31, 7); dc += (hs - .5) * .3;
    if (hs < .09) { dc -= 1.1; gAO *= .6; }
    const e = Math.abs(f - .5) * 2; dc -= .2 * e * e + .6 * smooth(.84, 1, e);
    gAO *= 1 - .6 * smooth(.78, 1, e) * (1 - ent); gSt += .35 * smooth(.8, 1, e);
    d += lerp(dc, (K.noise2(arc * .5, y * .5) - .5) * 1.6 + (ih(Math.floor(arc / 1.3), Math.floor(y / 1.1)) - .5) * .7, ent);
    d += .8 * (K.noise2(arc * .11 + s.seed, y * .02) - .5);
    const yt = s.h * (.8 + .17 * ih(k + 5, s.seed + 9)); if (y > yt) { d -= 1.5 + .6 * hk2; gMo += .4; }   // organ-pipe tops: every column ends at its own height
  } else {
    // --- bedding (each bed swells and thins along its length)
    const bi = bedOf(y), kind = bKind[bi];
    d += bP[bi] * [.78, .46, .3, .9][kind] * amp * (.35 + 1.3 * K.noise2(arc * .07 + bi * 3.7, s.seed + bi * .37));
    if (kind === 3) { gMo += .7; gAO *= .72; } else if (bP[bi] < -.35) gAO *= .88;
    // --- blocky fracturing inside the bed
    const L = bL[bi] * amp, kk = Math.floor(arc / L + bOff[bi] + .3 * K.noise2(y * .23, arc * .06 + bi)), hb = ih(bi * 131 + s.seed * 17, kk);
    d += (hb - .5) * bQ[bi] * amp;
    if (hb < .07 && kind !== 3) { d -= .5 * amp; gAO *= .7; gMo += .3; }             // a block has fallen out
    // --- buttresses and exfoliation scarps: smooth lobes snapped to angular steps
    let rb = (2.1 * (K.noise2(arc * .13 + s.seed, y * .022) - .5) + .7 * (K.noise2(arc * .45, y * .09 + s.seed) - .5)) * amp;
    const q = .45 * amp; rb = lerp(rb, Math.round(rb / q) * q, .75); d += rb;
    // --- big bites: slabs that have peeled away, leaving square-cut alcoves with a roof
    const ba = arc / (9 * amp) + .37 * Math.floor(y / (6.5 * amp)), by = y / (6.5 * amp), hq = ih(Math.floor(ba) + s.seed * 53, Math.floor(by) + 7);
    if (hq < .17 && !P.tower) { const fa = ba - Math.floor(ba), fy = by - Math.floor(by), m = smooth(0, .06, fa) * (1 - smooth(.82 - .3 * hq, .88 - .3 * hq, fa)) * smooth(0, .05, fy) * (1 - smooth(.7, .76, fy)); d -= (.7 + 3 * hq) * amp * m; gAO *= 1 - .3 * m; gSt += .25 * m; }
  }
  // --- vertical joints and chimneys
  const jb = P.jb[Math.min(95, Math.floor((th + Math.PI) / TAU * 96))];
  for (let i = 0; i < jb.length; i++) {
    const j = jb[i]; if (y < j.y0 || y > j.y1) continue;
    let da = Math.abs(arc - j.a); if (da > P.circ * .5) da = P.circ - da;
    const t = da / j.hw; if (t >= 1) continue;
    const f = (t < .55 ? 1 : 1 - (t - .55) / .45) * smooth(j.y0, j.y0 + 3, y) * (1 - smooth(j.y1 - 3, j.y1, y));
    d -= j.depth * f; gAO *= 1 - (j.ch ? .62 : .5) * f; gSt += (j.ch ? .7 : .45) * f; gMo += .45 * f;
  }
  // --- under the ledges: broken lip, undercut, water stains running down
  if (below < 40) {
    if (below < 2.2 && gShelf > .5) {                                           // broken edge: blocks missing from the lip
      const bk = Math.floor(arc / (1.6 * amp) + kb * 7.3), h1 = ih(bk + s.seed * 31, kb + 5), h2 = ih(bk, kb + 11 + s.seed);
      if (h1 < .45 && below < .5 + 1.7 * h2) { const rUp = W.spireR(s, led[kb] + P.w, th); d -= Math.max(0, r0 - rUp) * (.25 + .6 * h2); gMo += .5; }
    }
    const uc = smooth(.9, 1.7, below) * (1 - smooth(2.6, 6.5, below)) * gShelf;
    d -= .6 * amp * uc; gAO *= 1 - .3 * uc;
    gSt += 1.1 * Math.exp(-below / 9) * smooth(.3, .75, K.noise2(arc * .16 + kb * 9.1, s.seed));
  }
  if (above < 1.4) gMo += .8 * (1 - above / 1.4);
  // --- caves and alcoves (arched mouth, flat floor)
  for (let i = 0; i < P.caves.length; i++) {
    const c = P.caves[i]; let da = arc - c.a; if (da > P.circ * .5) da -= P.circ; else if (da < -P.circ * .5) da += P.circ;
    const u = da / c.rw, v = (y - c.y) / c.rh;
    if (Math.abs(u) < 1.3 && v > -1 - 9 / c.rh && v < 1.3) {
      const top = 1 - .55 * u * u, e = v > 0 ? Math.max(Math.abs(u), v / Math.max(.2, top)) : Math.max(Math.abs(u), -v * 1.6);
      const f = 1 - smooth(.7, 1, e);
      if (f > 0) { d = lerp(d, Math.min(d, 0) * .4 - c.depth * (.8 + .2 * K.noise2(arc * .9, y * .9)), f); gAO *= 1 - .9 * f; }
      gMo += .35 * smooth(1.3, .95, e) * (1 - f);
      if (v < -.6 && Math.abs(u) < .95) { const dn = (-v - .6) * c.rh; gSt += .8 * Math.exp(-dn / 4); gCa += .95 * Math.exp(-dn / 3.5) * (1 - Math.abs(u)) * smooth(.3, .6, K.noise2(arc * 1.1, c.y)); }
    }
  }
  d += (K.noise2(arc * 1.9, y * 1.7) - .5) * .14;
  // --- special features of this pillar (carvings, steps, benches …)
  for (let i = 0; i < P.mods.length; i++) d = P.mods[i](y, th, arc, r0, d);
  if (P.zone) { const z = P.zone(y, th); if (z) { const rt = W.spireR(s, Math.max(0, y), th); return clamp(r0 + d, rt + z[0], rt + z[1]); } }
  return Math.max(.3, r0 + d);
}
rock.R = (s, y, th) => R(s, y, th);
// is a point inside rock (pillars with relief, secondary towers)? returns the pillar/tower or null
rock.inside = (x, y, z, pad = 0) => {
  for (const P of PP) { const s = P.s; if (y > s.h || y < P.y0 - 30) continue; const dx = x - s.x - P.lx * (y - s.h), dz = z - s.z - P.lz * (y - s.h), d2 = dx * dx + dz * dz, Rm = s.r * 1.9 + pad + 3; if (d2 > Rm * Rm) continue; if (d2 < Math.pow(R(s, y, Math.atan2(dz, dx)) + pad, 2)) return s; }
  return null;
};

// top surface (soil cap, rock rim) ------------------------------------------------------------
function Rtop(P, th) {
  if (!P.rt) { const n = 720; P.rt = new Float32Array(n + 1); for (let i = 0; i <= n; i++) P.rt[i] = R(P.s, P.s.h - .001, -Math.PI + TAU * i / n); }
  const f = (wrapPi(th) + Math.PI) / TAU * 720, i = Math.floor(f); return lerp(P.rt[i], P.rt[Math.min(720, i + 1)], f - i);
}
let gSoil = 0;
function topY(s, x, z) {
  const P = PP[s.i], dx = x - s.x, dz = z - s.z, rho = Math.hypot(dx, dz), th = Math.atan2(dz, dx), d = Rtop(P, th) - rho;
  gSoil = 0; if (d <= 0) return s.h;
  if (P.siteR && rho < P.siteR) { gSoil = 1; return s.h - .04; }
  if (P.columnar) { vor2(x * .62, z * .62, _v); gSoil = smooth(1.5, 3, d) * smooth(.45, .65, K.noise2(x * .3, z * .3)); return s.h + smooth(0, .15, d) * (.1 + 1.5 * _v.id * _v.id * (1 - smooth(1, 3.5, d))) - .25 * smooth(.12, .0, _v.d2 - _v.d1); }
  const arc = th * P.Rref, rw = Math.min(P.rimW * (.5 + 1.5 * K.noise2(arc * .17, s.seed + 3)), s.topR * .45), rag = rw + 1.4 * (K.noise2(arc * .5, s.seed + 9) - .3) + .7 * (K.noise2(x * 1.1, z * 1.1) - .5);
  const hb = ih(Math.floor(arc / .9) + s.seed * 3, Math.floor(d / .7)), rim = smooth(0, .2, d) * (1 - smooth(rag * .55, rag, d));
  const pav = smooth(.6, .7, K.noise2(x * .16 + s.seed, z * .16) * .7 + K.noise2(x * .6, z * .6) * .3);
  gSoil = smooth(rag - .25, rag + .15, d) * (1 - pav);
  const ks = P.siteR ? smooth(P.siteR, P.siteR + .8, rho) : 1;
  return s.h - .04 * (1 - ks) + ks * (rim * (.08 + P.rimH * hb * hb) + gSoil * (.16 + .1 * K.noise2(x * .5, z * .5)) + pav * .12 * ih(Math.floor(x / .8), Math.floor(z / .8)));
}
rock.topY = (s, x, z) => topY(s, x, z);

// ---------------------------------------------------------------- geometry
const mkGeo = (pos, nrm, msk, mc, idx) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('aM', new THREE.BufferAttribute(msk, 4)); g.setAttribute('aC', new THREE.BufferAttribute(mc, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
};
function buildPillar(s) {
  const P = PP[s.i], hero = P.hero, e = hero ? .02 : .05 * P.amp, cs = P.cs;
  // ---- columns (azimuths): uniform + snapped to the walls of chimneys/cracks + refined windows
  let ths = []; const NA0 = Math.max(P.tower ? 14 : 20, Math.round(P.circ / cs));
  for (let i = 0; i < NA0; i++) ths.push(-Math.PI + TAU * i / NA0);
  if (hero) {
    for (const j of P.joints) for (const f of [-1, -.55, .55, 1]) ths.push(wrapPi((j.a + f * j.hw) / P.Rref));
    for (const f of P.fineTh) for (let t = f[0]; t < f[1]; t += f[2] / P.Rref) ths.push(wrapPi(t));
    if (P.columnar) { const n = Math.round(P.circ / P.cw); for (let k = 0; k < n; k++) for (const f of [-.08, .08, .5]) ths.push(wrapPi((k + f) * P.cw / P.Rref)); }
  }
  ths.sort((a, b) => a - b); { const mg = (hero ? .06 : .3) / P.Rref, o = [ths[0]]; for (let i = 1; i < ths.length; i++) if (ths[i] - o[o.length - 1] > mg) o.push(ths[i]); ths = o; }
  const NA = ths.length, NC = NA + 1;
  // ---- rows: strips between bed boundaries / ledges, split so every step is a crisp tread
  const yLo = P.tower ? P.y0 : -1.2, gy = P.tower ? P.y0 : Math.min(-3, W.h(s.x, s.z) - 3), ys = [], rf = [];
  if (!P.tower) for (const y of [gy, gy * .6, gy * .3]) if (y < -1.5) { ys.push(y); rf.push(0); }
  let B = [];
  if (!P.columnar) for (let b = 0; b < bY1.length; b++) { const y1 = bY1[b]; if (y1 > yLo + .2 && y1 < s.h - .25 && (hero ? bY1[b] - bY0[b] > (P.tower || cs > .75 ? .8 : .55) || bKind[b] === 3 : bY1[b] - bY0[b] >= cs * 1.1)) B.push([y1, 0]); }
  for (const yl of P.led) B.push([yl, 1]);
  B.sort((a, b) => a[0] - b[0]); { const o = []; for (const b of B) { const l = o[o.length - 1]; if (l && b[0] - l[0] < Math.max(.14, cs * (hero ? .2 : .5))) { if (b[1]) o[o.length - 1] = b; } else o.push(b); } B = o; }
  const bnd = [yLo, ...B.map(b => b[0]), s.h];
  for (let k = 0; k < bnd.length - 1; k++) {
    const a = bnd[k] + (k ? e : 0), b = k === bnd.length - 2 ? s.h - .001 : bnd[k + 1] - e; let step = cs;
    for (const f of P.fineY) if (b > f[0] && a < f[1]) step = Math.min(step, f[2]);
    const n = Math.max(1, Math.ceil((b - a) / step));
    for (let i = 0; i <= n; i++) { ys.push(a + (b - a) * i / n); rf.push(i === 0 ? 1 : i === n ? 2 : 0); }
  }
  const NR = ys.length, nv = NR * NC, capRings = P.tower ? [.7, .35] : hero ? [.992, .975, .955, .93, .9, .86, .81, .75, .68, .6, .5, .4, .3, .2, .1] : [.9, .6, .25], nk = capRings.length;
  const nvAll = nv + NC * (nk + 1) + 1, pos = new Float32Array(nvAll * 3), nrm = new Float32Array(nvAll * 3), msk = new Float32Array(nvAll * 4), mc = new Float32Array(nvAll * 2), rad = new Float32Array(nv);
  const cs_ = new Float32Array(NA), sn_ = new Float32Array(NA); for (let i = 0; i < NA; i++) { cs_[i] = Math.cos(ths[i]); sn_[i] = Math.sin(ths[i]); }
  for (let j = 0; j < NR; j++) {
    const y = ys[j], ax = s.x + P.lx * (y - s.h), az = s.z + P.lz * (y - s.h);
    for (let i = 0; i < NA; i++) {
      const r = R(s, y, ths[i]), v = j * NC + i; rad[v] = r;
      pos[v * 3] = ax + cs_[i] * r; pos[v * 3 + 1] = y; pos[v * 3 + 2] = az + sn_[i] * r;
      msk[v * 4] = gAO; msk[v * 4 + 1] = Math.min(1.5, gSt); msk[v * 4 + 2] = Math.min(1.5, gMo); msk[v * 4 + 3] = ths[i] * P.arcK; mc[v * 2] = Math.min(1, gCa); mc[v * 2 + 1] = -gTal;
    }
    const v = j * NC + NA, v0 = j * NC; rad[v] = rad[v0];
    pos[v * 3] = pos[v0 * 3]; pos[v * 3 + 1] = y; pos[v * 3 + 2] = pos[v0 * 3 + 2];
    msk[v * 4] = msk[v0 * 4]; msk[v * 4 + 1] = msk[v0 * 4 + 1]; msk[v * 4 + 2] = msk[v0 * 4 + 2]; msk[v * 4 + 3] = (ths[0] + TAU) * P.arcK; mc[v * 2] = mc[v0 * 2]; mc[v * 2 + 1] = mc[v0 * 2 + 1];
  }
  // ---- normals (one-sided at strip ends so walls stay crisp) + concavity darkening
  for (let j = 0; j < NR; j++) {
    const ja = rf[j] === 1 ? j : Math.max(0, j - 1), jb = rf[j] === 2 ? j : Math.min(NR - 1, j + 1), j3a = Math.max(0, j - 3), j3b = Math.min(NR - 1, j + 3);
    for (let i = 0; i < NC; i++) {
      const il = (i === 0 ? NA - 1 : i - 1), ir = (i >= NA - 1 ? i + 1 - NA : i + 1), v = j * NC + i;
      const A = (ja * NC + i) * 3, Bq = (jb * NC + i) * 3, Lq = (j * NC + il) * 3, Rq = (j * NC + ir) * 3;
      const ux = pos[Bq] - pos[A], uy = pos[Bq + 1] - pos[A + 1], uz = pos[Bq + 2] - pos[A + 2], vx = pos[Rq] - pos[Lq], vy = pos[Rq + 1] - pos[Lq + 1], vz = pos[Rq + 2] - pos[Lq + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
      nrm[v * 3] = nx / l; nrm[v * 3 + 1] = ny / l; nrm[v * 3 + 2] = nz / l;
      if (hero) {
        const i3l = ((i % NA) - 3 + NA) % NA, i3r = ((i % NA) + 3) % NA, av = (rad[j * NC + i3l] + rad[j * NC + i3r] + rad[j3a * NC + i] + rad[j3b * NC + i]) * .25;
        msk[v * 4] *= 1 - .5 * sat((av - rad[v]) * .7);
      }
    }
  }
  // ---- soil / rock cap
  let o = nv;
  for (let k = 0; k <= nk; k++) for (let i = 0; i < NC; i++) {
    const ii = i % NA, rt = rad[(NR - 1) * NC + ii], f = k === 0 ? 1 : capRings[k - 1], x = s.x + cs_[ii] * rt * f, z = s.z + sn_[ii] * rt * f;
    const y = k === 0 ? s.h : topY(s, x, z);
    pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; msk[o * 4] = 1; msk[o * 4 + 2] = k === 0 ? 0 : .3; msk[o * 4 + 3] = msk[((NR - 1) * NC + i) * 4 + 3]; mc[o * 2 + 1] = k === 0 ? 0 : gSoil; o++;
  }
  pos[o * 3] = s.x; pos[o * 3 + 1] = topY(s, s.x + .01, s.z); pos[o * 3 + 2] = s.z; msk[o * 4] = 1; msk[o * 4 + 2] = .3; mc[o * 2 + 1] = gSoil; const ctr = o;
  // ---- indices
  const idx = new Uint32Array((NR - 1) * NA * 6 + nk * NA * 6 + NA * 3); let q = 0;
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const a = j * NC + i, b = a + NC; idx[q++] = a; idx[q++] = b; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = b; idx[q++] = b + 1; }
  for (let k = 0; k < nk; k++) for (let i = 0; i < NA; i++) { const a = nv + k * NC + i, b = a + NC; idx[q++] = a; idx[q++] = b; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = b; idx[q++] = b + 1; }
  for (let i = 0; i < NA; i++) { const a = nv + nk * NC + i; idx[q++] = a; idx[q++] = ctr; idx[q++] = a + 1; }
  const g = mkGeo(pos, nrm, msk, mc, idx);
  // cap normals: recompute for the cap only (walls keep the crisp normals)
  { const cp = new THREE.BufferGeometry(); cp.setAttribute('position', g.attributes.position); cp.setIndex(new THREE.BufferAttribute(idx.subarray((NR - 1) * NA * 6), 1)); cp.computeVertexNormals(); const n2 = cp.attributes.normal.array; for (let v = nv; v < nvAll; v++) { nrm[v * 3] = n2[v * 3]; nrm[v * 3 + 1] = n2[v * 3 + 1]; nrm[v * 3 + 2] = n2[v * 3 + 2]; } }
  return g;
}

// ---------------------------------------------------------------- secondary towers, flakes, the leaning needle
// a slim satellite pillar standing against (or beside) a parent pillar; its own body, same beds, same material
function addTower(par, o) {
  const th = o.deg * DEG, H = o.h, y0 = o.y0 === undefined ? -8 : o.y0, r = o.r, seed = o.seed || (par.seed * 31 + Math.round(o.deg));
  const Rp = yy => W.spireR(par, Math.max(0, yy), th), yM = y0 + (H - y0) * .55;
  const D = o.D !== undefined ? o.D : Rp(yM) + r * (o.out === undefined ? .2 : o.out);
  const lean = o.lean !== undefined ? o.lean : clamp((Rp(y0 + (H - y0) * .8) - Rp(Math.max(0, y0) + (H - y0) * .25)) / ((H - y0) * .55) * .7, -.16, .04);   // radial drift per metre of height (negative = toward the parent)
  const Dtop = D + lean * (H - yM), c = Math.cos(th), sn = Math.sin(th);
  const s = { name: o.name || (par.name + '_t' + Math.round(o.deg)), x: par.x + c * Dtop, z: par.z + sn * Dtop, r, h: H, topR: r * .3, seed, i: PP.length, tower: true, parent: par };
  const sd = seed * 3.77, fl = o.flat || 1;
  const P = mkP(s, { tower: true, hero: !o.lod, cs: o.cs || .9, amp: o.amp || .55, y0, lx: c * lean, lz: sn * lean, rimW: .5, rimH: .6,
    base: (y, t) => {
      const u = sat((y - y0) / (H - y0)), cc = Math.cos(t), ss = Math.sin(t);
      let p = r * (1 - .28 * u) * (1 - .62 * smooth(.8, 1, u));
      for (let k = 0; k < 3; k++) { const uk = .3 + .22 * k + .1 * (ih(seed + k, 5) - .5); p -= r * .13 * smooth(uk - .008, uk + .008, u) * (.3 + 1.4 * K.noise2(cc * 1.3 + k * 2.1 + sd, ss * 1.3)); }
      let m = 1 + .5 * (K.noise3(cc * 1.2 + sd, ss * 1.2 - sd, u * 2.4 + sd) - .5) + .26 * (K.noise3(cc * 3.1 - sd, ss * 3.1, u * 6) - .5);
      if (fl !== 1) { const q = Math.cos(t - th); m *= fl + (1 - fl) * (1 - q * q) * 1.6; }       // flakes: a slab lying against the wall
      return Math.max(.4, p * m);
    } });
  rock.flakes.push({ name: s.name, parent: par.name, x: s.x, z: s.z, baseX: s.x + c * lean * (y0 - H), baseZ: s.z + sn * lean * (y0 - H), y0, h: H, r, lean, s });
  return s;
}

// ---------------------------------------------------------------- special features
const bump = (U, V, cu, cv, hu, hv, h, n = 2.4, e = .45) => { const q = Math.pow(Math.abs(U - cu) / hu, n) + Math.pow(Math.abs(V - cv) / hv, n); return q < 1 ? h * Math.pow(1 - q, e) : 0; };
// Temple Peak, SW face left of the waterfall cleft: a colossal seated figure (18.6 m) in an arched niche, worn almost
// smooth, feet on the 55.8 m ledge, the 74.8 m ledge as its canopy
function colossus(P) {
  const SC = .72, thC = 166 * DEG, yB = 55.95, Rl = W.spireR(P.s, yB + 9, thC), HW = 6.5, HT = 25.8;   // figure space is 13 x 25.8, built at SC
  const sm = (a, b) => { const k = .55, q = Math.max(k - Math.abs(a - b), 0); return Math.max(a, b) + q * q / (4 * k); };
  const seg = (U, V, u0, v0, u1, v1, rad, h) => { const du = u1 - u0, dv = v1 - v0, t = sat(((U - u0) * du + (V - v0) * dv) / (du * du + dv * dv)), d = Math.hypot(U - u0 - du * t, V - v0 - dv * t) / rad; return d < 1 ? h * Math.sqrt(1 - d * d) : 0; };
  const fig = (U, V) => {
    const a = Math.abs(U); let h = 0;
    h = sm(h, bump(U, V, 0, .8, 5.6, 1.0, 2.2 + .22 * Math.abs(Math.sin(U * 1.9)) * smooth(.6, 1.6, V), 6, .3));   // lotus plinth
    h = sm(h, bump(a, V, 1.5, 2.1, 1.05, .75, 2.9, 2.6, .5));                                  // feet
    h = sm(h, bump(a, V, 1.7, 5.6, 1.45 + .05 * (V - 5.5), 4.2, 2.5 + .07 * Math.sin(a * 6 + V * .6), 3, .45));   // shins under the robe
    h = sm(h, bump(a, V, 2.3, 9.7, 2.0, 1.5, 3.0, 2.2, .5));                                   // knees
    h = sm(h, bump(U, V, 0, 9.9, 3.2, 1.2, 2.6, 3, .45));                                      // lap
    h = sm(h, bump(a, V, 2.9, 10.9, .95, .55, 2.85, 2.2, .5));                                 // hands on the knees
    h = sm(h, seg(a, V, 4.1, 12.7, 3.0, 11.1, .85, 2.35));                                     // forearms
    h = sm(h, bump(a, V, 4.15, 14.9, .95, 2.8, 1.95, 2.4, .5));                                // upper arms
    h = sm(h, bump(U, V, 0, 14.3, 3.2 + .16 * (V - 11), 4.3, 2.2 + .08 * Math.sin(2.3 * (V + .22 * U * U)), 3.5, .42));   // torso, robe folds
    h = sm(h, bump(U, V, 0, 16.1, 2.9, 1.7, 2.35, 2.2, .5));                                   // chest
    h = sm(h, bump(a, V, 3.5, 17.3, 1.5, 1.0, 2.05, 2.2, .5));                                 // shoulders
    h = sm(h, bump(U, V, 0, 18.7, 1.05, 1.1, 1.9, 2.4, .5));                                   // neck
    h = sm(h, bump(U, V, 0, 20.9, 1.95, 2.45, 2.7 + .1 * smooth(21.9, 22.2, V), 2.1, .5));     // head, hair line
    h = sm(h, bump(a, V, 2.1, 20.3, .36, 1.5, 1.75, 2.4, .5));                                 // long ears
    h = sm(h, bump(U, V, 0, 23.5, 1.1, .9, 2.25, 2.1, .5));                                    // topknot
    if (V > 19 && V < 23 && a < 2) {                                                           // the worn face: nose, brow, eye hollows, mouth
      h += .32 * Math.exp(-Math.pow(U / .25, 2) - Math.pow((V - 20.7) / .68, 2)) + .15 * Math.exp(-Math.pow((V - 21.55) / .2, 2)) * (1 - smooth(1.1, 1.6, a));
      h -= .24 * Math.exp(-Math.pow((a - .78) / .4, 2) - Math.pow((V - 21.18) / .2, 2)) + .14 * Math.exp(-Math.pow(U / .65, 2) - Math.pow((V - 19.78) / .12, 2));
    }
    const hr = Math.hypot(U, V - 21); h = Math.max(h, .36 * Math.exp(-Math.pow((hr - 3.9) / .28, 2)) + .2 * Math.exp(-Math.pow((hr - 4.9) / .2, 2)) * Math.pow(Math.abs(Math.sin(Math.atan2(V - 21, U) * 9)), 3));   // halo with flame points
    return h;
  };
  P.mods.push((y, th, arc, r0, d) => {
    const U = wrapPi(th - thC) * Rl / SC, V = (y - yB) / SC, a = Math.abs(U); if (a > HW + 1 || V < -.5 || V > HT + 1) return d;
    const top = HT - 5.5 * Math.pow(a / HW, 2.2), m = (1 - smooth(HW - .45, HW + .3, a)) * smooth(-.25, .2, V) * (1 - smooth(top - .3, top + .45, V));
    if (m <= 0) return d;
    const h = fig(U, V) * (.9 + .2 * K.noise2(U * .7, V * .7)) * SC, dn = -2.9 * SC + h + clamp(d, -.6, .5) * .25;
    gAO *= lerp(1, .5 + .5 * sat(h / 1.5), m); gMo += .3 * m; gSt += .6 * m * smooth(.4, .7, K.noise2(arc * .35, 3.3)) * smooth(2, 12, V);
    return lerp(d, Math.min(dn, .2), m);
  });
  P.fineTh.push([thC - (HW + .8) * SC / Rl, thC + (HW + .8) * SC / Rl, .2]); P.fineY.push([yB - .3, yB + (HT + .6) * SC, .2]);
  rock.features.colossus = { pillar: 'temple', azDeg: 166, yBase: yB, yTop: yB + HT * SC, halfWidth: HW * SC, depth: 2.9 * SC, x: Math.cos(thC) * Rl, z: Math.sin(thC) * Rl };
}
// a honeycomb of small arched niches, each with a worn seated figure, cut into a dressed wall (wallR, the face toward Gate Rock)
function nicheWall(P, d0, d1, y0, rows) {
  const t0 = d0 * DEG, t1 = d1 * DEG, pitchY = 4.15, pitchU = 2.45, Rl = W.spireR(P.s, y0 + 8, (t0 + t1) / 2), top = y0 + rows * pitchY;
  P.mods.push((y, th, arc, r0, d) => {
    let t = th; if (t < t0 - 1) t += TAU;
    if (t < t0 - .03 || t > t1 + .03 || y < y0 - .5 || y > top) return d;
    const wall = smooth(t0 - .03, t0 + .01, t) * (1 - smooth(t1 - .01, t1 + .03, t)) * smooth(y0 - .5, y0, y) * (1 - smooth(top - .6, top, y));
    d = lerp(d, clamp(d, -.3, .25), wall);                                           // the wall was dressed flat before the niches were cut
    const k = Math.floor((y - y0) / pitchY), V = y - y0 - k * pitchY, uc = (t - t0) * Rl / pitchU + (k & 1 ? .5 : 0), j = Math.floor(uc), fu = (uc - j - .5) * pitchU;
    if (k < 0 || k >= rows || j < 0 || (j + 1) * pitchU > (t1 - t0) * Rl + .6 || ih(j * 7 + 3, k) < .1) return d;
    const a = Math.abs(fu) / .86, v = (V - .6) / 2.75, tp = 1 - .38 * Math.pow(a, 2.2);
    const m = (1 - smooth(.82, 1, a)) * smooth(0, .07, v) * (1 - smooth(tp - .13, tp, v)) * wall; if (m <= 0) return d;
    const fb = bump(fu, V, 0, 1.75, .5, 1.0, .8, 2.4, .5) + bump(fu, V, 0, 2.95, .3, .36, .75, 2, .5);
    gAO *= lerp(1, .42 + .58 * sat(fb / .7), m); gMo += .25 * m;
    return lerp(d, -1.2 + fb, m);
  });
  P.fineTh.push([t0 - .03, t1 + .03, .27]); P.fineY.push([y0 - .5, top, .27]);
  rock.features.niches = { pillar: P.s.name, azDeg: [d0, d1], y: [y0, top], rows, nicheW: 1.7, nicheH: 2.75, depth: 1.2 };
}
// Temple Peak: grooves for the cliff stair. Stone legs get a half-tunnel cut 0.9 m into the face; along the timber
// legs the rock is only kept from bulging. Leg list mirrors 30_arch.js cliffStair() — keep the two in sync.
function stairCuts(P) {
  const legs = rock.features.stairLegs = [[72, 58.2, 18, 76, 1], [18, 76, 70, 95, 0], [70, 95, 25, 113, 1], [25, 113, 75, 128, 0], [75, 128, 100, 142.2, 1]];   // [az0°, y0, az1°, y1, stone?]
  P.mods.push((y, th, arc, r0, d) => {
    if (y < 54 || th < .25 || th > 1.8) return d;
    for (const L of legs) {
      const u = (th - L[0] * DEG) / ((L[2] - L[0]) * DEG); if (u < -.04 || u > 1.04) continue;
      const dy = y - lerp(L[1], L[3], sat(u)); if (dy < -3 || dy > 3.2) continue;
      const e = smooth(-.04, 0, u) * (1 - smooth(1, 1.04, u));
      if (L[4]) { const cut = smooth(-.6, -.15, dy) * (1 - smooth(2.1, 2.9, dy)) * e; d = lerp(d, Math.min(d, .35), e * smooth(-3, -2, dy)); d = lerp(d, Math.min(d, .1) - .9, cut); gAO *= 1 - .45 * cut * smooth(2.6, 1.2, dy); }
      else d = lerp(d, Math.min(d, .25), e * smooth(-3, -2.2, dy) * (1 - smooth(2.4, 3.2, dy)));
    }
    return d;
  });
}
// natural arch ("the Sky Window") pierced through needleW: fragments inside the tunnel volume are discarded, a tube lines the hole
const ARCH = { y: 131, A: 4.4, Bt: 9.2, Bb: 6.6, L: 17 };
const archF = (u, v, t) => { const k = 1 + .0013 * t * t, A = ARCH.A * (1 + .1 * Math.sin(v * .5 + 1)) * k, B = (v > 0 ? ARCH.Bt : ARCH.Bb) * k; return Math.pow(Math.abs(u) / A, 2) + Math.pow(Math.abs(v) / B, v > 0 ? 1.7 : 2.4); };
const GL_ARCH = /* glsl */`uniform vec4 uA0, uA1, uA2;
  bool archIn(vec3 p){ vec3 ax = uA1.xyz, q = p - uA0.xyz; float t = dot(q, ax); if(abs(t) > uA2.y) return false;
    vec3 rt = normalize(cross(ax, vec3(0.,1.,0.))), upv = cross(rt, ax); vec3 r = q - ax*t; float u = dot(r, rt), v = dot(r, upv);
    float k = 1. + .0013*t*t, A = uA0.w*(1. + .1*sin(v*.5 + 1.))*k, B = (v > 0. ? uA1.w : uA2.x)*k;
    return pow(abs(u)/A, 2.) + pow(abs(v)/B, v > 0. ? 1.7 : 2.4) < 1.; }`;
function buildArch(s) {
  const V3 = THREE.Vector3, C = new V3(s.x + .6, ARCH.y, s.z), ax = new V3(.105, .13, -1).normalize(), rt = new V3().crossVectors(ax, new V3(0, 1, 0)).normalize(), up = new V3().crossVectors(rt, ax);
  ARCH.uni = { uA0: { value: new THREE.Vector4(C.x, C.y, C.z, ARCH.A) }, uA1: { value: new THREE.Vector4(ax.x, ax.y, ax.z, ARCH.Bt) }, uA2: { value: new THREE.Vector4(ARCH.Bb, ARCH.L, 0, 0) } };
  const NP = 56, NT = 18, p = new V3(), pos = [], msk = [], idx = [];
  const inside = (t, cu, cv, rho) => { p.copy(C).addScaledVector(ax, t).addScaledVector(rt, cu * rho).addScaledVector(up, cv * rho); const dx = p.x - s.x, dz = p.z - s.z; return Math.hypot(dx, dz) < R(s, p.y, Math.atan2(dz, dx)); };
  const rhoAt = (cu, cv, t, f) => { let lo = 0, hi = 30; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (archF(cu * m, cv * m, t) < f) lo = m; else hi = m; } return lo; };
  for (let i = 0; i <= NP; i++) {
    const ph = i / NP * TAU, cu = Math.cos(ph), cv = Math.sin(ph); let t0 = 0, t1 = 0;
    while (t0 > -ARCH.L && inside(t0, cu, cv, rhoAt(cu, cv, t0, 1))) t0 -= .25; while (t1 < ARCH.L && inside(t1, cu, cv, rhoAt(cu, cv, t1, 1))) t1 += .25;
    // rings: collar tucked back into the face, lip just proud of it, the bore, lip, collar
    const ring = (t, f, o) => { const rho = rhoAt(cu, cv, t, f) + o + .28 * (K.noise2(ph * 3 + 5, t * .35) - .3); p.copy(C).addScaledVector(ax, t).addScaledVector(rt, cu * rho).addScaledVector(up, cv * rho); pos.push(p.x, p.y, p.z); msk.push(.45 + .55 * sat(Math.abs(t - (t0 + t1) / 2) / ((t1 - t0) / 2)), cv < -.2 ? 0 : .5, cv < -.5 ? .9 : .2, ph * 3); };
    ring(t0 + 1.4, 2.1, 0); ring(t0 - .45, 1.25, .1);
    for (let k = 0; k <= NT; k++) ring(lerp(t0 - .5, t1 + .5, k / NT), 1, .04);
    ring(t1 + .45, 1.25, .1); ring(t1 - 1.4, 2.1, 0);
  }
  const NK = NT + 5; for (let i = 0; i < NP; i++) for (let k = 0; k < NK - 1; k++) { const a = i * NK + k, b = a + NK; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(msk, 4)); g.setIndex(idx); g.computeVertexNormals();
  rock.features.arch = { pillar: 'needleW', x: C.x, y: C.y, z: C.z, axis: [ax.x, ax.y, ax.z], halfWidth: ARCH.A, top: ARCH.y + ARCH.Bt, bottom: ARCH.y - ARCH.Bb };
  return g;
}

// ---------------------------------------------------------------- loose rock: boulders, scree, chockstone, dripstone
function boulderGeo(seed, detail, hex) {
  const r = K.rng(seed); let g;
  if (hex) { g = new THREE.CylinderGeometry(.5, .5, 1, 6, 1).toNonIndexed(); g.deleteAttribute('uv'); g.rotateX(Math.PI / 2); }
  else {
    g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv');
    const pl = []; for (let i = 0; i < 9; i++) { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u); pl.push([q * Math.cos(a), u * .8, q * Math.sin(a), .5 + r() * .34]); }
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      for (const c of pl) { const l = Math.hypot(c[0], c[1], c[2]), nx = c[0] / l, ny = c[1] / l, nz = c[2] / l, dd = x * nx + y * ny + z * nz - c[3]; if (dd > 0) { x -= nx * dd; y -= ny * dd; z -= nz * dd; } }
      const n = 1 + .16 * (K.noise3(x * 2.3 + seed, y * 2.3, z * 2.3) - .5) + .07 * (K.noise3(x * 6 + seed, y * 6, z * 6) - .5);
      p.setXYZ(i, x * n, y * n * .78, z * n);
    }
  }
  g.computeVertexNormals();
  const n = g.attributes.position.count, m = new Float32Array(n * 4); for (let i = 0; i < n; i++) { m[i * 4] = 1; m[i * 4 + 1] = .1; m[i * 4 + 2] = .25; m[i * 4 + 3] = g.attributes.position.getX(i) * 2 + seed; }
  g.setAttribute('aM', new THREE.BufferAttribute(m, 4)); return g;
}
function stalGeo() {
  const g = new THREE.CylinderGeometry(.04, 1, 1, 7, 4, true).toNonIndexed(); g.deleteAttribute('uv'); g.rotateX(Math.PI); g.translate(0, -.5, 0);   // root at y = 0, tip at y = -1
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i), k = (1 + .5 * (K.noise2(p.getX(i) * 3 + y * 5, p.getZ(i) * 3) - .5)) * (.55 + .45 * (1 - y) * (1 - y)); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
  g.computeVertexNormals(); const n = p.count, m = new Float32Array(n * 4), c = new Float32Array(n * 2); for (let i = 0; i < n; i++) { m[i * 4] = .8; m[i * 4 + 3] = p.getX(i) * 9; c[i * 2] = .8; }
  g.setAttribute('aM', new THREE.BufferAttribute(m, 4)); g.setAttribute('aC', new THREE.BufferAttribute(c, 2)); return g;
}
const inst = {};   // key -> { geo, list of [x,y,z, sx,sy,sz, rx,ry,rz], shadow }
const addInst = (key, x, y, z, sx, sy, sz, rx, ry, rz) => inst[key].list.push([x, y, z, sx, sy, sz, rx, ry, rz]);
function flushInst(mat) {
  const o = new THREE.Object3D(), out = [];
  for (const k in inst) {
    const it = inst[k]; if (!it.list.length) continue;
    const m = new THREE.InstancedMesh(it.geo, it.mat || mat, it.list.length);
    it.list.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.scale.set(q[3], q[4], q[5]); o.rotation.set(q[6], q[7], q[8]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; m.receiveShadow = !!it.shadow; m.castShadow = !!it.shadow && !it.noCast; m.frustumCulled = false; m.name = 'rock_' + k; K.scene.add(m); out.push(m);
  }
  return out;
}

// ---------------------------------------------------------------- textures
const GL_PER = /* glsl */`
float pn(vec2 p, vec2 per){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  float a=kHash12(mod(i,per)), b=kHash12(mod(i+vec2(1,0),per)), c=kHash12(mod(i+vec2(0,1),per)), d=kHash12(mod(i+vec2(1,1),per));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
float pf(vec2 p, vec2 per){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*pn(p,per); p*=2.; per*=2.; a*=.5; } return s/.96875; }
vec3 pvor(vec2 p, vec2 per){ vec2 n=floor(p), f=fract(p); float d1=8., d2=8., id=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j), c=mod(n+g, per), o=kHash22(c+.5), r=g+o-f; float d=dot(r,r);
    if(d<d1){ d2=d1; d1=d; id=kHash12(c+7.7); } else if(d<d2) d2=d; }
  return vec3(sqrt(d1), sqrt(d2)-sqrt(d1), id); }
vec3 S(float r, float g, float b){ return pow(vec3(r,g,b), vec3(2.2)); }
`;
// the limestone structure of the tile: wavy beds that swell and break, wandering fractures, lamination, flutes, scallops, pits
const GL_ROCK = /* glsl */`
const float NB = 20.;
// returns x height (m at a 20 m tile), y bed hash, z relief 0..1, w crack 0..1. aux: x = position in bed (0 bottom..1 top), y = strength of the nearest bed joint, z = fracture, w = bed index
vec4 rockS(vec2 uv, out vec4 aux){
  vec2 q = uv; q.y += .012*(pf(uv*vec2(4.,2.), vec2(4.,2.)) - .5) + .004*(pf(uv*vec2(14.,7.)+3., vec2(14.,7.)) - .5);
  float g = q.y*NB + .8*(pn(vec2(q.y*NB*.5, 3.), vec2(NB*.5, 64.)) - .5) + .35*(pn(vec2(q.y*NB, 9.), vec2(NB, 64.)) - .5);
  float bed = floor(g), fb = fract(g), bm = mod(bed, NB);
  float hbed = kHash11(bm*7.31+1.7), hb2 = kHash11(bm*3.17+9.2);
  float along = pf(vec2(uv.x*3. + floor(hbed*8.), bm*5.), vec2(3., 4096.));
  float nc = 2. + floor(hb2*3.);
  float cu = (uv.x + .02*(pn(uv*vec2(6.,12.)+vec2(bm,0.), vec2(6.,12.))-.5))*nc + floor(hbed*7.) + .37;
  float cell = floor(cu), fc = fract(cu);
  float h0 = kHash12(vec2(mod(cell, nc), bm) + .5);
  float o = mix(along, h0, .4);
  float dV = min(fc, 1.-fc) / nc, dH = min(fb, 1.-fb) / NB;
  float jid = mod(bed + step(.5, fb), NB), jh = kHash11(jid*4.7+.3);
  float sH = mix(.12, 1., jh*jh) * (.25 + .75*smoothstep(.3, .62, pn(vec2(uv.x*7., jid*3.), vec2(7., 4096.))));
  float sV = .2 + .8*smoothstep(.4, .7, pn(vec2(cell*3.+bm, q.y*30.), vec2(4096., 30.)));
  float cV = exp(-dV/.0013)*sV, cH = exp(-dH/.0017)*sH*.8;
  vec2 wq = uv*vec2(7.,2.) + .32*vec2(pf(uv*5.+3., vec2(5.)), pf(uv*5.+7., vec2(5.)));
  vec3 fr = pvor(wq, vec2(7.,2.));
  float cF = smoothstep(.02, .0, fr.y) * smoothstep(.42, .62, pn(uv*7.+11., vec2(7.)));
  vec3 fr2 = pvor(uv*vec2(19.,9.) + .2*vec2(pf(uv*12.+1., vec2(12.)), pf(uv*12.+5., vec2(12.))), vec2(19.,9.));
  float cF2 = smoothstep(.028, .0, fr2.y) * smoothstep(.5, .7, pn(uv*9.+4., vec2(9.))) * .6;
  float crack = max(max(cV, cH), max(cF, cF2));
  float H = (hbed-.5)*.09 + (o-.5)*.26 + (fr.z-.5)*.07 + (fr2.z-.5)*.03;
  H -= .04*exp(-min(dV/max(sV,.05), dH/max(sH,.05))/.006);
  H -= .12*crack;
  float lam = 1. - abs(2.*pn(vec2(uv.x*3.+bm, g*7.), vec2(3., NB*7.)) - 1.);
  H += .02*lam*lam * (.4 + .6*hb2);
  float fl = 1. - abs(2.*pn(uv*vec2(96., 3.)+vec2(0., bm), vec2(96., 3.)) - 1.);
  H += .035*fl*fl * smoothstep(.35,.6, pn(uv*4.+2., vec2(4.)));
  vec3 sc = pvor(uv*vec2(34., 26.), vec2(34., 26.)); H -= .032*smoothstep(.55, .1, sc.x) * smoothstep(.45, .7, pn(uv*6.+8., vec2(6.)));
  vec3 pv = pvor(uv*83. + 2.*pf(uv*30., vec2(30.)), vec2(83.)); H -= .03*smoothstep(.34*pv.z, .05, pv.x) * step(.5, pv.z) * smoothstep(.4, .6, pn(uv*11.+6., vec2(11.)));
  H += .10*(pf(uv*8., vec2(8.)) - .5) + .035*(pf(uv*64., vec2(64.)) - .5);
  aux = vec4(fb, sH, max(cF, cF2), bm);
  return vec4(H, hbed, o, crack);
}`;
// ground set (shared with the terrain module): pebbles and gravel on soil. albedo.a = stone mask · normal.b cavity · normal.a fibre noise (grass)
rock.bakeGround = () => {
  const T = rock.tex; if (T.gndA) return;
  const GL_GND = /* glsl */`
    vec4 gndS(vec2 uv){ vec3 v1 = pvor(uv*13., vec2(13.)), v2 = pvor(uv*41.+3., vec2(41.));
      float s1 = step(.45, v1.z) * smoothstep(.5*(.5+.5*v1.z), .08, v1.x), s2 = step(.3, v2.z) * smoothstep(.45, .1, v2.x);
      float soil = pf(uv*24., vec2(24.));
      float H = max(s1*.11*(.5+v1.z), s2*.035) + .02*soil + .006*pf(uv*128., vec2(128.));
      return vec4(H, max(s1, s2*.8), v1.z, v2.z); }`;
  const gH = K.bake(1024, 1024, GL_PER + GL_GND + `vec4 bake(vec2 uv){ return gndS(uv); }`, { type: THREE.HalfFloatType, mips: false });
  T.gndN = K.bake(1024, 1024, GL_PER + GL_GND + /* glsl */`uniform sampler2D tH;
    vec4 bake(vec2 uv){ float px = 1./1024.; float hl = texture2D(tH, uv-vec2(px,0.)).r, hr = texture2D(tH, uv+vec2(px,0.)).r, hd = texture2D(tH, uv-vec2(0.,px)).r, hu = texture2D(tH, uv+vec2(0.,px)).r;
      vec3 n = normalize(vec3(-vec2(hr-hl, hu-hd)/(2.*px*6.)*1.3, 1.)); float h0 = texture2D(tH, uv).r, s = 0.;
      for(int i=0;i<12;i++){ float fi = float(i), a = fi*2.39996, r = (2. + 10.*sqrt((fi+.5)/12.))*px; s += texture2D(tH, uv + vec2(cos(a), sin(a))*r).r; }
      float fib = pn(uv*vec2(260., 60.) + 9.*pf(uv*9., vec2(9.)), vec2(260., 60.))*.6 + .4*pf(uv*48.+2., vec2(48.));
      return vec4(n.xy*.5+.5, clamp(.5 + (h0 - s/12.)*14., 0., 1.), fib); }`, { uniforms: { tH: { value: gH } } });
  T.gndA = K.bake(1024, 1024, GL_PER + GL_GND + /* glsl */`
    vec4 bake(vec2 uv){ vec4 g = gndS(uv); float n = pf(uv*18., vec2(18.)), n2 = pf(uv*90.+4., vec2(90.));
      vec3 soil = mix(S(.46,.38,.27), S(.62,.55,.42), n) * (.8 + .4*n2);
      vec3 st = mix(S(.70,.68,.62), S(.80,.72,.56), step(.6, g.z)); st = mix(st, S(.50,.52,.55), step(.85, g.w)) * (.75 + .5*n2);
      return vec4(mix(soil, st, g.y), g.y); }`, { srgb: true });
  gH.dispose && gH.dispose();
};
function bakeTextures() {
  const N = 2048, T = rock.tex;
  const tH = K.bake(N, N, GL_PER + GL_ROCK + `vec4 bake(vec2 uv){ vec4 aux; return rockS(uv, aux); }`, { type: THREE.HalfFloatType, mips: false });
  T.normal = K.bake(N, N, GL_PER + GL_ROCK + /* glsl */`uniform sampler2D tH;
    vec4 bake(vec2 uv){ float px = 1./${N}.; vec4 aux; vec4 rs = rockS(uv, aux);
      float hl = texture2D(tH, uv-vec2(px,0.)).r, hr = texture2D(tH, uv+vec2(px,0.)).r, hd = texture2D(tH, uv-vec2(0.,px)).r, hu = texture2D(tH, uv+vec2(0.,px)).r;
      vec2 g = vec2(hr-hl, hu-hd) / (2.*px*20.) * 1.5; vec3 n = normalize(vec3(-g, 1.));
      float h0 = rs.x, s = 0.; for(int i=0;i<20;i++){ float fi = float(i), a = fi*2.39996, r = (3. + 22.*sqrt((fi+.5)/20.))*px; s += texture2D(tH, uv + vec2(cos(a), sin(a))*r).r; }
      float cav = clamp(.5 + (h0 - s/20.)*8., 0., 1.);
      float up = max(max(texture2D(tH, uv+vec2(0., 3.*px)).r, texture2D(tH, uv+vec2(0., 7.*px)).r), texture2D(tH, uv+vec2(0., 13.*px)).r) - h0;   // rock overhanging just above -> shade
      cav *= 1. - .5*clamp(up*9., 0., 1.);
      float rough = .86 + .1*rs.w - .12*smoothstep(.55, .9, cav) + .06*(pf(uv*40., vec2(40.))-.5);
      return vec4(n.xy*.5+.5, cav, rough); }`, { uniforms: { tH: { value: tH } } });
  T.albedo = K.bake(N, N, GL_PER + GL_ROCK + /* glsl */`
    vec4 bake(vec2 uv){ vec4 aux; vec4 rs = rockS(uv, aux); float fb = aux.x, bm = aux.w;
      vec3 col = S(.77,.74,.67);
      float tw = kHash11(bm*1.93+4.1);
      col = mix(col, S(.80,.70,.52), smoothstep(.55,.95,tw)*.45); col = mix(col, S(.66,.67,.67), smoothstep(.4,.05,tw)*.5);
      col *= .90 + .20*rs.z;
      float m1 = pf(uv*14., vec2(14.)), m2 = pf(uv*96.+5., vec2(96.)), m3 = pf(uv*320.+1., vec2(320.));
      col *= .78 + .44*m1; col *= .86 + .28*m2; col *= .9 + .2*m3;
      col = mix(col, S(.63,.42,.24), smoothstep(.60,.80, pf(uv*7.+9., vec2(7.)))*.38);                 // iron staining
      // drips below bed joints: water seeps out of the joint above and runs down this bed
      float dp = smoothstep(.52,.8, pn(vec2(uv.x*84., bm+2.), vec2(84., 4096.))*.7 + .3*pn(vec2(uv.x*220., bm+7.), vec2(220., 4096.)));
      float dl = dp * pow(fb, 1.2) * smoothstep(.3, .8, aux.y) * step(.5, kHash11(bm*5.7+2.));
      col = mix(col, S(.17,.14,.11), dl*.82);
      float ca = smoothstep(.70,.92, pn(vec2(uv.x*46.+17., bm+5.), vec2(46., 4096.))) * smoothstep(.45,1.,fb) * step(.55, kHash11(bm*2.9+8.));
      col = mix(col, S(.90,.89,.84), ca*.45*step(.5, aux.y));                                          // calcite crust
      col *= 1. - .78*rs.w;                                                                             // dirt in the joints
      // crustose lichen: small irregular blotches gathered in patches
      vec2 lq = uv*90. + 1.3*vec2(pf(uv*40., vec2(40.)), pf(uv*40.+9., vec2(40.)));
      vec3 lv = pvor(lq, vec2(90.)); float lm = smoothstep(.5,.66, pf(uv*5.+3.1, vec2(5.))) * smoothstep(.35,.6, m2);
      float spot = smoothstep(.42*(.4+lv.z), .25*(.4+lv.z), lv.x) * lm * step(.3, lv.z);
      vec3 lc = lv.z < .62 ? S(.66,.69,.58) : lv.z < .8 ? S(.74,.52,.26) : lv.z < .9 ? S(.76,.70,.38) : S(.84,.84,.80);
      col = mix(col, lc, spot*.7);
      float moss = clamp(max(exp(-min(fb,1.-fb)/NB/.004)*aux.y, max(aux.z*.6, rs.w*.5)) + .25*(m1-.5), 0., 1.);
      return vec4(col, moss); }`, { srgb: true });
  tH.dispose && tH.dispose(); T.albedo.anisotropy = T.normal.anisotropy = 2;
  rock.bakeGround();
  // the stratigraphic column as a 1-D texture: r protrusion, g tint (cool..ochre), b value, a joint line
  const d = new Uint8Array(SN * 4);
  for (let i = 0; i < SN; i++) {
    const y = SY0 + (i + .5) * SDY, b = bedOf(y), dj = Math.min(y - bY0[b], bY1[b] - y);
    d[i * 4] = (bP[b] + 1.2) / 2.4 * 255; d[i * 4 + 1] = bTint[b] * 255; d[i * 4 + 2] = bVal[b] * 255; d[i * 4 + 3] = sat(1 - dj / .07) * 255;
  }
  const st = T.strata = new THREE.DataTexture(d, SN, 1, THREE.RGBAFormat); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.minFilter = THREE.LinearMipmapLinearFilter; st.magFilter = THREE.LinearFilter; st.generateMipmaps = true; st.needsUpdate = true;
}

// ---------------------------------------------------------------- material
// o.far: cheaper shader for the haze pillars · o.col: columnar basalt · o.arch: discard the Sky Window volume
// Texture lookups are branched on the triplanar weights (textureGrad keeps the mip selection right), so a wall
// pixel pays for one projection, not three; the close-up scale is only sampled within ~120 m of the lens.
function rockMat(o = {}) {
  const T = rock.tex, F = W.sites.falls, col = !!o.col;
  const plane = (c, uv, sw, S, tex, extra) => `if(w.${c} > 0.){ vec2 u = ${uv}*${S}${extra || ''}, gx = dPx.${uv.slice(2)}*${S}, gy = dPy.${uv.slice(2)}*${S}; ${tex} }`;
  const big = (c, uv, sw) => plane(c, uv, sw, 'S1', `vec4 a = textureGrad(tRA, u, gx, gy), n = textureGrad(tRN, u, gx, gy); A += a*w.${c}; vec2 t = (n.xy*2.-1.)*w.${c}; off += ${sw}; cav += n.b*w.${c}; rough += n.a*w.${c};`);
  const det = (c, uv, sw, k) => plane(c, uv, sw, 'S2', `vec4 n = textureGrad(tRN, u, gx, gy); vec2 t = (n.xy*2.-1.)*w.${c}; o2 += ${sw}; c2 += n.b*w.${c}; a2 += textureGrad(tRA, u, gx, gy).rgb*w.${c};`, ' + ' + k);
  return K.mat({
    roughness: .9, metalness: 0, envMapIntensity: .55, key: 'rock' + (o.far ? 'F' : '') + (col ? 'C' : '') + (o.arch ? 'A' : ''),
    uniforms: Object.assign({ tRA: { value: T.albedo }, tRN: { value: T.normal }, tGA: { value: T.gndA }, tGN: { value: T.gndN }, tStrata: { value: T.strata }, uFalls: { value: new THREE.Vector4(F.x, F.y, F.z, 0) } }, o.arch ? ARCH.uni : {}),
    vertPars: 'attribute vec4 aM; attribute vec2 aC; varying vec4 vM; varying vec2 vC;', vert: 'vM = aM; vC = aC;',
    fragPars: /* glsl */`varying vec4 vM; varying vec2 vC; uniform sampler2D tRA, tRN, tGA, tGN, tStrata; uniform vec4 uFalls;` + (o.arch ? GL_ARCH : ''),
    frag: /* glsl */`
      vec3 P = vWPos, gN = kN, dPx = dFdx(P), dPy = dFdy(P);
      ${o.arch ? 'if(archIn(P)) discard;' : ''}
      vec3 fN = normalize(cross(dPx, dPy)); if(dot(fN, gN) < 0.) fN = -fN;
      vec3 N0 = normalize(mix(gN, fN, .25 + .75*smoothstep(.85, .5, dot(fN, gN))));                // crisp treads and joint walls
      vec3 w = abs(N0); w *= w; w *= w; w *= w; w = max(w/(w.x + w.y + w.z) - .1, 0.); w /= (w.x + w.y + w.z);
      float soil = max(vC.y, 0.), tal = max(-vC.y, 0.);
      float up = max(N0.y, 0.), side = 1. - w.y, dist = length(P - cameraPosition);
      const float S1 = 1./${col ? '13.' : '20.'}, S2 = 1./4.3;
      vec4 A = vec4(0.); vec3 off = vec3(0.); float cav = 0., rough = 0.;
      ${col ? big('x', 'P.yz', 'vec3(0., t.x, t.y)') + big('z', 'P.yx', 'vec3(t.y, t.x, 0.)') : big('x', 'P.zy', 'vec3(0., t.y, t.x)') + big('z', 'P.xy', 'vec3(t.x, t.y, 0.)')}
      ${big('y', 'P.xz', 'vec3(t.x, 0., t.y)')}
      off *= 1.7;
      ${o.far ? '' : /* glsl */`
      float dk = 1. - smoothstep(38., 85., dist);
      vec3 dcol = vec3(1.);
      if(dk > 0.){ vec3 o2 = vec3(0.), a2 = vec3(0.); float c2 = 0.;
        ${det('x', 'P.zy', 'vec3(0., t.y, t.x)', '.37') + det('z', 'P.xy', 'vec3(t.x, t.y, 0.)', '.61') + det('y', 'P.xz', 'vec3(t.x, 0., t.y)', '.13')}
        off += o2*1.5*dk; cav *= mix(1., mix(.5, 1.34, c2), dk); dcol = mix(vec3(1.), clamp(a2/vec3(.30,.26,.19), .35, 1.7), dk*.8); }`}
      vec3 col = A.rgb${o.far ? '' : '*dcol'};
      float mac = texture2D(uNoiseTex, P.xz*.0043 + P.y*.0037).r, mac2 = texture2D(uNoiseTex, P.xz*.021 + P.y*.017 + .4).a;
      ${col ? /* glsl */`
      col = col*vec3(.36,.37,.41) + vec3(.012,.010,.008) * mac;                                     // dark dolerite
      if(up > .3){ vec3 hv = kVoronoi(P.xz*.62); col *= mix(1., .35, smoothstep(.07, .0, hv.y)*up) * mix(1., .75 + .5*hv.z, up); }` : /* glsl */`
      // the stratigraphic column: beds differ in tint and value, joints are dark lines
      vec4 st = texture2D(tStrata, vec2((P.y - (${SY0.toFixed(1)})) / ${SSPAN.toFixed(1)}, .5));
      col *= mix(vec3(.94,.96,.99), vec3(1.09,1.0,.85), st.g) * (.78 + .34*st.b);
      col *= 1. - .3*st.a*side*smoothstep(.4, .6, mac2);`}
      col *= .74 + .5*mac;
      // weathering: old exposed faces carry a grey patina, fresh breaks stay pale and warm
      float pat = smoothstep(.42, .66, mac*.55 + mac2*.45 + (cav - .5)*.25);
      col = mix(col*vec3(.96,.92,.84), col*vec3(.50,.51,.54), pat*.8);
      // water stains: dark streaks running down from ledges, joints and cave mouths; calcite runs beside them
      float arc = vM.w, sm = vM.y + (mac - .5)*.7 - .15, dark = 0., s2 = mac2, calc = vC.x*(.55 + .6*mac2);
      if(sm > -.15 && side > .02){
        float s1 = texture2D(uNoiseTex, vec2(arc*.18, P.y*.017)).r; s2 = texture2D(uNoiseTex, vec2(arc*.54 + .31, P.y*.031 + .2)).a;
        dark = smoothstep(.66 - .30*sm, .78 - .24*sm, s1*.62 + s2*.38) * side * smoothstep(-.15, .3, sm);
        col = mix(col, col*vec3(.20,.17,.14) + vec3(.004), dark*.86);
        if(mac > .45) calc += smoothstep(.70, .78, texture2D(uNoiseTex, vec2(arc*.36 + .7, P.y*.0085 + .6)).g + .2*sm - .12) * side * smoothstep(.45, .7, mac) * .45 * (1. - dark);
      }
      calc = clamp(calc, 0., .92);
      col = mix(col, vec3(.80,.78,.70)*(.7 + .5*cav), calc);
      col *= mix(.36, 1.24, cav) * vM.x;
      // moss, scree and grass: flat treads and damp joints grow moss, sloping talus is rubble, soil caps are grass
      float slope = smoothstep(.35, .6, up) * (1. - smoothstep(.86, .95, up));
      float mossA = up*1.3 - slope*.75*tal + vM.z*.6 + A.a*.55 + (1.-cav)*.45 + (mac2 - .5)*1.1 - .95 - dark*.2 - calc*.6;
      float moss = smoothstep(0., .3, mossA), gr = 0.;
      vec3 mcol = mix(vec3(.035,.07,.012), vec3(.17,.22,.045), mac2*.7 + .3*s2);
      if(${o.far ? 'false' : 'up > .3 || soil > .02'}){
        vec4 gA = texture2D(tGA, P.xz/6.), gNn = texture2D(tGN, P.xz/6.);
        // rubble on talus and sloping treads
        float rub = slope * (.45 + .55*gA.a) * tal;
        col = mix(col, gA.rgb*vec3(.80,.76,.66)*(.5 + .8*gNn.b), rub*.8);
        mcol = mix(mcol, mix(vec3(.045,.09,.02), vec3(.20,.25,.06), gNn.a), smoothstep(.75, .95, up));
        // soil cap: grass, dry patches, bare soil and stones
        gr = smoothstep(.35, .65, soil + (gNn.a - .5)*.5) * smoothstep(.5, .8, up);
        vec3 gcol = mix(vec3(.04,.08,.018), vec3(.19,.24,.06), gNn.a) * (.7 + .6*mac2);
        gcol = mix(gcol, vec3(.25,.22,.09)*(.6 + .6*gNn.a), smoothstep(.5, .75, mac*.5 + s2*.5)*.6);
        gcol = mix(gcol, gA.rgb*.6, clamp(gA.a*.5 + smoothstep(.62, .78, texture2D(uNoiseTex, P.xz*.037).g), 0., 1.) * .8);
        col = mix(mix(col, mcol * (.6 + .6*cav), moss), gcol * (.6 + .5*gNn.b), gr);
        off = mix(off, vec3(gNn.x*2.-1., 0., gNn.y*2.-1.)*1.3, max(max(gr, rub), moss*smoothstep(.5, .8, up)));
      } else col = mix(col, mcol * (.6 + .6*cav), moss);
      rough = mix(rough, .95, max(moss, gr));
      // damp: the waterline band and the waterfall site
      float wl = smoothstep(2.6, .15, P.y + (mac2 - .5)*1.6);
      float fd = length(P.xz - uFalls.xz), wf = smoothstep(11., 2.5, fd + (mac2-.5)*5.) * smoothstep(uFalls.y + 6., uFalls.y - 2., P.y);
      float wet = max(wl, wf*.8);
      col *= mix(vec3(1.), vec3(.50,.55,.50), wet);
      col = mix(col, col*vec3(.55,.85,.45), wf*.5*(1.-moss));
      col = mix(col, vec3(.78,.77,.70)*(.6+.4*cav), smoothstep(.5, .0, abs(P.y - .75 - (mac2-.5))) * .35 * side);   // pale tide line
      rough = mix(rough, .35, wet*.75);
      diffuseColor.rgb = col;
      roughnessFactor = clamp(rough, .2, 1.);
      normal = normalize((viewMatrix * vec4(normalize(N0 + off), 0.)).xyz);
    `,
  });
}

// ---------------------------------------------------------------- build
K.reg('rock', {
  init() {
    bakeTextures();
    const T = W.temple, deg = (s, d) => d * DEG * PP[s.i].Rref;
    // ---- parameters: heroes with their features, then the far field
    for (const s of W.spires) mkP(s, s === T ? { keepOut: [[-58, 147, 0], [152, 181, 1]] } : s.name === 'needleE' ? { columnar: true, cw: 1.9 } : s.name === 'gate' ? { rimH: .45, siteR: 23.4 } : {});
    { // Temple Peak
      const P = PP[T.i];
      P.joints.push({ a: deg(T, 149), hw: 2.5, depth: 1.7, y0: -8, y1: 77, ch: true });                 // the waterfall cleft
      P.caves.push({ a: deg(T, 149), y: 73.2, rw: 2.5, rh: 2.3, depth: 2.6, name: 'falls spout' }, { a: deg(T, 205), y: 96, rw: 4.4, rh: 3.3, depth: 3, name: 'great cave' },
        { a: deg(T, 100), y: 1.2, rw: 5.2, rh: 2.8, depth: 3, name: 'water cave' }, { a: deg(T, 40), y: 44, rw: 2.6, rh: 2.2, depth: 2.2 }, { a: deg(T, 122), y: 40, rw: 4.4, rh: 3.4, depth: 3, name: 'lower cave' }, { a: deg(T, 262), y: 58, rw: 3.4, rh: 2.8, depth: 2.8 }, { a: deg(T, -120), y: 85, rw: 3.5, rh: 3, depth: 2.8 });
      colossus(P); stairCuts(P); P.zone = templeZone; P.siteR = 22.4;
    }
    PP[W.wallL.i].caves.push({ a: deg(W.wallL, 78), y: 63, rw: 3.6, rh: 3.6, depth: 3 }, { a: deg(W.wallL, 20), y: 2, rw: 4, rh: 2.6, depth: 2.6 }, { a: deg(W.wallL, 110), y: 104, rw: 2.6, rh: 2.4, depth: 2.4 });
    nicheWall(PP[W.wallR.i], 164, 197, 63.9, 4);
    PP[W.wallR.i].caves.push({ a: deg(W.wallR, 150), y: 79, rw: 4, rh: 3.1, depth: 3 }, { a: deg(W.wallR, 170), y: 1.5, rw: 4.6, rh: 2.7, depth: 2.8 }, { a: deg(W.wallR, 120), y: 122, rw: 2.8, rh: 2.6, depth: 2.4 });
    PP[W.gate.i].caves.push({ a: deg(W.gate, -62), y: 27, rw: 4.8, rh: 3.4, depth: 3 }, { a: deg(W.gate, 150), y: 1.5, rw: 4.4, rh: 2.6, depth: 2.6 });
    PP[W.needleW.i].caves.push({ a: deg(W.needleW, 95), y: 74, rw: 2.8, rh: 2.8, depth: 2.5 });
    PP[W.shelf.i].caves.push({ a: deg(W.shelf, 130), y: 48, rw: 3.6, rh: 3, depth: 2.8 });
    PP[W.isle.i].caves.push({ a: deg(W.isle, 80), y: 1.2, rw: 2.2, rh: 1.8, depth: 1.6 });
    for (const P of PP) for (const c of P.caves) { const th = c.a / P.Rref, r = W.spireR(P.s, Math.max(0, c.y), th); rock.caves.push({ pillar: P.s.name, name: c.name || 'cave', azDeg: th / DEG, y: c.y, halfW: c.rw, halfH: c.rh, depth: c.depth, x: P.s.x + Math.cos(th) * r, z: P.s.z + Math.sin(th) * r }); }
    // ---- secondary towers and flakes
    const tw = [];
    const T_ = (par, list) => { for (const o of list) tw.push(addTower(par, o)); };
    T_(T, [{ deg: 198, h: 78, r: 3.4 }, { deg: 4, h: 50, r: 3 }, { deg: 172, h: 36, r: 2.6 }, { deg: 250, h: 92, r: 3.6 }, { deg: 305, h: 64, r: 3.2 }, { deg: -82, h: 84, r: 3.3 }, { deg: 228, h: 30, r: 3, flat: .45 }]);
    T_(W.wallL, [{ deg: 160, h: 74, r: 3.2 }, { deg: -8, h: 92, r: 3.4 }, { deg: 82, h: 33, r: 2.6 }, { deg: 250, h: 60, r: 3 }, { deg: 40, h: 22, r: 2.8, flat: .45 }]);
    T_(W.wallR, [{ deg: 66, h: 86, r: 3.4 }, { deg: 100, h: 38, r: 2.8 }, { deg: 0, h: 64, r: 3 }, { deg: 300, h: 50, r: 3 }, { deg: 200, h: 24, r: 2.8, flat: .45 }]);
    T_(W.gate, [{ deg: 20, h: 34, r: 2.8 }, { deg: 110, h: 26, r: 2.6 }, { deg: 215, h: 40, r: 3 }, { deg: -95, h: 30, r: 2.6 }]);
    T_(W.needleW, [{ deg: 60, h: 70, r: 3 }, { deg: 170, h: 96, r: 3.2 }, { deg: 290, h: 58, r: 2.8 }]);
    T_(W.shelf, [{ deg: 150, h: 52, r: 3.2 }, { deg: 40, h: 40, r: 3 }, { deg: 260, h: 60, r: 3.2 }]);
    T_(W.isle, [{ deg: 200, h: 9, r: 1.5, cs: .4 }]);
    for (const s of W.spires) { const P = PP[s.i]; if (P.hero || P.dCam > 1300) continue; const r = K.rng(s.seed * 7 + 1), n = 1 + (r() * 2.4 | 0); for (let k = 0; k < n; k++) tw.push(addTower(s, { deg: r() * 360, h: s.h * (.3 + r() * .4), r: s.r * (.13 + r() * .09), cs: P.cs, amp: 1.2, lod: true, y0: Math.min(-4, W.h(s.x, s.z) - 6) })); }
    { // the Leaning Needle: free-standing, tilted against wallR, pinned by a chockstone
      const par = W.wallR, dg = -121, th = dg * DEG, lean = -.118, yC = 45, H = 74, rN = 4.2 * (1 - .28 * (yC + 8) / (H + 8));
      const Dc = W.spireR(par, yC, th) + 2.6 + rN, yM = -8 + (H + 8) * .55;                           // axis distance at the chockstone height
      const s = addTower(par, { name: 'leaningNeedle', deg: dg, h: H, r: 4.2, y0: -8, lean, D: Dc + lean * (yM - yC), seed: 4711, amp: .6 }); tw.push(s);
      const PN = PP[s.i]; bucketJoints(PN);
      const ax = s.x + PN.lx * (yC - s.h), az = s.z + PN.lz * (yC - s.h), inner = Math.hypot(ax - par.x, az - par.z) - R(s, yC, th + Math.PI);
      bucketJoints(PP[par.i]); const wall = R(par, yC, th), gap = inner - wall, rm = (inner + wall) / 2, f = rock.flakes[rock.flakes.length - 1];
      rock.features.leaningNeedle = { parent: 'wallR', azDeg: dg, baseX: f.baseX, baseZ: f.baseZ, topX: s.x, topZ: s.z, h: H, r: 4.2, leanDeg: Math.atan(-lean) / DEG };
      rock.features.chockstone = { x: par.x + Math.cos(th) * rm, y: yC, z: par.z + Math.sin(th) * rm, size: clamp(gap + 2.4, 2.6, 7) };
    }
    for (const P of PP) bucketJoints(P);
    // ---- materials
    const mat = rock.mat = rockMat(), matFar = rock.matFar = rockMat({ far: true }), matCol = rock.matColumnar = rockMat({ col: true });
    // ---- pillars
    const far = [], twG = [];
    for (const s of W.spires) {
      const P = PP[s.i], g = buildPillar(s);
      if (!P.hero) { far.push(g); continue; }
      let m;
      if (s.name === 'needleW') {
        const tg = buildArch(s); m = new THREE.Mesh(g, rockMat({ arch: true }));
        const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
        dm.onBeforeCompile = sh => { Object.assign(sh.uniforms, ARCH.uni);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + GL_ARCH).replace('void main() {', 'void main() {\n if(archIn(vWP)) discard;'); };
        m.customDepthMaterial = dm;
        const tm = new THREE.Mesh(tg, mat); tm.castShadow = tm.receiveShadow = true; tm.name = 'rock_arch'; K.scene.add(tm);
      } else m = new THREE.Mesh(g, P.columnar ? matCol : mat);
      m.castShadow = m.receiveShadow = true; m.name = 'rock_' + s.name; K.scene.add(m); g.computeBoundingSphere();
    }
    for (const s of tw) (PP[s.i].dCam < 420 ? twG : far).push(buildPillar(s));
    { const m = new THREE.Mesh(K.merge(twG), mat); m.castShadow = m.receiveShadow = true; m.name = 'rock_towers'; m.frustumCulled = false; K.scene.add(m); }
    { const m = new THREE.Mesh(K.merge(far), matFar); m.frustumCulled = false; m.name = 'rock_far'; m.renderOrder = 2; K.scene.add(m); }
    // ---- ledge spots (where trees, shrines, boulders can stand): true shelves only
    for (let i = 0; i < 8; i++) {
      const s = W.spires[i], P = PP[i];
      P.led.forEach((yl, k) => { const n = Math.round(P.circ / 2.4); for (let j = 0; j < n; j++) { const th = -Math.PI + TAU * (j + .5) / n, ri = R(s, yl + .06, th), sh = gShelf, ro = R(s, yl - .06, th), w = ro - ri; if (w > .9 && sh > .9) { const rr = ri + w * .5; rock.ledges.push({ pillar: s.name, s, k, y: yl, th, x: s.x + Math.cos(th) * rr, z: s.z + Math.sin(th) * rr, w, rIn: ri, rOut: ro }); } } });
    }
    // ---- loose rock
    const B = rock.boulders = [0, 1, 2, 3].map(i => boulderGeo(11 + i * 7, 3)), Bm = [0, 1, 2].map(i => boulderGeo(51 + i * 5, 2)), Bs = [0, 1].map(i => boulderGeo(71 + i * 3, 1)), HX = boulderGeo(5, 0, true);
    B.forEach((g, i) => inst['big' + i] = { geo: g, list: [], shadow: true }); Bm.forEach((g, i) => inst['mid' + i] = { geo: g, list: [], shadow: true, noCast: true }); Bs.forEach((g, i) => inst['small' + i] = { geo: g, list: [], shadow: true, noCast: true });
    inst.hex = { geo: HX, list: [], shadow: true, mat: matCol }; inst.stal = { geo: stalGeo(), list: [], shadow: true, noCast: true };
    const rb = K.rng(555), put = (x, y, z, sz, flat = 1) => { const k = sz > 1.6 ? 'big' + (rb() * 4 | 0) : sz > .7 ? 'mid' + (rb() * 3 | 0) : 'small' + (rb() * 2 | 0); addInst(k, x, y, z, sz * (.8 + .5 * rb()), sz * (.6 + .5 * rb()) * flat, sz * (.8 + .5 * rb()), rb() * .6 - .3, rb() * TAU, rb() * .6 - .3); };
    for (let i = 0; i < 8; i++) {                                                 // talus at the waterline of every hero pillar
      const s = W.spires[i], P = PP[i], n = Math.round(P.circ * 1.55 * (i === 7 ? 1 : .8));
      for (let j = 0; j < n; j++) {
        const th = rb() * TAU, sz = P.columnar ? .7 + 2.2 * Math.pow(rb(), 2) : .35 + 2.9 * Math.pow(rb(), 3.2), rr = R(s, .4, th) + (rb() * rb()) * 5 - .4 * sz, x = s.x + Math.cos(th) * rr, z = s.z + Math.sin(th) * rr;
        if (P.columnar) addInst('hex', x, -.3 + rb() * 1.2 * sz * .4, z, sz * .9, sz * .9, sz * (1.2 + 2.2 * rb()), rb() * 1.2 - .6, rb() * TAU, rb() * .5 - .25); else put(x, -.25 * sz + rb() * .5 * sz, z, sz);
      }
    }
    for (const l of rock.ledges) if (rb() < .3) { const sz = .3 + 1.1 * Math.pow(rb(), 2.5), rr = lerp(l.rIn, l.rOut, .25 + .6 * rb()), th = l.th + (rb() - .5) * .04; put(l.s.x + Math.cos(th) * rr, l.y + sz * .22, l.s.z + Math.sin(th) * rr, Math.min(sz, l.w * .55)); }
    { const c = rock.features.chockstone; addInst('big1', c.x, c.y, c.z, c.size * .62, c.size * .5, c.size * .62, .5, 1.1, -.4); }
    for (const P of PP) for (const c of P.caves) {                               // dripstone: stalactites along the roof of every cave, a few stalagmites
      const s = P.s, n = Math.round(c.rw * 4.5);
      for (let j = 0; j < n; j++) {
        const u = (rb() * 2 - 1) * .86, e = .5 + .42 * rb(), top = 1 - .55 * u * u, th = (c.a + u * c.rw) / P.Rref, y = c.y + c.rh * top * e, rr = R(s, y, th) + .12, len = Math.min(c.rh * (.25 + 1.1 * rb() * rb()), y - c.y + c.rh * .5), wd = .1 + .16 * rb() + len * .05;
        addInst('stal', s.x + Math.cos(th) * rr, y + .1, s.z + Math.sin(th) * rr, wd, len, wd, 0, rb() * TAU, 0);
        if (j % 4 === 0 && c.y > 3) { const yf = c.y - c.rh * .58, r2 = R(s, yf, th) + .25; addInst('stal', s.x + Math.cos(th) * r2, yf - .1, s.z + Math.sin(th) * r2, wd * 1.5, -len * .45, wd * 1.5, 0, rb() * TAU, 0); }
      }
    }
    if (rock.shore) rock.shore(put, rb);                                         // the terrain module scatters shoreline rocks through this
    rock.meshes = flushInst(mat);
    rock.strata = { y0: SY0, span: SSPAN, bedOf, bY0, bY1, bP, bKind };
    rock.makeMat = rockMat;
  },
  update(F) {}
});
