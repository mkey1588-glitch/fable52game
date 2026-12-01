// Flavian Amphitheatre: a retiarius (net and trident, unarmoured, quick) against a secutor (big shield,
// short sword, smooth helmet). The pairing is the commonest in late-antique images (e.g. the Borghese
// gladiator mosaic of c. AD 320). The bout runs once its first visitor arrives; the cast net, the
// dropped shield and the heel marks stay on the sand until it is replayed.
import * as THREE from 'three';
import { Staged, Timeline, meshFromGeo, stretch, ease, lerp3 } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { GU } from '../render/materials.js';
import { RNG, wrapAngle } from '../core/util.js';
import { Spectators, tierSeats } from './spectators.js';

class Fighter {
  constructor(w) { this.w = w; this.tx = w.g.x; this.tz = w.g.z; this.face = w.g.yaw; this.speed = 1.3; this.L = null; this.R = null; this.kneel = 0; this.lean = 0; w.script = (ww, dt) => this.act(dt); }
  local(v) { const g = this.w.g, s = Math.sin(g.yaw), c = Math.cos(g.yaw); return [g.x + v[0] * c + v[2] * s, g.pelvisY + v[1], g.z - v[0] * s + v[2] * c]; }
  act(dt) {
    const g = this.w.g, dx = this.tx - g.x, dz = this.tz - g.z, d = Math.hypot(dx, dz);
    g.step(dt, d > 0.07 ? Math.min(this.speed, 0.25 + d * 3.2) : 0, this.face, Math.atan2(dx, dz));
    g.armL = this.L ? this.local(this.L) : null; g.armR = this.R ? this.local(this.R) : null; g.drop = this.kneel * 0.44; g.chestPitch += (this.lean - g.chestPitch) * Math.min(1, dt * 8);
  }
  at(x, z) { this.tx = x; this.tz = z; }
  dist(o) { return Math.hypot(this.w.g.x - o.w.g.x, this.w.g.z - o.w.g.z); }
  look(o) { this.face = Math.atan2(o.w.g.x - this.w.g.x, o.w.g.z - this.w.g.z); }
}
const q = new THREE.Quaternion(), vUp = new THREE.Vector3(0, 1, 0), vA = new THREE.Vector3();
function aim(mesh, at, dir) { mesh.position.set(at[0], at[1], at[2]); vA.set(dir[0], dir[1], dir[2]).normalize(); mesh.quaternion.setFromUnitVectors(vUp, vA); }

