// Camera navigation: Overview (orbit), Walk (first person on the ground) and Fly (free flight),
// plus the eased camera flights used by the tour, the places list and mode changes.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BODY, POSTURES } from './collision.js';
import { settings } from './settings.js';
import { DEG, Emitter, clamp, damp, easeInOut, lerp, reducedMotion, toast, $ } from './util.js';

const FOV = { orbit: 45, walk: 70, fly: 60 };
const WALK_SPEED = 2.6;
const RUN_SPEED = 7.5;
const MAX_PITCH = 86 * DEG;
const TURN_RATE = 1.7;            // radians a second for the keyboard turn keys
const WADE = 0.45;                // metres of water a walker will step into
const HEAD = BODY.height - BODY.eye;   // from the eye to the top of the head
const STOOPED = POSTURES[POSTURES.length - 1];
const STOOP_RATE = 16;            // 1/s: how briskly the body goes down and comes up (about a third of a second)
const STOOP_REACH = 0.45;         // metres ahead of the feet where a lintel is looked for
const EDGE = 70;                  // metres from the edge of the model where walking stops
const MAX_POLAR = 87 * DEG;       // Overview: the camera stays above its pivot, looking down at least three degrees
const MIN_DISTANCE = 12;          // Overview: nearest approach to the pivot
const MAX_DISTANCE = 2600;        // Overview: furthest from the pivot (the whole model is in view well before this)
const PIVOT_INSET = 260;          // Overview: metres the pivot keeps from the edge of the model
const CLICK_SLOP = 6;             // pixels a pointer may travel and still have clicked

/**
 * The shape of a flight's arc, 0 at both ends and 1 in the middle: flat on top and steep at
 * the ends, so that the camera is well up before it has gone far and comes down late, over
 * the place it is making for, instead of skimming in through the roofs around it. `k` sets
 * how late: the longer the flight, the smaller the share of it that is climb and descent.
 */
const arc = (s, k = 4) => 1 - Math.abs(2 * s - 1) ** k;
const END_PROBES = [3, 6, 10, 15, 22, 30, 42];      // metres from each end where the line is also checked for roofs

const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _probe = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

export class Navigation extends Emitter {
  constructor({ camera, canvas, heightmap, collider, world, surface = null }) {
    super();
    this.camera = camera;
    this.canvas = canvas;
    this.hm = heightmap;
    this.collider = collider;
    this.world = world;
    this.surface = surface;         // the raster of what is built: flights pass over roofs, not through them
    this.mode = 'orbit';
    this.keys = new Set();
    this.locked = false;
    this.arrowsPan = true;          // false while the tour owns the arrow keys
    this.flight = null;
    this.onClick = null;            // set by the viewer: (x, y) -> true when a click on the view was for something drawn over it (a label)
    this._press = null;
    this.orbitFov = FOV.orbit;      // the Overview's field of view: wider while a tour stop frames a close view above its card
    this._zooming = false;          // the field of view is still easing to it

    this.yaw = 0;
    this.pitch = 0;
    this.feet = new THREE.Vector3();
    this.eyeY = 0;
    this.height = BODY.height;      // how tall the walker stands at the moment: lower under a lintel (see POSTURES)
    this._heightGoal = BODY.height;
    this._heightVel = 0;
    this._footY = 0;                // the feet as the eye follows them, with a little lag
    this._heldUp = 0;               // seconds the body has been held up by something a lower posture might pass
    this._stoopTold = false;
    this.vel = new THREE.Vector3();
    this.vy = 0;
    this.grounded = true;
    this.joy = { x: 0, y: 0 };
    this._last = new THREE.Vector3();
    this._lastQ = new THREE.Quaternion();
    this._pivotX = 0;
    this._pivotZ = 0;
    this._pivotSettle = 0;
    this._pivotInset = PIVOT_INSET;

    const c = new OrbitControls(camera, canvas);
    c.enableDamping = true;
    c.dampingFactor = 0.09;
    c.screenSpacePanning = false;
    c.zoomToCursor = true;
    c.minDistance = MIN_DISTANCE;
    c.maxDistance = MAX_DISTANCE;
    c.maxPolarAngle = MAX_POLAR;
    c.rotateSpeed = 0.55;
    c.zoomSpeed = 0.9;
    this.controls = c;
    // gliding to a stop is motion too: follow the system setting, also when it changes
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    c.enableDamping = !calm.matches;
    if (calm.addEventListener) calm.addEventListener('change', () => { c.enableDamping = !calm.matches; });
    this._edgeStamp = 0;

    this._bindPointer();
    this._bindJoystick();
  }

  // ------------------------------------------------------------------ queries

  /** Compass heading in degrees clockwise from north. */
  get heading() {
    this.camera.getWorldDirection(_v);
    return ((Math.atan2(_v.x, -_v.z) / DEG) + 360) % 360;
  }

  get pitchDeg() {
    this.camera.getWorldDirection(_v);
    return Math.asin(clamp(_v.y, -1, 1)) / DEG;
  }

  /** Distance from the camera to the point it is looking at. */
  get viewDistance() { return this.camera.position.distanceTo(this.lookPoint(_v2)); }

  /** Height of the camera above the terrain. */
  get altitude() { return this.camera.position.y - this.hm.at(this.camera.position.x, this.camera.position.z); }

  /** Where shadows should be centred, and how wide the shadowed area needs to be. */
  shadowFocus(out) {
    if (this.mode === 'orbit' && !this.flight) {
      out.copy(this.controls.target);
      return clamp(this.camera.position.distanceTo(this.controls.target) * 0.8, 160, 2400);
    }
    out.copy(this.camera.position);
    if (this.mode === 'walk' && !this.flight) return settings.quality.shadowRadius;
    const a = Math.max(0, this.altitude);
    out.y -= a;
    return clamp(a * 2.2, settings.quality.shadowRadius, 2400);
  }

