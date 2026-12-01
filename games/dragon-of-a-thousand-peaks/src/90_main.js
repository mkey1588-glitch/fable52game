// ============================================================================
// 90_main — boot, clock, render loop, adaptive resolution, controls, debug API.
// URL: ?t=42 freeze at a time · ?cam=x,y,z,tx,ty,tz,fov free camera · ?nopost · ?scale=1
// ============================================================================
const q = K.q, R = K.renderer;
K.debug = { cam: q.has('cam') ? q.get('cam').split(',').map(Number) : null, fixedT: q.has('t') ? +q.get('t') : null, ms: {} };
const only = q.has('only') ? q.get('only').split(',') : null;
const mods = K.mods.filter(m => !only || only.includes(m.name));

// ---- init every module; one failing module must not stop the film
for (const m of mods) { const t0 = performance.now(); try { m.init && m.init(); m.ok = true; } catch (e) { m.ok = false; K.fail(m.name + '.init', e); } K.debug.ms[m.name] = Math.round(performance.now() - t0); }

// ---- sizing / adaptive resolution
let scale = q.has('scale') ? +q.get('scale') : Math.min(window.devicePixelRatio || 1, 2), autoScale = !q.has('scale') && !K.SHOT;
const MAXPX = 3.7e6;
function resize() {
  const w = window.innerWidth, h = window.innerHeight; let s = scale; if (w * h * s * s > MAXPX) s = Math.sqrt(MAXPX / (w * h));
  R.setPixelRatio(1); R.setSize(Math.round(w * s), Math.round(h * s), false);
  const sz = R.getDrawingBufferSize(new THREE.Vector2()); K.camera.aspect = sz.x / sz.y; K.camera.updateProjectionMatrix(); K.post.resize(sz.x, sz.y);
}
window.addEventListener('resize', resize); resize();
try { K.film.frame(K.film.T.key); K.applyEnv(0); K.makeEnvMap(); } catch (e) { K.fail('envmap', e); }

// ---- one frame at film time t
const elBar = document.getElementById('bar');
let envKey = '0:0';
function frame(t) {
  const F = K.film.frame(t);
  K.applyEnv(F.t);
  for (const m of mods) if (m.ok && m.update) { try { m.update(F); } catch (e) { m.errs = (m.errs || 0) + 1; if (m.errs <= 2) K.fail(m.name + '.update', e); if (m.errs > 30) m.ok = false; } }
  K.film.late && K.film.late(F);
  { const e = K.env, ek = Math.round(e.storm * 10) + ':' + Math.round(e.dusk * 10); if (ek !== envKey) { envKey = ek; try { K.makeEnvMap(); } catch (err) { K.fail('envmap', err); } } }   // sky lighting follows the weather
  try { K.post.render(F); } catch (e) { K.fail('post', e); }
  elBar.style.width = (F.t / K.DUR * 100) + '%';
}
K.debug.renderAt = t => { frame(t); return K.errors.slice(); };
K.debug.bench = (t, n = 20) => { const gl = R.getContext(), px = new Uint8Array(4), sync = () => { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; frame(t); sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) frame(t + i * .016); sync(); return (performance.now() - t0) / n; };

// ---- clock
let playing = !K.SHOT, filmT = K.debug.fixedT ?? 0, last = performance.now(), acc = 0, accN = 0, hintShown = false;
const seek = t => { filmT = ((t % K.DUR) + K.DUR) % K.DUR; K.audio && K.audio.sync && K.audio.sync(filmT, playing, true); };
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (playing && K.debug.fixedT == null) { filmT += dt; if (filmT >= K.DUR) { filmT -= K.DUR; K.audio && K.audio.sync && K.audio.sync(filmT, playing, true); } }
  frame(filmT);
  K.audio && K.audio.sync && K.audio.sync(filmT, playing && K.debug.fixedT == null, false);
  if (autoScale && playing) { acc += dt; accN++; if (accN >= 40) { const a = acc / accN; acc = accN = 0; const maxS = Math.min(window.devicePixelRatio || 1, 2); if (a > 1 / 48 && scale > .5) { scale = Math.max(.5, scale * .88); resize(); } else if (a < 1 / 58 && scale < maxS) { scale = Math.min(maxS, scale * 1.05); resize(); } } }
}
// warm-up: render one frame of every kind of scene behind the loading screen so no shader compiles mid-film
if (!K.SHOT && !q.has('nowarm')) { try { for (const t of [K.film.T.key]) frame(t); } catch (e) { K.fail('warmup', e); } K.errors.length = 0; }
if (!K.SHOT) {
  const unlock = () => { K.audio && K.audio.unlock && K.audio.unlock(); document.getElementById('hint').style.opacity = 0; };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', e => {
    if (e.code === 'Space') { playing = !playing; document.body.classList.toggle('paused', !playing); unlock(); e.preventDefault(); }
    else if (e.code === 'ArrowRight') seek(filmT + 5); else if (e.code === 'ArrowLeft') seek(filmT - 5);
    else if (e.code === 'KeyM') { unlock(); K.audio && K.audio.toggleMute && K.audio.toggleMute(); }
    else if (e.code === 'KeyR') seek(0);
  });
  setTimeout(() => { if (!hintShown) { hintShown = true; const h = document.getElementById('hint'); h.style.opacity = .85; setTimeout(() => h.style.opacity = 0, 7000); } }, 1500);
  requestAnimationFrame(loop);
} else frame(filmT);
const ld = document.getElementById('load'); if (K.SHOT) ld.remove(); else { ld.style.opacity = 0; setTimeout(() => ld.remove(), 1300); }
if (q.has('dbg')) document.body.classList.add('dbg');
K.ready = true;
