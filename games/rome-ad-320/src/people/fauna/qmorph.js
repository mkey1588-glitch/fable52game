// Derive one animal's measurements from another's: overall size, leg length, girth, the set of the neck,
// the size of the head, ears, hooves. Pure.
const YZ = (o, f) => { for (const k in o) if (Array.isArray(o[k]) && o[k].length === 2) o[k] = f(o[k][0], o[k][1]); };
export function morph(base, o) {
  const d = JSON.parse(JSON.stringify(base)), k = o.k || 1;
  const all = (f) => {                                          // f(y, z) -> [y, z] applied to every side-view point
    YZ(d.spine, f); YZ(d.fore, f); YZ(d.hind, f);
    for (const r of d.body) { const a = f(r[0], r[1]), b = f(r[2], r[3]); r[0] = a[0]; r[1] = a[1]; r[2] = b[0]; r[3] = b[1]; }
    for (const L of [d.legF, d.legH, d.hoofF, d.hoofH]) for (const r of L) { const a = f(r[0], r[1]), b = f(r[0], r[2]); r[0] = a[0]; r[1] = a[1]; r[2] = b[1]; }
    for (const p of [d.ear, d.eye, d.nostril]) { const a = f(p[1], p[2]); p[1] = a[0]; p[2] = a[1]; }
    const m = d.mouth, a = f(m[0], m[1]), b = f(m[2], m[3]); m[0] = a[0]; m[1] = a[1]; m[2] = b[0]; m[3] = b[1];
    if (d.horn) { const a2 = f(d.horn.at[1], d.horn.at[2]); d.horn.at[1] = a2[0]; d.horn.at[2] = a2[1]; }
  };
  if (k !== 1) {
    all((y, z) => [y * k, z * k]);
    for (const r of d.body) r[4] *= k; for (const L of [d.legF, d.legH, d.hoofF, d.hoofH]) for (const r of L) { r[3] *= k; if (r[4] !== undefined) r[4] *= k; }
    d.fore.x *= k; d.hind.x *= k;
    d.ear[0] *= k; d.eye[0] *= k; d.eye[3] *= k; d.nostril[0] *= k; d.nostril[3] *= k; d.earLen *= k; d.earW *= k;
    if (d.mane) { d.mane.len *= k; d.mane.forelock *= k; } if (d.tail) d.tail.len *= k;
    if (d.horn) { d.horn.at[0] *= k; d.horn.len *= k; d.horn.r *= k; }
  }
  if (o.legK) { const yb = d.fore.el[0], lk = o.legK; all((y, z) => [y < yb ? y * lk : y - yb * (1 - lk), z]); }
  if (o.girth) for (let i = 0; i < d.headFrom; i++) d.body[i][4] *= o.girth;
  if (o.deep) for (let i = 0; i < d.headFrom - 4; i++) d.body[i][2] -= o.deep * Math.min(1, (d.body[i][0] - d.body[i][2]) * 2);   // a deeper belly
  if (o.wool) { const cn = d.body.findIndex((r) => r[5] === 'CN'); d.body.forEach((r, i) => { if (i > cn) return; const f = i === 0 || i === cn ? 0.5 : 1; r[0] += o.wool * f; r[2] -= o.wool * 0.7 * f; r[4] += o.wool * 1.3 * f; }); }   // a fleece over the trunk
  if (o.muzzleK) {                                              // a shorter (or longer) muzzle, measured from the stop
    const a = d.body[d.headFrom + 2], cy = (a[0] + a[2]) / 2, cz = (a[1] + a[3]) / 2, mk = o.muzzleK, f = (y, z) => (z > cz ? [cy + (y - cy) * (0.5 + mk / 2), cz + (z - cz) * mk] : [y, z]);
    for (let i = d.headFrom + 3; i < d.body.length; i++) { const r = d.body[i], p = f(r[0], r[1]), q = f(r[2], r[3]); r[0] = p[0]; r[1] = p[1]; r[2] = q[0]; r[3] = q[1]; r[4] *= o.muzzleW || 1; }
    const nn = f(d.nostril[1], d.nostril[2]); d.nostril[1] = nn[0]; d.nostril[2] = nn[1]; const m = d.mouth, p = f(m[0], m[1]), q = f(m[2], m[3]); d.mouth = [p[0], p[1], q[0], q[1]];
  }
  if (o.withers) for (const r of d.body) if ((r[6] || 0) > 0.5) r[0] += o.withers * (r[6] - 0.5) * 2.5;
  const hf = d.headFrom;
  if (o.neckLen) {                                              // a shorter (or longer) neck: everything beyond its base moves along it
    const cn = d.body.findIndex((r) => r[5] === 'CN'), [by, bz] = d.spine.neck1, [hy, hz] = d.spine.head, f = 1 - o.neckLen, vy = (hy - by) * f, vz = (hz - bz) * f;
    d.body.forEach((r, i) => { if (i <= cn) return; const t = Math.min(1, (i - cn) / (hf - cn)); r[0] -= vy * t; r[1] -= vz * t; r[2] -= vy * t; r[3] -= vz * t; });
    d.spine.neck2 = [d.spine.neck2[0] - vy * 0.5, d.spine.neck2[1] - vz * 0.5]; for (const kk of ['head', 'jaw']) d.spine[kk] = [d.spine[kk][0] - vy, d.spine[kk][1] - vz];
    for (const p of [d.ear, d.eye, d.nostril]) { p[1] -= vy; p[2] -= vz; } d.mouth = [d.mouth[0] - vy, d.mouth[1] - vz, d.mouth[2] - vy, d.mouth[3] - vz]; if (d.horn) { d.horn.at[1] -= vy; d.horn.at[2] -= vz; }
  }
  if (o.neckDown) {                                             // lower (or raise) the neck and head about the base of the neck
    const [py, pz] = d.spine.neck1, n0 = d.body.findIndex((r) => r[5] === 'CN'), th = o.neckDown;
    const rot = (y, z, t) => { const c = Math.cos(t), s = Math.sin(t); return [py + (y - py) * c - (z - pz) * s, pz + (z - pz) * c + (y - py) * s]; };
    d.body.forEach((r, i) => { if (i < n0) return; const t = th * Math.min(1, (i - n0 + 1) / 3), a = rot(r[0], r[1], t), b = rot(r[2], r[3], t * (i - n0 < 2 ? 0.5 : 1)); r[0] = a[0]; r[1] = a[1]; r[2] = b[0]; r[3] = b[1]; });
    for (const kk of ['neck2', 'head', 'jaw']) d.spine[kk] = rot(d.spine[kk][0], d.spine[kk][1], th);
    for (const p of [d.ear, d.eye, d.nostril]) { const a = rot(p[1], p[2], th); p[1] = a[0]; p[2] = a[1]; }
    const m = d.mouth, a = rot(m[0], m[1], th), b = rot(m[2], m[3], th); d.mouth = [a[0], a[1], b[0], b[1]];
    if (d.horn) { const a2 = rot(d.horn.at[1], d.horn.at[2], th); d.horn.at[1] = a2[0]; d.horn.at[2] = a2[1]; }
  }
  if (o.headK) {                                                // a bigger or smaller head, about the poll
    const [py, pz] = d.spine.head, hk = o.headK, sc = (y, z) => [py + (y - py) * hk, pz + (z - pz) * hk];
    for (let i = hf; i < d.body.length; i++) { const r = d.body[i], a = sc(r[0], r[1]), b = sc(r[2], r[3]); r[0] = a[0]; r[1] = a[1]; r[2] = b[0]; r[3] = b[1]; r[4] *= hk; }
    d.spine.jaw = sc(d.spine.jaw[0], d.spine.jaw[1]);
    for (const p of [d.ear, d.eye, d.nostril]) { const a = sc(p[1], p[2]); p[1] = a[0]; p[2] = a[1]; p[0] *= hk; } d.eye[3] *= hk; d.nostril[3] *= hk;
    const m = d.mouth, a = sc(m[0], m[1]), b = sc(m[2], m[3]); d.mouth = [a[0], a[1], b[0], b[1]];
  }
  if (o.hoofK) for (const H of [d.hoofF, d.hoofH]) { const c = (H[1][1] + H[1][2]) / 2; for (const r of H) { r[3] *= o.hoofK; } H[1][1] = c + (H[1][1] - c) * (0.5 + o.hoofK / 2); H[1][2] = c + (H[1][2] - c) * (0.5 + o.hoofK / 2); }
  for (const kk of ['name', 'h', 'earLen', 'earW', 'mane', 'tail', 'gait', 's', 'fleece', 'beard', 'horn', 'paw', 'cloven', 'earLop', 'earDir']) if (o[kk] !== undefined) d[kk] = o[kk];
  if (o.coat) d.coat = { ...d.coat, ...o.coat };
  return d;
}