  /** The point the camera is looking at: orbit target, or the ground ahead. */
  lookPoint(out = new THREE.Vector3()) {
    if (this.mode === 'orbit' && !this.flight) return out.copy(this.controls.target);
    this.camera.getWorldDirection(_v);
    const t = this.hm.raycast(this.camera.position, _v, 4000);
    return out.copy(this.camera.position).addScaledVector(_v, t > 0 ? t : 300);
  }

  /** What is under the middle of the view: the first surface the camera's own line of sight meets. */
  viewCentre() {
    const cam = this.camera;
    cam.updateMatrixWorld();
    _raycaster.setFromCamera(_ndc.set(0, 0), cam);
    _raycaster.firstHitOnly = true;
    const hits = _raycaster.intersectObjects(this.world.pickables(), false);
    if (hits.length) return hits[0].point.clone();
    const t = this.hm.raycast(_raycaster.ray.origin, _raycaster.ray.direction);
    return t > 0 ? _raycaster.ray.at(t, new THREE.Vector3()) : this.lookPoint(new THREE.Vector3());
  }

  /** First surface under a screen point: model geometry, else the terrain. */
  pick(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    _ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    _raycaster.setFromCamera(_ndc, this.camera);
    _raycaster.firstHitOnly = true;
    const hits = _raycaster.intersectObjects(this.world.pickables(), false);
    if (hits.length) return hits[0].point.clone();
    const t = this.hm.raycast(_raycaster.ray.origin, _raycaster.ray.direction);
    return t > 0 ? _raycaster.ray.at(t, new THREE.Vector3()) : null;
  }

  // ------------------------------------------------------------------ modes

