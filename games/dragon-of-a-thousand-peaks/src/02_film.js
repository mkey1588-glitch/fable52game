// ============================================================================
// 02_film — the director: beat sheet, the two dragons' flight paths, breath, cameras,
// light and weather per frame. Everything is a pure function of film time.
// Story (90 s): the red loong bursts from the lake, climbs Temple Peak, greets us at Gate Rock,
// threads the Sky Window; a golden rival comes out of the clouds; they fight — breath against breath,
// a chase, a double helix, a plunge into the lake, a last clash in the storm; rain, a rainbow;
// the rival leaves into the sunset; lanterns at dusk, the red loong coiled round the pagoda.
// ============================================================================
const V3 = THREE.Vector3, { sat, lerp, smooth, pulse, track, curve } = K;
const film = K.film = {};
const W = K.world;

// ---------------------------------------------------------------- event times (seconds)
const T = film.T = {
  rise: 2.2,          // the red loong breaks the surface of the lake
  key: 25.0,          // the key frame: head at the lens over Gate Rock, roar
  window: 31.5,       // it threads the Sky Window in needleW
  rival: 37.5,        // the golden loong appears out of the cloud tower
  faceoff: 44.5,
  clash0: 47.6, clash1: 50.6,   // first exchange: fire against golden lightning across the ring
  helix: 56.5,        // locked in a double helix above the lake
  plunge: 60.5,       // both dive into the lake
  burst: 63.2,        // and burst out again
  charge: 68.2, impact: 69.2,   // last charge in the storm cloud; they collide — flash
  rain0: 69.6, rain1: 76,       // sun shower, rainbow
  dusk0: 71, lanterns: 80, coil: 87,
  end: 90,
};
const P = film.P = {
  rise: new V3(-4, 0, 112), plunge: new V3(-10, 0, 100), burstR: new V3(-52, 0, 130), burstG: new V3(16, 0, 86),
  ring: new V3(200, 200, -300), impact: new V3(6, 258, -10), helix: new V3(-10, 152, 100),
};
// splashes for the water module: { x, z, t0, size }
film.splashes = [{ x: P.rise.x, z: P.rise.z, t0: T.rise, size: 1.7 }, { x: P.plunge.x, z: P.plunge.z, t0: T.plunge, size: 2.4 },
  { x: P.burstR.x, z: P.burstR.z, t0: T.burst, size: 1.5 }, { x: P.burstG.x, z: P.burstG.z, t0: T.burst + .3, size: 1.5 }];

