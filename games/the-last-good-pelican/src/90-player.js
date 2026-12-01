/* 90-player.js : the page. Title card, the clock (slaved to the audio clock), seek, frame step.
   The film itself is PEL.render(ctx, t): a pure function of time.
     pelican.html            title card, click to begin, plays 60 s with sound
     pelican.html?t=23.5     paused on that moment      pelican.html?frame=1410   paused on that frame (60 fps)
   keys: space play/pause, left/right one frame (shift: 12), F full screen, R restart */
'use strict';
(function () {
  const { K, clamp, h2 } = PEL;
  const cv = document.getElementById('film'), ctx = cv.getContext('2d');
  const Q = new URLSearchParams(location.search);
  const seekT = Q.has('frame') ? (+Q.get('frame')) / PEL.FPS : Q.has('t') ? +Q.get('t') : null;
  let k = 1, maxK = 1.5, mode = 'loading', tNow = seekT || 0, ac = null, snd = null, acT0 = 0, sched = 0, perfT0 = 0, paintMsg = 0, slow = 0;

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), cssW = Math.min(innerWidth, innerHeight * 16 / 9), cssH = cssW * 9 / 16;
    cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
    k = clamp(cssW * dpr / PEL.W, .5, maxK);
    const w = Math.round(PEL.W * k), h = Math.round(PEL.H * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function render(t) { ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; PEL.render(ctx, t); }

  /* ---- title card: hand lettered on paper, boiling gently while it waits ---- */
  function titleCard(now, ready) {
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const d = Math.floor(now * 6), ink = [58, 49, 47]; K.boilN = 90000 + d; K.lw = 1; K.wob = 1; K.setGrade('neutral');
    // the wall, and one sheet pinned to it: his own, no. 52, the only one not crossed out
    ctx.fillStyle = '#b9b4ad'; ctx.fillRect(0, 0, PEL.W, PEL.H); K.grain(ctx, PEL.W, PEL.H, 1);
    const sheet = K.wobbly([[330, 66], [1596, 52], [1610, 1016], [316, 1030]], 2.2, 5, .01);
    ctx.save(); ctx.translate(10, 14); K.trace(ctx, sheet); ctx.fillStyle = 'rgba(60,54,70,.22)'; ctx.fill(); ctx.restore();
    K.trace(ctx, sheet); ctx.fillStyle = '#f1e9d8'; ctx.fill();
    ctx.save(); K.trace(ctx, sheet); ctx.clip(); K.grain(ctx, PEL.W, PEL.H, 1, 37, 91); ctx.restore();
    K.line(ctx, sheet.concat([sheet[0]]), { seed: 3, w: 1.6, a: .35, col: ink, still: true });
    ctx.fillStyle = '#8d8a92'; ctx.beginPath(); ctx.ellipse(962, 84, 9, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(959, 81, 3, 2.5, 0, 0, 7); ctx.fill();
    K.text(ctx, 'no. 52', 392, 168, 46, { seed: 9, w: 3, col: ink, a: .8 });
    try {
      const R = PEL.rig, p = R.ridePose(); p.eye.open = .55; p.brow = -.4; p.neck = { a: -1.36, s: .7, c: .25, len: 1 }; p.scarfFlow = { wind: .25, phase: now * 1.1, lift: 0 }; p.crest = Math.sin(now * .9) * .05;
      const vm = PEL.M.trs(PEL.M.id(), 930, 700, 0, 4.2);
      K.line(ctx, [[560, 706], [760, 702], [1010, 708], [1330, 700]], { seed: 21, w: 2.6, a: .55, col: ink });
      R.rider(ctx, { M: vm, rough: .32, blue: .9, miss: .12 }, p, { wheel: 0.4, crank: 1.1, tag: Math.sin(now * 1.3) * .12 });
    } catch (e) { /* the rig is optional here */ }
    K.lw = 1; K.wob = 1;
    K.text(ctx, 'the last good pelican', 960, 872, 100, { align: 'c', seed: 11, w: 7.4, wob: 1.3, col: ink });
    const pulse = .5 + .4 * Math.sin(now * 2.4);
    if (ready) K.text(ctx, 'click to begin', 960, 968, 44, { align: 'c', seed: 13, w: 3.4, a: pulse, col: ink });
    else K.text(ctx, 'painting the backgrounds' + '...'.slice(0, 1 + (d % 3)), 960, 968, 36, { align: 'c', seed: 14, w: 2.6, a: .6, col: ink });
  }

  /* ---- clock ---- */
  function filmTime() {
    if (ac && snd) { const lat = (ac.outputLatency || ac.baseLatency || 0); return ac.currentTime - acT0 - lat; }
    return (performance.now() - perfT0) / 1000;
  }
  function pump() { // hand the sound owner the next slice of film time
    if (!ac || !snd || mode !== 'play') return;
    const f = ac.currentTime - acT0, to = Math.min(PEL.DUR, f + .9);
    if (to > sched) { try { snd.schedule(Math.max(sched, f), to, acT0); } catch (e) { console.error('sound: ' + e.message); snd = null; } sched = to; }
  }
  function play(from) {
    tNow = clamp(from || 0, 0, PEL.DUR - .01);
    try {
      if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (AC && PEL.sound) { ac = new AC(); snd = PEL.sound.create(ac, ac.destination); } }
      if (ac) { if (snd && snd.stop) snd.stop(); if (ac.state !== 'running') ac.resume(); acT0 = ac.currentTime + .15 - tNow; sched = tNow; }
    } catch (e) { console.error('no sound: ' + e.message); ac = null; snd = null; }
    perfT0 = performance.now() - tNow * 1000; mode = 'play'; cv.style.cursor = 'none'; pump();
  }
  function pause() { if (mode !== 'play') return; mode = 'paused'; cv.style.cursor = 'pointer'; if (snd && snd.stop) snd.stop(); render(tNow); }

  let last = 0, acc = 0, nfr = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    const now = ts / 1000;
    if (mode === 'loading' || mode === 'title') { if (Math.floor(now * 6) !== paintMsg) { paintMsg = Math.floor(now * 6); titleCard(now, mode === 'title'); } return; }
    if (mode !== 'play') return;
    pump();
    const t = filmTime();
    if (t >= PEL.DUR) { tNow = PEL.DUR - 1 / PEL.FPS; render(tNow); mode = 'ended'; cv.style.cursor = 'pointer'; return; }
    tNow = Math.max(0, t);
    const s = performance.now(); render(tNow); const ms = performance.now() - s;
    acc += ms; nfr++;
    if (nfr >= 45) { if (acc / nfr > 15.5 && maxK > 1) { slow++; if (slow >= 2) { maxK = Math.max(1, maxK - .25); slow = 0; fit(); } } else slow = 0; acc = 0; nfr = 0; }
    last = now;
  }

  addEventListener('resize', () => { fit(); if (mode === 'paused' || mode === 'ended') render(tNow); });
  cv.addEventListener('click', () => { if (mode === 'title' || mode === 'ended') play(0); else if (mode === 'paused') play(tNow); else if (mode === 'play') pause(); });
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); if (mode === 'play') pause(); else if (mode !== 'loading') play(mode === 'ended' || mode === 'title' ? 0 : tNow); }
    else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { if (mode === 'play') pause(); if (mode === 'loading') return; mode = 'paused'; const st = (e.shiftKey ? 12 : 1) / PEL.FPS * (e.code === 'ArrowRight' ? 1 : -1); tNow = clamp(Math.round((tNow + st) * PEL.FPS) / PEL.FPS, 0, PEL.DUR - 1 / PEL.FPS); render(tNow); document.title = 'The Last Good Pelican  ' + tNow.toFixed(3) + ' s  frame ' + Math.round(tNow * PEL.FPS); }
    else if (e.code === 'KeyF') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
    else if (e.code === 'KeyR') { if (mode !== 'loading') play(0); }
  });

  fit();
  requestAnimationFrame(loop);
  // paint the backgrounds (once), then either wait on the title card or sit on the requested frame
  Promise.resolve().then(() => PEL.init ? PEL.init() : null).then(() => {
    if (seekT != null) { mode = 'paused'; tNow = clamp(seekT, 0, PEL.DUR - 1 / PEL.FPS); render(tNow); document.title = 'The Last Good Pelican  ' + tNow.toFixed(3) + ' s'; }
    else mode = 'title';
    window.__film = { canvas: cv, render: render, ready: true, dur: PEL.DUR, fps: PEL.FPS, play: play, pause: pause, time: () => tNow, state: () => mode + (ac ? ' audio:' + ac.state : ' no-audio') };
  }).catch(e => { console.error('init failed: ' + (e && e.stack || e)); });
})();