export class Bout extends Staged {
  constructor(app) {
    super(app, 'bout', { radius: 150, replayLabel: 'Fight again' }); this.range = 700;
    this.ready = false; app.monuments.whenReady('colosseum', (A, info) => this.setup(A, info)); setTimeout(() => { if (!this.ready) this.setup({}, {}); }, 30000);
  }
  setup(A, info) {
    if (this.ready) return;
    const app = this.app, mon = app.monuments, e = mon.sites.get('colosseum'), W = (p) => mon.toWorld(e, p);
    const ar = (info && info.arena) || { ax: 41, az: 24 }, fy = e.site.y + 0.02;
    this.C = W([0, 0, 0]); this.pos.copy(this.C); this.floor = fy;
    // the fight drifts to the arena edge opposite the high seats, so that side's front rows rise in view
    const vh = A.viewHigh ? mon.toLocal(e, A.viewHigh.x, A.viewHigh.z) : [0, -70], ang = Math.atan2(-vh[1], -vh[0]);
    const edge = [Math.cos(ang) * (ar.ax - 3.2), Math.sin(ang) * (ar.az - 3.2)], el = Math.hypot(edge[0], edge[1]);
    const E = W([edge[0], 0, edge[1]]), dir = new THREE.Vector3(E.x - this.C.x, 0, E.z - this.C.z).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x);
    this.Pt = (a, b) => [this.C.x + dir.x * a + side.x * b, this.C.z + dir.z * a + side.z * b]; this.el = el; this.edge = E;
    const ground = () => fy, st = app.street, r = new RNG(320);
    const mk = (a, b, tints, s) => { const p = this.Pt(a, b); const w = st.spawnActor(p[0], p[1], 0, { variant: 0, s, speed: 1.4, stoop: 0, tints }, ground); return w ? new Fighter(w) : null; };
    this.S = mk(-3.5, 0, [0xb98a66, 0x6b3a2a, 0x8a6a3a, 0x2a1d14, 0x4a3424], 1.02);      // secutor
    this.R = mk(3.5, 0, [0xc4946c, 0x8a7a5a, 0x6a5a40, 0x3a2a1c, 0x4a3424], 0.98);       // retiarius
    this.U = mk(0, 3.5, [0xd3a57e, 0xeee6d2, 0x8a3b2c, 0x8a8a86, 0x4a3424], 0.97);       // summa rudis
    if (!this.S || !this.R || !this.U) { this.dead = true; return; }
    this.S.w.g.stance = { fwd: 0.2, wide: 0.07, crouch: 0.08 }; this.R.w.g.stance = { fwd: 0.24, wide: 0.08, crouch: 0.1 };
    // ---- equipment -----------------------------------------------------------------------------
    const G = (f) => { const g = new Geo(); f(g); const m = meshFromGeo(g); this.group.add(m); return m; };
    this.shield = G((g) => { g.set(M.STUCCO, 0x8a2f24); for (let i = 0; i < 6; i++) { const a0 = -0.6 + i * 0.2, a1 = a0 + 0.2, R0 = 0.55; g.quad([Math.sin(a0) * R0, -0.5, Math.cos(a0) * R0 - R0], [Math.sin(a1) * R0, -0.5, Math.cos(a1) * R0 - R0], [Math.sin(a1) * R0, 0.5, Math.cos(a1) * R0 - R0], [Math.sin(a0) * R0, 0.5, Math.cos(a0) * R0 - R0]); }
      g.set(M.BRONZE, C.bronze).ao(0.8); g.sphere(0, 0, 0.03, 0.1, 8, 4, 0.6); g.box(-0.34, 0.46, -0.16, 0.34, 0.5, 0.02, ''); g.box(-0.34, -0.5, -0.16, 0.34, -0.46, 0.02, ''); });
    this.sword = G((g) => { g.set(M.IRON, C.iron).ao(0.95); g.box(-0.025, 0.1, -0.006, 0.025, 0.6, 0.006, ''); g.set(M.BRONZE, C.bronze).ao(0.7); g.box(-0.07, 0.08, -0.02, 0.07, 0.11, 0.02, ''); g.set(M.WOOD, C.woodDark); g.cyl(0, -0.04, 0, 0.018, 0.12, 6, true, true); });
    this.helmet = G((g) => { g.set(M.BRONZE, C.bronze).ao(0.85); g.sphere(0, 0.03, 0.01, 0.135, 10, 7, 1.12); g.box(-0.012, 0.05, -0.12, 0.012, 0.22, 0.1, ''); g.lathe([[0.14, -0.12], [0.2, -0.16]], { segs: 10 }); g.set(M.DARK, 0); for (const sx of [-0.045, 0.045]) g.sphere(sx, 0.05, 0.128, 0.018, 6, 3); });
    this.galerus = G((g) => { g.set(M.BRONZE, C.bronze).ao(0.7); g.quad([-0.09, 0, 0.1], [0.09, 0, 0.1], [0.11, 0.26, 0.1], [-0.07, 0.26, 0.1]); g.quad([0.09, 0, -0.1], [-0.09, 0, -0.1], [-0.07, 0.26, -0.1], [0.11, 0.26, -0.1]); g.quad([-0.09, 0, -0.1], [-0.09, 0, 0.1], [-0.07, 0.26, 0.1], [-0.07, 0.26, -0.1]); });
    this.trident = G((g) => { g.set(M.WOOD, C.wood); g.cyl(0, -0.5, 0, 0.018, 1.75, 6, false, true); g.set(M.IRON, C.iron).ao(0.9); g.box(-0.11, 1.25, -0.012, 0.11, 1.28, 0.012, ''); for (const x of [-0.1, 0, 0.1]) g.cyl(x, 1.27, 0, 0.011, 0.3, 5, true, false, 0.003); });
    const netGeo = (g) => { g.set(M.ROPE, 0x9a8460); const n = 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.tube([[0, 0, 0], [Math.cos(a) * 0.5, -0.5, Math.sin(a) * 0.5], [Math.cos(a), -1, Math.sin(a)]], 0.008, 3); } for (const rr of [0.3, 0.6, 0.85, 1]) { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a) * rr, -rr, Math.sin(a) * rr]); } g.tube(pts, 0.008, 3); } g.set(M.IRON, C.iron); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.sphere(Math.cos(a), -1, Math.sin(a), 0.03, 5, 3); } };
    this.net = G(netGeo); this.staff = G((g) => { g.set(M.WOOD, C.woodPale); g.cyl(0, -0.3, 0, 0.014, 1.5, 6, true, true); });
    this.palm = G((g) => { g.set(M.FOLIAGE, 0x7a8a3a); g.tube([[0, 0, 0], [0.02, 0.5, 0], [0.12, 1.0, 0]], 0.012, 4); for (let i = 0; i < 9; i++) { const t = 0.2 + i * 0.09; g.tri3([0.02 + t * 0.08, t, 0], [0.22 + t * 0.05, t + 0.14, 0.03], [0.03 + t * 0.09, t + 0.07, 0]); g.tri3([0.02 + t * 0.08, t, 0], [0.03 + t * 0.09, t + 0.07, 0], [-0.18 + t * 0.1, t + 0.14, -0.03]); } }); this.palm.visible = false;
    this.marks = new THREE.Group(); this.group.add(this.marks);
    // ---- the front rows near the edge, as real figures -------------------------------------------------
    this.spec = new Spectators(app);
    const tiers = (info && info.tiers) || [{ ax0: ar.ax + 1.5, az0: ar.az + 1.5, ax1: ar.ax + 11, az1: ar.az + 11, y0: 3.8, y1: 9.6, rows: 13 }];
    this.spec.seat(tierSeats(tiers[0], W, ang, 0.55, 3), 5); if (tiers[1]) this.spec.seat(tierSeats(tiers[1], W, ang, 0.3, 2), 6);
    this.excite = 0; this.ready = true; this.resetScene();
  }
  setActive(on) { if (!this.ready) return; this.group.visible = on; for (const f of [this.S, this.R, this.U]) f.w.hidden = !on; }
  mark(x, z, yaw, len = 0.42) {                                    // a groove where a heel dug into the sand
    const g = new Geo(); g.set(M.SAND, 0x9c8a66); g.push().translate(x, this.floor + 0.012, z).rotY(-yaw + Math.PI / 2);
    g.quad([-len / 2, 0, 0.07], [len / 2, 0, 0.05], [len / 2, 0, -0.05], [-len / 2, 0, -0.07]); g.set(M.SAND, 0xe6d3a6); g.box(len / 2, -0.01, -0.09, len / 2 + 0.07, 0.035, 0.09, 'y-'); g.pop();
    this.marks.add(meshFromGeo(g, false));
  }
  resetScene() {
    const S = this.S, R = this.R, U = this.U, P = this.Pt;
    while (this.marks.children.length) { const m = this.marks.children.pop(); m.geometry.dispose(); }
    const put = (f, a, b) => { const p = P(a, b); f.w.g.teleport(p[0], p[1], 0); f.at(p[0], p[1]); f.kneel = 0; f.lean = 0; f.speed = 1.3; };
    put(S, -3.6, 0); put(R, 3.6, 0); put(U, 0, 3.2); S.look(R); R.look(S); U.look(S); S.w.g.yaw = S.face; R.w.g.yaw = R.face;
    this.shieldOn = true; this.swordOn = true; this.netState = 'held'; this.netPos = [0, 0, 0]; this.palm.visible = false; this.excite = 0.12; this.focus = null; this.tl = null;
    this.guard();
  }
  guard() {                                                          // default hand positions (left, up, forward from the hips)
    this.S.L = [0.16, 0.34, 0.42]; this.S.R = [-0.3, 0.12, 0.2]; this.R.L = [0.2, 0.3, 0.5]; this.R.R = [-0.3, 0.16, -0.1]; this.U.L = null; this.U.R = [-0.3, 0.3, 0.3];
  }
  reset() { if (this.ready) this.resetScene(); }
  idle(dt) { if (!this.ready) return; this.S.look(this.R); this.R.look(this.S); this.U.R = [-0.25, 0.75, 0.45]; this.place(dt); }
  start() {
    if (!this.ready) { this.state = 'waiting'; return; }
    const S = this.S, R = this.R, U = this.U, P = this.Pt, tl = new Timeline(), el = this.el; this.tl = tl;
    const to = (f, a, b, sp) => { const p = P(a, b); f.at(p[0], p[1]); if (sp) f.speed = sp; };
    const cap = (t) => this.app.ui && this.app.ui.setCaption(t, 4200);
    const face = () => { S.look(R); R.look(S); };
    // 1. the referee gives the sign and steps clear; they circle; the retiarius feints low, then strikes
    tl.add(2.2, (k) => { face(); U.R = [-0.25, 0.75 - 0.5 * k, 0.45]; if (k > 0.5) to(U, -1, 7, 1.6); this.excite = 0.15; }, { enter: () => cap('Retiarius against secutor') });
    tl.add(7, (k, dt, t) => { face(); const a = t * 0.55; to(R, 3.2 + Math.sin(a) * 1.2, Math.sin(a * 0.7) * 3.2, 1.5); to(S, -1.2 + Math.sin(a) * 1.0, Math.sin(a * 0.7 - 0.5) * 2.2, 1.0); U.look(S); to(U, 0.5, 8, 1.2);
      R.L = [0.2, 0.3 + Math.sin(t * 3) * 0.05, 0.5]; this.excite = 0.2; });
    tl.add(0.55, (k) => { face(); R.L = [0.2, 0.3 - 0.3 * ease(k), 0.5 + 0.45 * ease(k)]; R.lean = 0.25 * k; S.L = [0.16, 0.34 - 0.2 * k, 0.42]; }, { enter: () => cap('A feint at the legs') });   // feint: thrust that stops short
    tl.add(0.4, (k) => { R.L = [0.2, 0.0 + 0.3 * k, 0.95 - 0.45 * k]; R.lean = 0.25 * (1 - k); });
    tl.add(0.32, (k) => { face(); R.L = [0.14, 0.32 + 0.12 * k, 0.5 + 0.75 * ease(k)]; R.lean = 0.35 * k; S.L = [0.16, 0.14 + 0.3 * k, 0.42 + 0.06 * k]; }, { exit: () => { this.hit = 1; this.sound('clang'); cap('The shield takes it'); } });   // the real thrust, high
    tl.add(0.7, (k) => { const c = Math.sin(Math.PI * Math.min(1, k * 1.6)); S.L = [0.16, 0.44, 0.48 - 0.2 * c]; S.lean = -0.18 * c; R.L = [0.14, 0.44, 1.25 - 0.7 * k]; R.lean = 0.35 * (1 - k); const b = P(-1.2 - 0.5 * c, 0); S.at(b[0], b[1]); this.excite = 0.35; });   // the shield takes the weight
    // 2. the net is whirled and cast; the secutor slips it; it lies where it fell
    tl.add(1.6, (k, dt, t) => { face(); this.guard(); S.lean = 0; R.R = [-0.35 + Math.cos(t * 9) * 0.25, 0.75, Math.sin(t * 9) * 0.25]; to(S, 0.4, 0.5, 1.5); to(R, 4.2, 0.5, 1.2); }, { enter: () => cap('The net') });
    tl.add(0.6, (k) => { R.R = [-0.2, 0.6 - 0.2 * k, 0.2 + 0.8 * ease(k)]; R.lean = 0.3 * k; if (k > 0.45 && this.netState === 'held') { this.netState = 'air'; this.netFrom = R.w.g.pose.wR.slice(); const p = P(1.3, 1.9); this.netTo = [p[0], this.floor + 0.02, p[1]]; this.netT = 0; } const b = P(0.4, -1.2); S.at(b[0], b[1]); S.speed = 2.8; S.lean = 0.3; });
    tl.add(1.2, () => { face(); this.guard(); R.R = [-0.3, 0.2, 0.25]; R.L = [0.18, 0.3, 0.55]; S.lean = 0.05; this.excite = 0.4; });
    // 3. the secutor drives him back to the edge of the sand, where he digs in
    tl.add(null, (k, dt, t) => { face(); const a = Math.min(el - 0.6, 4 + t * 1.25); to(R, a, Math.sin(t * 1.3) * 0.7, 1.9); to(S, a - 2.3, Math.sin(t * 1.3 - 0.4) * 0.5, 1.7); S.R = [-0.26, 0.3 + Math.sin(t * 5) * 0.2, 0.3 + Math.max(0, Math.sin(t * 5)) * 0.35]; R.L = [0.18, 0.34, 0.6 - Math.max(0, Math.sin(t * 5 + 0.6)) * 0.2];
      this.focus = this.edge; this.excite = Math.min(1, 0.4 + t * 0.07); to(U, a - 3, 6, 1.8); U.look(R); }, { enter: () => cap('Driven to the edge of the sand'), until: () => R.w.g.x !== undefined && Math.hypot(R.w.g.x - this.edge.x, R.w.g.z - this.edge.z) < 1.4 });
    tl.add(1.3, (k) => { face(); R.lean = 0.3; R.L = [0.16, 0.2, 0.75]; R.R = [-0.2, 0.25, 0.25]; R.w.g.stance = { fwd: 0.42, wide: 0.1, crouch: 0.17 }; this.excite = 1; },
      { enter: () => { const g = R.w.g, f = g.feet[1]; this.mark(f.x - Math.sin(g.yaw) * 0.25, f.z - Math.cos(g.yaw) * 0.25, g.yaw); this.puff = 1; this.sound('roar'); cap('His heel digs in'); } });
    // 4. the trident hooks the shield rim and tears it away
    tl.add(0.5, (k) => { R.L = [0.05, 0.42, 0.7 + 0.5 * ease(k)]; R.lean = 0.3; S.L = [0.16, 0.42, 0.46]; });
    tl.add(0.45, (k) => { R.L = [0.05 + 0.55 * ease(k), 0.42 - 0.1 * k, 1.2 - 0.5 * k]; S.L = [0.16 + 0.4 * k, 0.4, 0.5 + 0.2 * k]; S.lean = 0.2 * k; }, { exit: () => { this.shieldOn = false; const sp = S.w.g.pose.wL; this.shieldDrop = { from: [sp[0], sp[1] - 0.1, sp[2]], to: [sp[0] + (R.w.g.x - S.w.g.x) * 0.2 + 0.6, this.floor + 0.06, sp[2] + 0.5], t: 0, yaw: S.w.g.yaw }; this.sound('clang'); cap('The shield is torn from his arm'); } });
    tl.add(4.2, (k, dt, t) => { face(); R.w.g.stance = { fwd: 0.24, wide: 0.08, crouch: 0.1 }; const a = el - 1.5 - k * 9; to(S, a - 1.2, 0.3, 2.0); to(R, a + 1.0, 0.3, 1.9); S.L = [0.25, 0.1, 0.1]; S.R = [-0.1, 0.35 + Math.sin(t * 7) * 0.15, 0.45]; R.L = [0.14, 0.3 + Math.sin(t * 7) * 0.1, 0.65 + Math.max(0, Math.sin(t * 7)) * 0.4]; R.lean = 0.2; S.lean = -0.08; this.excite = 0.8; to(U, a, 4.5, 2.4); U.look(S); });
    // 5. hit in the thigh, the secutor goes down on one knee, lets the sword fall and raises a finger
    tl.add(0.4, (k) => { R.L = [0.1, 0.02, 0.7 + 0.5 * ease(k)]; R.lean = 0.35; }, { exit: () => this.sound('gasp') });
    tl.add(1.2, (k) => { S.kneel = ease(k); S.lean = 0.25 * k; S.R = [-0.3, 0.1 - 0.3 * k, 0.25]; R.L = [0.1, 0.25, 0.75]; R.lean = 0.15; S.at(S.w.g.x, S.w.g.z); }, { exit: () => { this.swordOn = false; const p = S.w.g.pose.wR; this.swordLie = [p[0], this.floor + 0.03, p[2], S.w.g.yaw + 1.1]; cap('He yields: the raised finger'); } });
    tl.add(2.6, (k) => { S.L = [0.3, 0.95 + 0.25 * Math.min(1, k * 3), 0.25]; S.R = [-0.3, -0.25, 0.2]; R.L = [0.12, 0.32, 0.8]; this.excite = 0.7; to(U, (S.tx - this.C.x) * 0 + 0, 0, 3.2); const m = [(S.w.g.x + R.w.g.x) / 2, (S.w.g.z + R.w.g.z) / 2]; U.at(m[0], m[1]); U.speed = 3.2; U.look(R); });
    // 6. the referee steps between them with his staff; the verdict is mercy
    tl.add(3.5, (k) => { U.R = [-0.1, 0.5, 0.75]; U.L = [0.35, 0.45, 0.3]; U.look(R); const g = R.w.g; R.at(g.x + Math.sin(g.yaw + Math.PI) * 0.02 * (k < 0.4 ? 30 : 0), g.z + Math.cos(g.yaw + Math.PI) * 0.02 * (k < 0.4 ? 30 : 0)); R.L = [0.2, 0.3, 0.45]; R.lean = 0; this.excite = 0.55; }, { enter: () => cap('The referee steps between them') });
    tl.add(4, (k) => { R.L = [0.2, 0.9 + 0.2 * Math.sin(k * 20), 0.2]; R.R = [-0.35, 0.95, 0.1]; this.palm.visible = k > 0.4; S.kneel = 1 - ease(Math.max(0, (k - 0.5) * 2)); S.L = [0.25, 0.1, 0.15]; this.excite = 0.9; U.R = [-0.3, 0.3, 0.3]; U.L = null; }, { enter: () => { this.sound('roar'); cap('Missio: both men walk from the sand'); } });
    tl.add(9, (k) => { const c = P(0, 0); R.at(c[0], c[1]); R.speed = 1.2; R.face = Math.atan2(c[0] - R.w.g.x, c[1] - R.w.g.z); const o = P(-el + 2, 2); S.at(o[0], o[1]); S.speed = 0.8; S.face = Math.atan2(o[0] - S.w.g.x, o[1] - S.w.g.z); S.L = [0.25, 0.0, 0.1]; S.R = null; S.kneel = 0; S.w.g.stance = null; U.at(o[0] + 1.2, o[1] + 0.8); U.speed = 0.9; U.face = S.face; this.excite = 0.5 - 0.35 * k; this.focus = null; },
      { exit: () => { this.state = 'aftermath'; this.excite = 0.15; } });
  }
  sound(name) { const a = this.app.audio; if (a) a.event(name, this.C); }
  run(dt) { if (!this.ready) return; if (this.tl) this.tl.update(dt); this.place(dt); }
  place(dt) {
    const S = this.S, R = this.R, U = this.U, sp = S.w.g.pose, rp = R.w.g.pose, up = U.w.g.pose; if (!sp.wL || !rp.wL) return;
    GU.uCrowd.value.y += (this.excite - GU.uCrowd.value.y) * Math.min(1, dt * 2.5); const f = this.focus || this.C; GU.uCrowdF.value.set(f.x, f.z, 70);
    this.spec.update(dt, (x, z) => (this.focus ? this.excite * Math.max(0, 1 - Math.hypot(x - this.focus.x, z - this.focus.z) / 34) * 1.5 : this.excite * 0.3), this.active && this.app.camera.position.distanceTo(this.C) < 330);
    const sy = S.w.g.yaw, ry = R.w.g.yaw, fwdS = [Math.sin(sy), 0, Math.cos(sy)];
    if (this.shieldOn) { this.shield.position.set(sp.wL[0] + fwdS[0] * 0.1, sp.wL[1] - 0.08, sp.wL[2] + fwdS[2] * 0.1); this.shield.rotation.set(0, sy, 0); }
    else if (this.shieldDrop) { const d = this.shieldDrop; d.t = Math.min(1, d.t + dt * 1.8); const e = d.t, p = lerp3(d.from, d.to, e); p[1] += Math.sin(Math.PI * e) * 0.5 * (1 - e); this.shield.position.set(p[0], p[1], p[2]); this.shield.rotation.set(-1.45 * e, d.yaw + e * 1.2, 0.2 * e); }
    if (this.swordOn && sp.wR) aim(this.sword, sp.wR, [fwdS[0] * 0.8, 0.5 - S.kneel * 0.6, fwdS[2] * 0.8]); else if (this.swordLie) { this.sword.position.set(this.swordLie[0], this.swordLie[1], this.swordLie[2]); this.sword.rotation.set(Math.PI / 2, 0, this.swordLie[3]); }
    if (sp.headPos) { this.helmet.position.set(sp.headPos[0], sp.headPos[1], sp.headPos[2]); this.helmet.rotation.set(0, sy, 0); }
    if (rp.headPos) { this.galerus.position.set(rp.headPos[0] + Math.cos(ry) * 0.2, rp.headPos[1] - 0.26, rp.headPos[2] - Math.sin(ry) * 0.2); this.galerus.rotation.set(0, ry, 0); }
    if (rp.wR) aim(this.trident, rp.wR, [rp.wL[0] - rp.wR[0], rp.wL[1] - rp.wR[1], rp.wL[2] - rp.wR[2]]);
    if (this.netState === 'held' && rp.wR) { this.net.position.set(rp.wR[0], rp.wR[1], rp.wR[2]); this.net.scale.set(0.28, 0.75, 0.28); this.net.rotation.set(0, 0, 0); }
    else if (this.netState === 'air') { this.netT = Math.min(1, this.netT + dt * 1.5); const e = this.netT, p = lerp3(this.netFrom, this.netTo, e); p[1] += Math.sin(Math.PI * e) * 1.6; this.net.position.set(p[0], p[1] + 0.9 * (1 - e) * 0, p[2]); this.net.scale.set(0.3 + 1.2 * e, 0.75 - 0.72 * e, 0.3 + 1.2 * e); this.net.rotation.y += dt * 9; if (e >= 1) this.netState = 'ground'; }
    if (up.wR) aim(this.staff, up.wR, [Math.sin(U.w.g.yaw) * 0.6, 0.8, Math.cos(U.w.g.yaw) * 0.6]);
    if (this.palm.visible && rp.wR) aim(this.palm, rp.wR, [0, 1, 0]);
  }
}