// ---------------------------------------------------------------- flight paths
// Path of each dragon's HEAD; the body (~150 m) trails along it. Several tracks per dragon; camera cuts hide the jumps.
// Every track carries ~6 s of lead-in before its first visible frame so the body is laid out. [tFrom, tTo, track]
const ringKeys = (t0, t1, th0, w, yb) => { const o = []; for (let t = t0; t <= t1 + 1e-6; t += .5) { const th = th0 + w * (t - 46); o.push([t, P.ring.x + 52 * Math.cos(th), yb + 6 * Math.sin(th * 1.3), P.ring.z + 52 * Math.sin(th)]); } return o; };
const helixKeys = ph => { const o = []; for (let t = 56.5; t <= 58.95; t += .2) { const a = ph + 3.6 * (t - 56.5); o.push([t, P.helix.x + 8.5 * Math.cos(a), P.helix.y + 21 * (t - 56.5), P.helix.z + 8.5 * Math.sin(a)]); } return o; };
// the final coil: a helix round the pagoda (its axis is at (3.5, -9.6); eave tips reach r 7.2, the main hall roof stands to y 160 just SW of it)
const coilKeys = () => { const o = []; for (let t = 82; t <= 87.01; t += .25) { const u = (t - 82) / 5, a = 1.05 + 12.57 * u, R = 10.0 - 1.8 * u; o.push([t, 3.5 + R * Math.cos(a), 163 + 18 * u, -9.6 + R * Math.sin(a)]); } return o; };
const tracks = {
  red: [
    [0, 27.6, track([[-5, -60, -30, 150], [-2, -30, -24, 130], [.8, -8, -12, 116], [2.2, -4, 1, 112], [3.2, -2, 40, 110], [4.2, 6, 74, 104], [5.5, 30, 98, 82],
      [7, 54, 114, 30], [8.5, 36, 132, -46], [10, -14, 148, -52], [11.5, -46, 164, -4], [13, -26, 180, 36], [14.5, 22, 190, 32], [16, 44, 174, -4], [17.7, 96, 144, -4],
      [19.7, 104, 122, 40], [21.2, 40, 108, 84], [22.7, -9, 98, 96], [24, -48, 88, 106], [25, -42, 77, 142], [25.7, -39, 76, 161], [26.5, -27, 82, 189],
      [27.7, -4, 96, 232], [29.7, 70, 130, 250], [32, 190, 170, 160]])],
    [27.6, 37.5, track([[22, 80, 104, 200], [24, 30, 106, 170], [26, -14, 108, 132], [27.6, -40, 112, 96], [29, -62, 118, 52], [30.4, -58, 126, 0], [31.5, -55.4, 131, -48],
      [32.6, -53, 137, -96], [34, -20, 150, -200], [36, 80, 168, -290], [38, 170, 176, -300], [40, 240, 180, -290]])],
    [37.5, 51, track([[32, -40, 160, -170], [35, 40, 166, -230], [37.5, 96, 172, -262], [41, 104, 184, -262], [43, 116, 192, -272], [44.5, 128, 196, -280], [46, 148, 200, -300],
      ...ringKeys(46.5, 52.5, Math.PI, .45, 200)])],
    [51, 55.5, track([[46, 300, 190, -330], [48, 250, 186, -280], [50, 190, 182, -230], [51, 160, 180, -205], [52.5, 100, 164, -110], [53.5, 86, 154, -40], [54.5, 98, 146, 36],
      [55.5, 70, 150, 84], [56.5, 30, 154, 130], [58, -40, 160, 180]])],
    [55.5, 63, track([[51, 120, 112, 250], [52.5, 80, 120, 220], [54, 50, 134, 170], [55.5, 20, 146, 122], [56.2, 2, 150, 104], ...helixKeys(0),
      [59.25, -6, 206, 104], [59.65, -8, 172, 102], [60.5, -10, 0, 100], [61.2, -12, -44, 104], [62.2, 0, -60, 112], [64, 20, -60, 120]])],
    [63, 66.5, track([[57, -52, -200, 130], [61, -52, -70, 130], [62.4, -52, -30, 130], [63.2, -52, 0, 130], [64, -54, 36, 126], [64.8, -46, 70, 120], [65.6, -54, 104, 110],
      [66.5, -40, 140, 100], [67.5, -20, 180, 92], [69, 0, 230, 84]])],
    [66.5, 75, track([[60, -150, 110, 300], [62, -160, 130, 250], [64.5, -120, 160, 170], [66.5, -74, 196, 92], [68, -36, 236, 36], [69.2, 2, 258, -7], [70, -18, 250, 20],
      [70.6, -44, 238, 46], [72, -90, 222, 96], [74, -120, 214, 120], [76, -110, 194, 92], [78, -80, 190, 60]])],
    [75, 82, track([[68, 150, 190, 130], [70, 110, 204, 70], [73, 66, 214, 16], [75, 42, 214, -6], [78, 27, 212, -4], [81, 20, 212, 0], [83, 16, 212, 3]])],
    [82, 91, track([[75, 150, 188, 130], [77.5, 100, 178, 40], [79.5, 60, 168, -30], [81, 31.5, 164, -13.5], ...coilKeys(), [88, 4.5, 191, -6.5], [91, 4, 195, -7.5]])],
  ],
  gold: [
    [0, 51, track([[24, 900, 520, -1100], [30, 640, 430, -900], [34, 440, 330, -640], [37.5, 318, 268, -470], [41, 286, 238, -420], [43, 280, 222, -384], [44.5, 272, 212, -350], [46, 252, 200, -300],
      ...ringKeys(46.5, 52.5, 0, .45, 200)])],
    [51, 55.5, track([[46.8, 300, 196, -330], [48.8, 250, 192, -280], [50.8, 190, 188, -230], [51.8, 160, 186, -205], [53.3, 100, 170, -110], [54.3, 86, 160, -40], [55.3, 98, 152, 36],
      [56.3, 70, 156, 84], [57.3, 30, 160, 130], [58.8, -40, 166, 180]])],
    [55.5, 63, track([[51, -210, 112, 190], [52.5, -150, 124, 150], [54, -100, 136, 128], [55.5, -44, 146, 104], [56.2, -22, 150, 98], ...helixKeys(Math.PI),
      [59.25, -14, 206, 96], [59.65, -12, 172, 98], [60.5, -10, 0, 100], [61.2, -6, -44, 96], [62.2, -16, -60, 88], [64, -36, -60, 80]])],
    [63, 66.5, track([[57.3, 16, -200, 86], [61.3, 16, -70, 86], [62.7, 16, -30, 86], [63.5, 16, 0, 86], [64.3, 20, 36, 90], [65.1, 8, 70, 100], [65.9, 22, 104, 108],
      [66.8, 6, 140, 112], [67.8, -10, 180, 104], [69.3, -30, 230, 96]])],
    [66.5, 75, track([[60, 290, 450, -380], [62, 240, 380, -330], [64.5, 170, 340, -230], [66.5, 100, 300, -132], [68, 50, 276, -64], [69.2, 10, 259, -13], [70, 30, 252, -42],
      [70.6, 52, 244, -70], [72, 100, 240, -130], [74, 150, 236, -200], [76, 200, 230, -260], [78, 250, 236, -320]])],
    [75, 82, track([[68, 160, 250, -110], [70, 60, 232, -60], [73, 10, 214, -44], [75, -60, 206, -20], [78, -150, 200, 20], [81, -270, 204, 90], [84, -420, 220, 180]])],
    [82, 91, track([[74, -560, 220, 380], [78, -600, 236, 220], [82, -580, 252, 60], [86, -500, 270, -80], [91, -340, 284, -180]])],
  ],
};
const trackAt = (name, tNow) => { const L = tracks[name]; for (const s of L) if (tNow >= s[0] && tNow < s[1]) return s[2]; return L[L.length - 1][2]; };
let nowT = 0;
// head position at time tq on the track that is active for the frame being rendered (use it to lay the body along the path)
film.dragonPos = (tq, out = new V3()) => trackAt('red', nowT)(tq, out);
film.rivalPos = (tq, out = new V3()) => trackAt('gold', nowT)(tq, out);

