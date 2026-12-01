/* 声音：音效（WebAudio 合成）+ 背景音乐（<audio> 循环，曲名到文件的映射按书配置在 data/books.js 的 music，进书时 useMusic(cfg) 换上）+ 语音朗读（一个共用的 <audio>，一次只会有一句在响）。
   一个总开关 setOn 同时管三者；语音另有自己的开关 setVoiceOn。音乐和语音都在第一次用户点击/触摸/按键之后才开始；之前、以及文件加载失败，一律静默。
   语音播放期间背景音乐压到用户音量的 DUCK（35%），播完 REL_DELAY 后用 REL_FADE 恢复；连续播放时不会来回抽动。音效不受影响。

   音乐音量有两条路线，对外行为一致：
   - http(s) 下：MediaElementSource -> GainNode -> destination，音量全由 GainNode 控制，<audio>.volume 始终是 1。
     （iOS Safari 的 HTMLMediaElement.volume 是只读的，永远 1，所以必须走这条。）
   - file:// 下：MediaElementSource 可能因跨源被静音，所以保留 <audio>.volume 路线。
   iOS 自动播放：每个 <audio> 元素都要在「用户手势的事件回调里」被 play() 过一次才算解锁。prime() 在第一次有效手势（touchend/click/keydown）里
   同步做：恢复 AudioContext、用一小段静音播放解锁语音元素和三个音乐元素（没轮到的曲子只放静音小文件，不下载整首）；之后换 src 再 play() 就被允许。 */
