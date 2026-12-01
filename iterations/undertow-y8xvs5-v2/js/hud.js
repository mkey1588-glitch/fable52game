/* Undertow V3 — Zero-innerHTML HUD, responsive mobile layout, Settings, History, & Radar. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const fmtTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function mk(tag, props, children) {
    const el = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v === undefined || v === null) continue;
        if (k === 'cls') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'data') {
          for (const dk in v) el.dataset[dk] = v[dk];
        } else if (k === 'aria') {
          for (const ak in v) el.setAttribute('aria-' + ak, v[ak]);
        } else el[k] = v;
      }
    }
    if (children) {
      for (const ch of children) {
        if (ch == null) continue;
        el.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      }
    }
    return el;
  }

  function createHUD(ctx) {
    const { S, CH, I18N, VESSELS, RATING, UTDaily, UTSettings, W, SEA, clamp, camera, corners, tow, tug, ferry, ferryObj, boxes, chains, gates, snd } = ctx;
    const ui = document.getElementById('ui');
    ui.replaceChildren();
    const isTouch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    const showEl = (el, on) => el.classList.toggle('ut-hide', !on);

    /* ---------- Top-right Language & Settings bar */
    const langBtns = {};
    const btnOpenSettingsTop = mk('button', { type: 'button', cls: 'ut-set-btn', id: 'ut-set-top', text: '⚙', data: { a: 'settings' } });
    const langBar = mk('div', { cls: 'ut-lang-bar', id: 'ut-lang-bar' }, [
      langBtns.en = mk('button', { type: 'button', text: 'EN', data: { lang: 'en' } }),
      langBtns.zh = mk('button', { type: 'button', text: '中文', data: { lang: 'zh' } }),
      langBtns.bi = mk('button', { type: 'button', text: '双语', data: { lang: 'bi' } }),
      btnOpenSettingsTop
    ]);

    /* ---------- HUD elements */
    const hullBarFill = mk('b', { id: 'ut-hull' });
    const hullBarWrap = mk('i', { cls: 'ut-bar' }, [hullBarFill]);
    const hullLbl = mk('span', { id: 'ut-lbl-hull' });

    const heatBarFill = mk('b', { id: 'ut-heat' });
    const heatBarWrap = mk('i', { cls: 'ut-bar ut-heat' }, [heatBarFill]);
    const heatLbl = mk('span', { id: 'ut-lbl-heat' });

    const knVal = mk('b', { id: 'ut-kn', text: '0.0' });
    const knLbl = mk('span', { id: 'ut-lbl-kn' });
    const telvEl = mk('i', { id: 'ut-telv' });

    const tensionFill = mk('b', { id: 'ut-tension' });
    const tensionLim = mk('em', { id: 'ut-lim' });
    const tensionWrap = mk('i', { cls: 'ut-bar' }, [tensionFill, tensionLim]);
    const lineLbl = mk('span', { id: 'ut-lbl-line' });
    const towWarnEl = mk('strong', { cls: 'ut-tow-warn ut-hide', id: 'ut-tow-warn' });
    const towBox = mk('div', { cls: 'ut-tow ut-hide', id: 'ut-tow' }, [lineLbl, tensionWrap, towWarnEl]);

    const eventTitleEl = mk('div', { cls: 'ut-ev-t', id: 'ut-ev-t' });
    const eventSubEl = mk('div', { cls: 'ut-ev-s', id: 'ut-ev-s' });
    const eventFillEl = mk('i', { id: 'ut-ev-fill' });
    const eventBannerEl = mk('div', { cls: 'ut-event-banner ut-hide', id: 'ut-event-banner' }, [
      eventTitleEl, eventSubEl, mk('div', { cls: 'ut-ev-bar' }, [eventFillEl])
    ]);

    const fogVeilEl = mk('div', { cls: 'ut-fog-veil', id: 'ut-fog-veil' });

    const chEl = mk('div', { cls: 'ut-ch', id: 'ut-ch' });
    const otEl = mk('div', { cls: 'ut-ot', id: 'ut-ot' });
    const osEl = mk('div', { cls: 'ut-os', id: 'ut-os' });
    const timerEl = mk('div', { cls: 'ut-timer ut-hide', id: 'ut-timer' });
    const radarC = mk('canvas', { id: 'ut-radar', width: 200, height: 200 });
    const promptEl = mk('div', { cls: 'ut-prompt ut-hide', id: 'ut-prompt' });
    const marksEl = mk('div', { id: 'ut-marks' });
    const whoEl = mk('div', { cls: 'ut-who', id: 'ut-who' });
    const sayEl = mk('div', { cls: 'ut-say', id: 'ut-say' });
    const saySubEl = mk('div', { cls: 'ut-say-sub ut-hide', id: 'ut-say-sub' });
    const radioEl = mk('div', { cls: 'ut-radio', id: 'ut-radio' }, [whoEl, sayEl, saySubEl]);
    const flashEl = mk('div', { cls: 'ut-flash', id: 'ut-flash' });
    const cnEl = mk('div', { cls: 'ut-cn', id: 'ut-cn' });
    const ctEl = mk('div', { cls: 'ut-ct', id: 'ut-ct' });
    const cardEl = mk('div', { cls: 'ut-card', id: 'ut-card' }, [cnEl, ctEl]);

    const hudEl = mk('div', { id: 'ut-hud', cls: 'ut-hide' }, [
      fogVeilEl,
      mk('div', { cls: 'ut-obj' }, [chEl, otEl, osEl]),
      timerEl,
      eventBannerEl,
      mk('div', { cls: 'ut-gauges' }, [
        mk('div', { cls: 'ut-g' }, [hullLbl, hullBarWrap]),
        mk('div', { cls: 'ut-g' }, [heatLbl, heatBarWrap]),
        mk('div', { cls: 'ut-kn' }, [knVal, knLbl]),
        mk('div', { cls: 'ut-tel', id: 'ut-tel' }, [telvEl])
      ]),
      towBox,
      radarC,
      promptEl,
      marksEl,
      radioEl,
      flashEl,
      cardEl
    ]);

    /* ---------- Touch Controls (explicit mobile pause + 2x2 action grid) */
    const knobEl = mk('i', { id: 'ut-knob' });
    const stickEl = mk('div', { cls: 'ut-stick', id: 'ut-stick' }, [knobEl]);
    const touchHookBtn = mk('button', { type: 'button', cls: 'ut-tb', data: { k: 'hook' } });
    const touchBoostBtn = mk('button', { type: 'button', cls: 'ut-tb', data: { k: 'boost' } });
    const touchHornBtn = mk('button', { type: 'button', cls: 'ut-tb', data: { k: 'horn' } });
    const touchWaterBtn = mk('button', { type: 'button', cls: 'ut-tb ut-hide', data: { k: 'water' } });
    const touchPauseBtn = mk('button', { type: 'button', cls: 'ut-tb-pause', id: 'ut-touch-pause', text: '❚❚', data: { a: 'pause' }, aria: { label: 'Pause' } });
    const touchPadEl = mk('div', { cls: 'ut-tpad' }, [touchHornBtn, touchWaterBtn, touchHookBtn, touchBoostBtn]);
    const touchEl = mk('div', { id: 'ut-touch', cls: 'ut-hide' }, [
      stickEl, touchPadEl, touchPauseBtn
    ]);

    /* ---------- Title Screen */
    const bestEl = mk('small', { id: 'ut-best' });
    const dailyTagEl = mk('small', { id: 'ut-daily-tag' });
    const btnBegin = mk('button', { type: 'button', cls: 'ut-primary', data: { a: 'story' } });
    const btnChapters = mk('button', { type: 'button', data: { a: 'chapters' } });
    const btnShift = mk('button', { type: 'button', data: { a: 'shift' } });
    const btnDaily = mk('button', { type: 'button', data: { a: 'daily' } });
    const btnHistory = mk('button', { type: 'button', data: { a: 'history' } });
    const btnTitleSettings = mk('button', { type: 'button', data: { a: 'settings' } });

    const chaptersEl = mk('div', { cls: 'ut-chapters ut-hide', id: 'ut-chapters' });
    const historyTitleEl = mk('div', { cls: 'ut-hist-t', id: 'ut-hist-t' });
    const historyListEl = mk('div', { cls: 'ut-hist-list', id: 'ut-hist-list' });
    const historyEl = mk('div', { cls: 'ut-history ut-hide', id: 'ut-history' }, [historyTitleEl, historyListEl]);

    const vesselLabelEl = mk('div', { cls: 'ut-vhead', id: 'ut-vhead' });
    const vesselGridEl = mk('div', { cls: 'ut-vessels', id: 'ut-vessels' });
    const vesselCards = {};
    for (const id of VESSELS.LIST) {
      const v = VESSELS.get(id);
      const nameEl = mk('div', { cls: 'ut-vname' });
      const clsEl = mk('div', { cls: 'ut-vcls' });
      const descEl = mk('div', { cls: 'ut-vdesc' });
      const tagEl = mk('div', { cls: 'ut-vtag' });
      const lblT = mk('span'), lblA = mk('span'), lblC = mk('span');
      const barT = mk('i'), barA = mk('i'), barC = mk('i');
      barT.style.width = v.bars.torque + '%';
      barA.style.width = v.bars.agility + '%';
      barC.style.width = v.bars.towCap + '%';
      const cardBtn = mk('button', {
        type: 'button',
        cls: 'ut-vcard',
        data: { vessel: id },
        aria: { pressed: id === ctx.getVessel().id ? 'true' : 'false' }
      }, [
        mk('div', { cls: 'ut-vtop' }, [nameEl, clsEl]),
        descEl,
        tagEl,
        mk('div', { cls: 'ut-vstats' }, [
          mk('div', { cls: 'ut-vstat' }, [lblT, mk('b', null, [barT])]),
          mk('div', { cls: 'ut-vstat' }, [lblA, mk('b', null, [barA])]),
          mk('div', { cls: 'ut-vstat' }, [lblC, mk('b', null, [barC])])
        ])
      ]);
      vesselCards[id] = { btn: cardBtn, nameEl, clsEl, descEl, tagEl, lblT, lblA, lblC };
      vesselGridEl.appendChild(cardBtn);
    }

    const keysListEl = mk('dl', { cls: 'ut-keys', id: 'ut-keys' });
    const titleEl = mk('div', { cls: 'ut-screen', id: 'ut-title' }, [
      mk('div', { cls: 'ut-mark', text: 'UNDERTOW' }),
      mk('div', { cls: 'ut-title-body' }, [
        mk('div', { cls: 'ut-title-col' }, [
          mk('div', { cls: 'ut-menu' }, [
            btnBegin, btnChapters, btnShift, btnDaily,
            mk('div', { cls: 'ut-menu-row' }, [btnHistory, btnTitleSettings])
          ]),
          chaptersEl,
          historyEl
        ]),
        mk('div', { cls: 'ut-vessel-wrap' }, [vesselLabelEl, vesselGridEl])
      ]),
      keysListEl
    ]);

    /* ---------- Pause screen */
    const pauseTitleEl = mk('div', { cls: 'ut-mark ut-sm', id: 'ut-pauset' });
    const autoPauseNoteEl = mk('div', { cls: 'ut-auto-pause ut-hide', id: 'ut-autopause' });
    const btnResume = mk('button', { type: 'button', cls: 'ut-primary', data: { a: 'resume' } });
    const btnPauseSettings = mk('button', { type: 'button', data: { a: 'settings' } });
    const btnPauseRetry = mk('button', { type: 'button', data: { a: 'retry' } });
    const btnPauseTitle = mk('button', { type: 'button', data: { a: 'title' } });
    const pauseEl = mk('div', { cls: 'ut-screen ut-hide', id: 'ut-pause' }, [
      pauseTitleEl,
      autoPauseNoteEl,
      mk('div', { cls: 'ut-menu' }, [btnResume, btnPauseSettings, btnPauseRetry, btnPauseTitle])
    ]);

    /* ---------- Chapter Clear screen */
    const chClearTitleEl = mk('div', { cls: 'ut-mark ut-sm', id: 'ut-cleart' });
    const chClearSubEl = mk('div', { cls: 'ut-why', id: 'ut-clearsub' });
    const chClearBadgeEl = mk('div', { cls: 'ut-grade', id: 'ut-clear-grade' });
    const chClearStatsEl = mk('div', { cls: 'ut-stats', id: 'ut-clear-stats' });
    const btnNextCh = mk('button', { type: 'button', cls: 'ut-primary', data: { a: 'nextch' } });
    const btnDawnNext = mk('button', { type: 'button', cls: 'ut-primary ut-hide', data: { a: 'dawn' } });
    const btnClearReplay = mk('button', { type: 'button', data: { a: 'retry' } });
    const btnClearTitle = mk('button', { type: 'button', data: { a: 'title' } });
    const chClearEl = mk('div', { cls: 'ut-screen ut-hide', id: 'ut-ch-clear' }, [
      chClearTitleEl,
      chClearSubEl,
      mk('div', { cls: 'ut-debrief-row' }, [chClearBadgeEl, chClearStatsEl]),
      mk('div', { cls: 'ut-menu' }, [btnNextCh, btnDawnNext, btnClearReplay, btnClearTitle])
    ]);

    /* ---------- Fail / Shift Over screen */
    const failTitleEl = mk('div', { cls: 'ut-mark ut-sm ut-red', id: 'ut-failt' });
    const failWhyEl = mk('div', { cls: 'ut-why', id: 'ut-why' });
    const failGradeEl = mk('div', { cls: 'ut-grade ut-hide', id: 'ut-fail-grade' });
    const failStatsEl = mk('div', { cls: 'ut-stats ut-hide', id: 'ut-fail-stats' });
    const btnFailRetry = mk('button', { type: 'button', cls: 'ut-primary', data: { a: 'retry' } });
    const btnFailTitle = mk('button', { type: 'button', data: { a: 'title' } });
    const failEl = mk('div', { cls: 'ut-screen ut-hide', id: 'ut-fail' }, [
      failTitleEl,
      failWhyEl,
      mk('div', { cls: 'ut-debrief-row' }, [failGradeEl, failStatsEl]),
      mk('div', { cls: 'ut-menu' }, [btnFailRetry, btnFailTitle])
    ]);

    /* ---------- End (Dawn) screen */
    const endTitleEl = mk('div', { cls: 'ut-mark ut-sm', id: 'ut-endt' });
    const endGradeEl = mk('div', { cls: 'ut-grade', id: 'ut-end-grade' });
    const endStatsEl = mk('div', { cls: 'ut-stats', id: 'ut-stats' });
    const btnEndShift = mk('button', { type: 'button', cls: 'ut-primary', data: { a: 'shift' } });
    const btnEndTitle = mk('button', { type: 'button', data: { a: 'title' } });
    const endEl = mk('div', { cls: 'ut-screen ut-hide', id: 'ut-end' }, [
      endTitleEl,
      mk('div', { cls: 'ut-debrief-row' }, [endGradeEl, endStatsEl]),
      mk('div', { cls: 'ut-menu' }, [btnEndShift, btnEndTitle])
    ]);

    /* ---------- Settings Modal */
    const setHeadingEl = mk('div', { cls: 'ut-set-h', id: 'ut-set-h' });
    const setLblMaster = mk('label', { htmlFor: 'ut-s-master' });
    const setOutMaster = mk('output');
    const setSlMaster = mk('input', { id: 'ut-s-master', type: 'range', min: '0', max: '100', step: '5' });
    const setLblEngine = mk('label', { htmlFor: 'ut-s-engine' });
    const setOutEngine = mk('output');
    const setSlEngine = mk('input', { id: 'ut-s-engine', type: 'range', min: '0', max: '100', step: '5' });
    const setLblRadio = mk('label', { htmlFor: 'ut-s-radio' });
    const setOutRadio = mk('output');
    const setSlRadio = mk('input', { id: 'ut-s-radio', type: 'range', min: '0', max: '100', step: '5' });
    const setLblQual = mk('label');
    const qBtns = {
      low: mk('button', { type: 'button', data: { q: 'low' } }),
      medium: mk('button', { type: 'button', data: { q: 'medium' } }),
      high: mk('button', { type: 'button', data: { q: 'high' } })
    };
    const btnCloseSettings = mk('button', { type: 'button', cls: 'ut-primary', data: { a: 'closeset' } });

    const settingsModalEl = mk('div', { cls: 'ut-modal ut-hide', id: 'ut-settings' }, [
      mk('div', { cls: 'ut-modal-card' }, [
        setHeadingEl,
        mk('div', { cls: 'ut-set-row' }, [setLblMaster, mk('div', { cls: 'ut-set-sl' }, [setSlMaster, setOutMaster])]),
        mk('div', { cls: 'ut-set-row' }, [setLblEngine, mk('div', { cls: 'ut-set-sl' }, [setSlEngine, setOutEngine])]),
        mk('div', { cls: 'ut-set-row' }, [setLblRadio, mk('div', { cls: 'ut-set-sl' }, [setSlRadio, setOutRadio])]),
        mk('div', { cls: 'ut-set-row' }, [setLblQual, mk('div', { cls: 'ut-set-seg' }, [qBtns.low, qBtns.medium, qBtns.high])]),
        btnCloseSettings
      ])
    ]);

    ui.append(hudEl, touchEl, titleEl, pauseEl, chClearEl, failEl, endEl, settingsModalEl, langBar);

    const DOM = {
      hull: hullBarFill, hullBar: hullBarWrap, heat: heatBarFill, heatBar: heatBarWrap,
      kn: knVal, telv: telvEl, tow: towBox, tension: tensionFill, tensionBar: tensionWrap,
      towWarn: towWarnEl, lim: tensionLim, prompt: promptEl, timer: timerEl,
      ch: chEl, ot: otEl, os: osEl, marks: marksEl, radio: radioEl, who: whoEl,
      say: sayEl, saySub: saySubEl, flash: flashEl, card: cardEl, cn: cnEl, ct: ctEl,
      eventBanner: eventBannerEl, eventTitle: eventTitleEl, eventSub: eventSubEl, eventFill: eventFillEl,
      fogVeil: fogVeilEl, stick: stickEl, knob: knobEl,
      touchWaterBtn, touchEl, hudEl, titleEl, pauseEl, chClearEl, failEl, endEl,
      autoPauseNoteEl, chaptersEl, historyEl, settingsModalEl
    };
    const rctx = radarC.getContext('2d');

    const hudCache = {
      hullPct: -1, hullLow: null, heatPct: -1, heatLow: null,
      knText: '', telY: -999, towVisible: null, tensPct: -1,
      tensLow: null, tensCrit: null, prompt: '', promptVis: null,
      timerText: '', timerUrgent: null, timerVis: null,
      evVis: null, evTitle: '', evSub: '', evPct: -1,
      fogOp: -1, chText: '', otText: '', osText: ''
    };
    DOM.lim.style.left = (1 / 1.3 * 100).toFixed(2) + '%';

    function syncSettingsUI() {
      const st = ctx.getSettings();
      setSlMaster.value = String(Math.round(st.masterVol * 100));
      setOutMaster.textContent = setSlMaster.value + '%';
      setSlEngine.value = String(Math.round(st.engineVol * 100));
      setOutEngine.textContent = setSlEngine.value + '%';
      setSlRadio.value = String(Math.round(st.radioVol * 100));
      setOutRadio.textContent = setSlRadio.value + '%';
      for (const k in qBtns) qBtns[k].setAttribute('aria-pressed', k === st.quality ? 'true' : 'false');
    }

    setSlMaster.addEventListener('input', () => {
      const st = ctx.getSettings(); st.masterVol = +setSlMaster.value / 100;
      ctx.applySettings(st); syncSettingsUI();
    });
    setSlEngine.addEventListener('input', () => {
      const st = ctx.getSettings(); st.engineVol = +setSlEngine.value / 100;
      ctx.applySettings(st); syncSettingsUI();
    });
    setSlRadio.addEventListener('input', () => {
      const st = ctx.getSettings(); st.radioVol = +setSlRadio.value / 100;
      ctx.applySettings(st); syncSettingsUI();
    });

    function setGradeBadge(el, grade, caption, placeholder) {
      el.replaceChildren();
      el.className = 'ut-grade grade-' + (grade || 'B');
      el.append(
        mk('span', { cls: 'ut-g-lbl', text: caption || I18N.t('rating') }),
        mk('b', { cls: 'ut-g-val', text: grade || placeholder || '—' })
      );
    }

    function renderStatList(container, items) {
      container.replaceChildren();
      for (const [val, lbl] of items) {
        const s = String(val);
        const isLongText = isNaN(Number(s)) && s.length > 6;
        container.appendChild(mk('div', null, [
          mk('b', { cls: isLongText ? 'ut-stat-sm' : '', text: s }),
          mk('span', { text: lbl })
        ]));
      }
    }

    function refreshObjective() {
      const ot = S.objectiveKey ? I18N.t(S.objectiveKey, S.objectiveParams) : '';
      const os = S.subKey ? I18N.t(S.subKey, S.subParams) : '';
      if (ot !== hudCache.otText) { hudCache.otText = ot; DOM.ot.textContent = ot; }
      if (os !== hudCache.osText) { hudCache.osText = os; DOM.os.textContent = os; }
    }
    function setObjective(key, params, subKey, subParams) {
      S.objectiveKey = key || ''; S.objectiveParams = params || null;
      S.subKey = subKey || ''; S.subParams = subParams || null;
      refreshObjective();
    }
    function setChapterLabel(text) {
      if (text !== hudCache.chText) { hudCache.chText = text; DOM.ch.textContent = text; }
    }

    function refreshBest() {
      const sr = RATING.getShift();
      const bestBoxes = Math.max(S.best, sr ? sr.bestScore : 0);
      const bestGrade = sr ? sr.bestGrade : '';
      bestEl.textContent = bestBoxes
        ? (bestGrade ? I18N.t('bestShift', { n: bestBoxes, g: bestGrade }) : I18N.t('bestTag', { n: bestBoxes }))
        : '';
      dailyTagEl.textContent = I18N.t('dailyTag', { d: UTDaily.todayKey() });
    }

    function buildChapterList() {
      chaptersEl.replaceChildren();
      CH.forEach((c, i) => {
        const rec = RATING.getChapter(c.id);
        const btn = mk('button', {
          type: 'button',
          disabled: i > S.reached,
          data: { ch: String(i) }
        });
        btn.appendChild(mk('span', { text: c.name + '  ' + I18N.chapterTitle(c.id) }));
        if (rec) {
          btn.appendChild(mk('small', {
            cls: 'ut-ch-badge grade-' + rec.grade,
            text: rec.grade + ' · ' + I18N.fmtSec(rec.time)
          }));
        }
        chaptersEl.appendChild(btn);
      });
    }

    function buildHistoryList() {
      const list = RATING.getHistory();
      historyTitleEl.textContent = I18N.t('histTitle');
      historyListEl.replaceChildren();
      if (!list.length) {
        historyListEl.appendChild(mk('div', { cls: 'ut-hist-empty', text: I18N.t('histEmpty') }));
        return;
      }
      const uiL = I18N.uiLang();
      list.forEach((r, idx) => {
        const vName = VESSELS.get(r.vessel).name[uiL];
        const rowTxt = I18N.t('histRow', {
          idx: idx + 1, boxes: r.boxesSaved, score: r.score, grade: r.grade, vessel: vName
        }) + (r.daily ? ' ★' : '');
        historyListEl.appendChild(mk('div', { cls: 'ut-hist-row grade-' + r.grade, text: rowTxt }));
      });
    }

    function refreshKeysLegend() {
      const isAegis = ctx.getVessel().id === 'aegis';
      const pairs = [
        ['W S', 'keyThrottle'], ['A D', 'keyRudder'], ['Shift', 'keyBoost'],
        [isAegis ? 'F' : 'E', 'keyHook'],
        ...(isAegis ? [['Q E', 'keyStrafe'], ['R', 'keyCannon']] : []),
        ['H', 'keyHorn'], ['L', 'keyLang'],
        [I18N.t('keyLook'), 'keyLookDesc'], ['Esc', 'keyPause']
      ];
      keysListEl.replaceChildren();
      for (const [k, tKey] of pairs) {
        keysListEl.append(mk('dt', { text: k }), mk('dd', { text: I18N.t(tKey) }));
      }
    }

    /* Radio queue + proportional length mapping on live language switch */
    const radioQ = [];
    let radioCur = null, radioT = 0, radioShown = 0;

    function refreshCurrentRadioText() {
      if (!radioCur) return;
      DOM.who.textContent = I18N.speaker(radioCur.whoKey);
      const r = I18N.radio(radioCur.entry);
      const oldLen = radioCur.primaryLen || r.primary.length || 1;
      const newLen = r.primary.length;
      if (radioShown >= oldLen) {
        radioShown = newLen;
        radioT = Math.max(radioT, newLen / 60);
      } else {
        const ratio = clamp(radioShown / oldLen, 0, 1);
        radioShown = Math.max(1, Math.round(ratio * newLen));
        radioT = radioShown / 60;
      }
      radioCur.primaryLen = newLen;
      DOM.say.textContent = r.primary.slice(0, radioShown);
      if (r.secondary) {
        DOM.saySub.textContent = r.secondary;
        showEl(DOM.saySub, true);
      } else {
        DOM.saySub.textContent = '';
        showEl(DOM.saySub, false);
      }
    }

    function say(whoKey, entry, hold) {
      const r = I18N.radio(entry);
      radioQ.push({
        whoKey, entry,
        primaryLen: r.primary.length,
        hold: hold || Math.max(2.7, Math.max(r.primary.length, entry.en.length) * 0.055)
      });
    }

    function radioUpdate(dt) {
      if (!radioCur && radioQ.length) {
        radioCur = radioQ.shift();
        radioT = 0; radioShown = 0;
        const r = I18N.radio(radioCur.entry);
        radioCur.primaryLen = r.primary.length;
        DOM.who.textContent = I18N.speaker(radioCur.whoKey);
        DOM.say.textContent = '';
        if (r.secondary) {
          DOM.saySub.textContent = r.secondary;
          showEl(DOM.saySub, true);
        } else {
          DOM.saySub.textContent = '';
          showEl(DOM.saySub, false);
        }
        DOM.radio.classList.add('on');
        snd('radio');
      }
      if (!radioCur) return;
      radioT += dt;
      const r = I18N.radio(radioCur.entry);
      radioCur.primaryLen = r.primary.length;
      const n = Math.min(r.primary.length, Math.floor(radioT * 60));
      if (n !== radioShown) {
        radioShown = n;
        DOM.say.textContent = r.primary.slice(0, n);
      }
      if (radioT > r.primary.length / 60 + radioCur.hold) {
        radioCur = null;
        if (!radioQ.length) DOM.radio.classList.remove('on');
      }
    }

    function radioClear() {
      radioQ.length = 0; radioCur = null;
      DOM.radio.classList.remove('on');
      showEl(DOM.saySub, false);
    }

    function card(chNum, titleKeyOrText, isChapterId) {
      S.cardMeta = { chNum, titleKeyOrText, isChapterId };
      S.cardT = 4.3;
      DOM.cn.textContent = chNum;
      DOM.ct.textContent = isChapterId ? I18N.chapterTitle(titleKeyOrText) : titleKeyOrText;
      DOM.card.classList.remove('on'); void DOM.card.offsetWidth; DOM.card.classList.add('on');
    }

    function clearCard() {
      S.cardT = 0;
      DOM.card.classList.remove('on');
    }

    function flash(cls) {
      DOM.flash.className = 'ut-flash';
      void DOM.flash.offsetWidth;
      DOM.flash.className = 'ut-flash ' + cls;
    }

    function renderChapterClear(res) {
      const c = CH[S.ch] || CH[0];
      chClearSubEl.textContent = I18N.t('chClearSub', { n: c.name, t: I18N.chapterTitle(c.id) });
      setGradeBadge(chClearBadgeEl, res.grade, I18N.t('rating'));
      const vName = VESSELS.get(res.vessel).name[I18N.uiLang()];
      renderStatList(chClearStatsEl, [
        [res.score, I18N.t('score')],
        [res.hull + '%', I18N.t('hullRemain')],
        [res.snaps, I18N.t('lineSnaps')],
        [I18N.fmtSec(res.time), I18N.t('elapsed')],
        [vName, I18N.t('vesselUsed')]
      ]);
      const isLast = S.ch >= CH.length - 1;
      showEl(btnNextCh, !isLast);
      showEl(btnDawnNext, isLast);
    }

    function renderFailScreen() {
      const isShift = S.mode === 'shift';
      failTitleEl.textContent = I18N.t(isShift ? 'shiftOver' : 'lost');
      const whyStr = I18N.t(S.lastFailWhyKey || 'failHull');
      if (isShift && S.lastShiftRes) {
        failWhyEl.textContent = I18N.t('shiftWhySummary', { why: whyStr, n: S.score });
        setGradeBadge(failGradeEl, S.lastShiftRes.grade, I18N.t('rating'));
        showEl(failGradeEl, true);
        showEl(failStatsEl, true);
        renderStatList(failStatsEl, [
          [S.score, I18N.t('boxesSaved')],
          [fmtTime(S.shiftT), I18N.t('elapsed')],
          [S.snaps, I18N.t('lineSnaps')],
          [Math.round(clamp(S.hull, 0, 100)) + '%', I18N.t('hullRemain')],
          [S.eventsSurvived, I18N.t('eventsSurvived')]
        ]);
      } else {
        failWhyEl.textContent = whyStr;
        showEl(failGradeEl, false);
        showEl(failStatsEl, false);
      }
    }

    function renderEndScreen() {
      const mins = Math.max(1, Math.round(S.playTime / 60));
      const summary = RATING.getCampaignSummary();
      if (summary.grade) {
        setGradeBadge(endGradeEl, summary.grade, I18N.t('campaignGrade'));
      } else {
        setGradeBadge(endGradeEl, `${summary.completed}/${summary.total}`, I18N.t('campaignProgress', { c: summary.completed, t: summary.total }));
      }
      renderStatList(endStatsEl, [
        [ctx.getDeckCount(), I18N.t('boxesOnBarge')],
        [1, I18N.t('stowawayHome')],
        [300, I18N.t('ferryPassengers')],
        [S.totalSnaps, I18N.t('totalSnaps')],
        [mins, I18N.t('totalTime')]
      ]);
    }

    function refreshAllText() {
      const m = I18N.getMode();
      for (const k in langBtns) langBtns[k].setAttribute('aria-pressed', k === m ? 'true' : 'false');

      const bootMsg = document.getElementById('boot-msg');
      if (bootMsg) bootMsg.textContent = I18N.t('bootMsg');

      hullLbl.textContent = I18N.t('hull');
      heatLbl.textContent = I18N.t('heat');
      knLbl.textContent = I18N.t('kn');
      lineLbl.textContent = I18N.t('line');
      towWarnEl.textContent = I18N.t('critWarn');

      touchHookBtn.textContent = I18N.t('touchHook');
      touchBoostBtn.textContent = I18N.t('touchBoost');
      touchHornBtn.textContent = I18N.t('touchHorn');
      touchWaterBtn.textContent = I18N.t('touchWater');
      showEl(touchWaterBtn, ctx.getVessel().specs.hasWaterCannon);

      btnBegin.textContent = I18N.t('begin');
      btnChapters.textContent = I18N.t('chapters');
      btnShift.replaceChildren(document.createTextNode(I18N.t('shift') + ' '), bestEl);
      btnDaily.replaceChildren(document.createTextNode(I18N.t('dailyShift') + ' '), dailyTagEl);
      btnHistory.textContent = I18N.t('historyBtn');
      btnTitleSettings.textContent = I18N.t('settingsBtn');
      refreshBest();

      vesselLabelEl.textContent = I18N.t('vesselLabel');
      const uiL = I18N.uiLang();
      const curId = ctx.getVessel().id;
      for (const id of VESSELS.LIST) {
        const v = VESSELS.get(id), vc = vesselCards[id];
        vc.nameEl.textContent = v.name[uiL];
        vc.clsEl.textContent = v.cls[uiL];
        vc.descEl.textContent = v.desc[uiL];
        vc.tagEl.textContent = v.tag[uiL];
        vc.lblT.textContent = I18N.t('torque');
        vc.lblA.textContent = I18N.t('agility');
        vc.lblC.textContent = I18N.t('towCap');
        vc.btn.setAttribute('aria-pressed', id === curId ? 'true' : 'false');
      }
      refreshKeysLegend();
      if (!chaptersEl.classList.contains('ut-hide')) buildChapterList();
      if (!historyEl.classList.contains('ut-hide')) buildHistoryList();

      pauseTitleEl.textContent = I18N.t('paused');
      autoPauseNoteEl.textContent = I18N.t('autoPaused');
      btnResume.textContent = I18N.t('resume');
      btnPauseSettings.textContent = I18N.t('settingsBtn');
      btnPauseRetry.textContent = I18N.t('restartChapter');
      btnPauseTitle.textContent = I18N.t('quitTitle');

      chClearTitleEl.textContent = I18N.t('chapterClear');
      btnNextCh.textContent = I18N.t('nextChapter');
      btnDawnNext.textContent = I18N.t('dawnSummary');
      btnClearReplay.textContent = I18N.t('replayChapter');
      btnClearTitle.textContent = I18N.t('titleBtn');

      btnFailRetry.textContent = I18N.t('tryAgain');
      btnFailTitle.textContent = I18N.t('quitTitle');

      endTitleEl.textContent = I18N.t('dawn');
      btnEndShift.textContent = I18N.t('shift');
      btnEndTitle.textContent = I18N.t('titleBtn');

      setHeadingEl.textContent = I18N.t('setTitle');
      setLblMaster.textContent = I18N.t('setMaster');
      setLblEngine.textContent = I18N.t('setEngine');
      setLblRadio.textContent = I18N.t('setRadio');
      setLblQual.textContent = I18N.t('setQuality');
      qBtns.low.textContent = I18N.t('qLow');
      qBtns.medium.textContent = I18N.t('qMed');
      qBtns.high.textContent = I18N.t('qHigh');
      btnCloseSettings.textContent = I18N.t('close');
      syncSettingsUI();

      if (S.mode === 'shift') {
        setChapterLabel(S.daily ? I18N.t('dailyShiftLabel', { d: S.dailyDate || UTDaily.todayKey() }) : I18N.t('shiftLabel'));
      } else if (CH[S.ch]) {
        const c = CH[S.ch];
        setChapterLabel(c.name + ' · ' + I18N.chapterTitle(c.id).toUpperCase());
      }
      if (S.cardT > 0 && S.cardMeta) {
        if (S.cardMeta.isChapterId) DOM.ct.textContent = I18N.chapterTitle(S.cardMeta.titleKeyOrText);
        else if (S.mode === 'shift') DOM.ct.textContent = S.daily ? I18N.t('dailyShift') : I18N.t('shift');
      }
      refreshObjective();
      refreshCurrentRadioText();
      if (S.state === 'clear' && S.lastClearRes) renderChapterClear(S.lastClearRes);
      if (S.state === 'fail') renderFailScreen();
      if (S.state === 'end') renderEndScreen();
    }

    /* markers */
    const markPool = [];
    let markUsed = 0;
    const tmpProj = new ctx.T.Vector3();
    function mark(x, y, z, cls, label, vw, vh) {
      tmpProj.set(x, y, z).project(camera);
      if (tmpProj.z > 1) return;
      let el = markPool[markUsed];
      if (!el) { el = document.createElement('div'); DOM.marks.appendChild(el); markPool.push(el); }
      markUsed++;
      let sx = (tmpProj.x * 0.5 + 0.5) * vw, sy = (-tmpProj.y * 0.5 + 0.5) * vh;
      const off = sx < 20 || sx > vw - 20 || sy < 60 || sy > vh - 20;
      sx = Math.round(clamp(sx, 24, vw - 24));
      sy = Math.round(clamp(sy, 70, vh - 30));
      const nextCls = 'ut-mk ' + cls + (off ? ' off' : '');
      if (el._cls !== nextCls) { el.className = nextCls; el._cls = nextCls; }
      if (el._x !== sx || el._y !== sy) {
        el.style.transform = `translate3d(${sx}px,${sy}px,0)`;
        el._x = sx; el._y = sy;
      }
      const lbl = label || '';
      if (el._l !== lbl) { el.textContent = lbl; el._l = lbl; }
      if (el._vis !== true) { el.style.display = ''; el._vis = true; }
    }

    function updateHUD(dt, t) {
      const vw = innerWidth, vh = innerHeight;
      const hullFrac = clamp(S.hull, 0, 100) / 100;
      const hullPct = Math.round(hullFrac * 1000);
      if (hullPct !== hudCache.hullPct) {
        hudCache.hullPct = hullPct;
        DOM.hull.style.transform = `scaleX(${hullFrac.toFixed(3)})`;
      }
      const hullLow = S.hull < 35;
      if (hullLow !== hudCache.hullLow) {
        hudCache.hullLow = hullLow;
        DOM.hullBar.classList.toggle('ut-low', hullLow);
      }

      const heatPct = Math.round(clamp(S.heat, 0, 1) * 1000);
      if (heatPct !== hudCache.heatPct) {
        hudCache.heatPct = heatPct;
        DOM.heat.style.transform = `scaleX(${clamp(S.heat, 0, 1).toFixed(3)})`;
      }
      const heatLow = S.over > 0;
      if (heatLow !== hudCache.heatLow) {
        hudCache.heatLow = heatLow;
        DOM.heatBar.classList.toggle('ut-low', heatLow);
      }

      const spd = Math.hypot(tug.vx, tug.vz) * 1.944;
      const knStr = spd.toFixed(1);
      if (knStr !== hudCache.knText) { hudCache.knText = knStr; DOM.kn.textContent = knStr; }

      const telY = Math.round(-S.throttle * 340) / 10;
      if (telY !== hudCache.telY) {
        hudCache.telY = telY;
        DOM.telv.style.transform = `translate3d(0,${telY}px,0)`;
      }

      const towVis = !!tow.b;
      if (towVis !== hudCache.towVisible) {
        hudCache.towVisible = towVis;
        showEl(DOM.tow, towVis);
        if (!towVis) {
          hudCache.tensLow = false;
          hudCache.tensCrit = false;
          DOM.tensionBar.classList.remove('ut-low');
          DOM.tow.classList.remove('ut-warn-crit');
          showEl(DOM.towWarn, false);
        }
      }
      if (towVis) {
        const r = clamp(tow.ratio, 0, 1.3);
        const tensFrac = clamp(r / 1.3, 0, 1);
        const tensPct = Math.round(tensFrac * 1000);
        if (tensPct !== hudCache.tensPct) {
          hudCache.tensPct = tensPct;
          DOM.tension.style.transform = `scaleX(${tensFrac.toFixed(3)})`;
        }
        const tensLow = r > 1;
        if (tensLow !== hudCache.tensLow) {
          hudCache.tensLow = tensLow;
          DOM.tensionBar.classList.toggle('ut-low', tensLow);
        }
        const tensCrit = r > 0.85;
        if (tensCrit !== hudCache.tensCrit) {
          hudCache.tensCrit = tensCrit;
          DOM.tow.classList.toggle('ut-warn-crit', tensCrit);
          showEl(DOM.towWarn, tensCrit);
        }
      }

      const timerVis = (S.mode === 'shift' || (S.mode === 'story' && S.ch === 3)) && S.timer >= 0;
      if (timerVis !== hudCache.timerVis) {
        hudCache.timerVis = timerVis;
        showEl(DOM.timer, timerVis);
      }
      if (timerVis) {
        const tText = fmtTime(Math.max(0, S.timer));
        if (tText !== hudCache.timerText) { hudCache.timerText = tText; DOM.timer.textContent = tText; }
        const tUrg = S.timer < (S.mode === 'shift' ? 20 : 45);
        if (tUrg !== hudCache.timerUrgent) {
          hudCache.timerUrgent = tUrg;
          DOM.timer.classList.toggle('ut-urgent', tUrg);
        }
      }

      const ev = S.mode === 'shift' ? S.shiftEvent : null;
      const evVis = !!ev;
      if (evVis !== hudCache.evVis) {
        hudCache.evVis = evVis;
        showEl(DOM.eventBanner, evVis);
      }
      if (ev) {
        const et = I18N.t(ev.titleKey), es = I18N.t(ev.subKey);
        if (et !== hudCache.evTitle) { hudCache.evTitle = et; DOM.eventTitle.textContent = et; }
        if (es !== hudCache.evSub) { hudCache.evSub = es; DOM.eventSub.textContent = es; }
        const evFrac = clamp(ev.timeLeft / ev.duration, 0, 1);
        const evPct = Math.round(evFrac * 500);
        if (evPct !== hudCache.evPct) {
          hudCache.evPct = evPct;
          DOM.eventFill.style.transform = `scaleX(${evFrac.toFixed(3)})`;
        }
      }
      const fogOp = Math.round(S.fogIntensity * 42) / 100;
      if (fogOp !== hudCache.fogOp) {
        hudCache.fogOp = fogOp;
        DOM.fogVeil.style.opacity = String(fogOp);
      }

      let prompt = '';
      if (S.state === 'play') {
        const keyTxt = isTouch ? I18N.t('touchHook') : (ctx.getVessel().specs.lateralThrust > 0 ? 'F' : 'E');
        if (tow.b) prompt = keyTxt + '  ' + I18N.t('release');
        else {
          const [sx, sz] = ctx.sternPoint();
          const near = boxes.some(b => b.state === 'drift' && (p => Math.hypot(p.x - sx, p.z - sz) < 16)(ctx.hookPoint(b)));
          if (near) prompt = keyTxt + '  ' + I18N.t('hook');
        }
      }
      if (prompt !== hudCache.prompt) { hudCache.prompt = prompt; DOM.prompt.textContent = prompt; }
      const pVis = !!prompt;
      if (pVis !== hudCache.promptVis) { hudCache.promptVis = pVis; showEl(DOM.prompt, pVis); }

      markUsed = 0;
      const maxMarkDist = S.fogIntensity > 0.35 && S.hornPulseT <= 0
        ? ctx.lerp(140, 52, S.fogIntensity)
        : (S.fogIntensity > 0.35 ? 125 : 140);

      if (S.state === 'play') {
        for (const b of boxes) {
          if (b.state === 'lift' || b.state === 'saved') continue;
          const d = Math.hypot(b.x - tug.x, b.z - tug.z);
          if (S.ch === 2 && !S.flags.found) continue;
          const urgent = b.float < 0.35 || b.fire > 0;
          const cls = (b === tow.b ? 'tow' : b.lane && S.ch === 3 && b.z > W.lane.z0 - 1.5 && b.z < W.lane.z1 + 1.5 ? 'lane' : 'box') + (urgent ? ' urgent' : '');
          const lbl = b.fire > 0 ? I18N.t('fireMark') + ' ' + Math.round(d) : (b === tow.b ? '' : Math.round(d) + '');
          if (b === tow.b || b.fire > 0 || d < maxMarkDist) mark(b.x, b.obj.position.y + 4, b.z, cls, lbl, vw, vh);
        }
        if (tow.b) {
          if (tow.b.knock) mark(W.medic.x, SEA + 4, W.medic.z, 'goal', I18N.t('medicsMark'), vw, vh);
          else mark(W.pen.x, SEA + 4, W.pen.z, 'goal', I18N.t('penMark'), vw, vh);
        }
        if (S.mode === 'story' && S.ch === 0) for (const g of gates) if (!g.done) mark(g.x, SEA + 3, g.z, 'gate', '', vw, vh);
        if (S.mode === 'story' && S.ch === 4) mark(ferry.x, SEA + 14, ferry.z, 'ferry', I18N.t('ferryMark'), vw, vh);
      }
      for (let i = markUsed; i < markPool.length; i++) {
        if (markPool[i]._vis !== false) { markPool[i].style.display = 'none'; markPool[i]._vis = false; }
      }

      drawRadar(t);
    }

    function drawRadar(t) {
      const c = rctx, R = 100, sc = R / 150;
      c.clearRect(0, 0, 200, 200);
      c.save(); c.translate(100, 100);
      c.beginPath(); c.arc(0, 0, 98, 0, TAU);
      c.fillStyle = 'rgba(11,13,15,.62)'; c.fill();
      c.strokeStyle = 'rgba(232,228,218,.25)'; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.arc(0, 0, 49, 0, TAU); c.strokeStyle = 'rgba(232,228,218,.08)'; c.stroke();
      c.clip();

      const ca = Math.cos(-tug.a + Math.PI), sa = Math.sin(-tug.a + Math.PI);
      const P = (x, z) => {
        const dx = (x - tug.x) * sc, dz = (z - tug.z) * sc;
        return [dx * ca - dz * sa, dx * sa + dz * ca];
      };

      c.strokeStyle = 'rgba(232,228,218,.35)'; c.lineWidth = 2; c.beginPath();
      let p = P(31, -160); c.moveTo(p[0], p[1]); p = P(31, 200); c.lineTo(p[0], p[1]); c.stroke();

      c.lineWidth = 4; c.beginPath();
      p = P(W.bw.x, W.bw.z0); c.moveTo(p[0], p[1]); p = P(W.bw.x, W.bw.z1); c.lineTo(p[0], p[1]); c.stroke();

      c.lineWidth = 1; c.setLineDash([3, 4]);
      c.strokeStyle = S.buoysDark ? 'rgba(255,179,71,.18)' : 'rgba(255,179,71,.45)';
      for (const z of [W.lane.z0, W.lane.z1]) {
        c.beginPath(); p = P(W.lane.x0, z); c.moveTo(p[0], p[1]); p = P(W.lane.x1 + 60, z); c.lineTo(p[0], p[1]); c.stroke();
      }
      c.setLineDash([]);

      p = P(W.pen.x, W.pen.z); c.beginPath(); c.arc(p[0], p[1], W.pen.r * sc, 0, TAU);
      c.strokeStyle = 'rgba(120,220,140,.8)'; c.lineWidth = 1.5; c.stroke();
      if (S.ch === 2 && S.flags.found) {
        p = P(W.medic.x, W.medic.z); c.beginPath(); c.arc(p[0], p[1], 6, 0, TAU);
        c.strokeStyle = 'rgba(110,160,255,.9)'; c.stroke();
      }

      // Cross-current surge arrows
      const curMag = Math.hypot(S.currentX || 0, S.currentZ || 0);
      if (curMag > 0.25) {
        const vx = (S.currentX * ca - S.currentZ * sa) / curMag;
        const vz = (S.currentX * sa + S.currentZ * ca) / curMag;
        c.strokeStyle = 'rgba(100,210,255,.38)'; c.lineWidth = 1.5;
        const shift = (t * 24) % 36;
        for (let r = -54; r <= 54; r += 36) {
          const sx = -vz * r + vx * (shift - 18), sz = vx * r + vz * (shift - 18);
          c.beginPath(); c.moveTo(sx - vx * 9, sz - vz * 9); c.lineTo(sx + vx * 9, sz + vz * 9); c.stroke();
        }
      }

      for (const ch of chains) {
        if (!ch.active || !ch.a.alive || !ch.b.alive) continue;
        const p1 = P(ch.a.x, ch.a.z), p2 = P(ch.b.x, ch.b.z);
        c.strokeStyle = 'rgba(255,140,60,.85)'; c.lineWidth = 1.8; c.setLineDash([2, 2]);
        c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
        c.setLineDash([]);
      }

      const fogDim = S.fogIntensity > 0.35 && S.hornPulseT <= 0;
      for (const b of boxes) {
        if (b.state === 'lift') continue;
        if (S.ch === 2 && b.knock && !S.flags.found) continue;
        const dist = Math.hypot(b.x - tug.x, b.z - tug.z);
        const alpha = (fogDim && b !== tow.b && dist > 55) ? clamp(1 - S.fogIntensity * 0.82, 0.15, 1) : 1;
        p = P(b.x, b.z);
        c.save();
        c.globalAlpha = alpha;
        if (b.fire > 0) {
          c.strokeStyle = (t % 0.4 < 0.2) ? '#ff5a40' : '#ffb347';
          c.lineWidth = 1.6;
          c.beginPath(); c.arc(p[0], p[1], 6, 0, TAU); c.stroke();
        }
        c.fillStyle = b.fire > 0
          ? '#ff5a40'
          : b.float < 0.35
            ? (t % 0.6 < 0.3 ? '#ff5a40' : '#7a2a20')
            : b === tow.b
              ? (tow.ratio > 0.85 ? '#ff5a40' : '#ffc977')
              : b.chained ? '#ff9d47' : '#e8e4da';
        c.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5);
        c.restore();
      }

      // Horn sonar pulse ring during fog or active ping
      if (S.hornPulseT > 0) {
        const prog = 1 - ((S.hornPulseT * 0.85) % 1);
        c.strokeStyle = `rgba(255, 195, 95, ${clamp(S.hornPulseT / 2.6, 0.2, 0.9)})`;
        c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, prog * 96, 0, TAU); c.stroke();
        c.lineWidth = 1;
        c.beginPath(); c.arc(0, 0, ((prog + 0.5) % 1) * 96, 0, TAU); c.stroke();
      }

      if (S.ch === 2 && S.knockId && !S.flags.found && S.pingFlash > 0) {
        const kb = S.knockId;
        const ang = Math.atan2(kb.x - tug.x, kb.z - tug.z);
        p = P(tug.x + Math.sin(ang) * 60, tug.z + Math.cos(ang) * 60);
        c.strokeStyle = `rgba(255,179,71,${S.pingFlash})`; c.lineWidth = 3;
        c.beginPath(); c.moveTo(p[0] * 0.55, p[1] * 0.55); c.lineTo(p[0] * 1.2, p[1] * 1.2); c.stroke();
        c.beginPath(); c.arc(0, 0, (1 - S.pingFlash) * 95, 0, TAU); c.lineWidth = 1; c.stroke();
      }
      if (ferryObj.visible) {
        const cs = corners(ferry).map(([x, z]) => P(x, z));
        c.fillStyle = ferry.lightsOn ? 'rgba(255,210,150,.8)' : 'rgba(140,150,160,.8)';
        c.beginPath(); cs.forEach(([x, z], i) => i ? c.lineTo(x, z) : c.moveTo(x, z)); c.fill();
      }
      c.restore();
      c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(100, 92); c.lineTo(105, 106); c.lineTo(95, 106); c.closePath(); c.fill();
    }

    return {
      DOM, isTouch, showEl, say, radioUpdate, radioClear, card, clearCard, flash,
      setObjective, setChapterLabel, refreshBest, buildChapterList, buildHistoryList,
      renderChapterClear, renderFailScreen, renderEndScreen, refreshAllText,
      syncSettingsUI, updateHUD, drawRadar
    };
  }

  window.UTHUD = { createHUD };
})();