const cv = { red: {}, gold: {} };
cv.red.jaw = curve([[2.3, .1], [2.9, .9], [4.6, .9], [5.4, .15], [24.3, .1], [24.8, .85], [26.2, .85], [26.9, .12], [45.3, .1], [45.6, .8], [46.4, .8], [46.9, .2], [47.5, .2], [47.8, .9], [50.6, .9], [51, .15],
  [63.2, .2], [63.6, .9], [64.8, .9], [65.4, .15], [68, .15], [68.3, .95], [69.2, .95], [69.6, .2], [86.8, .1], [87.3, .7], [88.6, .7], [89.3, .1]]);
cv.gold.jaw = curve([[41.8, .1], [42.2, .8], [43.4, .8], [44, .15], [45.9, .1], [46.2, .8], [47, .8], [47.5, .2], [47.8, .9], [50.6, .9], [51, .15], [63.5, .2], [63.9, .9], [65, .9], [65.6, .15],
  [68, .15], [68.3, .95], [69.2, .95], [69.6, .2]]);
cv.red.roar = curve([[2.4, 0], [2.9, 1], [4.4, 1], [5.2, 0], [24.4, 0], [24.8, 1], [26.1, 1], [26.7, 0], [45.3, 0], [45.6, 1], [46.4, 1], [46.9, 0], [63.3, 0], [63.6, 1], [64.7, 1], [65.2, 0], [86.9, 0], [87.3, 1], [88.5, 1], [89.2, 0]]);
cv.gold.roar = curve([[41.8, 0], [42.2, 1], [43.3, 1], [43.9, 0], [45.9, 0], [46.2, 1], [47, 1], [47.4, 0], [63.6, 0], [63.9, 1], [64.9, 1], [65.4, 0]]);
// breath: 0..1 (red = fire, gold = golden lightning)
cv.red.breath = curve([[24.75, 0], [25, .3], [25.8, .3], [26.1, 0], [47.5, 0], [47.9, 1], [50.6, 1], [50.9, 0], [68.1, 0], [68.4, 1], [69.2, 1], [69.35, 0], [87.2, 0], [87.6, .6], [88.4, .6], [88.9, 0]]);
cv.gold.breath = curve([[47.5, 0], [47.9, 1], [50.6, 1], [50.9, 0], [68.1, 0], [68.4, 1], [69.2, 1], [69.35, 0]]);
const vis = { red: t => true, gold: t => t >= 36.5 };