(function () {
  var ctx = null, on = true;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state !== "running") { try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    return ctx;
  }
  function tone(freq, t0, dur, type, gain) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(gain, c.currentTime + t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  /* 无线电杂音：白噪声过带通滤波，音量随机忽大忽小（劈啪感）。纯合成，不读文件 */
  function noise(dur) {
    var c = ac(); if (!c) return;
    try {
      var n = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource(); src.buffer = buf;
      var f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.7;
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, c.currentTime);
      for (var t = 0; t < dur; t += 0.05) g.gain.setValueAtTime(0.02 + Math.random() * 0.09, c.currentTime + t);
      g.gain.setValueAtTime(0.0001, c.currentTime + dur);
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start(c.currentTime); src.stop(c.currentTime + dur + 0.05);
    } catch (e) {}
  }
  /* 0.1 秒静音 WAV（8kHz 8bit 单声道），解锁元素用 */
  var SILENT = (function () {
    try {
      var n = 800, b = new Uint8Array(44 + n), dv = new DataView(b.buffer);
      function s(o, t) { for (var i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); }
      s(0, "RIFF"); dv.setUint32(4, 36 + n, true); s(8, "WAVE"); s(12, "fmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); s(36, "data"); dv.setUint32(40, n, true);
      for (var i = 0; i < n; i++) b[44 + i] = 128;
      var bin = ""; for (var j = 0; j < b.length; j++) bin += String.fromCharCode(b[j]);
      return "data:audio/wav;base64," + btoa(bin);
    } catch (e) { return ""; }
  })();
  function isSilent(a) { var s = a && a.getAttribute("src"); return !!s && s.indexOf("data:audio/") === 0; }
  function quiet(p) { if (p && p.catch) p.catch(function () { /* 被浏览器拦了 / 文件缺失 / 被后一次操作打断：静默 */ }); return p; }

  /* ---------- 背景音乐 ---------- */
  var CFG = { tracks: {}, volume: 0.25, fadeMs: 800 };       // 进书时 useMusic(那本书的 music) 换上；还没进书（书架）时没有曲子
  var VOL = 0.25, FADE = 800;
  var els = {}, gains = {}, fades = {}, want = "off", gesture = false, hidden = false, cur = null, auto = false;      // auto = 页面加载时浏览器放行了自动播放
  var DEFAULT_VOL = VOL;      // 书配置里的默认音量；用户设的值只影响 VOL（背景音乐），不碰音效
  var USE_GAIN = /^https?:$/.test(location.protocol) && !!(window.AudioContext || window.webkitAudioContext);
  /* 取/设某首曲子的音量：有 GainNode 就用 GainNode，否则用 <audio>.volume */
  function getV(n) { var g = gains[n]; if (g) return g.gain.value; var a = els[n]; return a ? a.volume : 0; }
  function setV(n, v) {
    v = Math.max(0, Math.min(1, v));
    var g = gains[n];
    if (g) { try { g.gain.value = v; } catch (e) {} return; }
    var a = els[n]; if (a) { try { a.volume = v; } catch (e) {} }
  }
  function el(name) {
    if (els[name]) return els[name];
    var path = (CFG.tracks || {})[name];
    if (!path) return null;
    try {
      var a = new Audio();
      a.loop = true; a.preload = "none";
      a.addEventListener("error", function () { /* 文件加载失败：静默，游戏照常 */ });
      els[name] = a;
      var c = USE_GAIN ? ac() : null;
      if (c) {
        try {       // 接线：元素 -> 增益 -> 输出；成功后元素自己的音量保持 1，全由增益管
          var g = c.createGain(); g.gain.value = 0;
          c.createMediaElementSource(a).connect(g); g.connect(c.destination);
          gains[name] = g;
        } catch (e) { gains[name] = null; }
      }
      if (!gains[name]) a.volume = 0;
    } catch (e) { els[name] = null; }
    return els[name];
  }
  /* 把元素的 src 换成真正的曲子文件（没轮到之前只是静音小文件，不下载整首） */
  function useReal(name) {
    var a = els[name]; if (!a || a._real) return;
    a._real = true;
    try { a.src = CFG.tracks[name]; } catch (e) {}
  }
  /* 语音压低音乐：音乐的实际目标音量 = 用户音量 × (语音在响 ? 35% : 1) */
  var DUCK = 0.35, DUCK_MS = 180, REL_DELAY = 150, REL_MS = 250;
  var vDucked = false, relT = null;
  function musicTarget() { return VOL * (vDucked ? DUCK : 1); }
  function applyMusicVol(ms) { var a = cur && els[cur]; if (a && !a.paused) fadeTo(cur, musicTarget(), null, ms); }
  function duck(on) {
    if (on) { clearTimeout(relT); relT = null; if (!vDucked) { vDucked = true; applyMusicVol(DUCK_MS); } return; }
    if (!vDucked || relT) return;
    relT = setTimeout(function () { relT = null; vDucked = false; applyMusicVol(REL_MS); }, REL_DELAY);
  }
  function fadeTo(name, target, done, ms) {
    var a = els[name]; if (!a) return;
    if (fades[name]) { clearInterval(fades[name]); fades[name] = null; }
    var from = getV(name), t0 = Date.now(), dur = ms || FADE;
    function end() { setV(name, target); if (done) done(); }
    if (from === target) { end(); return; }
    fades[name] = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / dur);
      setV(name, from + (target - from) * k);
      if (k >= 1) { clearInterval(fades[name]); fades[name] = null; end(); }
    }, 40);
  }
  function silence(name, instant) {
    var a = els[name]; if (!a) return;
    if (instant) { if (fades[name]) { clearInterval(fades[name]); fades[name] = null; } try { a.pause(); } catch (e) {} return; }
    if (a.paused || a._unl) return;      // _unl：正在用静音小文件做「手势解锁」的元素，别在 play() 刚调用就 pause()（会把解锁用的 play() 打断成 AbortError），解锁放完由 prime() 自己停
    fadeTo(name, 0, function () { if (!(on && gesture && !hidden && want === name)) try { a.pause(); } catch (e) {} });
  }
  /* 让实际播放状态追上「应该是什么」：目标曲 = 当前位置的最后一个音乐标记 */
  function sync() {
    var target = (on && gesture && !hidden && want !== "off") ? want : null;
    cur = target;
    Object.keys(els).forEach(function (n) { if (n !== target) silence(n, hidden); });
    if (!target) return;
    var a = el(target); if (!a) return;
    useReal(target);
    try { quiet(a.play()); } catch (e) {}
    fadeTo(target, musicTarget());
  }

  /* ---------- 手势：第一次触摸/点击/按键之后才开始；解锁要在「有效手势」里同步做 ---------- */
  var primed = false;
  /* 把这本书的每首曲子的 <audio> 在手势里 play() 一次静音小文件（iOS 解锁） */
  function unlockTracks(retry) {
    Object.keys(CFG.tracks || {}).forEach(function (n) {
      var a = el(n); if (!a || a._real || !SILENT) return;
      try {
        if (!a.getAttribute("src")) a.src = SILENT;
        a._unl = true;
        a.play().then(function () { a._unl = false; if (n !== cur && !a._real) { try { a.pause(); } catch (e) {} } }).catch(function (e) { a._unl = false; if (retry) retry(e); });
      } catch (e) {}
    });
  }
  function prime() {
    if (primed) return; primed = true;
    var c = ac();
    if (c) { try { var s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) {} }
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}      // iOS 16.4+：静音键不该把游戏声音吞掉
    function retry(e) { if (e && e.name === "NotAllowedError") primed = false; }
    var v = voiceEl();
    if (v && v.paused && SILENT) { try { v.src = SILENT; v.play().catch(retry); } catch (e) {} }
    unlockTracks(retry);
    sync();         // 前一个非有效手势事件（pointerdown/touchstart）里的 play() 在 iOS 上可能被拒，这里在有效手势里再放一次
  }
  /* 之后每次手势：AudioContext 被系统挂起（来电/锁屏）就恢复；该在放的曲子被系统暂停了就接着放 */
  function recover() {
    if (!gesture || hidden) return;
    if (ctx && ctx.state !== "running") { try { quiet(ctx.resume()); } catch (e) {} }
    var a = cur && els[cur];
    if (a && a.paused && on) sync();
  }
  function early() { if (!gesture) { gesture = true; sync(); } }
  function activate() { early(); prime(); recover(); }
  ["pointerdown", "mousedown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, early, true); });
  ["touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, activate, true); });
  function onVisible() {
    hidden = document.hidden;
    if (hidden) stopVoice();
    else if (ctx && ctx.state !== "running") { try { quiet(ctx.resume()); } catch (e) {} }
    sync();
  }
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", function (e) { if (e.persisted) onVisible(); });

  /* ---------- 语音朗读：只有一个 <audio>，换句子 = 换 src，所以任何时刻最多一句在响 ---------- */
  var vEl = null, vOn = true, lastVoice = null;
  function canVoice() { return on && vOn && gesture && !hidden; }
  function voiceEl() {
    if (vEl) return vEl;
    try {
      vEl = new Audio(); vEl.preload = "auto"; vEl.loop = false;
      vEl.addEventListener("playing", function () { if (!isSilent(vEl)) duck(true); });
      ["ended", "pause", "error", "emptied", "abort"].forEach(function (ev) { vEl.addEventListener(ev, function () { duck(false); }); });
    } catch (e) { vEl = null; }
    return vEl;
  }
  function stopVoice() { stopWord(); if (vEl && !isSilent(vEl)) { try { vEl.pause(); } catch (e) {} } }      // 语音元素还在放 0.1 秒静音解锁文件时不打断它（打断会让解锁用的 play() 变 AbortError）；它没有声音，也不算「在念」
  function playVoice(path) {
    stopVoice();
    if (!path || !canVoice()) return false;
    var a = voiceEl(); if (!a) return false;
    try {
      a.src = path; lastVoice = path;
      quiet(a.play());
    } catch (e) { return false; }
    return true;
  }

  /* ---------- 单词发音：独立的一个 <audio>（一次只一个词在响，连点不叠音）；播放时句子语音先停、背景音乐照样压低；点了才请求那个 mp3，不预载。
     onState(状态)：play = 真的开始响了；end = 放完/被打断；error = 文件没有/加载失败（静默，由界面给喇叭「没声音」状态） ---------- */
  var wEl = null;      // 当前这个词的 <audio>；每次点词新建一个（旧的先停掉并摘掉监听），旧按钮收到 end，不会被新词的事件误伤
  function stopWord() {
    var a = wEl; if (!a) return;
    wEl = null;
    var f = a._fin; a._fin = null;
    try { a.pause(); } catch (e) {}
    duck(false);
    if (f) f("end");
  }
  function playWord(path, onState) {
    if (!path || !canVoice()) return false;
    stopVoice();          // 句子语音停 + 上一个词停（stopVoice 里会 stopWord）
    var a;
    try { a = new Audio(); a.preload = "auto"; a.loop = false; } catch (e) { return false; }
    wEl = a;
    var done = false;
    function fin(st) {
      if (done && st !== "error") return;
      if (st !== "play") done = true;
      if (st === "end" || st === "error") { if (wEl === a) wEl = null; duck(false); }
      a._fin = null;
      if (onState) onState(st);
    }
    a._fin = fin;
    a.addEventListener("playing", function () { if (wEl === a) { duck(true); if (onState) onState("play"); } });
    a.addEventListener("ended", function () { fin("end"); });
    a.addEventListener("error", function () { if (wEl === a) fin("error"); });      // 迟到的 error（这个词已被新词顶掉/已停）不再动按钮
    ["pause", "abort", "emptied"].forEach(function (ev) { a.addEventListener(ev, function () { fin("end"); }); });      // 被系统/别处打断：也要放 duck、复位按钮
    try {
      a.src = path;
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function (e) { if (wEl !== a) return; if (e && e.name === "NotSupportedError") fin("error"); else if (e && e.name !== "AbortError") fin("end"); });
    } catch (e) { fin("error"); return false; }
    return true;
  }

  /* 换一本书的音乐表：拆掉旧书的 <audio>，按新表重建；同一份配置重复调用什么也不做（书架↔书页↔游戏来回走不会让曲子重来）。
     要在用户点击的回调里同步调用（iOS：新建的 <audio> 要在手势里 play() 过一次才算解锁）。曲子文件不存在/加载失败：静默。 */
  function useMusic(cfg) {
    cfg = cfg || { tracks: {} };
    if (CFG === cfg) return;
    var oldT = CFG.tracks || {}, newT = cfg.tracks || {};
    Object.keys(els).forEach(function (n) {
      if (newT[n] && newT[n] === oldT[n]) return;      // 曲名和文件都没变（如平台主题曲）：留着这个 <audio>，书架↔书页↔游戏来回走不会重来、不会断
      if (fades[n]) { clearInterval(fades[n]); fades[n] = null; }
      var a = els[n];
      if (a) { try { a.pause(); a.removeAttribute("src"); a.load(); } catch (e) {} }
      var g = gains[n]; if (g) { try { g.disconnect(); } catch (e) {} }
      delete els[n]; delete gains[n];
      if (cur === n) cur = null;
      if (want === n) want = "off";
    });
    CFG = cfg;
    VOL = DEFAULT_VOL = typeof cfg.volume === "number" ? cfg.volume : 0.25;
    FADE = cfg.fadeMs || 800;
    if (primed) unlockTracks(function (e) { if (e && e.name === "NotAllowedError") primed = false; });
  }
  /* 页面一加载就试着放（浏览器多半拦：没拦 = 直接出声，拦了 = 静默等第一次点击/按键/触摸，由 early()/activate() 接手）。
     用 AudioContext 路线时，没有手势 ctx 一定是 suspended，放了也没声，所以这条路线不抢跑。 */
  function tryAuto() {
    if (gesture || hidden || !on || want === "off") return;
    var a = el(want); if (!a) return;
    if (ctx && ctx.state !== "running") return;
    var name = want;
    useReal(name);
    var p; try { p = a.play(); } catch (e) { return; }
    if (p && p.then) p.then(function () { if (!gesture && want === name && on) { gesture = true; auto = true; sync(); } }, function () { /* 被拦：等手势 */ });
  }

  window.GameAudio = {
    useMusic: useMusic,
    tryAutoplay: tryAuto,
    /* 用户音量 0~1：只管背景音乐。正在放的曲子立刻跟着变（取消进行中的淡入），之后的淡入淡出都以它为目标 */
    setVolume: function (v) {
      v = Number(v); if (!isFinite(v)) return;
      VOL = Math.max(0, Math.min(1, v));
      var a = cur && els[cur];
      if (a && !a.paused) { if (fades[cur]) { clearInterval(fades[cur]); fades[cur] = null; } setV(cur, musicTarget()); }
    },
    getVolume: function () { return VOL; },
    defaultVolume: function () { return DEFAULT_VOL; },
    setOn: function (v) { on = !!v; if (!on) stopVoice(); sync(); },
    isOn: function () { return on; },
    /* 语音：开关（默认开）、播放某个文件、停止；voiceAvailable = 总开关开 + 语音开关开（按钮据此置灰） */
    setVoiceOn: function (v) { vOn = !!v; if (!vOn) stopVoice(); },
    isVoiceOn: function () { return vOn; },
    voiceAvailable: function () { return on && vOn; },
    playVoice: playVoice,
    playWord: playWord,
    stopWord: stopWord,
    wordState: function () { return { playing: !!(wEl && !wEl.paused && !wEl.ended), src: wEl ? wEl.getAttribute("src") : null, ducked: vDucked }; },
    stopVoice: stopVoice,
    voiceState: function () { return { playing: !!(vEl && !vEl.paused && !vEl.ended && !isSilent(vEl)), src: vEl && !isSilent(vEl) ? vEl.getAttribute("src") : null, last: lastVoice, ducked: vDucked }; },
    setMusic: function (name) {
      var T = CFG.tracks || {}, w = (name && T[name]) ? name : "off";
      if (w !== "off" && CFG.sameAs && CFG.sameAs[w] && T[CFG.sameAs[w]] === T[w]) w = CFG.sameAs[w];      // 这本书声明「曲名 A 就是曲名 B 那首」（sameAs，且文件路径确实相同）：并到 B 上，不另起一个 <audio>、不重新起播、不从头来
      want = w; sync();
    },
    /* 自测用：当前应该放哪首、实际有哪些 <audio> 在放（未暂停且目标音量>0）；route = 音量走 GainNode 还是 <audio>.volume；elVolumes = 各 <audio> 元素自己的 volume */
    musicState: function () {
      var real = function (n) { return els[n] && els[n]._real; };
      var playing = Object.keys(els).filter(function (n) { return real(n) && !els[n].error && !els[n].paused && getV(n) > 0; });
      var started = Object.keys(els).filter(function (n) { return real(n) && !els[n].error && !els[n].paused; });
      var vols = {}, elVolumes = {}, route = {};
      Object.keys(els).forEach(function (n) { if (els[n]) { vols[n] = Math.round(getV(n) * 1000) / 1000; elVolumes[n] = els[n].volume; route[n] = gains[n] ? "gain" : "element"; } });
      return { want: want, volume: VOL, ducked: vDucked, on: on, gesture: gesture, auto: auto, tracks: Object.keys(els), hidden: hidden, playing: playing, started: started, vols: vols, elVolumes: elVolumes, route: route, ctxState: ctx ? ctx.state : null };
    },
    cue: function (name) {
      if (!on) return;
      if (/piano/i.test(name)) { tone(110, 0, 1.8, "triangle", 0.25); tone(220, 0, 1.2, "sine", 0.08); }
      else if (/metronome/i.test(name)) { for (var i = 0; i < 4; i++) tone(1200, i * 0.5, 0.06, "square", 0.05); }
      else if (/^phone[_ ]?ring$/i.test(name)) { for (var b = 0; b < 2; b++) for (var k = 0; k < 8; k++) tone(k % 2 ? 480 : 440, b * 1.1 + k * 0.06, 0.055, "sine", 0.09); }
      else if (/^radio[_ ]?static$/i.test(name)) noise(1.2);
      else if (/^clock[_ ]?tick$/i.test(name)) { for (var j = 0; j < 4; j++) tone(j % 2 ? 900 : 1300, j * 0.5, 0.035, "square", 0.045); }
    }
  };
})();
