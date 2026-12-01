/*
 * app.js — wires the simulation, the 3D view, the charts, the sound and the interface together.
 */
(function () {
  'use strict';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var Q = new URLSearchParams(location.search);
  var T = I18N.t;

  var CONDS = ['normal', 'af', 'chb', 'as', 'mr', 'vsd'];
  var LANGS = ['en', 'zh', 'ar'];
  var SPEEDS = [[1, '1×'], [0.5, '½×'], [0.25, '¼×'], [0.1, '⅒×']];

  function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function store(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* private mode */ } }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function validEnum(val, list, fallback) { return list.indexOf(val) >= 0 ? val : fallback; }
  function validNum(val, min, max, fallback) {
    var n = Number(val);
    return isFinite(n) ? clamp(n, min, max) : fallback;
  }

  var navLang = (navigator.language || 'en').slice(0, 2);
  var defaultLang = navLang === 'zh' ? 'zh' : (navLang === 'ar' ? 'ar' : 'en');
  var initSpeed = Number(Q.get('speed') || 1);
  if ([1, 0.5, 0.25, 0.1].indexOf(initSpeed) < 0) initSpeed = 1;

  var S = {
    lang: validEnum(Q.get('lang') || stored('oneheartbeat.v2.lang'), LANGS, defaultLang),
    cond: validEnum(Q.get('cond'), CONDS, 'normal'),
    hr: validNum(Q.get('hr') || 75, 40, 180, 75),
    speed: initSpeed,
    playing: Q.get('paused') !== '1',
    stepping: false, stepFrom: -1,
    view: validEnum(Q.get('view'), ['whole', 'cut', 'ghost'], 'whole'),
    blood: Q.get('blood') !== '0', elec: Q.get('elec') === '1', labels: Q.get('labels') === '1',
    selected: 0, sound: false, condOpen: Q.get('details') === '1',
    scrub: { active: false, t: 0, tEnd: 0, idx: -1 }
  };

  var sim, R, blood, charts, audio = new HeartAudio(), geo, ref = null;
  var PHASE_COL = Charts.PHASE_COL;
  var LABELS_ANAT = [1, 2, 3, 4, 6, 7, 8, 9, 10], LABELS_INNER = [5, 11, 12, 13, 14], LABELS_ELEC = [15, 16, 17, 18, 19];
  var CUT_ANCHOR = { 1: [2.0, -3.4, -0.3], 2: [-3.2, -1.6, -0.3], 3: [3.1, 3.0, -0.6], 4: [-3.9, 2.7, -0.6], 5: [-0.75, -2.4, -0.25] };
  var labelEls = {}, lastPhase = -1, lastChain = '', lastChips = '', beatFlash = 0;
  var rafId = 0, lastT = 0, isHidden = false, frameMsEma = 16.7;

  /* ---------- safe DOM helpers (zero innerHTML) ---------- */
  function clearEl(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }
  function mk(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }
  function mkIcon(name, cls) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ic' + (cls ? ' ' + cls : ''));
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }
  function setMarkup(el, rawStr) {
    if (!el) return;
    I18N.renderMarkup(el, rawStr);
  }
  function setPath(el, path) {
    if (!el) return;
    I18N.renderPath(el, path);
  }

  /* ---------- text ---------- */
  function applyLang() {
    I18N.setLang(S.lang);
    document.documentElement.lang = S.lang;
    document.documentElement.dir = I18N.rtl() ? 'rtl' : 'ltr';
    document.title = I18N.plain('title');
    var els = document.querySelectorAll('[data-t]');
    for (var i = 0; i < els.length; i++) setPath(els[i], els[i].getAttribute('data-t'));
    $('langText').textContent = S.lang === 'en' ? '中文' : (S.lang === 'zh' ? 'العربية' : 'English');
    splitItems($('hint'));
    splitItems(document.querySelector('.disclaimer .keys'));
    $('btnPrompt').title = I18N.plain('promptTitle');
    $('btnSimplify').title = I18N.plain('simplifies');
    $('copyText').textContent = I18N.plain('copy');
    updateTheme();

    // condition tabs
    var condsEl = $('conds'); clearEl(condsEl);
    CONDS.forEach(function (c) {
      var b = mk('button');
      b.dataset.c = c;
      b.setAttribute('aria-pressed', String(c === S.cond));
      setPath(b, 'condShort.' + c);
      condsEl.appendChild(b);
    });

    // view tabs
    var viewEl = $('viewSeg'); clearEl(viewEl);
    ['whole', 'cut', 'ghost'].forEach(function (v) {
      var b = mk('button');
      b.dataset.v = v;
      b.setAttribute('aria-pressed', String(v === S.view));
      setPath(b, 'view.' + v);
      viewEl.appendChild(b);
    });

    // layer toggles
    var layerEl = $('layerSeg'); clearEl(layerEl);
    ['blood', 'elec', 'labels'].forEach(function (v) {
      var b = mk('button');
      b.dataset.l = v;
      b.setAttribute('aria-pressed', String(!!S[v]));
      setPath(b, 'layers.' + v);
      layerEl.appendChild(b);
    });

    // speed tabs
    var speedEl = $('speedSeg'); clearEl(speedEl);
    SPEEDS.forEach(function (s) {
      var b = mk('button', '', s[1]);
      b.dataset.s = String(s[0]);
      b.setAttribute('aria-pressed', String(s[0] === S.speed));
      speedEl.appendChild(b);
    });

    // phase ribbon
    var ribbonEl = $('ribbon'); clearEl(ribbonEl);
    PHASE_COL.forEach(function (col, idx) {
      var bar = mk('i');
      bar.style.background = col;
      bar.title = I18N.plain('phases.' + idx + '.name', true);
      ribbonEl.appendChild(bar);
    });

    // conduction chain
    var p = T('path'), chainEl = $('chain'); clearEl(chainEl);
    ['sa', 'atria', 'avn', 'his', 'purk', 'vent'].forEach(function (k, idx) {
      if (idx) chainEl.appendChild(mk('span', 'arrow', '→'));
      var nd = mk('span', 'node');
      nd.dataset.k = k;
      setMarkup(nd, p[k]);
      chainEl.appendChild(nd);
    });

    // chart key
    var c = T('chart'), ck = $('chartKey'); clearEl(ck);
    [
      ['MC', c.MC, ' (S1) · '],
      ['AO', c.AO, ' · '],
      ['AC', c.AC, ' (S2) · '],
      ['MO', c.MO, '']
    ].forEach(function (item) {
      ck.appendChild(mk('b', '', item[0]));
      ck.appendChild(document.createTextNode(' '));
      var sp = mk('span');
      setMarkup(sp, item[1]);
      ck.appendChild(sp);
      if (item[2]) ck.appendChild(document.createTextNode(item[2]));
    });
    ck.appendChild(document.createElement('br'));
    var mo = mk('span');
    setPath(mo, 'mouseOverChart');
    ck.appendChild(mo);

    // simplifies dialog
    var dlgBody = $('dlgBody'); clearEl(dlgBody);
    var intro = mk('p', 'intro');
    setPath(intro, 'simplifyIntro');
    dlgBody.appendChild(intro);
    var dl = mk('dl');
    T('simplifyList').forEach(function (it) {
      var dt = mk('dt'), dd = mk('dd');
      setMarkup(dt, it[0]);
      setMarkup(dd, it[1]);
      dl.appendChild(dt); dl.appendChild(dd);
    });
    dlgBody.appendChild(dl);

    lastPhase = -1; lastChain = ''; lastChips = '';
    glideAll(true);
    updateButtons(); updateRateLabel(); updateCondCard(); updateInfo(); buildLabels(); updateVitals(); updateDeltaBadge(); updateTiming(); updateScrubUI();
  }

  function updateButtons() {
    var playing = S.playing && !S.stepping;
    var btnPlay = $('btnPlay'); clearEl(btnPlay);
    btnPlay.appendChild(mkIcon(playing ? 'pause' : 'play'));
    btnPlay.appendChild(mk('span', '', I18N.plain(playing ? 'pause' : 'play')));
    btnPlay.setAttribute('aria-label', I18N.plain(playing ? 'pause' : 'play'));

    var btnStep = $('btnStep'); clearEl(btnStep);
    btnStep.appendChild(mkIcon('step', 'flip'));
    btnStep.appendChild(mk('span', '', I18N.plain('step')));

    var btnSound = $('btnSound'); clearEl(btnSound);
    btnSound.appendChild(mkIcon(S.sound ? 'sound' : 'mute'));
    btnSound.appendChild(mk('span', '', I18N.plain(S.sound ? 'soundOn' : 'soundOff')));
    btnSound.setAttribute('aria-pressed', String(S.sound));

    if ($('btnLive')) $('btnLive').textContent = I18N.plain('scrub.backToLive');
  }

  function updateRateLabel() {
    setPath($('rateLabel'), 'rate.' + S.cond);
    var ro = $('rateOut'); clearEl(ro);
    ro.appendChild(document.createTextNode(S.hr + ' '));
    var sm = mk('small');
    setPath(sm, 'bpm');
    ro.appendChild(sm);
    $('rate').value = S.hr; fillRange($('rate'));
  }

  function updateCondCard() {
    var el = $('condCard');
    if (S.cond === 'normal') { el.hidden = true; return; }
    var c = T('condCard.' + S.cond), lb = T('condCard.labels');
    el.hidden = false;
    el.classList.toggle('open', !!S.condOpen);
    clearEl(el);
    var h2 = mk('h2'); setPath(h2, 'conditions.' + S.cond); el.appendChild(h2);
    var what = mk('p', 'what'); setMarkup(what, c.what); el.appendChild(what);
    var more = mk('button', 'more');
    more.id = 'condMore';
    more.setAttribute('aria-expanded', String(!!S.condOpen));
    setPath(more, S.condOpen ? 'hideChanges' : 'whatChanges');
    more.addEventListener('click', function () { S.condOpen = !S.condOpen; updateCondCard(); });
    el.appendChild(more);
    var dl = mk('dl');
    ['motion', 'flow', 'ecg', 'sound'].forEach(function (k) {
      var dt = mk('dt'), dd = mk('dd');
      setMarkup(dt, lb[k]);
      setMarkup(dd, c[k]);
      dl.appendChild(dt); dl.appendChild(dd);
    });
    el.appendChild(dl);
  }

  function updateInfo() {
    var el = $('info');
    if (!S.selected) { el.hidden = true; if (R) R.highlight = -1; return; }
    var p = T('parts.' + S.selected);
    el.hidden = false;
    setMarkup($('infoName'), p[0]);
    setMarkup($('infoText'), p[1]);
    if (R) R.highlight = S.selected;
    for (var k in labelEls) labelEls[k].classList.toggle('sel', +k === S.selected);
  }
  function select(id) { S.selected = id && T('parts.' + id) && typeof T('parts.' + id) !== 'string' ? id : 0; updateInfo(); }

  /* ---------- labels over the 3D view ---------- */
  function buildLabels() {
    var box = $('labels'); clearEl(box); labelEls = {};
    LABELS_ANAT.concat(LABELS_INNER, LABELS_ELEC).forEach(function (id) {
      var ln = mk('i', 'lead'); box.appendChild(ln);
      var b = mk('button', 'lbl' + (id >= 15 ? ' elec' : ''));
      setMarkup(b, T('parts.' + id)[0]);
      b.dataset.part = id;
      b.addEventListener('click', function () { select(id); });
      box.appendChild(b); labelEls[id] = b; b._ln = ln; b._w = 0;
    });
  }
  function placeLabels() {
    if (!R || !geo) return;
    var list = [], k, i, j;
    for (k in labelEls) {
      var id = +k, el = labelEls[k], show = S.labels;
      if (LABELS_INNER.indexOf(id) >= 0) show = show && S.view !== 'whole';
      if (id >= 15) show = S.elec && (S.labels || id === S.selected);
      else if (S.elec && id > 4) show = false;
      var p = show ? R.project((S.view !== 'whole' && CUT_ANCHOR[id]) || geo.anchors[id]) : null;
      if (!p || !p[2]) { el.style.display = 'none'; el._ln.style.display = 'none'; continue; }
      el.style.display = '';
      if (!el._w) { el._w = el.offsetWidth; el._h = el.offsetHeight; }
      list.push({ el: el, ax: p[0], ay: p[1], x: p[0], y: p[1], w: el._w, h: el._h });
    }
    for (var it = 0; it < 8; it++) for (i = 0; i < list.length; i++) for (j = i + 1; j < list.length; j++) {
      var A = list[i], B = list[j];
      var ox = (A.w + B.w) / 2 + 6 - Math.abs(A.x - B.x), oy = (A.h + B.h) / 2 + 4 - Math.abs(A.y - B.y);
      if (ox > 0 && oy > 0) { var d = oy / 2 + 0.5, up = A.y < B.y || (A.y === B.y && i < j) ? -1 : 1; A.y += up * d; B.y -= up * d; }
    }
    for (i = 0; i < list.length; i++) {
      var L = list[i], ln = L.el._ln, dx = L.x - L.ax, dy = L.y - L.ay, dist = Math.hypot(dx, dy);
      L.el.style.left = L.x.toFixed(1) + 'px'; L.el.style.top = L.y.toFixed(1) + 'px';
      if (dist > 9) {
        ln.style.display = ''; ln.style.left = L.ax.toFixed(1) + 'px'; ln.style.top = L.ay.toFixed(1) + 'px';
        ln.style.width = dist.toFixed(1) + 'px'; ln.style.transform = 'rotate(' + Math.atan2(dy, dx).toFixed(3) + 'rad)';
      } else ln.style.display = 'none';
    }
  }

  /* ---------- simulation -> picture ---------- */
  function applyState(dtReal, stateObj) {
    var src = stateObj || sim;
    var s = src.s, st = R.state;
    var c = clamp((120 - s.lv) / 70, -0.3, 1.25);
    st.long = 1.1 * c;
    var l = 1 - st.long / geo.deform.L;
    st.lamLV = Math.sqrt(clamp((s.lv / 120) / l, 0.2, 1.3));
    st.rvSq = 0.75 * (1 - clamp((s.rv / 112) / l, 0.3, 1.2));
    st.lamLA = Math.cbrt(s.la / 66); st.lamRA = Math.cbrt(s.ra / 68);
    if (S.cond === 'af') {
      var t = src.t;
      st.lamLA += 0.012 * Math.sin(41 * t) * Math.sin(13.3 * t + 1) + 0.006 * Math.sin(67 * t + 2);
      st.lamRA += 0.012 * Math.sin(37 * t + 1.7) * Math.sin(11.1 * t) + 0.006 * Math.sin(59 * t);
    }
    st.mv = src.valve.mv.o; st.tv = src.valve.tv.o; st.av = src.valve.av.o; st.pv = src.valve.pv.o;
    st.elec = src.electrical(); st.time = src.t;
    st.stenosis = S.cond === 'as';
    st.vsd = S.cond === 'vsd';
    R.view.mode = S.view; R.view.blood = S.blood; R.view.elec = S.elec;
    if (document.body.classList.contains('elec-on') !== S.elec) document.body.classList.toggle('elec-on', S.elec);
  }

  /* ---------- panel updates ---------- */
  function updatePhase(stateObj) {
    var src = stateObj || sim;
    var ph = src.phase, v = src.valve;
    var chips = (v.mv.open ? 1 : 0) + '' + (v.tv.open ? 1 : 0) + (v.av.open ? 1 : 0) + (v.pv.open ? 1 : 0);
    if (chips !== lastChips) {
      lastChips = chips;
      var names = T('valveNames'), vc = $('valveChips');
      clearEl(vc);
      ['mv', 'tv', 'av', 'pv'].forEach(function (k) {
        var chip = mk('span', 'chip' + (v[k].open ? ' open' : ''));
        chip.appendChild(mk('i'));
        var nm = mk('span'); setMarkup(nm, names[k]); chip.appendChild(nm);
        chip.appendChild(document.createTextNode(' '));
        chip.appendChild(mk('b', '', I18N.plain(v[k].open ? 'open' : 'closed')));
        vc.appendChild(chip);
      });
    }
    if (ph === lastPhase) return;
    lastPhase = ph;
    var p = T('phases.' + ph);
    $('phaseCount').textContent = I18N.plain('phaseNow') + ' ' + (ph + 1) + ' / 7';
    var pn = $('phaseName'); clearEl(pn);
    var pMain = mk('span'); setMarkup(pMain, p.name); pn.appendChild(pMain);
    if (S.lang === 'en' && p.also) {
      pn.appendChild(document.createTextNode(' '));
      pn.appendChild(mk('small', '', p.also));
    }
    setMarkup($('phaseText'), p.text);
    $('phaseCard').style.setProperty('--ph', PHASE_COL[ph]);
    var rb = $('ribbon').children;
    for (var i = 0; i < rb.length; i++) rb[i].classList.toggle('on', i === ph);
  }

  function updateSignal(stateObj) {
    var src = stateObj || sim;
    var e = src.electrical(), on = {}, note = 'rest', cls = {};
    var tA = e.tA, tV = e.tV;
    if (S.cond === 'af') { on.atria = 1; cls.atria = 'chaos'; note = 'chaos'; }
    else if (tA >= 0 && tA < 0.03) on.sa = 1;
    else if (tA >= 0.03 && tA < 0.06) on.atria = 1;
    if (S.cond === 'chb') {
      if (tA >= 0.04 && tA < 0.20) { on.avn = 1; cls.avn = 'blocked'; note = 'block'; }
      if (tV >= 0 && tV < e.qrs + 0.03) { on.vent = 1; note = 'escape'; }
      else if (tV >= e.qrs + 0.03 && tV < e.qt && !on.avn) note = tV < 0.43 * e.qt ? 'plateau' : 'recover';
    } else {
      var tin = tV + e.avDelay + 0.035;
      if (tin >= 0 && tV < -0.035) { on.avn = 1; note = 'delay'; }
      else if (tV >= -0.035 && tV < -0.004) on.his = 1;
      else if (tV >= -0.004 && tV < 0.03) on.purk = 1;
      if (tV >= 0.012 && tV < e.qrs + 0.02) on.vent = 1;
      if (tV >= e.qrs + 0.02 && tV < e.qt && S.cond !== 'af') note = tV < 0.43 * e.qt ? 'plateau' : 'recover';
      if (S.cond !== 'af' && !on.avn && (on.sa || on.atria || on.his || on.purk || on.vent)) note = '';
    }
    var key = Object.keys(on).join(',') + '|' + note + '|' + S.lang;
    if (key === lastChain) return;
    lastChain = key;
    var nodes = $('chain').querySelectorAll('.node');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].dataset.k;
      nodes[i].className = 'node' + (on[k] ? ' ' + (cls[k] || 'on') : '');
    }
    $('signalNote').textContent = note ? I18N.plain('pathNote.' + note) : '\u00a0';
  }

  function addVital(parent, labelRaw, valText, unitRaw) {
    var box = mk('div', 'vital');
    var kEl = mk('div', 'k'); setMarkup(kEl, labelRaw); box.appendChild(kEl);
    var vEl = mk('div', 'v', valText);
    if (unitRaw) {
      var uEl = mk('small'); setMarkup(uEl, unitRaw);
      vEl.appendChild(uEl);
    }
    box.appendChild(vEl);
    parent.appendChild(box);
  }

  function computeAverages() {
    if (!sim) return null;
    var h = (sim.history || []).slice(-6), m = sim.metrics;
    if (!m || !h.length) return null;
    var n = h.length, rate = 0, sv = 0, fwdSv = 0, pSys = 0, pDia = 0, lvPeak = 0, rvPeak = 0, laMean = 0, regurgFrac = 0, qpQs = 0;
    h.forEach(function (b) {
      rate += b.cycle; sv += b.sv; fwdSv += (b.forwardSv !== undefined ? b.forwardSv : b.sv);
      pSys += b.pSys; pDia += b.pDia; lvPeak += b.lvPeak; rvPeak += (b.rvPeak || 28);
      laMean += b.laMean; regurgFrac += (b.regurgFrac || 0); qpQs += (b.qpQs || 1);
    });
    rate = 60 / (rate / n); sv /= n; fwdSv /= n;
    pSys /= n; pDia /= n; lvPeak /= n; rvPeak /= n; laMean /= n; regurgFrac /= n; qpQs /= n;
    var ejected = h.filter(function (b) { return b.ejected; });
    var ef = ejected.length ? ejected.reduce(function (a, b) { return a + b.ef; }, 0) / ejected.length : 0;
    var co = fwdSv * rate / 1000;
    return {
      rate: rate, sv: sv, fwdSv: fwdSv, ef: ef, co: co,
      pSys: pSys, pDia: pDia, lvPeak: lvPeak, rvPeak: rvPeak, laMean: laMean,
      regurgFrac: regurgFrac, qpQs: qpQs, gradMean: m.gradMean
    };
  }

  function updateVitals() {
    var box = $('vitals');
    var avg = computeAverages();
    clearEl(box);
    if (!avg) return;
    var V = T('vitals');
    addVital(box, V.rate, String(Math.round(avg.rate)), V.perMin);
    if (S.cond === 'chb') addVital(box, V.atrialRate, String(S.hr), V.perMin);
    addVital(box, V.bp, Math.round(avg.pSys) + '/' + Math.round(avg.pDia), V.mmHg);
    if (S.cond === 'mr' || S.cond === 'vsd') {
      addVital(box, V.fwdSv, String(Math.round(avg.fwdSv)), V.mL);
    } else {
      addVital(box, V.sv, String(Math.round(avg.sv)), V.mL);
    }
    if (S.cond === 'as') {
      addVital(box, V.lvPeak, String(Math.round(avg.lvPeak)), V.mmHg);
      addVital(box, V.grad, String(Math.round(avg.gradMean)), V.mmHg);
    } else if (S.cond === 'mr') {
      addVital(box, V.mrFrac, String(Math.round(avg.regurgFrac * 100)), '%');
      addVital(box, V.co, avg.co.toFixed(1), V.lmin);
    } else if (S.cond === 'vsd') {
      addVital(box, V.rvPeak, String(Math.round(avg.rvPeak)), V.mmHg);
      addVital(box, V.qpQs, avg.qpQs.toFixed(2) + ':1', '');
    } else {
      if (S.cond !== 'chb') addVital(box, V.ef, String(Math.round(avg.ef * 100)), '%');
      addVital(box, V.co, avg.co.toFixed(1), V.lmin);
    }
  }

  /* ---------- Normal-vs-Current hemodynamic delta comparison badge ---------- */
  function addDeltaPill(parent, label, deltaStr, tone) {
    var pill = mk('span', 'delta-pill' + (tone ? ' ' + tone : ''));
    pill.appendChild(mk('b', '', label));
    pill.appendChild(mk('span', '', deltaStr));
    parent.appendChild(pill);
  }
  function fmtPctDelta(cur, base) {
    if (!base) return '0%';
    var d = Math.round((cur / base - 1) * 100);
    return (d > 0 ? '+' : '') + d + '%';
  }
  function fmtAbsDelta(cur, base, unit) {
    var d = Math.round(cur - base);
    return (d > 0 ? '+' : '') + d + (unit ? ' ' + unit : '');
  }
  function updateDeltaBadge() {
    var el = $('deltaBar');
    if (!el) return;
    clearEl(el);
    var avg = computeAverages();
    if (!avg || !ref) return;
    var D = T('delta');
    el.appendChild(mk('span', 'delta-title', D.title));
    if (S.cond === 'normal' && Math.abs(S.hr - 75) <= 2) {
      addDeltaPill(el, D.baseline, '0%', 'ok');
      return;
    }
    var bpDiff = Math.round(avg.pSys - ref.pSys);
    addDeltaPill(el, D.bp, (bpDiff > 0 ? '+' : '') + bpDiff + '/' + (Math.round(avg.pDia - ref.pDia) > 0 ? '+' : '') + Math.round(avg.pDia - ref.pDia), Math.abs(bpDiff) >= 15 ? (bpDiff < 0 ? 'down' : 'up') : '');
    var coPct = Math.round((avg.co / ref.co - 1) * 100);
    addDeltaPill(el, D.co, fmtPctDelta(avg.co, ref.co), Math.abs(coPct) >= 15 ? (coPct < 0 ? 'down' : 'up') : '');
    var svPct = Math.round((avg.fwdSv / ref.fwdSv - 1) * 100);
    addDeltaPill(el, D.sv, fmtPctDelta(avg.fwdSv, ref.fwdSv), Math.abs(svPct) >= 15 ? (svPct < 0 ? 'down' : 'up') : '');
    if (S.cond === 'as') {
      addDeltaPill(el, D.lvPeak, fmtAbsDelta(avg.lvPeak, ref.lvPeak, 'mmHg'), 'up');
    } else if (S.cond === 'mr') {
      addDeltaPill(el, D.laMean, fmtAbsDelta(avg.laMean, ref.laMean, 'mmHg'), 'up');
      addDeltaPill(el, D.regurg, Math.round(avg.regurgFrac * 100) + '%', 'down');
    } else if (S.cond === 'vsd') {
      addDeltaPill(el, D.rvPeak, fmtAbsDelta(avg.rvPeak, ref.rvPeak, 'mmHg'), 'up');
      addDeltaPill(el, D.qpQs, avg.qpQs.toFixed(2) + ':1', 'up');
    } else {
      var efDiff = Math.round((avg.ef - ref.ef) * 100);
      addDeltaPill(el, D.ef, (efDiff > 0 ? '+' : '') + efDiff + 'pp', Math.abs(efDiff) >= 8 ? (efDiff < 0 ? 'down' : 'up') : '');
    }
  }

  function updateTiming() {
    if (!sim) return;
    var Tm = T('timing'), el = $('timing');
    var h = (sim.history || []).filter(function (b) { return b.ejected && b.systole; }).slice(-(S.cond === 'af' ? 6 : 2));
    clearEl(el);
    if (!h.length || !ref) return;
    var sys = h.reduce(function (a, b) { return a + b.systole; }, 0) / h.length, dia = h.reduce(function (a, b) { return a + b.diastole; }, 0) / h.length;
    var scale = 1.25;
    function addRow(name, also, val, refv, cls) {
      var d = Math.round((val / refv - 1) * 100), big = Math.abs(d) >= 25;
      var nm = mk('span', 'name');
      setMarkup(nm, name);
      nm.appendChild(document.createTextNode(' '));
      var sm = mk('small');
      if (S.lang === 'en') sm.textContent = also; else setMarkup(sm, also);
      nm.appendChild(sm);
      el.appendChild(nm);

      var tr = mk('span', 'track');
      var fill = mk('i', 'fill ' + cls); fill.style.width = clamp(val / scale * 100, 0, 100).toFixed(1) + '%';
      var rf = mk('i', 'ref'); rf.style.left = clamp(refv / scale * 100, 0, 100).toFixed(1) + '%';
      tr.appendChild(fill); tr.appendChild(rf); el.appendChild(tr);

      el.appendChild(mk('span', 'ms', Math.round(val * 1000) + ' ' + I18N.plain('timing.ms')));
      el.appendChild(mk('span', 'delta' + (big ? ' big' : ''), (d > 0 ? '+' : '') + d + '%'));
    }
    addRow(Tm.sys, Tm.sysAlso, sys, ref.systole, 'sys');
    addRow(Tm.dia, Tm.diaAlso, dia, ref.diastole, 'dia');
    var cap = mk('span', 'cap');
    var c1 = mk('span'); setMarkup(c1, Tm.note); cap.appendChild(c1);
    cap.appendChild(document.createTextNode(' '));
    var sep = mk('span', '', '│'); sep.dir = 'ltr'; cap.appendChild(sep);
    cap.appendChild(document.createTextNode(' '));
    var c2 = mk('span'); setMarkup(c2, Tm.versus); cap.appendChild(c2);
    el.appendChild(cap);
  }

  /* ---------- Wiggers scrubber UI & interaction ---------- */
  function updateScrubUI() {
    var bar = $('scrubBar'), status = $('scrubStatus'), rng = $('scrubRange'), liveBtn = $('btnLive');
    if (!bar || !sim) return;
    var bounds = sim.timeBounds(), tMin = bounds[0], tMax = bounds[1], span = Math.max(0.01, tMax - tMin);
    if (S.scrub.active) {
      bar.classList.add('active');
      liveBtn.hidden = false;
      var rel = S.scrub.t - tMax;
      status.textContent = I18N.plain('scrub.active') + ' ' + rel.toFixed(2) + 's';
      var frac = clamp((S.scrub.t - tMin) / span, 0, 1);
      rng.value = String(Math.round(frac * 1000));
    } else {
      bar.classList.remove('active');
      liveBtn.hidden = true;
      status.textContent = I18N.plain('scrub.hint');
      rng.value = '1000';
    }
    fillRange(rng);
  }

  function scrubToTime(tTarget, keepWindow) {
    if (!sim || !charts) return;
    var bounds = sim.timeBounds(), tMin = bounds[0], tMax = bounds[1];
    var tc = clamp(tTarget, tMin, tMax);
    var idx = sim.findSampleByTime(tc);
    var snap = sim.sampleStateAt(idx);
    if (!snap) return;

    S.scrub.active = true;
    S.scrub.t = snap.t;
    S.scrub.idx = idx;
    if (!keepWindow || !S.scrub.tEnd) {
      var win = charts.win;
      S.scrub.tEnd = clamp(Math.max(snap.t + 0.12, snap.t + win * 0.45), Math.min(tMax, tMin + win), tMax);
    } else {
      if (snap.t > S.scrub.tEnd) S.scrub.tEnd = clamp(snap.t + 0.1, Math.min(tMax, tMin + charts.win), tMax);
      if (snap.t < S.scrub.tEnd - charts.win) S.scrub.tEnd = clamp(snap.t + charts.win - 0.1, Math.min(tMax, tMin + charts.win), tMax);
    }
    S.playing = false;
    S.stepping = false;
    audio.murmur(0);
    blood.seek(snap);
    applyState(0, snap);
    R.render();
    placeLabels();
    updatePhase(snap);
    updateSignal(snap);
    updateButtons();
    updateScrubUI();
    charts.draw(sim, chartStrings(), S.scrub);
  }

  function exitScrub(resumePlay) {
    if (!S.scrub.active) {
      if (resumePlay) { S.playing = true; updateButtons(); }
      return;
    }
    S.scrub.active = false;
    S.scrub.idx = -1;
    lastPhase = -1; lastChain = ''; lastChips = '';
    blood.seek(sim);
    applyState(0);
    R.render();
    placeLabels();
    updatePhase();
    updateSignal();
    if (resumePlay) S.playing = true;
    updateButtons();
    updateScrubUI();
    charts.draw(sim, chartStrings(), S.scrub);
  }

  /* ---------- interface helpers ---------- */
  function splitItems(el) {
    if (!el) return;
    var txt = el.textContent || '';
    var parts = txt.split(' · ');
    if (parts.length > 1) {
      clearEl(el);
      parts.forEach(function (x) { el.appendChild(mk('span', '', x)); });
    }
  }
  function fillRange(el) { el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100).toFixed(1) + '%'); }
  function glide(host, instant) {
    if (!host) return;
    var g = host.querySelector('.glide');
    if (!g) { g = mk('span', 'glide'); g.setAttribute('aria-hidden', 'true'); host.insertBefore(g, host.firstChild); instant = true; }
    var b = host.querySelector('button[aria-pressed="true"]');
    if (!b || !b.offsetWidth) { g.style.opacity = 0; return; }
    if (instant) host.classList.remove('glide-ready');
    g.style.opacity = 1; g.style.left = b.offsetLeft + 'px'; g.style.top = b.offsetTop + 'px';
    g.style.width = b.offsetWidth + 'px'; g.style.height = b.offsetHeight + 'px';
    if (instant) requestAnimationFrame(function () { requestAnimationFrame(function () { host.classList.add('glide-ready'); }); });
  }
  function glideAll(instant) { ['conds', 'viewSeg', 'speedSeg'].forEach(function (id) { glide($(id), instant); }); }
  function theme() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function updateTheme() {
    var dark = theme() === 'dark', lab = I18N.plain(dark ? 'themeLight' : 'themeDark');
    var bt = $('btnTheme'); clearEl(bt);
    bt.appendChild(mkIcon(dark ? 'sun' : 'moon'));
    bt.setAttribute('aria-label', lab); bt.title = lab;
  }
  function toggleTheme() {
    var t = theme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    store('oneheartbeat.v2.theme', t);
    updateTheme();
  }
  function copyPrompt() {
    var text = $('promptText').textContent, done = function () {
      $('btnCopy').classList.add('done');
      $('btnCopy').querySelector('use').setAttribute('href', '#i-check');
      $('copyText').textContent = I18N.plain('copied');
      clearTimeout(copyPrompt.t);
      copyPrompt.t = setTimeout(function () {
        $('btnCopy').classList.remove('done');
        $('btnCopy').querySelector('use').setAttribute('href', '#i-copy');
        $('copyText').textContent = I18N.plain('copy');
      }, 1800);
    };
    function fallback() {
      var r = document.createRange(); r.selectNodeContents($('promptText'));
      var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { if (document.execCommand('copy')) done(); } catch (e) { /* text stays selected */ }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  /* ---------- controls ---------- */
  function prefillBloodAndSim() {
    blood.reset(sim);
    for (var k = 0; k < 34; k++) {
      sim.advance(0.1);
      blood.update(sim, 0.1);
    }
    sim.events.length = 0;
  }

  function setCondition(c) {
    if (CONDS.indexOf(c) < 0) return;
    S.cond = c;
    S.scrub.active = false;
    sim.setHR(S.hr); sim.setCondition(c, 16);
    prefillBloodAndSim();
    var b = $('conds').querySelectorAll('button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].dataset.c === c));
    glide($('conds'));
    lastPhase = -1; lastChain = ''; lastChips = '';
    updateRateLabel(); updateCondCard(); updateVitals(); updateDeltaBadge(); updateTiming(); updateScrubUI();
  }
  function setView(v) {
    S.view = v; $('cutWrap').hidden = v !== 'cut';
    var b = $('viewSeg').querySelectorAll('button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].dataset.v === v));
    glide($('viewSeg'));
  }
  function toggleLayer(k) {
    S[k] = !S[k];
    if (k === 'blood' && S.blood && S.view === 'whole') setView('ghost');
    setView(S.view);
    var b = $('layerSeg').querySelectorAll('button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(!!S[b[i].dataset.l]));
  }
  function setSpeed(v) {
    S.speed = v; var b = $('speedSeg').querySelectorAll('button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(+b[i].dataset.s === v));
    glide($('speedSeg'));
  }
  function togglePlay() {
    if (S.scrub.active) { exitScrub(true); return; }
    if (S.stepping) { S.stepping = false; S.playing = false; } else S.playing = !S.playing;
    updateButtons();
  }
  function stepPhase() {
    if (S.scrub.active) exitScrub(false);
    S.stepping = true; S.playing = true; S.stepFrom = sim.phase; updateButtons();
  }
  function toggleSound() { if (S.sound) { audio.disable(); S.sound = false; } else S.sound = audio.enable(); updateButtons(); }
  function cutFromSlider() { fillRange($('cutZ')); R.view.cutZ = 3.4 - (+$('cutZ').value / 100) * 6.3; }

  function bindUI() {
    $('conds').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setCondition(b.dataset.c); });
    $('viewSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setView(b.dataset.v); });
    $('layerSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toggleLayer(b.dataset.l); });
    $('speedSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setSpeed(+b.dataset.s); });
    $('btnPlay').addEventListener('click', togglePlay);
    $('btnStep').addEventListener('click', stepPhase);
    $('btnSound').addEventListener('click', toggleSound);
    $('btnLive').addEventListener('click', function () { exitScrub(true); });
    $('btnLang').addEventListener('click', function () {
      var idx = (LANGS.indexOf(S.lang) + 1) % LANGS.length;
      S.lang = LANGS[idx];
      store('oneheartbeat.v2.lang', S.lang);
      applyLang();
      setView(S.view);
    });
    $('btnSimplify').addEventListener('click', function () { $('dlg').showModal(); });
    $('btnPrompt').addEventListener('click', function () { $('dlgPrompt').showModal(); });
    $('promptClose').addEventListener('click', function () { $('dlgPrompt').close(); });
    $('dlgPrompt').addEventListener('click', function (e) { if (e.target === $('dlgPrompt')) $('dlgPrompt').close(); });
    $('btnCopy').addEventListener('click', copyPrompt);
    $('btnTheme').addEventListener('click', toggleTheme);
    if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateTheme); } catch (e) { /* old Safari */ } }
    window.addEventListener('resize', function () { glideAll(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { glideAll(true); });
    $('dlgClose').addEventListener('click', function () { $('dlg').close(); });
    $('dlg').addEventListener('click', function (e) { if (e.target === $('dlg')) $('dlg').close(); });
    $('infoClose').addEventListener('click', function () { select(0); });
    $('rate').addEventListener('input', function () { S.hr = clamp(+this.value, 40, 180); sim.setHR(S.hr); updateRateLabel(); });
    $('cutZ').addEventListener('input', cutFromSlider);

    // Wiggers chart interactive pointer scrubbing + range slider
    var chartCv = $('chart'), scrubbingDrag = false;
    function scrubFromClientX(cx) {
      var t = charts.timeAtX(cx);
      if (t !== null) scrubToTime(t, true);
    }
    chartCv.addEventListener('pointerdown', function (e) {
      chartCv.setPointerCapture(e.pointerId);
      scrubbingDrag = true;
      if (!S.scrub.active) S.scrub.tEnd = sim.t;
      scrubFromClientX(e.clientX);
    });
    chartCv.addEventListener('pointermove', function (e) {
      if (!scrubbingDrag) return;
      scrubFromClientX(e.clientX);
    });
    function endChartDrag(e) {
      if (!scrubbingDrag) return;
      scrubbingDrag = false;
      try { chartCv.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    chartCv.addEventListener('pointerup', endChartDrag);
    chartCv.addEventListener('pointercancel', endChartDrag);
    chartCv.addEventListener('dblclick', function () { exitScrub(true); });

    $('scrubRange').addEventListener('input', function () {
      var bounds = sim.timeBounds(), frac = clamp(+this.value / 1000, 0, 1);
      var t = bounds[0] + frac * (bounds[1] - bounds[0]);
      scrubToTime(t, false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT' || $('dlg').open || $('dlgPrompt').open) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.code === 'ArrowRight') { e.preventDefault(); stepPhase(); }
      else if (e.key >= '1' && e.key <= '6') setCondition(CONDS[+e.key - 1]);
    });

    // visibilitychange: pause ODE/rAF and suspend Web Audio cleanly when hidden
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        isHidden = true;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        audio.suspend();
      } else {
        isHidden = false;
        lastT = 0;
        audio.resume();
        if (!rafId) rafId = requestAnimationFrame(function (t) { lastT = t; frame(t); });
      }
    });

    // camera and picking
    var cv = $('gl'), pts = {}, moved = 0, lastPinch = 0, lastHover = 0;
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; moved = 0; cv.classList.add('dragging');
      $('hint').classList.add('gone');
    });
    cv.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId], ids = Object.keys(pts);
      if (!p) {
        var now = performance.now();
        if (now - lastHover > 90) { lastHover = now; var r = cv.getBoundingClientRect(); var id = R.pickAt(e.clientX - r.left, e.clientY - r.top); R.hover = id || -1; cv.classList.toggle('pointing', !!id); }
        return;
      }
      var dx = e.clientX - p[0], dy = e.clientY - p[1];
      moved += Math.abs(dx) + Math.abs(dy);
      if (ids.length === 2) {
        pts[e.pointerId] = [e.clientX, e.clientY];
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (lastPinch) R.zoom(lastPinch / d);
        lastPinch = d; return;
      }
      if (e.shiftKey || e.buttons === 2) R.pan(dx, dy); else R.orbit(dx, -dy * -1);
      pts[e.pointerId] = [e.clientX, e.clientY];
    });
    function up(e) {
      if (pts[e.pointerId] && moved < 5) { var r = cv.getBoundingClientRect(); select(R.pickAt(e.clientX - r.left, e.clientY - r.top)); }
      delete pts[e.pointerId]; lastPinch = 0; cv.classList.remove('dragging');
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); R.zoom(Math.exp(e.deltaY * 0.0012)); $('hint').classList.add('gone'); }, { passive: false });
    cv.addEventListener('dblclick', function () { R.resetView(); });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  /* ---------- main loop ---------- */
  function frame(now) {
    rafId = 0;
    if (isHidden) return;
    var rawMs = lastT ? (now - lastT) : 16.7;
    var dt = Math.min(0.05, rawMs / 1000 || 0);
    lastT = now;

    // adaptive DPR quality scaling under heavy load
    if (rawMs > 0 && rawMs < 250) {
      frameMsEma = frameMsEma * 0.92 + rawMs * 0.08;
      if (frameMsEma > 45) R.setQualityScale(0.65);
      else if (frameMsEma > 34) R.setQualityScale(0.78);
      else if (frameMsEma < 22) R.setQualityScale(1.0);
    }

    if (S.scrub.active) {
      audio.murmur(0);
      $('beatDot').classList.remove('on');
      R.render();
      placeLabels();
      charts.draw(sim, chartStrings(), S.scrub);
      rafId = requestAnimationFrame(frame);
      return;
    }

    var elapsed = 0;
    if (S.playing) {
      if (S.stepping) {
        elapsed = sim.advanceToNextPhase(dt * Math.min(S.speed, 0.5));
        if (sim.phase !== S.stepFrom) { S.stepping = false; S.playing = false; updateButtons(); }
      } else elapsed = sim.advance(dt * S.speed);
    }
    var ev = sim.events;
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.type === 'MC' || e.type === 'TC' || e.type === 'PC') audio.valve(e.type, e.v, e.t);
      else if (e.type === 'AC') audio.valve('AC', S.cond === 'as' ? 0.35 : 1, e.t);
      else if (e.type === 'BEAT') { updateVitals(); updateDeltaBadge(); updateTiming(); }
      else if (e.type === 'QRS') beatFlash = now;
    }
    ev.length = 0;

    var murmurLvl = 0;
    if (S.playing) {
      if (S.cond === 'as') murmurLvl = Math.pow(clamp(sim.q.av / 260, 0, 1), 1.3);
      else if (S.cond === 'mr') murmurLvl = Math.pow(clamp(-(sim.q.mv || 0) / 140, 0, 1), 1.1);
      else if (S.cond === 'vsd') murmurLvl = Math.pow(clamp(Math.abs(sim.q.vsd || 0) / 130, 0, 1), 1.1);
    }
    audio.murmur(murmurLvl, S.cond);
    $('beatDot').classList.toggle('on', now - beatFlash < 110);

    blood.update(sim, elapsed);
    applyState(dt);
    R.render();
    placeLabels();
    updatePhase(); updateSignal();
    charts.draw(sim, chartStrings(), S.scrub);
    rafId = requestAnimationFrame(frame);
  }

  var csCache = null, csKey = '';
  function chartStrings() {
    var key = S.lang + S.cond;
    if (key === csKey) return csCache;
    var c = T('chart'), L = {};
    for (var k in c) L[k] = I18N.strip(c[k], true);
    L.s1 = 'S1'; L.s2 = 'S2'; L.rtl = I18N.rtl();
    L.stenosis = S.cond === 'as';
    L.mr = S.cond === 'mr';
    L.vsd = S.cond === 'vsd';
    L.holosystolic = S.cond === 'mr' || S.cond === 'vsd';
    L.font = I18N.rtl()
      ? '"Alyamama", system-ui, -apple-system, "Geeza Pro", sans-serif'
      : '"Geist", "PingFang SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    csKey = key; csCache = L; return L;
  }

  /* ---------- start ---------- */
  function start(g) {
    geo = g;
    R = new HeartRenderer($('gl'), geo, {
      keepBuffer: Q.get('test') === '1',
      onContextLost: function () {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      },
      onContextRestored: function () {
        applyState(0, S.scrub.active ? sim.sampleStateAt(S.scrub.idx) : sim);
        R.render();
        if (!isHidden && !rafId) rafId = requestAnimationFrame(function (t) { lastT = t; frame(t); });
      }
    });
    sim = new HeartSim({ condition: 'normal', hr: 75 });
    sim.warmup(16); sim.advance(3.4);
    var mRef = sim.metrics;
    ref = {
      systole: mRef.systole, diastole: mRef.diastole,
      pSys: mRef.pSys, pDia: mRef.pDia,
      sv: mRef.sv, forwardSv: mRef.forwardSv || mRef.sv,
      ef: mRef.ef, co: (mRef.forwardSv || mRef.sv) * mRef.rate / 1000,
      lvPeak: mRef.lvPeak, rvPeak: mRef.rvPeak || 28, laMean: mRef.laMean, qpQs: 1
    };

    sim = new HeartSim({ condition: S.cond, hr: S.hr });
    sim.warmup(16);
    blood = new Blood(geo, R);
    prefillBloodAndSim();
    charts = new Charts($('chart'));
    bindUI(); applyLang(); setView(S.view); cutFromSlider(); setSpeed(S.speed);
    if (Q.get('sel')) select(+Q.get('sel'));
    $('loading').classList.add('done');
    setTimeout(function () { $('hint').classList.add('gone'); }, 12000);
    window.HB = {
      renderNow: function () {
        var st = S.scrub.active ? sim.sampleStateAt(S.scrub.idx) : sim;
        if (S.scrub.active) blood.seek(st); else blood.update(sim, 0);
        applyState(0, st); R.render(); placeLabels(); updatePhase(st); updateSignal(st);
        charts.draw(sim, chartStrings(), S.scrub);
      },
      updateButtons: updateButtons, sim: function () { return sim; }, R: R, S: S,
      blood: blood, audio: audio, charts: charts, geo: geo,
      setCondition: setCondition, setView: setView, select: select, stepPhase: stepPhase, toggleLayer: toggleLayer,
      scrubToTime: scrubToTime, exitScrub: exitScrub,
      dispose: function () { if (rafId) cancelAnimationFrame(rafId); audio.suspend(); R.dispose(); },
      ref: ref
    };
    rafId = requestAnimationFrame(function (t) { lastT = t; frame(t); });
  }

  I18N.setLang(S.lang);
  document.documentElement.lang = S.lang; document.documentElement.dir = I18N.rtl() ? 'rtl' : 'ltr';
  var pre = document.querySelectorAll('[data-t]');
  for (var i = 0; i < pre.length; i++) setPath(pre[i], pre[i].getAttribute('data-t'));
  setTimeout(function () {
    try {
      HeartGeo.build(function (p) { $('loadBar').style.width = Math.round(p * 100) + '%'; }, start);
    } catch (err) { document.querySelector('.load-box p').textContent = String(err && err.message || err); }
  }, 30);
})();