const _a = new V3(), _b = new V3(), _acc = new V3(), UP = new V3(0, 1, 0);
function dragonState(name, t, D) {
  const tr = trackAt(name, t), c = cv[name];
  tr(t, D.p); tr(t + .06, _a); tr(t - .06, _b); D.vel.copy(_a).sub(_b).multiplyScalar(1 / .12); D.speed = D.vel.length();
  if (D.speed > .5) D.fwd.copy(D.vel).multiplyScalar(1 / D.speed);
  tr(t + .3, _a); tr(t - .3, _b); _acc.copy(_a).add(_b).addScaledVector(D.p, -2).multiplyScalar(1 / .09); _acc.addScaledVector(D.fwd, -_acc.dot(D.fwd)); _acc.y *= .3;
  D.up.copy(UP).multiplyScalar(22).add(_acc).normalize(); D.right.crossVectors(D.fwd, D.up).normalize(); D.up.crossVectors(D.right, D.fwd).normalize();
  D.jaw = c.jaw(t); D.roar = c.roar(t); D.breath = c.breath(t); D.vis = vis[name](t);
  D.under = D.p.y < -3;      // head below the lake surface
  return D;
}
const mkD = () => ({ p: new V3(), vel: new V3(), fwd: new V3(0, 0, 1), up: new V3(0, 1, 0), right: new V3(1, 0, 0), aim: new V3(), speed: 0, jaw: 0, roar: 0, breath: 0, vis: true, under: false });
film.dragonState = (t, D = mkD()) => dragonState('red', t, D);
film.rivalState = (t, D = mkD()) => dragonState('gold', t, D);