  setMode(mode, opts = {}) {
    if (!FOV[mode]) return;
    const from = this.mode;
    if (mode === from && !opts.at) return;
    const cam = this.camera;
    const here = this.lookPoint(new THREE.Vector3());
    const heading = this.heading;
    this.cancelFlight();
    this._swing = null;
    if (document.pointerLockElement === this.canvas && mode === 'orbit') document.exitPointerLock();
    this.mode = mode;
    this.controls.enabled = mode === 'orbit';
    this.vel.set(0, 0, 0);
    this.vy = 0;
    this.keys.clear();
    this._drag = null;

    if (mode === 'walk') {
      const at = opts.at || (from === 'orbit' ? here : cam.position);
      // `stand`: the caller has already found where the feet go (see standFacing).
      // `open`: the visitor is coming down at no place in particular and is put out of doors,
      // on the nearest lane, court or open ground; never under a roof or inside a mass
      const stand = opts.stand || (opts.open && this.collider.findStand(at.x, at.z, 0, { open: true })) || this.collider.findStand(at.x, at.z);
      this.feet.copy(stand);
      this.grounded = true;
      // a heading the caller insists on (the data set's own starting view, the way to a place
      // the visitor asked to be shown) is kept as given unless it is nose to a wall; any
      // other is turned aside if it would stare at one
      let yaw = opts.yaw !== undefined ? opts.yaw : -heading * DEG;
      if (opts.keepYaw && opts.yaw !== undefined) {
        if (opts.keepYaw === 'unless-blocked' && this.collider.clearance(stand.x, stand.y + BODY.eye, stand.z, -Math.sin(yaw), -Math.cos(yaw), 3) < 1) yaw = this.collider.openYaw(stand, yaw);
      } else yaw = this.collider.openYaw(stand, yaw);
      this.yaw = yaw;
      this.pitch = clamp(opts.pitch || 0, -0.6, 0.6);
      this._upright();
      const eye = new THREE.Vector3(stand.x, this.eyeY, stand.z);
      const ahead = eye.clone().add(_v.set(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)).multiplyScalar(40));
      this._fly(eye, ahead, { fov: FOV.walk, duration: opts.instant ? 0 : undefined });
    } else if (mode === 'fly') {
      if (from === 'walk') {
        // straight up a few metres (clear of whatever roof is overhead), still looking the way
        // the walker was looking, a little downwards: the view ahead is kept, from above
        const top = this.surface ? this.surface.topAt(cam.position.x, cam.position.z) : -Infinity;
        const eye = cam.position.clone();
        eye.y = Math.max(this.feet.y + 13, Number.isFinite(top) ? top + 6 : -Infinity);
        const tilt = 10 * DEG;
        const target = eye.clone().add(_v.set(-Math.sin(this.yaw) * Math.cos(tilt), -Math.sin(tilt), -Math.cos(this.yaw) * Math.cos(tilt)).multiplyScalar(120));
        this._fly(eye, target, { fov: FOV.fly, duration: 1.1 });
      } else {
        this._syncAngles();
        this._fly(cam.position.clone(), here, { fov: FOV.fly, duration: 0.4 });
      }
    } else {
      let target = here;
      let eye = cam.position.clone();
      if (from === 'walk') {
        target = this.feet.clone();
        eye = target.clone().add(_v.set(Math.sin(this.yaw) * 150, 120, Math.cos(this.yaw) * 150));
      } else {
        target.y = this.hm.at(target.x, target.z);
        if (eye.distanceTo(target) < 40) eye.y += 60;
      }
      this._fly(eye, target, { fov: this.orbitFov });
    }
    this._applyModeClass();
    this.emit('mode', mode);
  }

  /**
   * Sets a walker down at `stand` (a spot already found: see Collider.findApproach) looking
   * at `target`, a point in three.js coordinates: the way to a place is the way one faces on
   * arriving at it. The heading gives way only if it is nose to a wall.
   */
  walkFacing(stand, target) {
    const yaw = Math.atan2(-(target.x - stand.x), -(target.z - stand.z));
    const flat = Math.hypot(target.x - stand.x, target.z - stand.z);
    const pitch = Math.atan2(target.y - (stand.y + BODY.eye), Math.max(flat, 0.5));
    this.setMode('walk', { at: stand, stand, yaw, keepYaw: 'unless-blocked', pitch: clamp(pitch, -0.3, 0.42) });
  }

  _applyModeClass() {
    const b = document.body.classList;
    b.toggle('mode-orbit', this.mode === 'orbit');
    b.toggle('mode-walk', this.mode === 'walk');
    b.toggle('mode-fly', this.mode === 'fly');
  }

  _syncAngles() {
    this.camera.getWorldDirection(_v);
    this.yaw = Math.atan2(-_v.x, -_v.z);
    this.pitch = Math.asin(clamp(_v.y, -1, 1));
  }

  // ------------------------------------------------------------------ flights

  /**
   * Eased move of the camera to `eye`, looking at `target`. The path is lifted so it clears
   * the hills between the two ends. With reduced motion it becomes a cut through a fade.
   */
  _fly(eye, target, { fov, duration, onDone, onCancel } = {}) {
    const cam = this.camera;
    this._swing = null;
    const fromEye = cam.position.clone();
    const fromTarget = this.flight ? this.flight.look.clone() : this.lookPoint(new THREE.Vector3());
    if (this.flight) {                       // a flight replaced before it arrived
      const replaced = this.flight;
      this.flight = null;
      if (replaced.end.onCancel) replaced.end.onCancel();
    }
    const dist = fromEye.distanceTo(eye);
    const turn = _v.subVectors(target, eye).normalize().angleTo(_v2.subVectors(fromTarget, fromEye).normalize());
    const dur = duration !== undefined ? duration : clamp(1.2 + dist / 700 + turn * 0.5, 1.4, 4.2);
    const end = { eye: eye.clone(), target: target.clone(), fov: fov || cam.fov, onDone, onCancel };

    if (dur <= 0 || (dist < 0.01 && turn < 0.001 && Math.abs(end.fov - cam.fov) < 0.01)) {
      this.flight = null;
      this._land(end);
      return;
    }
    if (reducedMotion()) {
      const fade = $('#fade');
      fade.classList.add('on');
      this.flight = { hold: true, look: target.clone(), end };
      clearTimeout(this._fadeTimer);         // a second cut within the fade keeps the screen dark until it lands
      this._fadeTimer = setTimeout(() => {
        if (this.flight && this.flight.end === end) { this.flight = null; this._land(end); }
        fade.classList.remove('on');
      }, 300);
      return;
    }
    // The arc is as high as it needs to be to clear the hills and roofs under the straight line
    // between the two ends, by a margin that grows with the length of the flight: a hop of a
    // few metres across a court does not leap over the city, a flight across it does.
    const margin = clamp(dist * 0.2, 2, 30);
    const k = clamp(dist / 60, 4, 24);
    let lift = Math.min(260, dist * 0.07);
    const probe = (s) => {
      _v.lerpVectors(fromEye, eye, s);
      const top = this.surface ? Math.max(this.hm.at(_v.x, _v.z), this.surface.topAt(_v.x, _v.z)) : this.hm.at(_v.x, _v.z);
      const need = top + margin * arc(s, k) - _v.y;
      if (need > 0) lift = Math.max(lift, need / Math.max(0.1, arc(s, k)));
    };
    const N = 48;
    for (let i = 1; i < N; i++) probe(i / N);
    // (the walls round a court are a few metres from where the camera comes to rest: on a long
    // flight no evenly spaced sample falls on them)
    for (const d of END_PROBES) if (d < dist * 0.45) { probe(d / dist); probe(1 - d / dist); }
    lift = Math.min(lift, 420);
    this.flight = { t: 0, dur, fromEye, fromTarget, fromFov: cam.fov, lift, k, look: fromTarget.clone(), end };
  }

  _land(end) {
    const cam = this.camera;
    cam.position.copy(end.eye);
    cam.fov = end.fov;
    cam.updateProjectionMatrix();
    cam.lookAt(end.target);
    if (this.mode === 'orbit') {
      // A view that was chosen (a tour stop's camera, a restored link) is kept as it was given,
      // also where it looks up at its subject from the foot of a wall or stands nearer than
      // the Overview otherwise lets the camera come: the limits give way to it, and are back
      // for the next view that does not need them.
      this._fitLimits(end.eye, end.target);
      this.controls.target.copy(end.target);
      this.controls.update();
      this._pivotX = end.target.x;          // arriving is not panning: leave the pivot where it was put
      this._pivotZ = end.target.z;
      this._pivotSettle = 0;
    } else {
      this._syncAngles();
      if (this.mode === 'walk') this.pitch = clamp(this.pitch, -MAX_PITCH, MAX_PITCH);
    }
    this.emit('arrive');
    if (end.onDone) end.onDone();
  }

  /** Widens the Overview's limits just enough to hold a given view (see _land). */
  _fitLimits(eye, target) {
    const c = this.controls;
    const d = eye.distanceTo(target);
    const polar = d > 1e-6 ? Math.acos(clamp((eye.y - target.y) / d, -1, 1)) : 0;
    c.maxPolarAngle = clamp(polar + 0.002, MAX_POLAR, 125 * DEG);
    c.minDistance = clamp(d - 0.01, 2, MIN_DISTANCE);
    c.maxDistance = Math.max(MAX_DISTANCE, d + 1);
    // (a view of a place near the edge of the model keeps its pivot there)
    const hm = this.hm;
    this._pivotInset = clamp(Math.min(target.x - hm.x0, hm.x1 - target.x, -target.z - hm.y0, hm.y1 + target.z), 0, PIVOT_INSET);
  }

  /**
   * Turns the view to face north without moving what is looked at: in the Overview the camera
   * swings round its pivot, in Walk and Fly the visitor turns on the spot.
   */
  faceNorth() {
    if (this.flight) return;
    if (this.mode === 'orbit') {
      const off = _v.subVectors(this.camera.position, this.controls.target);
      const delta = -Math.atan2(off.x, off.z);            // the camera ends due south of its pivot
      if (Math.abs(delta) < 1e-3) return;
      this._swing = { t: 0, dur: reducedMotion() ? 0 : 0.8, delta };
    } else {
      this.yaw = 0;
      if (this.mode === 'fly') this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
  }

  cancelFlight() {
    const f = this.flight;
    if (!f) return;
    this.flight = null;
    if (f.hold) { this._land(f.end); return; }
    if (this.mode === 'walk') { this._land(f.end); return; }         // a walker must end on the ground, not mid-air
    if (this.mode === 'orbit') {
      this.controls.target.copy(f.look);
      this.controls.update();
    } else this._syncAngles();
    this.camera.fov = f.end.fov;
    this.camera.updateProjectionMatrix();
    if (f.end.onCancel) f.end.onCancel();
  }

  /** Public flight used by the tour and the places list (Overview mode). */
  flyTo(eye, target, opts = {}) {
    if (this.mode !== 'orbit') this.setMode('orbit');
    this._fly(eye, target, { fov: this.orbitFov, ...opts });
  }

  /**
   * Go to a ground point in whatever mode is active: Overview frames it from the current
   * direction, Walk puts you on the ground there, Fly hovers above it.
   */
  goTo(point, { distance } = {}) {
    const cam = this.camera;
    if (this.mode === 'walk') {
      this.setMode('walk', { at: point, yaw: this.yaw });
      return;
    }
    const target = point.clone();
    target.y = Math.max(target.y, this.hm.at(target.x, target.z));
    const offset = _v.subVectors(cam.position, this.lookPoint(_v2));
    const d = distance || clamp(offset.length() * 0.6, 120, 1500);
    if (offset.lengthSq() < 1) offset.set(0, 0.6, 0.8);
    offset.normalize();
    if (offset.y < 0.3) { offset.y = 0.3; offset.normalize(); }
    const eye = target.clone().addScaledVector(offset, d);
    this._fly(eye, target, { fov: this.mode === 'orbit' ? this.orbitFov : FOV[this.mode] });
  }

  // ------------------------------------------------------------------ input

  _bindPointer() {
    const canvas = this.canvas;
    this._drag = null;

    // A press and release in one place is a click, in every mode. The viewer is asked first
    // whether it was meant for something drawn over the view (a place label): labels take no
    // pointer events of their own, so that a wheel or a drag over one still works the view.
    canvas.addEventListener('pointerdown', (e) => {
      this._press = e.isPrimary === false || e.button > 0 ? null : { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
    });
    canvas.addEventListener('pointerup', (e) => {
      const press = this._press;
      this._press = null;
      this._clickTaken = false;
      if (!press || press.id !== e.pointerId || Math.hypot(e.clientX - press.x, e.clientY - press.y) > CLICK_SLOP || performance.now() - press.t > 700) return;
      if (this.onClick && this.onClick(e.clientX, e.clientY)) this._clickTaken = true;
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (this.flight && !this.flight.hold) this.cancelFlight();
      this._swing = null;
      if (this.mode === 'orbit' || this._drag) return;        // a second finger does not take over the look
      this._drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, touch: e.pointerType === 'touch' };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.mode === 'orbit') return;
      if (this.locked) { this._look(e.movementX, e.movementY, 1); return; }
      const drag = this._drag;
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      this._look(dx, dy, drag.touch ? 1.6 : 1.2);
    });
    const end = (e) => {
      const drag = this._drag;
      if (!drag || drag.id !== e.pointerId) return;
      const wasClick = drag.moved < 5 && !drag.touch && e.type === 'pointerup';
      this._drag = null;
      if (wasClick && !this._clickTaken && this.mode !== 'orbit' && !this.locked && !this.flight) this.requestLock();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('lostpointercapture', end);
    canvas.addEventListener('wheel', () => { if (this.flight && !this.flight.hold) this.cancelFlight(); }, { passive: true });

    canvas.addEventListener('dblclick', (e) => {
      if (this.mode !== 'orbit' || this._clickTaken) return;
      const p = this.pick(e.clientX, e.clientY);
      if (!p) return;
      const d = clamp(this.camera.position.distanceTo(p) * 0.5, 60, 2500);
      this.goTo(p, { distance: d });
    });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas;
      document.body.classList.toggle('locked', this.locked);
      if (!this.locked) this.keys.clear();
      this.emit('lock', this.locked);
    });
    document.addEventListener('pointerlockerror', () => { this.locked = false; });
    window.addEventListener('blur', () => this.keys.clear());
  }

  requestLock() {
    if (!this.canvas.requestPointerLock) return;
    try {
      const p = this.canvas.requestPointerLock();
      if (p && p.catch) p.catch(() => { /* declined: drag-to-look still works */ });
    } catch { /* ignore */ }
  }

  _look(dx, dy, scale) {
    if (this.flight) return;
    const k = 0.0021 * settings.get('sensitivity') * scale;
    this.yaw -= dx * k;
    this.pitch = clamp(this.pitch - dy * k * (settings.get('invertY') ? -1 : 1), -MAX_PITCH, MAX_PITCH);
  }

  _bindJoystick() {
    const pad = $('#joystick');
    if (!pad) return;
    const knob = pad.firstElementChild;
    let id = null;
    const set = (e) => {
      const r = pad.getBoundingClientRect();
      let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      this.joy.x = x;
      this.joy.y = y;
      knob.style.transform = `translate(${x * 33}px, ${y * 33}px)`;
    };
    const reset = () => { id = null; this.joy.x = 0; this.joy.y = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerdown', (e) => {
      if (id !== null) return;
      id = e.pointerId;
      try { pad.setPointerCapture(id); } catch { /* pointer already gone */ }
      set(e);
      e.preventDefault();
    });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
    const release = (e) => { if (e.pointerId === id) reset(); };
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);
  }

  keyDown(code) { this.keys.add(code); }
  keyUp(code) { this.keys.delete(code); }

  _axes() {
    const k = this.keys;
    // Overview: the arrows move across the ground (unless the tour has them). Walk and Fly:
    // up and down move, left and right turn (see _turn), so the keyboard alone can steer.
    const orbit = this.mode === 'orbit';
    const arrows = !orbit || this.arrowsPan;
    const sideways = orbit && this.arrowsPan;
    let f = (k.has('KeyW') || (arrows && k.has('ArrowUp')) ? 1 : 0) - (k.has('KeyS') || (arrows && k.has('ArrowDown')) ? 1 : 0);
    let s = (k.has('KeyD') || (sideways && k.has('ArrowRight')) ? 1 : 0) - (k.has('KeyA') || (sideways && k.has('ArrowLeft')) ? 1 : 0);
    f -= this.joy.y;
    s += this.joy.x;
    const len = Math.hypot(f, s);
    if (len > 1) { f /= len; s /= len; }
    return { f, s, fast: k.has('ShiftLeft') || k.has('ShiftRight') };
  }

  /** Keyboard look for Walk and Fly: arrows (and Q/E when walking) turn, Page Up/Down tilt. */
  _turn(dt) {
    const k = this.keys;
    const qe = this.mode === 'walk';
    const turn = (k.has('ArrowLeft') || (qe && k.has('KeyQ')) ? 1 : 0) - (k.has('ArrowRight') || (qe && k.has('KeyE')) ? 1 : 0);
    const tilt = (k.has('PageUp') ? 1 : 0) - (k.has('PageDown') ? 1 : 0);
    if (turn) this.yaw += turn * TURN_RATE * dt;
    if (tilt) this.pitch = clamp(this.pitch + tilt * TURN_RATE * 0.6 * dt, -MAX_PITCH, MAX_PITCH);
  }

  // ------------------------------------------------------------------ per-frame

  /** Advances the camera. Returns true if it moved. */
  update(dt) {
    const cam = this.camera;
    if (this.flight) this._updateFlight(dt);
    else if (this.mode === 'orbit') this._updateOrbit(dt);
    else if (this.mode === 'walk') this._updateWalk(dt);
    else this._updateFly(dt);

    const moved = !cam.position.equals(this._last) || !cam.quaternion.equals(this._lastQ);
    this._last.copy(cam.position);
    this._lastQ.copy(cam.quaternion);
    return moved || Boolean(this.flight) || (this.mode === 'orbit' && (this._zooming || Boolean(this._swing)));
  }

  _updateFlight(dt) {
    const f = this.flight;
    if (f.hold) return;
    const cam = this.camera;
    f.t += dt;
    const u = clamp(f.t / f.dur, 0, 1);
    const s = easeInOut(u);
    cam.position.lerpVectors(f.fromEye, f.end.eye, s);
    cam.position.y += f.lift * arc(s, f.k);
    const floor = this.hm.at(cam.position.x, cam.position.z) + lerp(2.5, 1.2, s);
    const endFloor = this.mode === 'walk' ? Math.min(floor, f.end.eye.y) : floor;
    if (cam.position.y < endFloor && s < 0.999) cam.position.y = endFloor;
    f.look.lerpVectors(f.fromTarget, f.end.target, easeInOut(clamp(u * 1.2, 0, 1)));
    cam.lookAt(f.look);
    const fov = lerp(f.fromFov, f.end.fov, s);
    if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // the clip planes follow the height above ground, so nothing near the camera is cut away
    // on the way down to the street and nothing far is lost on the way up
    const above = Math.max(0, cam.position.y - this.hm.at(cam.position.x, cam.position.z));
    this._setClip(clamp(above * 0.04, 0.2, 60), Math.max(9000, above * 4 + 6000));
    if (u >= 1) {
      this.flight = null;
      this._land(f.end);
    }
  }

  _updateOrbit(dt) {
    const cam = this.camera;
    const c = this.controls;
    const { f, s, fast } = this._axes();
    const k = this.keys;
    const dist = cam.position.distanceTo(c.target);
    if (f || s) {
      _fwd.subVectors(c.target, cam.position).setY(0).normalize();
      _right.crossVectors(_fwd, cam.up).normalize();
      _v.set(0, 0, 0).addScaledVector(_fwd, f).addScaledVector(_right, s).multiplyScalar(dist * (fast ? 1.8 : 0.8) * dt);
      cam.position.add(_v);
      c.target.add(_v);
    }
    if (this._swing) {                                      // (see faceNorth)
      const sw = this._swing;
      const before = sw.dur > 0 ? easeInOut(sw.t / sw.dur) : 0;
      sw.t = Math.min(sw.dur, sw.t + dt);
      const after = sw.dur > 0 ? easeInOut(sw.t / sw.dur) : 1;
      _v.subVectors(cam.position, c.target).applyAxisAngle(cam.up, sw.delta * (after - before));
      cam.position.copy(c.target).add(_v);
      if (sw.t >= sw.dur) this._swing = null;
    }
    const rot = (k.has('KeyQ') ? 1 : 0) - (k.has('KeyE') ? 1 : 0);
    if (rot) {
      _v.subVectors(cam.position, c.target).applyAxisAngle(cam.up, rot * 1.1 * dt);
      cam.position.copy(c.target).add(_v);
    }
    const zoom = (k.has('Equal') || k.has('NumpadAdd') ? 1 : 0) - (k.has('Minus') || k.has('NumpadSubtract') ? 1 : 0);
    if (zoom) {
      _v.subVectors(cam.position, c.target).multiplyScalar(Math.exp(-zoom * 1.4 * dt));
      if (_v.length() > c.minDistance && _v.length() < c.maxDistance) cam.position.copy(c.target).add(_v);
    }

    // keep the pivot inside the model, well in from its edge (or zooming out from a corner
    // leaves the city a sliver at the side), and, while it is being moved, on the ground
    this.hm.clampXZ(c.target, this._pivotInset);
    c.update(dt);
    if (Math.abs(c.target.x - this._pivotX) + Math.abs(c.target.z - this._pivotZ) > 0.01) this._pivotSettle = 0.8;
    this._pivotX = c.target.x;
    this._pivotZ = c.target.z;
    if (this._pivotSettle > 0) {
      this._pivotSettle -= dt;
      c.target.y = damp(c.target.y, this.hm.at(c.target.x, c.target.z), 5, dt);
    }
    const floor = this.hm.at(cam.position.x, cam.position.z) + 3;
    if (cam.position.y < floor) { cam.position.y = floor; cam.lookAt(c.target); }

    const d = cam.position.distanceTo(c.target);
    const near = clamp(d * 0.02, 0.5, 60);
    const far = Math.max(9000, d * 3 + 6000);
    // the field of view eases to the Overview's own (it is wider at a close tour stop)
    const fov = Math.abs(cam.fov - this.orbitFov) < 0.05 ? this.orbitFov : damp(cam.fov, this.orbitFov, 4, dt);
    this._zooming = fov !== this.orbitFov;
    if (Math.abs(cam.near - near) > near * 0.2 || Math.abs(cam.far - far) > 500 || fov !== cam.fov) {
      cam.near = near;
      cam.far = far;
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }

  /** Stands the walker at `this.feet`, `tall` metres high, with nothing still in motion. */
  _upright(tall = BODY.height) {
    this.height = tall;
    this._heightGoal = tall;
    this._heightVel = 0;
    this._footY = this.feet.y;
    this.eyeY = this.feet.y + tall - HEAD;
  }

  /** Eases the body towards the height it is making for (a critically damped spring). */
  _easeHeight(dt) {
    const goal = this._heightGoal;
    if (this.height === goal && this._heightVel === 0) return;
    for (let t = dt; t > 0; t -= 1 / 120) {
      const h = Math.min(t, 1 / 120);
      this._heightVel += (STOOP_RATE * STOOP_RATE * (goal - this.height) - 2 * STOOP_RATE * this._heightVel) * h;
      this.height += this._heightVel * h;
    }
    if (Math.abs(goal - this.height) < 0.004 && Math.abs(this._heightVel) < 0.05) { this.height = goal; this._heightVel = 0; }
  }

  /**
   * Stooping. A walker 1.7 m tall cannot go through the door of a rock-cut tomb, which is about
   * 0.9 m high: one stooped. When something stops the body as it stands and a lower posture
   * would get past it, the walker takes the tallest posture that does (see POSTURES), and
   * straightens up again as soon as there is room, here and where the next steps lead.
   * `bumped`: something was in the body's way this frame. (dirX, dirZ): where the visitor is
   * heading, or nothing when standing still.
   */
  _posture(bumped, dirX, dirZ, dt) {
    const c = this.collider;
    const pos = this.feet;
    const goal = this._heightGoal;
    let ahead = null;
    if (dirX || dirZ) {
      const x = pos.x + dirX * STOOP_REACH;
      const z = pos.z + dirZ * STOOP_REACH;
      const ground = c.groundAt(x, z, pos.y + BODY.step, pos.y);
      if (Math.abs(ground - pos.y) <= BODY.step + 0.03) ahead = _v2.set(x, ground, z);
    }
    // Is there room for a body `tall` high at the point ahead, or within a shuffle of it? (One
    // need not be lined up with a doorway to the centimetre to see that stooping gets through.)
    // (To the side only: a body that the wall ahead merely pushes back has found no way through.)
    const room = (tall) => {
      _probe.copy(ahead);
      if (!c.isFree(_probe.x, _probe.y, _probe.z, tall)) {
        c.resolve(_probe, tall);
        if (Math.hypot(_probe.x - ahead.x, _probe.z - ahead.z) > 0.32 || (ahead.x - _probe.x) * dirX + (ahead.z - _probe.z) * dirZ > 0.08
          || !c.isFree(_probe.x, _probe.y, _probe.z, tall)) return false;
      }
      return !c.inSolid(_probe.x, _probe.y, _probe.z);            // (a spot inside the rock beside the door is no room at all)
    };
    // (the body has to be held up for a moment, not just brush past something)
    this._heldUp = bumped && ahead && goal > STOOPED && !room(goal) ? this._heldUp + dt : 0;
    if (this._heldUp > 0.1) {
      for (const tall of POSTURES) {
        if (tall >= goal || !room(tall)) continue;
        this._heightGoal = tall;
        this._heldUp = 0;
        if (tall === STOOPED && !this._stoopTold) { this._stoopTold = true; toast('Stooping: the opening is low'); }
        return;
      }
      return;
    }
    if (goal >= BODY.height) return;
    for (const tall of POSTURES) {
      if (tall <= goal) break;
      if (!c.isFree(pos.x, pos.y, pos.z, tall)) continue;
      // (not while the next steps lead under something that needs the stoop)
      if (ahead && !room(tall) && room(goal)) continue;
      this._heightGoal = tall;
      return;
    }
  }

  _updateWalk(dt) {
    const cam = this.camera;
    const pos = this.feet;
    const c = this.collider;
    this._turn(dt);
    const { f, s, fast } = this._axes();
    // stooped, one shuffles
    const bent = clamp((BODY.height - Math.min(this.height, this._heightGoal)) / (BODY.height - STOOPED), 0, 1);
    const speed = (fast && bent < 0.1 ? RUN_SPEED : WALK_SPEED) * lerp(1, 0.5, bent);
    const wet = c.water.length > 0;
    _fwd.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    _v.set(0, 0, 0).addScaledVector(_fwd, f * speed).addScaledVector(_right, s * speed);
    const want = Math.hypot(_v.x, _v.z);
    const dirX = want > 0.1 ? _v.x / want : 0;
    const dirZ = want > 0.1 ? _v.z / want : 0;
    const a = 1 - Math.exp(-12 * dt);
    this.vel.x += (_v.x - this.vel.x) * a;
    this.vel.z += (_v.z - this.vel.z) * a;
    if (Math.abs(this.vel.x) + Math.abs(this.vel.z) < 0.01) { this.vel.x = 0; this.vel.z = 0; }

    this._easeHeight(dt);
    const tall = this.height;
    let bumped = false;
    // the step up the next stride will take, if any: what can be stepped over from up there
    // (the end of a bench beside a sill) does not hold the body back down here
    let lift = 0;
    if (dirX || dirZ) {
      const up = c.groundAt(pos.x + dirX * STOOP_REACH, pos.z + dirZ * STOOP_REACH, pos.y + BODY.step, pos.y) - pos.y;
      if (up > 0.02 && up <= BODY.step + 0.03) lift = up;
    }
    const dx = this.vel.x * dt;
    const dz = this.vel.z * dt;
    const steps = Math.max(1, Math.min(12, Math.ceil(Math.hypot(dx, dz) / 0.15)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const px = pos.x;
      const pz = pos.z;
      pos.x += dx / steps;
      pos.z += dz / steps;
      if (c.resolve(pos, tall, lift)) bumped = true;
      const ex = pos.x;
      const ez = pos.z;
      this.hm.clampXZ(pos, EDGE);
      if ((ex !== pos.x || ez !== pos.z) && performance.now() - this._edgeStamp > 6000) {
        this._edgeStamp = performance.now();
        toast('This is the edge of the model');
      }
      let ground = c.groundAt(pos.x, pos.z, pos.y + BODY.step, pos.y);
      // too high to step onto, or water deeper than a wade and getting deeper: stay put
      let blocked = ground - pos.y > BODY.step + 0.03;
      if (!blocked && wet) {
        const depth = c.waterAt(pos.x, pos.z) - ground;
        blocked = depth > WADE && depth > c.waterAt(px, pz) - pos.y + 1e-4;
      }
      // No room for the body as it stands (a lintel, a vault that comes down to meet the floor):
      // not a step further, unless there was no room where it stood either. Where the step
      // changes level, what stands at the new level (the bench beside the step down into a
      // tomb) first gets its chance to push the body aside.
      if (!blocked && this.grounded && (pos.x !== px || pos.z !== pz)) {
        const y = pos.y - ground < 0.4 ? ground : pos.y;
        const rest = Math.max(0, pos.y + lift - y);            // what is left of the step up, seen from the new level
        if (!c.isFree(pos.x, y, pos.z, tall, rest)) {
          _probe.set(pos.x, y, pos.z);
          if (y !== pos.y) c.resolve(_probe, tall, rest);
          if (y !== pos.y && Math.abs(c.groundAt(_probe.x, _probe.z, pos.y + BODY.step, pos.y) - ground) < 0.05 && c.isFree(_probe.x, y, _probe.z, tall, rest)) {
            pos.x = _probe.x;
            pos.z = _probe.z;
          } else if (c.isFree(px, pos.y, pz, tall, lift)) { blocked = true; bumped = true; }
        }
      }
      if (blocked) {
        pos.x = px;
        pos.z = pz;
        ground = c.groundAt(pos.x, pos.z, pos.y + BODY.step, pos.y);
      }
      const gap = pos.y - ground;
      if (gap <= 0.02 || (this.grounded && gap < 0.4)) {   // on the ground, a step up, or a step down
        pos.y = ground;
        this.vy = 0;
        this.grounded = true;
      } else {                                             // over a drop: fall
        this.vy = Math.max(this.vy - 22 * h, -45);
        pos.y += this.vy * h;
        this.grounded = false;
        if (pos.y <= ground) { pos.y = ground; this.vy = 0; this.grounded = true; }
      }
    }
    if (this.grounded) this._posture(bumped, dirX, dirZ, dt);
    // The eye follows the feet with a little lag so stairs feel like a ramp, not a ladder. The
    // stoop is not lagged: the eye must be under the lintel as soon as the body is.
    this._footY = clamp(damp(this._footY, pos.y, this.grounded ? 14 : 40, dt), pos.y - 0.7, pos.y + 0.7);
    this.eyeY = this._footY + this.height - HEAD;
    cam.position.set(pos.x, this.eyeY, pos.z);
    cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this._setClip(this.height < 1.3 ? 0.1 : 0.2, settings.quality.walkFar);
  }

  _updateFly(dt) {
    const cam = this.camera;
    const k = this.keys;
    const { f, s, fast } = this._axes();
    const lift = (k.has('KeyE') || k.has('Space') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0);
    this._turn(dt);
    const alt = Math.max(0, this.altitude);
    const speed = clamp(alt * 0.9, 16, 240) * (fast ? 4 : 1);
    cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    cam.getWorldDirection(_fwd);
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    _v.set(0, 0, 0).addScaledVector(_fwd, f * speed).addScaledVector(_right, s * speed);
    _v.y += lift * speed * 0.7;
    this.vel.lerp(_v, 1 - Math.exp(-6 * dt));
    if (this.vel.lengthSq() < 0.0004) this.vel.set(0, 0, 0);
    cam.position.addScaledVector(this.vel, dt);
    this.hm.clampXZ(cam.position, -150);
    const floor = this.hm.at(cam.position.x, cam.position.z) + 1.8;
    if (cam.position.y < floor) { cam.position.y = floor; this.vel.y = Math.max(0, this.vel.y); }
    if (cam.position.y > 4500) cam.position.y = 4500;
    this._setClip(clamp(alt * 0.04, 0.3, 30), Math.max(settings.quality.walkFar, alt * 4 + 5000));
  }

  _setClip(near, far) {
    const cam = this.camera;
    if (Math.abs(cam.near - near) > near * 0.2 || Math.abs(cam.far - far) > 200) {
      cam.near = near;
      cam.far = far;
      cam.updateProjectionMatrix();
    }
  }

  /** Walk mode: pop to the nearest open ground. */
  unstick() {
    if (this.mode !== 'walk' || this.flight) return;
    let p = this.collider.findStand(this.feet.x, this.feet.z);
    if (Math.hypot(p.x - this.feet.x, p.z - this.feet.z) < 0.4 && Math.abs(p.y - this.feet.y) < 0.6) {
      p = this.collider.findStand(this.feet.x, this.feet.z, 2.5);
    }
    this.feet.copy(p);
    this.vy = 0;
    this.vel.set(0, 0, 0);
    this.grounded = true;
    this._upright();
    toast('Moved to open ground');
  }

  // ------------------------------------------------------------------ shareable state

  getState() {
    const p = this.camera.position;
    const state = { mode: this.mode, pos: [p.x, -p.z, p.y], heading: this.heading, pitch: this.pitchDeg };
    if (this.mode === 'orbit') {
      const t = this.flight ? this.flight.end.target : this.controls.target;
      state.target = [t.x, -t.z, t.y];
    }
    return state;
  }

  /** Restores a state from getState() without any flight. Positions are project coordinates. */
  applyState(state) {
    const cam = this.camera;
    this.cancelFlight();
    const mode = FOV[state.mode] ? state.mode : 'orbit';
    this.mode = mode;
    this.controls.enabled = mode === 'orbit';
    cam.fov = FOV[mode];
    // a hand-edited link must not strand the view far outside the model
    const [x, y, z] = state.pos;
    cam.position.set(x, clamp(z, this.hm.min - 50, 6000), -y);
    this.hm.clampXZ(cam.position, -3000);
    const yaw = -(state.heading || 0) * DEG;
    const pitch = clamp((state.pitch || 0) * DEG, -MAX_PITCH, MAX_PITCH);
    if (mode === 'orbit') {
      if (state.target) this.controls.target.set(state.target[0], state.target[2], -state.target[1]);
      else {
        _v.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
        const t = this.hm.raycast(cam.position, _v, 6000);
        this.controls.target.copy(cam.position).addScaledVector(_v, t > 0 ? t : 400);
      }
      const floor = this.hm.at(cam.position.x, cam.position.z) + 3;
      if (cam.position.y < floor) cam.position.y = floor;
      this._fitLimits(cam.position, this.controls.target);
      cam.lookAt(this.controls.target);
      this.controls.update();
      this._pivotX = this.controls.target.x;
      this._pivotZ = this.controls.target.z;
      this._pivotSettle = 0;
    } else {
      this.yaw = yaw;
      this.pitch = pitch;
      if (mode === 'walk') {
        // the view may have been saved stooping in a low place: try each posture's eye height
        let tall = POSTURES.find((t) => {
          const feetY = cam.position.y - (t - HEAD);
          const ground = this.collider.groundAt(cam.position.x, cam.position.z, feetY + BODY.step, feetY);
          this.feet.set(cam.position.x, ground, cam.position.z);
          // (a link edited by hand must not stand a walker inside a mass: under a platform's
          // floor, in the fill behind a wall)
          return Math.abs(ground - feetY) < 0.6 && this.collider.isFree(this.feet.x, ground, this.feet.z, t) && !this.collider.inSolid(this.feet.x, ground, this.feet.z);
        });
        if (tall === undefined) {
          tall = BODY.height;
          const feetY = cam.position.y - BODY.eye;
          const ground = this.collider.groundAt(cam.position.x, cam.position.z, feetY + BODY.step, feetY);
          this.feet.set(cam.position.x, ground, cam.position.z);
          if (Math.abs(ground - feetY) > 3 || !this.collider.isFree(this.feet.x, this.feet.y, this.feet.z) || this.collider.inSolid(this.feet.x, this.feet.y, this.feet.z)) {
            this.feet.copy(this.collider.findStand(cam.position.x, cam.position.z));
          }
        }
        this._upright(tall);
        this.grounded = true;
        cam.position.set(this.feet.x, this.eyeY, this.feet.z);
      } else {
        const floor = this.hm.at(cam.position.x, cam.position.z) + 1.8;
        if (cam.position.y < floor) cam.position.y = floor;
      }
      cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    cam.updateProjectionMatrix();
    this._applyModeClass();
    this.emit('mode', mode);
  }
}
