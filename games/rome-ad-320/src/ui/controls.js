// Free-observer camera: look, orbit, pan, dolly, fly; touch gestures; routed flights between places.
import * as THREE from 'three';
import { clamp, damp, wrapAngle, smooth } from '../core/util.js';

const V = () => new THREE.Vector3();
const _f = V(), _r = V(), _u = V(), _t = V();

export class Controls {
  // world: { groundY(x,z), raycast(origin, dir, max) -> distance | Infinity, roofY(x,z) -> height of ground or roofs }
  constructor(camera, dom, world) {
    this.camera = camera; this.dom = dom; this.world = world;
    this.pos = V().set(0, 900, 1500); this.yaw = 0; this.pitch = -0.5;
    this.vel = V(); this.keys = new Set(); this.pad = { x: 0, y: 0, v: 0 };
    this.flight = null; this.onUserInput = null; this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.instant = this.reducedMotion; this.pointers = new Map(); this.gesture = null; this.pivot = null;
    this.lookVel = { yaw: 0, pitch: 0 }; this.minHeight = 0.22; this.enabled = true; this.lastInput = 0; this.autoOrbit = null;
    this.solid = null; this.safe = V().copy(this.pos);            // solid: world/solid.js (set once the plan exists); safe: the last place in the open
    this._bind();
  }
  // ---- pose helpers ---------------------------------------------------------------
  forward(out = V()) { const cp = Math.cos(this.pitch); return out.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp); }
  setPose(p, yaw, pitch) { this.pos.copy(p); this.yaw = yaw; this.pitch = clamp(pitch, -1.553, 1.553); this.vel.set(0, 0, 0); }
  lookAt(target) { const d = _t.copy(target).sub(this.pos); this.yaw = Math.atan2(-d.x, -d.z); this.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); }
  static yawPitchTo(from, to) { const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z; return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))]; }
  altitude() { return this.pos.y - this.world.groundY(this.pos.x, this.pos.z, this.pos.y + 0.6); }
  _input() { this.lastInput = performance.now(); if (this.flight) this.cancelFlight(); this.autoOrbit = null; if (this.onUserInput) this.onUserInput(); }
  cancelFlight() { if (this.flight) { const f = this.flight; this.flight = null; this.vel.set(0, 0, 0); if (f.onCancel) f.onCancel(); } }
  pick(clientX, clientY, max = 6000) {
    const r = this.dom.getBoundingClientRect(), nx = ((clientX - r.left) / r.width) * 2 - 1, ny = -((clientY - r.top) / r.height) * 2 + 1;
    const dir = V().set(nx, ny, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    const d = this.world.raycast(this.camera.position, dir, max);
    return { dir, dist: d, point: Number.isFinite(d) ? V().copy(this.camera.position).addScaledVector(dir, d) : null };
  }
  // ---- input ----------------------------------------------------------------------
  _bind() {
    const d = this.dom; d.style.touchAction = 'none';
    d.addEventListener('contextmenu', (e) => e.preventDefault());
    d.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return; try { d.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or already released pointer */ }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      this._input();
      if (this.pointers.size === 1) {
        let mode = 'look';
        if (e.pointerType === 'mouse') { if (e.button === 2 || e.ctrlKey || e.metaKey) mode = 'orbit'; else if (e.button === 1 || e.shiftKey) mode = 'pan'; }
        if (mode === 'look' && this.altitude() > 260) mode = 'orbit-centre';
        const pk = mode === 'orbit-centre' ? this.pick(d.getBoundingClientRect().left + d.clientWidth / 2, d.getBoundingClientRect().top + d.clientHeight / 2) : this.pick(e.clientX, e.clientY);
        if ((mode === 'orbit' || mode === 'orbit-centre' || mode === 'pan') && !pk.point) mode = 'look';
        this.gesture = { mode, pivot: pk.point, dist: pk.dist, x: e.clientX, y: e.clientY };
        this.lookVel.yaw = this.lookVel.pitch = 0;
      } else if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()], cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, pk = this.pick(cx, cy);
        this.gesture = { mode: 'two', pivot: pk.point, dist: Number.isFinite(pk.dist) ? pk.dist : 200, span: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), cx, cy };
      }
    });
    d.addEventListener('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId); if (!p || !this.gesture) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      const g = this.gesture, k = (this.camera.fov * Math.PI / 180) / d.clientHeight;
      if (this.pointers.size === 1) {
        if (g.mode === 'look') {
          const s = k * 1.15; this.yaw += dx * s; this.pitch = clamp(this.pitch + dy * s, -1.553, 1.553);
          this.lookVel.yaw = dx * s * 60; this.lookVel.pitch = dy * s * 60;
        } else if (g.mode === 'orbit' || g.mode === 'orbit-centre') this._orbit(g.pivot, -dx * 0.0052, -dy * 0.0052);
        else if (g.mode === 'pan') this._pan(dx, dy, g.dist, k);
      } else if (this.pointers.size === 2 && g.mode === 'two') {
        const [a, b] = [...this.pointers.values()], span = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
        const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        if (g.span > 0 && span > 0) this._dolly(g.pivot, g.dist, Math.log(span / g.span) * 1.2);
        if (g.pivot) this._orbit(g.pivot, wrapAngle(ang - g.ang), 0);
        this._pan(cx - g.cx, cy - g.cy, g.pivot ? g.pivot.distanceTo(this.pos) : g.dist, k);
        g.span = span; g.ang = ang; g.cx = cx; g.cy = cy;
      }
    });
    const up = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 0) this.gesture = null;
      else if (this.pointers.size === 1) { const p = [...this.pointers.values()][0]; this.gesture = { mode: 'look', x: p.x, y: p.y }; }
    };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
    d.addEventListener('wheel', (e) => {
      if (!this.enabled) return; e.preventDefault(); this._input();
      const pk = this.pick(e.clientX, e.clientY), unit = e.deltaMode === 1 ? 33 : 1;
      if (e.ctrlKey) this._dolly(pk.point, pk.dist, -e.deltaY * unit * 0.012);           // trackpad pinch
      else this._dolly(pk.point, pk.dist, -clamp(e.deltaY * unit, -240, 240) * 0.0022);
    }, { passive: false });
    addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const c = e.code;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'Space', 'KeyC', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(c)) {
        if (!this.keys.has(c)) this._input(); this.keys.add(c); e.preventDefault();
      }
      if (c === 'ShiftLeft' || c === 'ShiftRight') this.keys.add('Shift');
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.delete('Shift'); });
    addEventListener('blur', () => { this.keys.clear(); this.pointers.clear(); this.gesture = null; });
  }
  _orbit(pivot, dYaw, dPitch) {
    if (!pivot) return;
    const off = _t.copy(this.pos).sub(pivot), r = off.length(); if (r < 0.01) return;
    let az = Math.atan2(off.x, off.z), el = Math.asin(clamp(off.y / r, -1, 1));
    az += dYaw; el = clamp(el - dPitch, 0.02, 1.5);
    const ce = Math.cos(el);
    const np = V().set(pivot.x + Math.sin(az) * ce * r, pivot.y + Math.sin(el) * r, pivot.z + Math.cos(az) * ce * r);
    const fwd = this.forward(_f), look = V().copy(this.pos).addScaledVector(fwd, r);       // keep the framing: rotate the look point with us
    const lo = look.sub(pivot), lr = Math.hypot(lo.x, lo.z), la = Math.atan2(lo.x, lo.z) + dYaw;
    const nl = V().set(pivot.x + Math.sin(la) * lr, pivot.y + lo.y, pivot.z + Math.cos(la) * lr);
    this.pos.copy(np); this.yaw = wrapAngle(this.yaw + dYaw);
    const d = nl.sub(np); this.pitch = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)) , -1.553, 1.553);
  }
  _pan(dx, dy, dist, k) {
    const s = clamp(Number.isFinite(dist) ? dist : 300, 0.5, 6000) * k;
    _r.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const fwd = this.forward(_f); _u.crossVectors(_r, fwd).normalize();
    if (this.pitch < -0.35) { _u.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); this.pos.addScaledVector(_u, dy * s / Math.max(0.35, Math.sin(-this.pitch))); }
    else this.pos.addScaledVector(_u, dy * s);
    this.pos.addScaledVector(_r, -dx * s);
  }
  _dolly(point, dist, amount) {
    const fwd = this.forward(_f);
    let dir = fwd, d = Number.isFinite(dist) ? dist : Math.max(40, this.altitude() * 1.5);
    if (point) { dir = _t.copy(point).sub(this.pos); d = dir.length(); dir.normalize(); }
    const near = 0.18, step = (d - near) * (1 - Math.exp(-amount));
    this.pos.addScaledVector(dir, amount > 0 ? Math.max(0, Math.min(step, d - near)) : Math.max(step, -Math.max(12, d) * 0.6));
  }
  // Houses are solid: a step that would take the eye into one keeps only the part that stays in the open, so the
  // visitor slides along walls and comes to rest on roofs. An eye that begins inside (a view set there) is left alone until it is out.
  _keepOut() {
    const S = this.solid, p = this.pos, s = this.safe;
    if (!S.at(p.x, p.y, p.z) || S.at(s.x, s.y, s.z)) { s.copy(p); return; }
    if (!S.at(p.x, p.y, s.z)) { p.z = s.z; this.vel.z = 0; }
    else if (!S.at(s.x, p.y, p.z)) { p.x = s.x; this.vel.x = 0; }
    else if (!S.at(s.x, p.y, s.z)) { p.x = s.x; p.z = s.z; this.vel.x = this.vel.z = 0; }
    else { p.copy(s); this.vel.set(0, 0, 0); }
    s.copy(p);
  }
  // ---- flights ---------------------------------------------------------------------
  // view: { pos: Vector3, yaw, pitch } or { pos, target: Vector3 }; opts: { via: [Vector3], instant, onArrive, onCancel, duration }
  flyTo(view, opts = {}) {
    this.autoOrbit = null;
    const end = V().copy(view.pos);
    let [ey, ep] = view.target ? Controls.yawPitchTo(end, view.target) : [view.yaw, view.pitch];
    if (opts.instant || this.instant) { this.flight = null; this.setPose(end, ey, ep); if (opts.onArrive) opts.onArrive(); return; }
    const start = V().copy(this.pos), dist = start.distanceTo(end), horiz = Math.hypot(end.x - start.x, end.z - start.z);
    const pts = [start];
    const via = (opts.via || []).map((p) => V().copy(p));
    if (horiz > 60) {
      const cruise = clamp(26 + horiz * 0.10, 30, 240), n = Math.max(2, Math.min(9, Math.round(horiz / 160)));
      const a = via.length ? via[0] : end;
      for (let i = 1; i < n; i++) {
        const t = i / n, x = start.x + (a.x - start.x) * t, z = start.z + (a.z - start.z) * t;
        const arch = Math.sin(Math.PI * t), base = start.y + (a.y - start.y) * t;
        const roof = this.world.roofY(x, z, 26);
        pts.push(V().set(x, Math.max(base, roof + cruise * (0.35 + 0.65 * arch)), z));
      }
    }
    for (const p of via) pts.push(p); pts.push(end);
    // keep clear of roofs between the first and last legs
    for (let i = 1; i < pts.length - 1 - via.length; i++) { const p = pts[i]; p.y = Math.max(p.y, this.world.roofY(p.x, p.z, 18) + 9); }
    const lens = [0]; for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = lens[lens.length - 1] || 1;
    const duration = opts.duration || clamp(2.2 + Math.sqrt(total) * 0.105, 2.4, 9.5);
    this.flight = { pts, lens, total, t: 0, duration, sy: this.yaw, sp: this.pitch, ey, ep, onArrive: opts.onArrive, onCancel: opts.onCancel, end };
    this.vel.set(0, 0, 0);
  }
  _flightPoint(f, s, out) {            // Catmull-Rom by arc length s
    const { pts, lens } = f; let i = 1; while (i < pts.length - 1 && lens[i] < s) i++;
    const t = clamp((s - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]), 0, 1);
    const p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)];
    const t2 = t * t, t3 = t2 * t;
    const c = (a, b, cc, d) => 0.5 * ((2 * b) + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
    return out.set(c(p0.x, p1.x, p2.x, p3.x), c(p0.y, p1.y, p2.y, p3.y), c(p0.z, p1.z, p2.z, p3.z));
  }
  // ---- per-frame --------------------------------------------------------------------
  update(dt) {
    const w = this.world;
    if (this.flight) {
      const f = this.flight; f.t = Math.min(1, f.t + dt / f.duration);
      const e = f.t < 0.5 ? 4 * f.t * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 3) / 2;        // ease in-out cubic
      this._flightPoint(f, e * f.total, this.pos);
      // heading: look along the path while travelling, blend to the target view at the end
      const ahead = this._flightPoint(f, Math.min(f.total, e * f.total + Math.max(12, f.total * 0.06)), _t);
      let [py, pp] = Controls.yawPitchTo(this.pos, ahead); pp = clamp(pp - 0.30, -1.2, 0.3);
      const wStart = 1 - smooth(f.t / 0.22), wEnd = smooth((f.t - 0.58) / 0.42), wPath = Math.max(0, 1 - wStart - wEnd);
      const mixA = (a, b, k) => a + wrapAngle(b - a) * k;
      let yaw = f.sy; yaw = mixA(yaw, py, wPath / Math.max(1e-6, wStart + wPath)); yaw = mixA(yaw, f.ey, wEnd);
      const pitch = f.sp * wStart + pp * wPath + f.ep * wEnd;
      if (f.total < 80) { this.yaw = mixA(f.sy, f.ey, smooth(f.t)); this.pitch = f.sp + (f.ep - f.sp) * smooth(f.t); } else { this.yaw = yaw; this.pitch = pitch; }
      if (f.t >= 1) { this.pos.copy(f.end); this.yaw = f.ey; this.pitch = f.ep; this.flight = null; if (f.onArrive) f.onArrive(); }
    } else {
      // keyboard / pad flight; speed scales with the distance to what is in front or below
      const k = this.keys; let mx = 0, my = 0, mz = 0;
      if (k.has('KeyW') || k.has('ArrowUp')) mz += 1; if (k.has('KeyS') || k.has('ArrowDown')) mz -= 1;
      if (k.has('KeyD') || k.has('ArrowRight')) mx += 1; if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
      if (k.has('KeyE') || k.has('KeyR') || k.has('Space') || k.has('PageUp')) my += 1; if (k.has('KeyQ') || k.has('KeyF') || k.has('KeyC') || k.has('PageDown')) my -= 1;
      mx += this.pad.x; mz += this.pad.y; my += this.pad.v;
      const fwd = this.forward(_f); _r.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const want = _t.set(0, 0, 0);
      if (mx || my || mz) {
        const alt = Math.max(0.3, this.altitude());
        const ahead = w.raycast(this.pos, fwd, 400), prox = Math.min(alt * 1.2, Number.isFinite(ahead) ? ahead : 400);
        const speed = clamp(prox * 0.85, 1.5, 420) * (k.has('Shift') ? 3.2 : 1);
        want.addScaledVector(fwd, mz).addScaledVector(_r, mx); want.y += my * 0.8;
        if (want.lengthSq() > 1) want.normalize(); want.multiplyScalar(speed);
      }
      const lam = (mx || my || mz) ? 5 : 7;
      this.vel.x = damp(this.vel.x, want.x, lam, dt); this.vel.y = damp(this.vel.y, want.y, lam, dt); this.vel.z = damp(this.vel.z, want.z, lam, dt);
      if (this.vel.lengthSq() > 1e-6) this.pos.addScaledVector(this.vel, dt);
      if (!this.gesture && (Math.abs(this.lookVel.yaw) > 1e-4 || Math.abs(this.lookVel.pitch) > 1e-4)) {    // a little follow-through after a drag
        this.yaw += this.lookVel.yaw * dt; this.pitch = clamp(this.pitch + this.lookVel.pitch * dt, -1.553, 1.553);
        this.lookVel.yaw = damp(this.lookVel.yaw, 0, 9, dt); this.lookVel.pitch = damp(this.lookVel.pitch, 0, 9, dt);
      }
      if (this.autoOrbit) this._orbit(this.autoOrbit.pivot, this.autoOrbit.rate * dt, 0);
    }
    this.yaw = wrapAngle(this.yaw);
    const lim = 3190; this.pos.x = clamp(this.pos.x, -lim * 1.6, lim * 1.6); this.pos.z = clamp(this.pos.z, -lim * 1.6, lim * 1.6);
    const gy = w.groundY(this.pos.x, this.pos.z, this.pos.y + 0.6) + this.minHeight; if (this.pos.y < gy) { this.pos.y = gy; if (this.vel.y < 0) this.vel.y = 0; }
    if (this.pos.y > 4200) this.pos.y = 4200;
    if (this.solid && !this.flight) this._keepOut(); else this.safe.copy(this.pos);
    const cam = this.camera; cam.position.copy(this.pos); cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    // near plane follows proximity so arm's-reach views and the far skyline both hold up
    const alt = Math.max(0.2, this.pos.y - (gy - this.minHeight));
    const near = clamp(alt * 0.04, this.minNear || 0.04, 3); if (Math.abs(near - cam.near) > cam.near * 0.15) { cam.near = near; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
  }
}