// ---------------------------------------------------------------- cameras
const F = K.F = { t: 0, T, P, dragon: mkD(), rival: mkD(), cam: { pos: new V3(), tgt: new V3(), fov: 44, roll: 0, near: 0.4 }, shot: 0, shotName: '', shotU: 0, fade: 1 };
const mix3 = (o, a, b, u) => o.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
const ease = u => u * u * (3 - 2 * u);
const rig = (C, D, back, up, right, ahead) => { C.pos.copy(D.p).addScaledVector(D.fwd, -back).addScaledVector(UP, up).addScaledVector(D.right, right); C.tgt.copy(D.p).addScaledVector(D.fwd, ahead); };
const KEYCAM = [-58, 66.4, 184];
const shots = film.shots = [
  [0, 'rise', (t, u, C) => { const R = F.dragon, k = smooth(1.9, 5.0, t); mix3(C.pos, [-22, 3.0, 150], [-27, 6.5, 155], ease(u)); C.tgt.set(-4, 12, 112).lerp(R.p, k * .92); C.fov = lerp(48, 60, k); C.near = .3; }],
  [5.5, 'spiral', (t, u, C) => { const e = ease(u); mix3(C.pos, [-30, 20, 150], [-34, 34, 156], e); C.tgt.set(0, 100, 6).lerp(F.dragon.p, .6); C.fov = 56; C.near = .3; }],
  [10, 'summit', (t, u, C) => { const e = ease(u); mix3(C.pos, [58, 152, 52], [40, 160, 66], e); C.tgt.set(0, 172, 0).lerp(F.dragon.p, .45); C.fov = 52; }],
  [17.2, 'portrait', (t, u, C) => { const R = F.dragon; C.pos.copy(R.p).addScaledVector(R.right, -15).addScaledVector(R.fwd, 13).addScaledVector(UP, 1.5); C.tgt.copy(R.p).addScaledVector(R.fwd, 2); C.fov = 40; C.near = .3; }],
  [20.4, 'key', (t, u, C) => { mix3(C.pos, [-59, 66.3, 185], [-56.5, 66.7, 182.5], ease(u)); C.tgt.set(-4, 86, 60).lerp(F.dragon.p, .5 * smooth(25.6, 27.2, t)); C.fov = 44; C.near = .3; }],
  [27.6, 'chase', (t, u, C) => { const R = F.dragon; film.dragonPos(t - 1.05, C.pos); C.pos.y += 9; C.pos.addScaledVector(R.right, 3); C.tgt.copy(R.p).addScaledVector(R.fwd, 26); C.fov = 58; C.near = .3; }],
  [31.3, 'window', (t, u, C) => { const e = ease(u); mix3(C.pos, [-30, 141, -124], [-22, 147, -142], e); C.tgt.set(-55, 132, -52).lerp(F.dragon.p, .55 * smooth(.25, .7, u)); C.fov = lerp(38, 48, e); }],
  [34, 'sea', (t, u, C) => { const R = F.dragon; C.pos.copy(R.p).addScaledVector(R.right, 34).addScaledVector(R.fwd, 30).addScaledVector(UP, 12 - 6 * u); C.tgt.copy(R.p).addScaledVector(R.fwd, -10); C.fov = 50; }],
  [37.5, 'omen', (t, u, C) => { const R = F.dragon, G = F.rival; C.pos.copy(R.p).addScaledVector(R.right, 27).addScaledVector(R.fwd, -4).addScaledVector(UP, 3.5); C.tgt.copy(R.p).addScaledVector(R.fwd, 6).lerp(G.p, lerp(.3, .42, u)); C.fov = lerp(50, 42, ease(u)); C.near = .3; }],
  [41, 'gold', (t, u, C) => { const G = F.rival; C.pos.copy(G.p).addScaledVector(G.fwd, 24).addScaledVector(G.right, 9).addScaledVector(UP, -2.5); C.tgt.copy(G.p).addScaledVector(G.fwd, -3); C.fov = 42; C.near = .3; }],
  [44, 'faceoff', (t, u, C) => { const R = F.dragon, G = F.rival; C.tgt.copy(R.p).lerp(G.p, .5); _a.copy(G.p).sub(R.p); const sep = _a.length(); _b.crossVectors(_a, UP).normalize(); const d = lerp(96, 78, ease(u)); C.pos.copy(C.tgt).addScaledVector(_b, -d).addScaledVector(UP, -6); C.tgt.y += 3; C.fov = K.clamp(2 * Math.atan(sep * .5 / .6 / d / 1.778) * 57.3, 26, 70); C.near = .3; }],
  [47.3, 'clash', (t, u, C) => { const e = ease(u); mix3(C.pos, [196, 178, -170], [212, 186, -196], e); C.tgt.copy(P.ring); C.tgt.y += 2; C.fov = lerp(62, 54, e); }],
  [51, 'pursuit', (t, u, C) => { const G = F.rival, R = F.dragon; C.tgt.copy(R.p).lerp(G.p, .45); C.pos.copy(C.tgt).addScaledVector(R.right, -52 + 10 * u).addScaledVector(UP, 12).addScaledVector(R.fwd, 18); C.fov = 54; C.near = .3; }],
  [55.5, 'helix', (t, u, C) => { const e = ease(u); mix3(C.pos, [-60, 66.6, 186], [-57, 67.4, 183], e); C.tgt.copy(F.dragon.p).lerp(F.rival.p, .5); C.tgt.y -= 4; C.fov = lerp(46, 52, e); C.near = .3; }],
  [59.4, 'plunge', (t, u, C) => { const e = ease(u); mix3(C.pos, [-32, 3.5, 147], [-37, 7, 152], e); const k = smooth(59.4, 60.4, t); C.tgt.copy(F.dragon.p).lerp(F.rival.p, .5).lerp(_a.set(-10, 10 + 22 * smooth(60.5, 62, t), 100), k); C.fov = 58; C.near = .3; }],
  [63, 'burst', (t, u, C) => { const e = ease(u); mix3(C.pos, [3, 67, 62], [1, 70, 60], e); C.tgt.set(-8, 14, 106).lerp(_a.copy(F.dragon.p).lerp(F.rival.p, .5), smooth(.2, .85, u) * .9); C.fov = 60; C.near = .3; }],
  [66.5, 'storm', (t, u, C) => { const e = ease(u); mix3(C.pos, [50, 150, 66], [40, 157, 74], e); C.tgt.copy(F.dragon.p).lerp(F.rival.p, .5).lerp(P.impact, .6); C.tgt.y -= 22; C.fov = lerp(66, 60, e); C.near = .3; }],
  [70.6, 'rain', (t, u, C) => { const e = ease(u), bx = lerp(-31, -30.4, e), bz = lerp(121, 119, e), dk = K.arch && K.arch.bridge ? K.arch.bridge.deck(bx, bz) : 52.7; C.pos.set(bx, dk + 3.4, bz); C.tgt.set(-2, 128, 6).lerp(_a.copy(F.dragon.p).lerp(F.rival.p, .5), .3); C.fov = 64; C.near = .2; }],
  [75, 'part', (t, u, C) => { const R = F.dragon, G = F.rival, e = ease(u); C.pos.copy(R.p).add(_a.set(46 - 8 * e, 8, -24)); C.tgt.copy(G.p).lerp(R.p, .3); C.fov = lerp(34, 24, e); C.near = .3; }],
  [80, 'lanterns', (t, u, C) => { const e = ease(u); mix3(C.pos, [-58, 66.4, 184], [-55, 67.2, 181], e); mix3(C.tgt, [-4, 100, 60], [-2, 150, 20], smooth(.1, .75, u)); C.fov = lerp(46, 40, e); C.near = .3; }],
];
film.cuts = shots.map(s => s[0]);
const shake = curve([[2.1, 0], [2.4, .8], [3.6, .15], [4.6, 0], [24.6, 0], [25, .35], [26.3, .5], [27.4, .1], [47.6, .1], [50.6, .3], [51, .1], [60.4, .1], [60.55, 1.4], [61.6, .3], [62.6, .1], [63.2, .7], [64.2, .15], [68.2, .15], [69.15, .5], [69.2, 2.2], [70.2, .4], [70.6, 0]]);

