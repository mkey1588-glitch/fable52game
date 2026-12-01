/* 90-player.js : V2 cinema player.
   - Pure PEL.render(ctx, t) film engine + visibilitychange auto-pause + Web Audio suspend
   - Delta-time clamping & adaptive resolution scaling
   - Auto-hiding touch-friendly Cinema Transport Bar (Play/Pause, Scrub, Mute, Loop, Speed, Fullscreen)
   - Bilingual EN / 中文 toggle, poetic subtitles & title card overlay
   - 18-Shot Chapter Strip Jumper & Storyboard Shot Inspector (procedural paint/rig layer breakdown)
   - 1-Click 1920x1080 Painted Cel Frame PNG Snapshot Export */
'use strict';
(function () {
  const { K, clamp } = PEL;
  const cv = document.getElementById('film'), ctx = cv.getContext('2d');
  const Q = new URLSearchParams(location.search);
  const seekT = Q.has('frame') ? (+Q.get('frame')) / PEL.FPS : Q.has('t') ? +Q.get('t') : null;

  const SPEEDS = [0.5, 1, 1.5, 2];
  const st = PEL.storage;
  let lang = PEL.getLang ? PEL.getLang() : 'en';
  let subtitlesOn = st ? st.readPref('subtitles', '1', v => v === '0' || v === '1') === '1' : true;
  let muted = st ? st.readPref('muted', '0', v => v === '0' || v === '1') === '1' : false;
  let loopOn = st ? st.readPref('loop', '0', v => v === '0' || v === '1') === '1' : false;
  let speed = st ? st.readNumPref('speed', 1, 0.5, 2, SPEEDS) : 1;
  let chaptersOpen = st ? st.readPref('chaptersOpen', '0', v => v === '0' || v === '1') === '1' : false;
  let inspectorOpen = st ? st.readPref('inspectorOpen', '0', v => v === '0' || v === '1') === '1' : false;

  let k = 1, maxK = 1.5, mode = 'loading', tNow = Number.isFinite(seekT) ? seekT : 0;
  let ac = null, masterBus = null, snd = null, acT0 = 0, sched = 0, perfT0 = 0, paintMsg = 0, slow = 0, fast = 0;
  let last = 0, acc = 0, nfr = 0, avgRenderMs = 0, estFps = 60;
  let hudTimer = 0, hudHovered = false, isScrubbing = false, wasPlayingBeforeScrub = false;
  let lastInspectorAt = 0, lastSubKey = '', lastShotIdx = -1, toastTimer = 0, suspendTimer = 0;
  let snapCv = null;

  const tr = key => (PEL.tStr ? PEL.tStr(lang, key) : key);

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.min(innerWidth, innerHeight * 16 / 9), cssH = cssW * 9 / 16;
    cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
    k = clamp(cssW * dpr / PEL.W, 0.5, maxK);
    const w = Math.round(PEL.W * k), h = Math.round(PEL.H * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function renderTo(targetCtx, scale, t) {
    targetCtx.setTransform(scale, 0, 0, scale, 0, 0);
    targetCtx.globalAlpha = 1;
    targetCtx.globalCompositeOperation = 'source-over';
    PEL.render(targetCtx, t);
  }
  function render(t) { renderTo(ctx, k, t); }

  /* ---- title card: hand lettered on paper, boiling gently while it waits ---- */
  function titleCardOn(targetCtx, scale, now, ready) {
    targetCtx.setTransform(scale, 0, 0, scale, 0, 0);
    targetCtx.globalAlpha = 1;
    targetCtx.globalCompositeOperation = 'source-over';
    const d = Math.floor(now * 6), ink = [58, 49, 47]; K.boilN = 90000 + d; K.lw = 1; K.wob = 1; K.setGrade('neutral');
    targetCtx.fillStyle = '#b9b4ad'; targetCtx.fillRect(0, 0, PEL.W, PEL.H); K.grain(targetCtx, PEL.W, PEL.H, 1);
    const sheet = K.wobbly([[330, 66], [1596, 52], [1610, 1016], [316, 1030]], 2.2, 5, .01);
    targetCtx.save(); targetCtx.translate(10, 14); K.trace(targetCtx, sheet); targetCtx.fillStyle = 'rgba(60,54,70,.22)'; targetCtx.fill(); targetCtx.restore();
    K.trace(targetCtx, sheet); targetCtx.fillStyle = '#f1e9d8'; targetCtx.fill();
    targetCtx.save(); K.trace(targetCtx, sheet); targetCtx.clip(); K.grain(targetCtx, PEL.W, PEL.H, 1, 37, 91); targetCtx.restore();
    K.line(targetCtx, sheet.concat([sheet[0]]), { seed: 3, w: 1.6, a: .35, col: ink, still: true });
    targetCtx.fillStyle = '#8d8a92'; targetCtx.beginPath(); targetCtx.ellipse(962, 84, 9, 8, 0, 0, 7); targetCtx.fill();
    targetCtx.fillStyle = 'rgba(255,255,255,.5)'; targetCtx.beginPath(); targetCtx.ellipse(959, 81, 3, 2.5, 0, 0, 7); targetCtx.fill();
    K.text(targetCtx, 'no. 52', 392, 168, 46, { seed: 9, w: 3, col: ink, a: .8 });
    try {
      const R = PEL.rig, p = R.ridePose(); p.eye.open = .55; p.brow = -.4; p.neck = { a: -1.36, s: .7, c: .25, len: 1 };
      p.scarfFlow = { wind: .25, phase: now * 1.1, lift: 0 }; p.crest = Math.sin(now * .9) * .05;
      const vm = PEL.M.trs(PEL.M.id(), 930, 700, 0, 4.2);
      K.line(targetCtx, [[560, 706], [760, 702], [1010, 708], [1330, 700]], { seed: 21, w: 2.6, a: .55, col: ink });
      R.rider(targetCtx, { M: vm, rough: .32, blue: .9, miss: .12 }, p, { wheel: 0.4, crank: 1.1, tag: Math.sin(now * 1.3) * .12 });
    } catch (e) { /* the rig is optional here */ }
    K.lw = 1; K.wob = 1;
    K.text(targetCtx, 'the last good pelican', 960, 872, 100, { align: 'c', seed: 11, w: 7.4, wob: 1.3, col: ink });
    const pulse = .5 + .4 * Math.sin(now * 2.4);
    if (ready) K.text(targetCtx, 'click to begin', 960, 968, 44, { align: 'c', seed: 13, w: 3.4, a: pulse, col: ink });
    else K.text(targetCtx, 'painting the backgrounds' + '...'.slice(0, 1 + (d % 3)), 960, 968, 36, { align: 'c', seed: 14, w: 2.6, a: .6, col: ink });
  }
  function titleCard(now, ready) { titleCardOn(ctx, k, now, ready); }

  /* ---- DOM / CSS helpers (zero innerHTML, zero external resources) ---- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fmtTime(t) {
    t = clamp(Number.isFinite(t) ? t : 0, 0, PEL.DUR);
    const m = Math.floor(t / 60), s = Math.floor(t % 60), d = Math.floor((t * 10) % 10);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '.' + d;
  }

  function injectStyles() {
    if (document.getElementById('pel-v2-style')) return;
    const style = document.createElement('style');
    style.id = 'pel-v2-style';
    style.textContent = `
      :root{
        --pel-bg:rgba(15,14,19,.86);
        --pel-bg-soft:rgba(15,14,19,.72);
        --pel-border:rgba(241,233,216,.18);
        --pel-paper:#f1e9d8;
        --pel-muted:#b7afa2;
        --pel-scarf:#d9261c;
        --pel-scarf-soft:rgba(217,38,28,.22);
        --pel-ui:ui-sans-serif,system-ui,-apple-system,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
      }
      #film{touch-action:pan-y;user-select:none;-webkit-user-select:none}
      .pel-ui{font-family:var(--pel-ui);color:var(--pel-paper);box-sizing:border-box}
      .pel-ui *{box-sizing:border-box}
      .pel-title-top{
        position:fixed;top:14px;right:14px;z-index:25;display:flex;gap:8px;align-items:center;
        transition:opacity .25s ease;
      }
      .pel-title-top.pel-hidden{opacity:0;pointer-events:none}
      .pel-pill{
        background:var(--pel-bg);border:1px solid var(--pel-border);color:var(--pel-paper);
        border-radius:999px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;
        backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);min-height:38px;
        display:inline-flex;align-items:center;gap:6px;touch-action:manipulation;
      }
      .pel-pill:hover{border-color:rgba(241,233,216,.42)}
      .pel-title-zh{
        position:fixed;left:50%;bottom:88px;transform:translateX(-50%);z-index:20;
        background:rgba(241,233,216,.92);color:#3a312f;border:1px solid rgba(58,49,47,.25);
        border-radius:10px;padding:8px 18px;font-size:15px;font-weight:600;letter-spacing:.03em;
        box-shadow:0 8px 26px rgba(0,0,0,.35);pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;
      }
      .pel-title-zh.pel-hidden{display:none}
      .pel-sub{
        position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:22;
        max-width:min(820px,90vw);padding:8px 16px;border-radius:10px;
        background:var(--pel-bg-soft);border:1px solid var(--pel-border);border-left:3px solid var(--pel-scarf);
        color:var(--pel-paper);font-size:16px;line-height:1.45;text-align:center;
        pointer-events:none;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
        transition:bottom .25s ease,opacity .22s ease;
      }
      .pel-sub.pel-bar-hidden{bottom:26px}
      .pel-sub.pel-hidden{opacity:0}
      .pel-toast{
        position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:40;
        background:var(--pel-bg);border:1px solid var(--pel-border);border-left:3px solid var(--pel-scarf);
        color:var(--pel-paper);padding:8px 14px;border-radius:8px;font-size:13px;
        pointer-events:none;opacity:0;transition:opacity .2s ease;
      }
      .pel-toast.pel-show{opacity:1}
      .pel-bar{
        position:fixed;left:12px;right:12px;bottom:12px;z-index:30;
        background:var(--pel-bg);border:1px solid var(--pel-border);border-radius:14px;
        padding:8px 12px;display:flex;flex-direction:column;gap:6px;
        backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
        box-shadow:0 10px 34px rgba(0,0,0,.45);
        transition:opacity .28s ease,transform .28s ease;
      }
      .pel-bar.pel-hidden{opacity:0;pointer-events:none;transform:translateY(12px)}
      .pel-scrub-row{display:flex;align-items:center;gap:10px}
      .pel-time{font-variant-numeric:tabular-nums;font-size:12px;color:var(--pel-muted);min-width:96px;white-space:nowrap}
      .pel-scrub-wrap{position:relative;flex:1;height:28px;display:flex;align-items:center}
      .pel-ticks{position:absolute;left:0;right:0;top:50%;height:10px;transform:translateY(-50%);pointer-events:none}
      .pel-tick{position:absolute;top:0;width:1px;height:10px;background:rgba(241,233,216,.28)}
      .pel-range{
        -webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:999px;
        background:rgba(241,233,216,.2);outline:none;cursor:pointer;position:relative;z-index:2;margin:0;
        touch-action:none;
      }
      .pel-range::-webkit-slider-thumb{
        -webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:50%;
        background:var(--pel-scarf);border:2px solid var(--pel-paper);cursor:pointer;
      }
      .pel-range::-moz-range-thumb{
        width:18px;height:18px;border-radius:50%;background:var(--pel-scarf);border:2px solid var(--pel-paper);cursor:pointer;
      }
      .pel-ctrl-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
      .pel-grp{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      .pel-btn{
        background:rgba(241,233,216,.06);border:1px solid rgba(241,233,216,.14);color:var(--pel-paper);
        border-radius:8px;padding:0 10px;min-height:38px;min-width:38px;font-size:12px;font-weight:600;
        cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;
        touch-action:manipulation;white-space:nowrap;
      }
      .pel-btn:hover{background:rgba(241,233,216,.14);border-color:rgba(241,233,216,.34)}
      .pel-btn.pel-on{background:var(--pel-scarf-soft);border-color:rgba(217,38,28,.75);color:#fff}
      .pel-btn-primary{background:var(--pel-scarf);border-color:var(--pel-scarf);color:#fff;min-width:46px}
      .pel-btn-primary:hover{background:#e5352b}
      .pel-chapters{
        position:fixed;left:12px;right:12px;bottom:98px;z-index:29;
        background:var(--pel-bg);border:1px solid var(--pel-border);border-radius:12px;
        padding:8px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
        box-shadow:0 10px 30px rgba(0,0,0,.45);
      }
      .pel-chapters.pel-hidden{display:none}
      .pel-ch-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
      .pel-ch-card{
        flex:0 0 144px;background:rgba(241,233,216,.05);border:1px solid rgba(241,233,216,.14);
        border-radius:8px;padding:6px 8px;text-align:left;cursor:pointer;color:var(--pel-paper);
        display:flex;flex-direction:column;gap:4px;touch-action:manipulation;
      }
      .pel-ch-card:hover{border-color:rgba(241,233,216,.4)}
      .pel-ch-card.pel-active{border-color:var(--pel-scarf);background:var(--pel-scarf-soft)}
      .pel-ch-swatch{height:5px;border-radius:3px;width:100%}
      .pel-ch-meta{font-size:11px;color:var(--pel-muted);font-variant-numeric:tabular-nums;display:flex;justify-content:space-between}
      .pel-ch-name{font-size:12px;font-weight:600;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .pel-insp{
        position:fixed;top:14px;right:14px;bottom:98px;width:min(360px,calc(100vw - 24px));z-index:28;
        background:var(--pel-bg);border:1px solid var(--pel-border);border-radius:12px;
        padding:12px;overflow-y:auto;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
        box-shadow:0 12px 36px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:10px;
      }
      .pel-insp.pel-hidden{display:none}
      .pel-insp-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;border-bottom:1px solid var(--pel-border);padding-bottom:8px}
      .pel-insp-title{font-size:15px;font-weight:700}
      .pel-insp-sub{font-size:12px;color:var(--pel-muted);margin-top:2px}
      .pel-sec{border:1px solid rgba(241,233,216,.12);border-radius:8px;padding:8px;background:rgba(241,233,216,.03)}
      .pel-sec-lbl{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--pel-muted);margin-bottom:5px;font-weight:700}
      .pel-kv{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;font-size:12px;font-variant-numeric:tabular-nums}
      .pel-prog{height:5px;border-radius:3px;background:rgba(241,233,216,.12);overflow:hidden;margin-top:6px}
      .pel-prog-fill{height:100%;background:var(--pel-scarf);width:0%}
      .pel-list{display:flex;flex-direction:column;gap:4px}
      .pel-layer-row{
        display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;
        padding:4px 6px;border-radius:6px;background:rgba(241,233,216,.04);
      }
      .pel-badge{
        display:inline-block;padding:1px 6px;border-radius:999px;font-size:10px;
        border:1px solid rgba(241,233,216,.22);color:var(--pel-paper);margin-left:3px;
      }
      .pel-badge-red{border-color:rgba(217,38,28,.7);background:var(--pel-scarf-soft)}
      .pel-note{font-size:12px;line-height:1.45;color:#e7dfd0}
      @media (max-width:720px){
        .pel-sub{font-size:14px;padding:6px 12px}
        .pel-bar{left:6px;right:6px;bottom:6px;padding:6px 8px}
        .pel-chapters{left:6px;right:6px;bottom:118px}
        .pel-insp{top:auto;left:6px;right:6px;bottom:118px;width:auto;max-height:48vh}
        .pel-btn{min-height:40px;padding:0 8px;font-size:12px}
      }
    `;
    document.head.appendChild(style);
  }

  /* ---- build UI nodes ---- */
  injectStyles();
  const uiRoot = el('div', 'pel-ui');

  // Top-right language pill on title screen
  const titleTop = el('div', 'pel-title-top');
  const titleLangBtn = el('button', 'pel-pill');
  titleLangBtn.type = 'button';
  titleTop.appendChild(titleLangBtn);
  uiRoot.appendChild(titleTop);

  // Chinese title badge when on title screen
  const titleZhBadge = el('div', 'pel-title-zh pel-hidden');
  uiRoot.appendChild(titleZhBadge);

  // Subtitle banner
  const subBox = el('div', 'pel-sub pel-hidden');
  subBox.setAttribute('aria-live', 'polite');
  uiRoot.appendChild(subBox);

  // Toast banner
  const toastBox = el('div', 'pel-toast');
  toastBox.setAttribute('role', 'status');
  uiRoot.appendChild(toastBox);

  // 18-Shot Chapter Strip Jumper
  const chaptersPanel = el('div', 'pel-chapters pel-hidden');
  const chStrip = el('div', 'pel-ch-strip');
  const chCards = [];
  for (let i = 0; i < PEL.SHOTS.length; i++) {
    const sh = PEL.SHOTS[i];
    const meta = PEL.getShotMeta ? PEL.getShotMeta(sh.id) : { swatch: ['#444', '#777'], title: { en: sh.name, zh: sh.name } };
    const card = el('button', 'pel-ch-card');
    card.type = 'button';
    card.dataset.shot = String(i);
    const sw = el('div', 'pel-ch-swatch');
    sw.style.background = 'linear-gradient(90deg,' + meta.swatch[0] + ',' + meta.swatch[1] + ')';
    const mRow = el('div', 'pel-ch-meta');
    const idSp = el('span', '', String(i + 1).padStart(2, '0') + ' · ' + sh.id);
    const tmSp = el('span', '', fmtTime(sh.t0));
    mRow.appendChild(idSp); mRow.appendChild(tmSp);
    const nm = el('div', 'pel-ch-name');
    card.appendChild(sw); card.appendChild(mRow); card.appendChild(nm);
    card.addEventListener('click', () => jumpToShot(i));
    chStrip.appendChild(card);
    chCards.push({ card, nm, sh, meta });
  }
  chaptersPanel.appendChild(chStrip);
  uiRoot.appendChild(chaptersPanel);

  // Storyboard Shot Inspector
  const inspPanel = el('aside', 'pel-insp pel-hidden');
  const inspHd = el('div', 'pel-insp-hd');
  const inspTitleWrap = el('div');
  const inspTitle = el('div', 'pel-insp-title');
  const inspSub = el('div', 'pel-insp-sub');
  inspTitleWrap.appendChild(inspTitle); inspTitleWrap.appendChild(inspSub);
  const inspCloseBtn = el('button', 'pel-btn', '✕');
  inspCloseBtn.type = 'button';
  inspCloseBtn.addEventListener('click', () => toggleInspector(false));
  inspHd.appendChild(inspTitleWrap); inspHd.appendChild(inspCloseBtn);
  inspPanel.appendChild(inspHd);

  const inspNoteSec = el('div', 'pel-sec');
  const inspNote = el('div', 'pel-note');
  const inspProg = el('div', 'pel-prog');
  const inspProgFill = el('div', 'pel-prog-fill');
  inspProg.appendChild(inspProgFill);
  inspNoteSec.appendChild(inspNote);
  inspNoteSec.appendChild(inspProg);
  inspPanel.appendChild(inspNoteSec);

  const inspTelSec = el('div', 'pel-sec');
  const inspTelLbl = el('div', 'pel-sec-lbl');
  const inspKv = el('div', 'pel-kv');
  inspTelSec.appendChild(inspTelLbl); inspTelSec.appendChild(inspKv);
  inspPanel.appendChild(inspTelSec);

  const inspLayerSec = el('div', 'pel-sec');
  const inspLayerLbl = el('div', 'pel-sec-lbl');
  const inspLayerList = el('div', 'pel-list');
  inspLayerSec.appendChild(inspLayerLbl); inspLayerSec.appendChild(inspLayerList);
  inspPanel.appendChild(inspLayerSec);

  const inspRigSec = el('div', 'pel-sec');
  const inspRigLbl = el('div', 'pel-sec-lbl');
  const inspRigList = el('div', 'pel-list');
  inspRigSec.appendChild(inspRigLbl); inspRigSec.appendChild(inspRigList);
  inspPanel.appendChild(inspRigSec);

  const inspBeatSec = el('div', 'pel-sec');
  const inspBeatLbl = el('div', 'pel-sec-lbl');
  const inspBeatList = el('div', 'pel-list');
  inspBeatSec.appendChild(inspBeatLbl); inspBeatSec.appendChild(inspBeatList);
  inspPanel.appendChild(inspBeatSec);
  uiRoot.appendChild(inspPanel);

  // Cinema Transport Bar
  const bar = el('div', 'pel-bar');
  const scrubRow = el('div', 'pel-scrub-row');
  const timeTxt = el('div', 'pel-time', '00:00.0 / 01:00.0');
  const scrubWrap = el('div', 'pel-scrub-wrap');
  const ticksWrap = el('div', 'pel-ticks');
  for (let i = 1; i < PEL.CUTS.length - 1; i++) {
    const tk = el('div', 'pel-tick');
    tk.style.left = ((PEL.CUTS[i] / PEL.DUR) * 100).toFixed(2) + '%';
    ticksWrap.appendChild(tk);
  }
  const scrub = el('input', 'pel-range');
  scrub.type = 'range';
  scrub.min = '0';
  scrub.max = String(PEL.DUR - 1 / PEL.FPS);
  scrub.step = String(1 / PEL.FPS);
  scrub.value = String(tNow);
  scrubWrap.appendChild(ticksWrap);
  scrubWrap.appendChild(scrub);
  scrubRow.appendChild(timeTxt);
  scrubRow.appendChild(scrubWrap);
  bar.appendChild(scrubRow);

  const ctrlRow = el('div', 'pel-ctrl-row');
  const leftGrp = el('div', 'pel-grp');
  const rightGrp = el('div', 'pel-grp');

  const playBtn = el('button', 'pel-btn pel-btn-primary'); playBtn.type = 'button';
  const prevBtn = el('button', 'pel-btn', '◀|'); prevBtn.type = 'button';
  const nextBtn = el('button', 'pel-btn', '|▶'); nextBtn.type = 'button';
  const muteBtn = el('button', 'pel-btn'); muteBtn.type = 'button';
  const loopBtn = el('button', 'pel-btn'); loopBtn.type = 'button';
  const speedBtn = el('button', 'pel-btn'); speedBtn.type = 'button';
  leftGrp.appendChild(playBtn); leftGrp.appendChild(prevBtn); leftGrp.appendChild(nextBtn);
  leftGrp.appendChild(muteBtn); leftGrp.appendChild(loopBtn); leftGrp.appendChild(speedBtn);

  const ccBtn = el('button', 'pel-btn'); ccBtn.type = 'button';
  const langBtn = el('button', 'pel-btn'); langBtn.type = 'button';
  const chBtn = el('button', 'pel-btn'); chBtn.type = 'button';
  const inspBtn = el('button', 'pel-btn'); inspBtn.type = 'button';
  const snapBtn = el('button', 'pel-btn'); snapBtn.type = 'button';
  const fsBtn = el('button', 'pel-btn'); fsBtn.type = 'button';
  rightGrp.appendChild(ccBtn); rightGrp.appendChild(langBtn); rightGrp.appendChild(chBtn);
  rightGrp.appendChild(inspBtn); rightGrp.appendChild(snapBtn); rightGrp.appendChild(fsBtn);

  ctrlRow.appendChild(leftGrp);
  ctrlRow.appendChild(rightGrp);
  bar.appendChild(ctrlRow);
  uiRoot.appendChild(bar);
  document.body.appendChild(uiRoot);

  /* ---- UI actions & helpers ---- */
  function showToast(msg) {
    toastBox.textContent = msg;
    toastBox.classList.add('pel-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBox.classList.remove('pel-show'), 2200);
  }

  function wakeHud() {
    bar.classList.remove('pel-hidden');
    subBox.classList.remove('pel-bar-hidden');
    cv.style.cursor = 'pointer';
    clearTimeout(hudTimer);
    if (mode === 'play' && !chaptersOpen && !inspectorOpen && !hudHovered && !isScrubbing) {
      hudTimer = setTimeout(() => {
        if (mode === 'play' && !chaptersOpen && !inspectorOpen && !hudHovered && !isScrubbing) {
          bar.classList.add('pel-hidden');
          subBox.classList.add('pel-bar-hidden');
          cv.style.cursor = 'none';
        }
      }, 3200);
    }
  }

  function applyAudioState() {
    if (!masterBus || !ac) return;
    const effectiveMute = muted || speed !== 1;
    try {
      masterBus.gain.cancelScheduledValues(ac.currentTime);
      masterBus.gain.setTargetAtTime(effectiveMute ? 0 : 1, ac.currentTime, 0.02);
    } catch (e) { /* ignore audio ramp issues */ }
  }

  /* ---- clock ---- */
  function filmTime() {
    if (ac && snd && speed === 1 && !muted) {
      const lat = (ac.outputLatency || ac.baseLatency || 0);
      return ac.currentTime - acT0 - lat;
    }
    return tNow;
  }
  function pump() {
    if (!ac || !snd || mode !== 'play' || speed !== 1) return;
    const f = ac.currentTime - acT0, to = Math.min(PEL.DUR, f + 0.9);
    if (to > sched) {
      try { snd.schedule(Math.max(sched, f), to, acT0); } catch (e) { console.error('sound: ' + e.message); snd = null; }
      sched = to;
    }
  }
  function ensureAudio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && PEL.sound) {
        ac = new AC();
        masterBus = ac.createGain();
        masterBus.gain.value = (muted || speed !== 1) ? 0 : 1;
        masterBus.connect(ac.destination);
        snd = PEL.sound.create(ac, masterBus);
      }
    }
  }
  function play(from) {
    clearTimeout(suspendTimer);
    tNow = clamp(Number.isFinite(from) ? from : 0, 0, PEL.DUR - 0.01);
    try {
      ensureAudio();
      if (ac) {
        if (snd && snd.stop) snd.stop();
        if (speed === 1 && !muted) {
          if (ac.state !== 'running') ac.resume().catch(() => {});
          acT0 = ac.currentTime + 0.15 - tNow;
          sched = tNow;
        } else if (ac.state === 'running') {
          ac.suspend().catch(() => {});
        }
        applyAudioState();
      }
    } catch (e) { console.error('no sound: ' + e.message); ac = null; snd = null; masterBus = null; }
    perfT0 = performance.now() - tNow * 1000;
    last = performance.now() / 1000;
    mode = 'play';
    pump();
    updateUI(true);
    wakeHud();
  }
  function pause(reasonKey) {
    if (mode !== 'play') return;
    mode = 'paused';
    cv.style.cursor = 'pointer';
    if (snd && snd.stop) snd.stop();
    clearTimeout(suspendTimer);
    if (ac && ac.state === 'running') {
      if (reasonKey === 'pausedHidden') {
        ac.suspend().catch(() => {});
      } else {
        suspendTimer = setTimeout(() => {
          if (mode !== 'play' && ac && ac.state === 'running') ac.suspend().catch(() => {});
        }, 50);
      }
    }
    render(tNow);
    updateUI(true);
    wakeHud();
    if (reasonKey) showToast(tr(reasonKey));
  }
  function seekTo(t) {
    tNow = clamp(Number.isFinite(t) ? t : 0, 0, PEL.DUR - 1 / PEL.FPS);
    if (mode === 'title' || mode === 'loading' || mode === 'ended') mode = 'paused';
    render(tNow);
    updateUI(true);
    wakeHud();
  }
  function jumpToShot(idx) {
    const i = clamp(idx | 0, 0, PEL.SHOTS.length - 1);
    const target = PEL.SHOTS[i].t0;
    if (mode === 'play') play(target);
    else seekTo(target);
  }

  /* ---- PNG snapshot export (full 1920x1080 painted cel) ---- */
  function exportPng() {
    try {
      if (!snapCv) snapCv = K.canvas(PEL.W, PEL.H);
      const sctx = snapCv.getContext('2d');
      if (mode === 'title' || mode === 'loading') titleCardOn(sctx, 1, performance.now() / 1000, mode === 'title');
      else renderTo(sctx, 1, tNow);
      const sh = PEL.shotAt(tNow);
      const frame = Math.round(tNow * PEL.FPS);
      const fname = 'the-last-good-pelican-' + sh.id + '-f' + String(frame).padStart(4, '0') + '.png';
      const downloadUrl = url => {
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast(tr('snapSaved') + ' (' + sh.id + ')');
      };
      if (snapCv.toBlob) {
        snapCv.toBlob(blob => {
          if (!blob) {
            downloadUrl(snapCv.toDataURL('image/png'));
            return;
          }
          const url = URL.createObjectURL(blob);
          downloadUrl(url);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        }, 'image/png');
      } else {
        downloadUrl(snapCv.toDataURL('image/png'));
      }
    } catch (e) {
      console.error('exportPng failed:', e);
      showToast(tr('snapFailed'));
    }
  }

  /* ---- UI state sync ---- */
  function setLanguage(next) {
    lang = PEL.setLang ? PEL.setLang(next) : (next === 'zh' ? 'zh' : 'en');
    lastSubKey = '';
    updateUI(true);
  }
  function toggleMute() {
    muted = !muted;
    if (st) st.writePref('muted', muted ? '1' : '0');
    if (mode === 'play' && ac) {
      if (!muted && speed === 1) {
        if (ac.state !== 'running') ac.resume().catch(() => {});
        if (snd && snd.stop) snd.stop();
        acT0 = ac.currentTime + 0.15 - tNow;
        sched = tNow;
        pump();
      }
      applyAudioState();
    }
    updateUI(true);
  }
  function toggleLoop() {
    loopOn = !loopOn;
    if (st) st.writePref('loop', loopOn ? '1' : '0');
    updateUI(true);
  }
  function cycleSpeed() {
    const idx = SPEEDS.indexOf(speed);
    speed = SPEEDS[(idx + 1) % SPEEDS.length];
    if (st) st.writePref('speed', speed);
    if (mode === 'play' && ac) {
      if (speed === 1 && !muted) {
        if (ac.state !== 'running') ac.resume().catch(() => {});
        if (snd && snd.stop) snd.stop();
        acT0 = ac.currentTime + 0.15 - tNow;
        sched = tNow;
        pump();
      } else {
        if (snd && snd.stop) snd.stop();
        if (ac.state === 'running') ac.suspend().catch(() => {});
      }
      applyAudioState();
    }
    if (speed !== 1 && !muted) showToast(tr('speedNoteMuted'));
    updateUI(true);
  }
  function toggleSubtitles() {
    subtitlesOn = !subtitlesOn;
    if (st) st.writePref('subtitles', subtitlesOn ? '1' : '0');
    lastSubKey = '';
    updateUI(true);
  }
  function toggleChapters(force) {
    chaptersOpen = typeof force === 'boolean' ? force : !chaptersOpen;
    if (st) st.writePref('chaptersOpen', chaptersOpen ? '1' : '0');
    chaptersPanel.classList.toggle('pel-hidden', !chaptersOpen);
    updateUI(true);
    wakeHud();
  }
  function toggleInspector(force) {
    inspectorOpen = typeof force === 'boolean' ? force : !inspectorOpen;
    if (st) st.writePref('inspectorOpen', inspectorOpen ? '1' : '0');
    inspPanel.classList.toggle('pel-hidden', !inspectorOpen);
    updateUI(true);
    wakeHud();
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    else if (document.documentElement.webkitRequestFullscreen) document.documentElement.webkitRequestFullscreen();
  }

  function renderInspector(force) {
    if (!inspectorOpen) return;
    const nowMs = performance.now();
    if (!force && nowMs - lastInspectorAt < 95) return;
    lastInspectorAt = nowMs;
    const info = PEL.inspectShot ? PEL.inspectShot(tNow) : null;
    if (!info) return;

    const l = lang === 'zh' ? 'zh' : 'en';
    inspTitle.textContent = info.shot.id.toUpperCase() + ' · ' + ((info.meta.title && info.meta.title[l]) || info.shot.name);
    inspSub.textContent = (info.meta.framing && info.meta.framing[l]) || info.shot.name;
    inspCloseBtn.setAttribute('aria-label', tr('closePanel'));

    inspNote.textContent = (info.meta.note && info.meta.note[l]) || '';
    inspProgFill.style.width = (info.u * 100).toFixed(1) + '%';

    inspTelLbl.textContent = tr('shotLabel') + ' & ' + tr('perfLabel');
    inspKv.textContent = '';
    const pairs = [
      [tr('timeLabel'), info.t.toFixed(2) + 's / ' + PEL.DUR + 's'],
      [tr('frameLabel'), info.frame + ' / ' + info.totalFrames],
      [tr('twosLabel'), '#' + info.drawing + ' (' + PEL.TWOS + 'fps)'],
      [tr('gradeLabel'), tr('grade_' + info.gradeKey)],
      [tr('cameraLabel'), 'x:' + info.cam.x + ' y:' + info.cam.y + ' z:' + info.cam.z],
      [tr('kinematicsLabel'), info.speed + 'm/s · ' + tr('surface_' + info.surface)],
      [tr('windLabel'), 'gust ' + info.gust + ' · pedal ' + info.pedalling],
      [tr('perfLabel'), Math.round(estFps) + 'fps · ' + avgRenderMs.toFixed(1) + 'ms · k=' + k.toFixed(2)]
    ];
    for (const [kStr, vStr] of pairs) {
      const box = el('div');
      const kl = el('div', '', kStr);
      kl.style.color = 'var(--pel-muted)';
      kl.style.fontSize = '10px';
      const vl = el('div', '', vStr);
      box.appendChild(kl); box.appendChild(vl);
      inspKv.appendChild(box);
    }

    inspLayerLbl.textContent = tr('layersLabel') + ' (' + info.setName + ' · ' + info.layers.length + ')';
    inspLayerList.textContent = '';
    if (!info.layers.length) {
      inspLayerList.appendChild(el('div', 'pel-note', tr('noLayers')));
    } else {
      for (const L of info.layers) {
        const row = el('div', 'pel-layer-row');
        const left = el('span', '', L.name + ' (' + L.w + 'x' + L.h + ')');
        const right = el('span');
        right.appendChild(el('span', 'pel-badge', tr(L.pass === 'front' ? 'passFront' : 'passBack') + ' d=' + L.d));
        if (L.loop) right.appendChild(el('span', 'pel-badge', tr('loopFlag')));
        if (L.drift) right.appendChild(el('span', 'pel-badge', tr('driftFlag')));
        row.appendChild(left); row.appendChild(right);
        inspLayerList.appendChild(row);
      }
    }

    inspRigLbl.textContent = tr('rigsLabel');
    inspRigList.textContent = '';
    const rigs = [
      [tr('heroRig'), info.hasHero],
      [tr('misfitRig'), info.hasMisfits],
      [tr('fxPasses'), info.hasFx]
    ];
    for (const [label, active] of rigs) {
      const row = el('div', 'pel-layer-row');
      row.appendChild(el('span', '', label));
      row.appendChild(el('span', active ? 'pel-badge pel-badge-red' : 'pel-badge', active ? 'ON' : '—'));
      inspRigList.appendChild(row);
    }

    inspBeatLbl.textContent = tr('beatsLabel');
    inspBeatList.textContent = '';
    if (!info.beats.length) {
      inspBeatList.appendChild(el('div', 'pel-note', tr('noBeats')));
    } else {
      for (const b of info.beats) {
        const row = el('div', 'pel-layer-row');
        row.appendChild(el('span', '', b.name));
        row.appendChild(el('span', 'pel-badge', b.time));
        inspBeatList.appendChild(row);
      }
    }
  }

  function updateUI(force) {
    const onTitle = mode === 'loading' || mode === 'title';
    titleTop.classList.toggle('pel-hidden', !onTitle);
    titleLangBtn.textContent = tr('langToggle');
    titleZhBadge.classList.toggle('pel-hidden', !onTitle || lang !== 'zh');
    if (onTitle && lang === 'zh') {
      titleZhBadge.textContent = mode === 'loading' ? tr('paintingBg') : tr('titleCardPrompt');
    }

    playBtn.textContent = mode === 'play' ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', mode === 'play' ? tr('pause') : tr('play'));
    playBtn.title = mode === 'play' ? tr('pause') : tr('play');

    prevBtn.title = tr('prevShot');
    prevBtn.setAttribute('aria-label', tr('prevShot'));
    nextBtn.title = tr('nextShot');
    nextBtn.setAttribute('aria-label', tr('nextShot'));

    muteBtn.textContent = muted ? '🔇' : '🔊';
    muteBtn.classList.toggle('pel-on', muted);
    muteBtn.title = muted ? tr('unmute') : tr('mute');
    muteBtn.setAttribute('aria-label', muteBtn.title);

    loopBtn.textContent = '↻ ' + (lang === 'zh' ? '循环' : 'Loop');
    loopBtn.classList.toggle('pel-on', loopOn);
    loopBtn.title = loopOn ? tr('loopOn') : tr('loopOff');
    loopBtn.setAttribute('aria-label', loopBtn.title);

    speedBtn.textContent = speed + '×';
    speedBtn.classList.toggle('pel-on', speed !== 1);
    speedBtn.title = tr('speed');
    speedBtn.setAttribute('aria-label', speedBtn.title);

    ccBtn.textContent = 'CC';
    ccBtn.classList.toggle('pel-on', subtitlesOn);
    ccBtn.title = subtitlesOn ? tr('subtitlesOn') : tr('subtitlesOff');
    ccBtn.setAttribute('aria-label', ccBtn.title);

    langBtn.textContent = tr('langToggle');
    langBtn.setAttribute('aria-label', tr('langToggle'));
    chBtn.textContent = tr('chapters');
    chBtn.classList.toggle('pel-on', chaptersOpen);
    chBtn.setAttribute('aria-label', tr('chapters'));
    inspBtn.textContent = tr('inspector');
    inspBtn.classList.toggle('pel-on', inspectorOpen);
    inspBtn.setAttribute('aria-label', tr('inspector'));
    snapBtn.textContent = '📷 ' + tr('snapPng');
    snapBtn.setAttribute('aria-label', tr('snapPng'));
    fsBtn.textContent = document.fullscreenElement ? '⤡' : '⛶';
    fsBtn.title = document.fullscreenElement ? tr('exitFullscreen') : tr('fullscreen');
    fsBtn.setAttribute('aria-label', fsBtn.title);

    scrub.setAttribute('aria-label', tr('scrubLabel'));
    if (!isScrubbing) scrub.value = String(tNow);
    timeTxt.textContent = fmtTime(tNow) + ' / ' + fmtTime(PEL.DUR);

    const sh = PEL.shotAt(tNow);
    if (sh.i !== lastShotIdx || force) {
      lastShotIdx = sh.i;
      for (let i = 0; i < chCards.length; i++) {
        const c = chCards[i];
        c.nm.textContent = (c.meta.title && c.meta.title[lang]) || c.sh.name;
        const active = i === sh.i && !onTitle;
        c.card.classList.toggle('pel-active', active);
        if (active && chaptersOpen) {
          try { c.card.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* ignore */ }
        }
      }
    }

    const showSub = !onTitle && subtitlesOn && mode !== 'loading';
    const subKey = showSub ? (sh.id + ':' + lang) : 'hidden';
    if (subKey !== lastSubKey || force) {
      lastSubKey = subKey;
      if (showSub && PEL.getSubtitleAt) {
        const sub = PEL.getSubtitleAt(tNow, lang);
        subBox.textContent = sub.text;
        subBox.classList.toggle('pel-hidden', !sub.text);
      } else {
        subBox.classList.add('pel-hidden');
      }
    }

    chaptersPanel.classList.toggle('pel-hidden', !chaptersOpen);
    inspPanel.classList.toggle('pel-hidden', !inspectorOpen);
    renderInspector(force);
  }

  /* ---- main loop with deltaTime clamp + adaptive resolution ---- */
  function loop(ts) {
    requestAnimationFrame(loop);
    const now = ts / 1000;
    const rawDt = last > 0 ? Math.max(0, now - last) : 1 / 60;
    const dt = Math.min(rawDt, 0.1);   // deltaTime clamp prevents large jumps on slow frames / resume
    last = now;
    if (dt > 0) estFps = estFps * 0.9 + Math.min(120, 1 / dt) * 0.1;

    if (mode === 'loading' || mode === 'title') {
      if (Math.floor(now * 6) !== paintMsg) {
        paintMsg = Math.floor(now * 6);
        titleCard(now, mode === 'title');
        updateUI(false);
      }
      return;
    }
    if (mode !== 'play') return;

    pump();
    const t = speed === 1 && ac && snd && !muted ? filmTime() : (tNow + dt * speed);
    if (t >= PEL.DUR) {
      if (loopOn) { play(0); return; }
      tNow = PEL.DUR - 1 / PEL.FPS;
      if (snd && snd.stop) snd.stop();
      render(tNow);
      mode = 'ended';
      cv.style.cursor = 'pointer';
      updateUI(true);
      wakeHud();
      return;
    }

    tNow = Math.max(0, t);
    const s = performance.now();
    render(tNow);
    const ms = performance.now() - s;
    avgRenderMs = avgRenderMs ? (avgRenderMs * 0.9 + ms * 0.1) : ms;
    acc += ms; nfr++;
    if (nfr >= 45) {
      const avg = acc / nfr;
      if (avg > 16.0 && maxK > 0.75) {
        slow++; fast = 0;
        if (slow >= 2) { maxK = Math.max(0.75, +(maxK - 0.25).toFixed(2)); slow = 0; fit(); }
      } else if (avg < 8.0 && maxK < 1.5) {
        fast++; slow = 0;
        if (fast >= 3) { maxK = Math.min(1.5, +(maxK + 0.25).toFixed(2)); fast = 0; fit(); }
      } else {
        slow = 0; fast = 0;
      }
      acc = 0; nfr = 0;
    }
    updateUI(false);
  }

  /* ---- events: visibilitychange, pointer/touch, transport, keyboard ---- */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (mode === 'play') pause('pausedHidden');
      else if (ac && ac.state === 'running') ac.suspend().catch(() => {});
    }
  });

  addEventListener('resize', () => { fit(); if (mode === 'paused' || mode === 'ended') render(tNow); });
  addEventListener('fullscreenchange', () => updateUI(true));

  // Pointer & touch gestures on canvas
  let touchStart = null;
  cv.addEventListener('pointerdown', e => {
    touchStart = { x: e.clientX, y: e.clientY, type: e.pointerType, t: performance.now() };
    wakeHud();
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch') wakeHud();
  });
  cv.addEventListener('pointerup', e => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
    const isTouch = e.pointerType === 'touch' || touchStart.type === 'touch';
    touchStart = null;
    if (isTouch && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4 && mode !== 'loading') {
      if (mode === 'play') pause();
      const step = (dx > 0 ? 12 : -12) / PEL.FPS;
      seekTo(Math.round((tNow + step) * PEL.FPS) / PEL.FPS);
      return;
    }
    if (Math.abs(dx) > 16 || Math.abs(dy) > 16) return;
    if (isTouch && mode === 'play' && bar.classList.contains('pel-hidden')) {
      wakeHud();
      return;
    }
    if (mode === 'title' || mode === 'ended') play(0);
    else if (mode === 'paused') play(tNow);
    else if (mode === 'play') pause();
  });

  bar.addEventListener('pointerenter', () => { hudHovered = true; clearTimeout(hudTimer); });
  bar.addEventListener('pointerleave', () => { hudHovered = false; wakeHud(); });
  chaptersPanel.addEventListener('pointerenter', () => { hudHovered = true; clearTimeout(hudTimer); });
  chaptersPanel.addEventListener('pointerleave', () => { hudHovered = false; wakeHud(); });
  inspPanel.addEventListener('pointerenter', () => { hudHovered = true; clearTimeout(hudTimer); });
  inspPanel.addEventListener('pointerleave', () => { hudHovered = false; wakeHud(); });

  scrub.addEventListener('pointerdown', () => {
    isScrubbing = true;
    wasPlayingBeforeScrub = mode === 'play';
    if (wasPlayingBeforeScrub) pause();
  });
  scrub.addEventListener('input', () => {
    seekTo(parseFloat(scrub.value));
  });
  const finishScrub = () => {
    if (!isScrubbing) return;
    isScrubbing = false;
    const val = parseFloat(scrub.value);
    if (wasPlayingBeforeScrub) play(val);
    else seekTo(val);
  };
  scrub.addEventListener('change', finishScrub);
  scrub.addEventListener('pointerup', finishScrub);

  playBtn.addEventListener('click', () => {
    if (mode === 'loading') return;
    if (mode === 'play') pause();
    else if (mode === 'title' || mode === 'ended') play(0);
    else play(tNow);
  });
  prevBtn.addEventListener('click', () => {
    const sh = PEL.shotAt(tNow);
    const targetIdx = (tNow - sh.t0 > 0.6 && sh.i >= 0) ? sh.i : Math.max(0, sh.i - 1);
    jumpToShot(targetIdx);
  });
  nextBtn.addEventListener('click', () => {
    const sh = PEL.shotAt(tNow);
    jumpToShot(Math.min(PEL.SHOTS.length - 1, sh.i + 1));
  });
  muteBtn.addEventListener('click', toggleMute);
  loopBtn.addEventListener('click', toggleLoop);
  speedBtn.addEventListener('click', cycleSpeed);
  ccBtn.addEventListener('click', toggleSubtitles);
  langBtn.addEventListener('click', () => setLanguage(lang === 'zh' ? 'en' : 'zh'));
  titleLangBtn.addEventListener('click', () => setLanguage(lang === 'zh' ? 'en' : 'zh'));
  chBtn.addEventListener('click', () => toggleChapters());
  inspBtn.addEventListener('click', () => toggleInspector());
  snapBtn.addEventListener('click', exportPng);
  fsBtn.addEventListener('click', toggleFullscreen);

  addEventListener('keydown', e => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' && e.code !== 'Space') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (mode === 'play') pause();
      else if (mode !== 'loading') play(mode === 'ended' || mode === 'title' ? 0 : tNow);
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      if (mode === 'play') pause();
      if (mode === 'loading') return;
      const stp = (e.shiftKey ? 12 : 1) / PEL.FPS * (e.code === 'ArrowRight' ? 1 : -1);
      seekTo(Math.round((tNow + stp) * PEL.FPS) / PEL.FPS);
      document.title = 'The Last Good Pelican  ' + tNow.toFixed(3) + ' s  frame ' + Math.round(tNow * PEL.FPS);
    } else if (e.code === 'KeyF') {
      toggleFullscreen();
    } else if (e.code === 'KeyR') {
      if (mode !== 'loading') play(0);
    } else if (e.code === 'KeyM') {
      toggleMute();
    } else if (e.code === 'KeyL') {
      toggleLoop();
    } else if (e.code === 'KeyC') {
      toggleChapters();
    } else if (e.code === 'KeyI') {
      toggleInspector();
    } else if (e.code === 'KeyS') {
      exportPng();
    } else if (e.code === 'KeyT') {
      toggleSubtitles();
    }
  });

  fit();
  updateUI(true);
  requestAnimationFrame(loop);
  Promise.resolve().then(() => PEL.init ? PEL.init() : null).then(() => {
    if (seekT != null && Number.isFinite(seekT)) {
      mode = 'paused';
      tNow = clamp(seekT, 0, PEL.DUR - 1 / PEL.FPS);
      render(tNow);
      document.title = 'The Last Good Pelican  ' + tNow.toFixed(3) + ' s';
    } else {
      mode = 'title';
    }
    updateUI(true);
    wakeHud();
    window.__film = {
      canvas: cv,
      render: render,
      ready: true,
      dur: PEL.DUR,
      fps: PEL.FPS,
      play: play,
      pause: pause,
      seek: seekTo,
      jumpShot: jumpToShot,
      time: () => tNow,
      state: () => mode + (ac ? ' audio:' + ac.state : ' no-audio'),
      getLang: () => lang,
      setLang: setLanguage,
      setMuted: v => { if (!!v !== muted) toggleMute(); },
      setLoop: v => { if (!!v !== loopOn) toggleLoop(); },
      toggleChapters,
      toggleInspector,
      exportPng,
      inspect: () => PEL.inspectShot ? PEL.inspectShot(tNow) : null
    };
  }).catch(e => { console.error('init failed: ' + (e && e.stack || e)); });
})();
