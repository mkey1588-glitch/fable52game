// Motion sensing for the element lfo and the tombola: tilt and rotation of the phone, or the mouse
// position on a desktop. The audio host gets about 30 messages a second:
//   {t:'sensors', ax, ay, az, gx, gy, gz}   a = acceleration with gravity in g (about 1 at rest, x = tilt
//   to the right, y = top edge up, z = face up), g = rotation in turns per second (-1..1).
// state.settings.motion: 'off' | 'on' | 'mouse' (missing = never chosen: motion switches itself on the
// first time an element lfo or a tombola is in use).
// API: app.sensors = { mode, status, values, setMode(mode), request(), feed(values) }.
const G = 9.80665;
const PERIOD_MS = 33;
const MODES = ['off', 'on', 'mouse'];
const clamp1 = (v) => (v > 1 ? 1 : v < -1 ? -1 : v);
const num = (v) => (typeof v === 'number' && v === v ? v : 0);

export function install(app) {
  const cfg = () => app.state.settings || (app.state.settings = {});
  const hasMotion = typeof window !== 'undefined' && typeof window.DeviceMotionEvent !== 'undefined';
  const needsAsk = hasMotion && typeof window.DeviceMotionEvent.requestPermission === 'function';
  // the two families of phones report gravity with opposite signs
  const flip = needsAsk || /iP(hone|ad|od)/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '') ? -1 : 1;

  const v = { ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0 };
  let status = 'off';          // 'off' | 'waiting' (listening, nothing yet) | 'on' | 'mouse' | 'denied' | 'none'
  let listening = null;        // 'motion' | 'mouse' | null
  let dirty = false, timer = 0, sent = 0, asking = false, asked = false;

  function flush() {
    if (!dirty) return;
    dirty = false; sent++;
    app.send({ t: 'sensors', ax: v.ax, ay: v.ay, az: v.az, gx: v.gx, gy: v.gy, gz: v.gz });
  }
  function put(ax, ay, az, gx, gy, gz) {
    v.ax = ax; v.ay = ay; v.az = az; v.gx = gx; v.gy = gy; v.gz = gz;
    dirty = true;
  }

  function onMotion(e) {
    const a = e.accelerationIncludingGravity, r = e.rotationRate;
    if (!a || a.x === null || a.x === undefined) return;
    let x = (num(a.x) / G) * flip, y = (num(a.y) / G) * flip;
    const z = (num(a.z) / G) * flip;
    // turn the device axes into screen axes
    const so = typeof screen !== 'undefined' && screen.orientation;
    const ang = ((so && typeof so.angle === 'number' ? so.angle : num(window.orientation)) + 360) % 360;
    if (ang === 90) { const t = x; x = -y; y = t; } else if (ang === 270) { const t = x; x = y; y = -t; } else if (ang === 180) { x = -x; y = -y; }
    put(clamp1(-x / 1.5) * 1.5, clamp1(y / 1.5) * 1.5, clamp1(z / 1.5) * 1.5,
      r ? clamp1(num(r.beta) / 360) : 0, r ? clamp1(num(r.gamma) / 360) : 0, r ? clamp1(num(r.alpha) / 360) : 0);
    status = 'on';
  }

  let mx = 0, my = 0, mt = 0;
  function onMouse(e) {
    const w = window.innerWidth || 1, h = window.innerHeight || 1, now = e.timeStamp || performance.now();
    const ax = clamp1((e.clientX / w) * 2 - 1), ay = clamp1(1 - (e.clientY / h) * 2);
    const dt = Math.max(1, now - mt) / 1000;
    const gx = mt ? clamp1((ay - my) / dt / 8) : 0, gy = mt ? clamp1((ax - mx) / dt / 8) : 0;
    mx = ax; my = ay; mt = now;
    put(ax, ay, Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay)), gx, gy, 0);
  }

  function stop() {
    if (listening === 'motion') window.removeEventListener('devicemotion', onMotion);
    if (listening === 'mouse') window.removeEventListener('pointermove', onMouse);
    listening = null;
    if (timer) { clearInterval(timer); timer = 0; }
  }
  function listen(kind) {
    if (listening === kind) return;
    stop();
    listening = kind;
    if (kind === 'motion') window.addEventListener('devicemotion', onMotion, { passive: true });
    else window.addEventListener('pointermove', onMouse, { passive: true });
    timer = setInterval(flush, PERIOD_MS);
  }
  function rest() { put(0, 0, 0, 0, 0, 0); flush(); }

  /** Start listening to the motion sensors. On phones that ask first this must run inside a tap or key press. */
  function request() {
    if (!hasMotion) { status = 'none'; return Promise.resolve(status); }
    if (!needsAsk) { listen('motion'); if (status !== 'on') status = 'waiting'; return Promise.resolve(status); }
    if (asking) return Promise.resolve(status);
    asking = true; asked = true;
    let p;
    try { p = window.DeviceMotionEvent.requestPermission(); } catch (e) { p = Promise.reject(e); }
    return Promise.resolve(p).then((res) => {
      asking = false;
      if (res === 'granted') { if (cfg().motion === 'on') { listen('motion'); if (status !== 'on') status = 'waiting'; } } else status = 'denied';
      return status;
    }, () => { asking = false; status = 'denied'; return status; });
  }

  function apply() {
    const mode = cfg().motion;
    if (mode === 'mouse') { listen('mouse'); status = 'mouse'; }
    else if (mode === 'on') {
      if (!hasMotion) { stop(); status = 'none'; }
      else if (!needsAsk) { listen('motion'); if (status !== 'on') status = 'waiting'; }
      else if (listening !== 'motion') { asked = false; if (status !== 'denied') status = 'waiting'; }   // asked on the next tap
    } else { const was = listening; stop(); status = 'off'; if (was) rest(); }
  }

  function setMode(mode) {
    if (!MODES.includes(mode)) return;
    const s = cfg();
    if (s.motion === mode) return;
    s.motion = mode; app.store.touch();
    if (mode !== 'on') status = 'off';
    apply();
  }

  /** True while a sound or sequencer that reads the sensors is selected. */
  function wanted() {
    const st = app.state;
    for (const inst of ['synth', 'drum']) {
      const k = st[inst], p = k && k.slots && k.slots[k.slot], lfo = p && p.lfo;
      if (lfo && lfo.on && lfo.type === 'element' && !((lfo.params && lfo.params.source) | 0)) return true;
      const q = st.seq && st.seq[inst];
      if (q && q.on && q.type === 'tombola') return true;
    }
    return false;
  }

  // Taps and key presses: the moments a phone lets a page ask for its motion sensors.
  function gesture() {
    const s = cfg();
    if (s.motion === undefined && wanted()) { s.motion = 'on'; app.store.touch(); apply(); }
    if (s.motion === 'on' && needsAsk && listening !== 'motion' && !asked && !asking) request();
  }
  if (typeof window !== 'undefined') {
    for (const type of ['pointerup', 'touchend', 'keyup', 'click']) window.addEventListener(type, gesture, { passive: true });
  }

  app.sensors = {
    modes: MODES,
    get mode() { return cfg().motion || 'off'; },
    get status() { return status; },
    get values() { return v; },
    get sent() { return sent; },
    get supported() { return hasMotion; },
    setMode, request,
    /** Readings from another source (also used by tests): same units as the message. */
    feed(o) {
      put(num(o.ax), num(o.ay), num(o.az), num(o.gx), num(o.gy), num(o.gz));
      if (!timer) timer = setInterval(flush, PERIOD_MS);
    },
  };

  apply();
  // the host starts from zero: tell it where the device is once audio runs
  app.readyHooks.push(() => { if (listening) dirty = true; });
}