// ---------------------------------------------------------------- weather and light
const col = (r, g, b) => new THREE.Color(r, g, b);
const DAY = { sun: col(1.0, .93, .80), sunInt: 3.4, top: col(.07, .22, .60), hor: col(.52, .70, .92), gnd: col(.30, .27, .20), fog: col(.64, .76, .92), fogSun: col(1.0, .93, .80), dens: .00030, env: .9 },
  STORM = { sun: col(.80, .84, .95), sunInt: .9, top: col(.06, .08, .14), hor: col(.26, .30, .38), gnd: col(.14, .14, .15), fog: col(.34, .38, .46), fogSun: col(.55, .58, .64), dens: .00075, env: .7 },
  DUSK = { sun: col(1.0, .52, .22), sunInt: 3.0, top: col(.10, .12, .36), hor: col(1.05, .52, .30), gnd: col(.26, .17, .14), fog: col(.80, .52, .44), fogSun: col(1.5, .78, .36), dens: .00042, env: .85 };
const storm = curve([[0, 0], [36, 0], [41, .3], [47, .45], [56, .6], [63, .8], [67, 1], [69.6, 1], [72, .45], [76, .12], [80, 0]]);
const dusk = curve([[0, 0], [71, 0], [75, .5], [78, .9], [82, 1]]);
const cloud = curve([[0, .45], [36, .45], [47, .62], [63, .82], [69.5, .9], [76, .6], [84, .5]]);
const wet = curve([[0, 0], [69.4, 0], [71, 1], [77, .8], [84, .3], [90, .2]]);
const rain = curve([[69.5, 0], [70.3, 1], [73.5, .8], [76, 0]]);
const wind = curve([[0, .25], [36, .25], [47, .5], [66, .9], [70, 1], [76, .4], [82, .2]]);
const sunDay = new V3(-0.60, 0.58, 0.55).normalize(), sunDusk = new V3(-0.93, 0.10, 0.35).normalize();
const lerpP = (e, A, B, k) => { e.sunColor.lerp(B.sun, k); e.sunInt = lerp(e.sunInt, B.sunInt, k); e.skyTop.lerp(B.top, k); e.skyHorizon.lerp(B.hor, k); e.ground.lerp(B.gnd, k); e.fogColor.lerp(B.fog, k); e.fogSun.lerp(B.fogSun, k); e.fogDensity = lerp(e.fogDensity, B.dens, k); e.envInt = lerp(e.envInt, B.env, k); };
function setEnv(t) {
  const e = K.env, st = storm(t), du = dusk(t);
  e.sunColor.copy(DAY.sun); e.sunInt = DAY.sunInt; e.skyTop.copy(DAY.top); e.skyHorizon.copy(DAY.hor); e.ground.copy(DAY.gnd); e.fogColor.copy(DAY.fog); e.fogSun.copy(DAY.fogSun); e.fogDensity = DAY.dens; e.envInt = DAY.env;
  lerpP(e, DAY, DUSK, du); lerpP(e, null, STORM, st * .85);
  e.sunDir.copy(sunDay).lerp(sunDusk, smooth(0, 1, du)).normalize();
  e.storm = st; e.dusk = du; e.cloud = cloud(t); e.wet = wet(t); e.rain = rain(t); e.wind = wind(t); e.windDir.set(.8, .6);
  const tb = t - T.impact; e.flash = tb > -.06 && tb < 2 ? .55 * (tb < 0 ? smooth(-.06, 0, tb) : Math.exp(-tb * 7)) : 0;
  e.exposure = 1 + .12 * du - .1 * st - .3 * e.flash; e.rays = .10 + .25 * du; e.mist = lerp(.5, .9, st);
  e.lanterns = smooth(.15, .75, du);       // 0..1: how lit the lanterns and windows are
  // shadow box follows the action
  const R = F.dragon; if (F.shotName === 'summit' || F.shotName === 'storm' || F.shotName === 'part') { e.shadowFocus.set(0, 150, 0); e.shadowSize = 150; }
  else if (F.shotName === 'window' || F.shotName === 'chase') { e.shadowFocus.set(-50, 120, -20); e.shadowSize = 170; }
  else if (['sea', 'omen', 'gold', 'faceoff', 'clash'].includes(F.shotName)) { e.shadowFocus.copy(R.p); e.shadowSize = 190; }
  else { e.shadowFocus.set(-14, 60, 96); e.shadowSize = 170; }
}

// ---------------------------------------------------------------- per-frame
film.frame = t => {
  t = Math.max(0, Math.min(K.DUR - 1e-3, t)); nowT = t; F.t = t;
  const R = dragonState('red', t, F.dragon), G = dragonState('gold', t, F.rival);
  // breath targets
  if (t > 46.5 && t < 52) { R.aim.copy(P.ring); G.aim.copy(P.ring); } else if (t > 66 && t < 70) { R.aim.copy(G.p); G.aim.copy(R.p); } else { R.aim.copy(R.p).addScaledVector(R.fwd, 60); G.aim.copy(G.p).addScaledVector(G.fwd, 60); }
  let si = 0; while (si < shots.length - 1 && t >= shots[si + 1][0]) si++;
  const s = shots[si], t1 = si < shots.length - 1 ? shots[si + 1][0] : K.DUR, u = sat((t - s[0]) / (t1 - s[0]));
  const C = F.cam; C.roll = 0; C.near = .4; C.fov = 44;
  F.shot = si; F.shotName = s[1]; F.shotU = u; s[2](t, u, C);
  const dist = C.pos.distanceTo(C.tgt), sh = shake(t), k = dist * (.004 + .016 * sh);
  C.tgt.x += (K.noise2(t * .35, 3) - .5) * dist * .010 + (K.noise2(t * 11, 9) - .5) * k; C.tgt.y += (K.noise2(t * .31, 7) - .5) * dist * .008 + (K.noise2(t * 12, 21) - .5) * k;
  C.roll += (K.noise2(t * 9, 33) - .5) * .04 * sh;
  if (K.debug && K.debug.cam) { const c = K.debug.cam; C.pos.set(c[0], c[1], c[2]); C.tgt.set(c[3], c[4], c[5]); C.fov = c[6] || 44; C.roll = 0; }
  const cam = K.camera; cam.position.copy(C.pos); cam.up.set(0, 1, 0); cam.lookAt(C.tgt); if (C.roll) cam.rotateZ(C.roll);
  cam.fov = C.fov; cam.near = C.near; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  F.fade = 1 - smooth(89.0, 89.95, t);
  setEnv(t);
  if (K.water && K.water.events && !film._splashed) { film._splashed = true; for (const sp of film.splashes) K.water.events.push(sp); }
  return F;
};
