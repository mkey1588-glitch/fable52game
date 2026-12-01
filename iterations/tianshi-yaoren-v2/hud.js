// 天师摇人 V3 · HUD 与 DOM 浮层管理（单流式叠加容器零遮挡 + 增量 DOM + 图鉴与分模式纪录）
import {
  GY, MAXL, KEYS, SYM, MODES, AFFIXES, ROW_ROLES, BONDS, RANKS,
  getActiveBonds, getUnitDetail, getWeeklyInfo,
} from './data.js';
import { currentSpinCost, liveDpsValue, slotPos } from './simulation.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function dom(tag, cls, textContent, children) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (textContent !== undefined && textContent !== null) el.textContent = String(textContent);
  if (children) {
    for (const c of children) if (c) el.appendChild(c);
  }
  return el;
}

const ALL_UNIT_KEYS = [...KEYS, 'zhongkui'];

export function createHud({ sim, renderer, onStartGame, onTitle, onContinueEndless, onAudio, onTogglePause, onToggleMute }) {
  let hoverSlot = -1;
  let hoverLegend = null;
  let pinnedLegend = null;
  let dpsOpen = typeof innerWidth === 'number' ? innerWidth >= 720 : true;
  let dpsTab = 'wave';
  let banT = 0;

  // 增量 DPS 节点缓存（保留滚动条且不吞点击）
  let dpsStruct = null;
  // 增量 UnitCard 缓存
  let ucCacheKey = '';

  const hideHome = typeof location !== 'undefined' && new URLSearchParams(location.search).get('nohome') === '1';

  function loadBest(mode) {
    try {
      const v3 = +localStorage.getItem('echo_merit_best_v3_' + mode) || 0;
      if (v3 > 0) return v3;
      if (mode === 'normal') {
        return +localStorage.getItem('echo_merit_best_v2') || +localStorage.getItem('echo_merit_best') || 0;
      }
    } catch (e) { /* 忽略 */ }
    return 0;
  }

  function saveBest(mode, score) {
    const prev = loadBest(mode);
    if (score > prev) {
      try { localStorage.setItem('echo_merit_best_v3_' + mode, '' + score); } catch (e) { /* 忽略 */ }
      return { best: score, isNew: true };
    }
    return { best: prev, isNew: false };
  }

  function loadCodex() {
    try {
      const raw = JSON.parse(localStorage.getItem('echo_merit_codex_v3') || '{}');
      return { seen: raw.seen || {}, awake: raw.awake || {} };
    } catch (e) {
      return { seen: {}, awake: {} };
    }
  }

  function markCodex(type, awake) {
    try {
      const cx = loadCodex();
      let changed = false;
      if (!cx.seen[type]) { cx.seen[type] = true; changed = true; }
      if (awake && !cx.awake[type]) { cx.awake[type] = true; changed = true; }
      if (changed) localStorage.setItem('echo_merit_codex_v3', JSON.stringify(cx));
    } catch (e) { /* 忽略 */ }
  }

  function status(t) {
    $('status').textContent = t;
  }

  function hideBannerNow() {
    clearTimeout(banT);
    const el = $('banner');
    if (el) {
      el.style.opacity = '0';
      el.style.display = 'none';
    }
  }

  function banner(t, ms = 2200) {
    const el = $('banner');
    el.textContent = t;
    el.style.display = 'block';
    el.style.opacity = '1';
    clearTimeout(banT);
    banT = setTimeout(() => {
      el.style.opacity = '0';
      el.style.display = 'none';
    }, ms);
  }

  function applyLayoutPositions(L) {
    if (!L) return;
    const px = (el, o) => {
      for (const k in o) el.style[k] = typeof o[k] === 'number' ? o[k] + 'px' : o[k];
    };
    const { W, H, P, f, m, reel, s, oy } = L;
    if (P) {
      const x0 = 12 + reel.R + 10;
      const cw = W - x0 - 10;
      px($('status'), { left: x0, top: m.y + 38, width: cw, height: 48 });
      px($('spin'), { left: x0, top: m.y + 90, width: cw, height: Math.min(104, m.h - 90 - 58) });
      px($('wave'), { left: x0, top: m.y + m.h - 50, width: cw, height: 42 });
    } else {
      px($('status'), { left: reel.x, top: 56, width: reel.R, height: 36 });
      px($('spin'), { left: reel.x, top: 98 + reel.R + 14, width: reel.R, height: 70 });
      px($('wave'), { left: reel.x, top: 98 + reel.R + 92, width: reel.R, height: 42 });
      px($('legend'), { left: reel.x, top: 98 + reel.R + 144, width: reel.R });
    }

    const fieldW = P ? W : f.w;
    px($('top'), { width: fieldW });
    px($('overlayStack'), { left: 6, top: L.top + 4, width: Math.max(200, fieldW - 12) });
    px($('tip'), { left: f.x + f.w / 2, top: Math.max(L.top + 8, oy + (GY - 34) * s) });
    if (H < 640 && P) $('tip').style.fontSize = '10px';
    else $('tip').style.fontSize = '';
  }

  function hud() {
    const S = sim.S;
    const m = MODES[S.mode];
    const mp = $('modePill');
    mp.textContent = S.mode === 'weekly' && S.weeklyKey ? S.weeklyKey : m.name.slice(0, 2);
    mp.className = S.mode;

    $('waveN').textContent = Math.max(1, S.wave);
    $('waveMax').textContent = m.maxWave === Infinity ? '/∞' : '/' + m.maxWave;
    $('gold').querySelector('b').textContent = S.gold;

    const hp = clamp(S.hp / S.maxHp, 0, 1);
    $('hpBar').style.width = hp * 100 + '%';
    $('hpBar').className = hp < 0.35 ? 'low' : '';
    $('hpTxt').textContent = `结界 ${S.hp}/${S.maxHp}`;

    $('free').style.display = S.free > 0 ? '' : 'none';
    $('free').querySelector('b').textContent = S.free;

    const cost = currentSpinCost(S);
    $('spin').disabled = !!S.spin || sim.state !== 'play' || (S.free <= 0 && S.gold < cost);
    $('cost').textContent = S.free > 0 ? '免费' : S.lucky > 0 ? `必中 · ${cost}` : S.miss >= 3 ? `保底 · ${cost}` : `${cost} 香火`;

    const w = $('wave');
    const done = S.wave >= m.maxWave;
    w.disabled = S.active || done;
    w.textContent = S.active ? `第 ${S.wave} 波激战中` : done ? '最后一波' : `开始第 ${S.wave + 1} 波`;
    w.className = !S.active && !done && S.free <= 0 && S.gold < cost ? 'go' : '';
  }

  function renderAffixBar() {
    const S = sim.S;
    const bar = $('affixBar');
    bar.textContent = '';
    if (!S.affixes || !S.affixes.length) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'flex';
    S.affixes.forEach((id) => {
      const a = AFFIXES[id];
      if (!a) return;
      const tag = dom('span', 'affixTag', `${a.name} · ${a.desc}`);
      tag.style.color = a.col;
      bar.appendChild(tag);
    });
  }

  function renderLegend() {
    const L = renderer.getL();
    const box = $('legend');
    box.textContent = '';
    if (!L || L.P) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'grid';
    KEYS.forEach((k) => {
      const d = SYM[k];
      const dot = dom('span', 'legDot');
      dot.style.background = d.col;
      dot.style.color = d.col;
      const item = dom('div', 'legItem', null, [dot, dom('span', 'legName', d.name)]);
      item.title = `${d.tip}（${d.awakeTip}）`;
      item.onmouseenter = () => {
        hoverLegend = k;
        refreshUnitCard();
      };
      item.onmouseleave = () => {
        if (hoverLegend === k) {
          hoverLegend = null;
          refreshUnitCard();
        }
      };
      item.onclick = () => {
        pinnedLegend = pinnedLegend === k ? null : k;
        sim.S.sel = -1;
        refreshUnitCard();
      };
      box.appendChild(item);
    });
  }

  function ensureDpsShell(panel) {
    if (dpsStruct) return dpsStruct;
    panel.textContent = '';
    const tabW = dom('button', 'dpsTab active', '本波');
    const tabT = dom('button', 'dpsTab', '累计');
    tabW.onclick = () => { dpsTab = 'wave'; refreshDpsPanel(); };
    tabT.onclick = () => { dpsTab = 'total'; refreshDpsPanel(); };
    const close = dom('button', 'dpsClose', '×');
    close.onclick = () => {
      dpsOpen = false;
      $('dpsBtn').className = '';
      refreshDpsPanel();
    };
    const head = dom('div', 'dpsHead', null, [
      dom('span', 'dpsTitle', '实时伤害统计'),
      dom('div', 'dpsTabs', null, [tabW, tabT]),
      close,
    ]);
    const sumLive = dom('span', null, '实时秒伤 0');
    const sumTot = dom('span', null, '本波 0');
    const summary = dom('div', 'dpsSummary', null, [sumLive, sumTot]);
    const list = dom('div', 'dpsList');
    const empty = dom('div', 'dpsEmpty', '开波后显示各法器输出占比');
    list.appendChild(empty);

    panel.appendChild(head);
    panel.appendChild(summary);
    panel.appendChild(list);

    dpsStruct = { tabW, tabT, sumLive, sumTot, list, empty, rows: new Map() };
    return dpsStruct;
  }

  function refreshDpsPanel() {
    const S = sim.S;
    const live = Math.round(liveDpsValue(S));
    $('dpsBtn').textContent = `DPS ${live}`;
    const panel = $('dpsPanel');
    if (!dpsOpen || sim.state !== 'play') {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';
    const st = ensureDpsShell(panel);

    st.tabW.className = `dpsTab${dpsTab === 'wave' ? ' active' : ''}`;
    st.tabT.className = `dpsTab${dpsTab === 'total' ? ' active' : ''}`;

    const map = dpsTab === 'wave' ? S.dps.waveByType : S.dps.totalByType;
    const tot = dpsTab === 'wave' ? S.dps.waveTotal : S.dps.allTotal;
    st.sumLive.textContent = `实时秒伤 ${live}`;
    st.sumTot.textContent = `${dpsTab === 'wave' ? '本波' : '累计'} ${Math.round(tot).toLocaleString()}`;

    const entries = Object.entries(map).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    if (!entries.length) {
      for (const rec of st.rows.values()) rec.row.style.display = 'none';
      st.empty.style.display = 'block';
      return;
    }
    st.empty.style.display = 'none';
    const maxV = entries[0][1];
    const activeKeys = new Set();

    for (const [tp, v] of entries) {
      activeKeys.add(tp);
      const sym = SYM[tp] || { name: tp, col: '#ffd24a' };
      const pct = tot > 0 ? Math.round((v / tot) * 100) : 0;
      let rec = st.rows.get(tp);
      if (!rec) {
        const nm = dom('span', 'dpsRowName', sym.name);
        nm.style.color = sym.col;
        const val = dom('span', 'dpsRowVal', '');
        const fill = dom('div', 'dpsFill');
        fill.style.background = sym.col;
        const row = dom('div', 'dpsRow', null, [
          dom('div', 'dpsRowTop', null, [nm, val]),
          dom('div', 'dpsTrack', null, [fill]),
        ]);
        rec = { row, val, fill };
        st.rows.set(tp, rec);
      }
      rec.row.style.display = 'flex';
      rec.val.textContent = `${Math.round(v).toLocaleString()} (${pct}%)`;
      rec.fill.style.width = `${Math.max(4, Math.round((v / maxV) * 100))}%`;
      st.list.appendChild(rec.row);
    }
    for (const [tp, rec] of st.rows.entries()) {
      if (!activeKeys.has(tp)) rec.row.style.display = 'none';
    }
  }

  function refreshUnitCard() {
    const L = renderer.getL();
    const S = sim.S;
    const card = $('unitCard');
    if (!L || sim.state !== 'play' || S.drag >= 0) {
      card.style.display = 'none';
      ucCacheKey = '';
      return;
    }

    let unit = null;
    let slotIdx = -1;
    let isPreview = false;

    if (S.sel >= 0 && S.units[S.sel]) {
      unit = S.units[S.sel];
      slotIdx = S.sel;
    } else if (hoverSlot >= 0 && S.units[hoverSlot]) {
      unit = S.units[hoverSlot];
      slotIdx = hoverSlot;
    } else if (hoverLegend || pinnedLegend) {
      const tp = hoverLegend || pinnedLegend;
      unit = { type: tp, layers: 0, awake: false, silence: 0, dmgWave: 0, dmgTotal: 0, kills: 0 };
      isPreview = true;
    }

    if (!unit) {
      card.style.display = 'none';
      ucCacheKey = '';
      return;
    }

    // 移动端与 DPS 面板强互斥，确保零遮挡
    if (L.P && dpsOpen) {
      dpsOpen = false;
      $('dpsBtn').className = '';
      $('dpsPanel').style.display = 'none';
    }

    const info = getUnitDetail(unit, S, slotIdx);
    const key = [
      unit.type, slotIdx, isPreview ? 1 : 0, info.layers, info.awake ? 1 : 0, info.silenced ? 1 : 0,
      info.atk, info.cd.toFixed(2), info.range, info.critRate, info.dpsEst, info.dmgWave, info.dmgTotal, info.kills,
      info.activeBonds.map((b) => b.id).join(','),
    ].join('|');

    if (key !== ucCacheKey) {
      ucCacheKey = key;
      card.textContent = '';

      const nameEl = dom('span', 'ucName kai', info.name);
      nameEl.style.color = info.col;
      const layerBadge = dom('span', 'ucBadge', isPreview ? '图鉴预览' : `${info.layers}/${MAXL} 层`);
      const awakeBadge = dom('span', `ucBadge${info.awake ? ' awake' : ''}`, info.awake ? '已觉醒' : `距觉醒差 ${Math.max(0, 3 - info.layers)} 层`);
      const close = dom('button', 'ucClose', '×');
      close.onclick = (ev) => {
        ev.stopPropagation();
        S.sel = -1;
        hoverSlot = -1;
        hoverLegend = null;
        pinnedLegend = null;
        refreshUnitCard();
      };

      const headChildren = [nameEl, layerBadge, awakeBadge];
      if (info.silenced) headChildren.push(dom('span', 'ucBadge silence', '沉默'));
      headChildren.push(close);
      card.appendChild(dom('div', 'ucHead', null, headChildren));
      card.appendChild(dom('div', 'ucTip', info.tip));

      const grid = dom('div', 'ucGrid', null, [
        dom('div', 'ucStat', null, [dom('span', null, '单发伤害'), dom('b', null, info.atk)]),
        dom('div', 'ucStat', null, [dom('span', null, '出手间隔'), dom('b', null, `${info.cd.toFixed(2)}s`)]),
        dom('div', 'ucStat', null, [dom('span', null, '有效射程'), dom('b', null, `${info.range}`)]),
        dom('div', 'ucStat', null, [dom('span', null, '暴击/暴伤'), dom('b', null, `${info.critRate}% / ${info.critMul.toFixed(2)}×`)]),
        dom('div', 'ucStat', null, [dom('span', null, '估算秒伤'), dom('b', null, info.dpsEst)]),
        dom('div', 'ucStat', null, [dom('span', null, '本波输出'), dom('b', null, info.dmgWave.toLocaleString())]),
      ]);
      card.appendChild(grid);

      if (info.specials.length) {
        const specs = dom('div', 'ucSpecs');
        for (const sp of info.specials) {
          specs.appendChild(dom('div', 'ucSpecRow', null, [
            dom('span', null, sp.label),
            dom('span', null, sp.cur),
          ]));
        }
        card.appendChild(specs);
      }

      if (info.rowRole || info.activeBonds.length) {
        const synBox = dom('div', 'ucSpecs');
        if (info.rowRole) {
          const rEl = dom('div', 'ucSpecRow', null, [
            dom('span', null, info.rowRole.name),
            dom('span', null, info.rowRole.desc),
          ]);
          rEl.firstChild.style.color = info.rowRole.col;
          synBox.appendChild(rEl);
        }
        for (const b of info.activeBonds) {
          const bEl = dom('div', 'ucSpecRow', null, [
            dom('span', null, `羁绊·${b.name}`),
            dom('span', null, b.desc),
          ]);
          bEl.firstChild.style.color = b.col;
          synBox.appendChild(bEl);
        }
        card.appendChild(synBox);
      }

      card.appendChild(dom('div', 'ucAwakeBox', `三层渡劫觉醒：${info.awakeTip}`));

      if (!isPreview) {
        card.appendChild(dom('div', 'ucFoot', null, [
          dom('span', null, `累计伤害 ${info.dmgTotal.toLocaleString()}`),
          dom('span', null, `收妖 ${info.kills} 只`),
        ]));
      }
    }

    card.style.display = 'block';
    const cw = card.offsetWidth || 258;
    const ch = card.offsetHeight || 220;
    let left;
    let top;
    if (isPreview) {
      left = Math.max(8, L.f.x + L.f.w - cw - 12);
      top = Math.max(L.top + 8, L.H - ch - 14);
    } else {
      const p = slotPos(slotIdx);
      const sx = L.ox + p.x * L.s;
      const sy = L.oy + p.y * L.s;
      left = sx + 54;
      if (left + cw > L.f.x + L.f.w - 8) left = sx - cw - 54;
      left = clamp(left, L.f.x + 8, Math.max(8, L.f.x + L.f.w - cw - 8));
      top = clamp(sy - ch * 0.65, L.top + 8, Math.max(L.top + 8, L.f.h - ch - 8));
    }
    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
  }

  function openCodex() {
    const modal = $('codexModal');
    const body = $('codexBody');
    body.textContent = '';
    const cx = loadCodex();
    const seenCnt = ALL_UNIT_KEYS.filter((k) => cx.seen[k]).length;
    const awakeCnt = ALL_UNIT_KEYS.filter((k) => cx.awake[k]).length;
    const activeBondIds = new Set(getActiveBonds(sim.S).map((b) => b.id));

    body.appendChild(dom('div', 'cxProg', `图鉴进度：已请出 ${seenCnt}/${ALL_UNIT_KEYS.length} 法器 · 已渡劫觉醒 ${awakeCnt}/${ALL_UNIT_KEYS.length}`));

    const bondSec = dom('div', 'cxSection', null, [dom('h4', null, '四组双法器羁绊')]);
    const bondGrid = dom('div', 'cxGrid');
    for (const b of BONDS) {
      const on = sim.state === 'play' && activeBondIds.has(b.id);
      const item = dom('div', `cxItem${on ? ' on' : ''}`, null, [
        dom('div', 'cxTop', null, [
          dom('span', null, `${b.name}（${SYM[b.pair[0]].name}+${SYM[b.pair[1]].name}）`),
          dom('span', 'cxTag', on ? '已激活' : '未激活'),
        ]),
        dom('div', 'cxDesc', b.desc),
      ]);
      item.firstChild.firstChild.style.color = b.col;
      bondGrid.appendChild(item);
    }
    bondSec.appendChild(bondGrid);
    body.appendChild(bondSec);

    const rowSec = dom('div', 'cxSection', null, [dom('h4', null, '八卦三排阵位加成')]);
    const rowGrid = dom('div', 'cxGrid');
    for (const r of ROW_ROLES) {
      const item = dom('div', 'cxItem', null, [
        dom('div', 'cxTop', null, [dom('span', null, r.name)]),
        dom('div', 'cxDesc', r.desc),
      ]);
      item.firstChild.firstChild.style.color = r.col;
      rowGrid.appendChild(item);
    }
    rowSec.appendChild(rowGrid);
    body.appendChild(rowSec);

    const unitSec = dom('div', 'cxSection', null, [dom('h4', null, '道门十大法器图鉴')]);
    const unitGrid = dom('div', 'cxGrid');
    for (const k of ALL_UNIT_KEYS) {
      const d = SYM[k];
      const badge = cx.awake[k] ? '已觉醒' : cx.seen[k] ? '已收录' : '未请出';
      const item = dom('div', `cxItem${cx.awake[k] ? ' on' : ''}`, null, [
        dom('div', 'cxTop', null, [dom('span', null, d.name), dom('span', 'cxTag', badge)]),
        dom('div', 'cxDesc', `${d.tip}｜觉醒：${d.awakeTip}`),
      ]);
      item.firstChild.firstChild.style.color = d.col;
      unitGrid.appendChild(item);
    }
    unitSec.appendChild(unitGrid);
    body.appendChild(unitSec);

    modal.style.display = 'flex';
  }

  function showRelics(choices) {
    const ch = $('choices');
    ch.textContent = '';
    choices.forEach((r, i) => {
      const b = dom('button', 'card', null, [
        dom('i', null, r.tag),
        dom('h3', 'kai', r.name),
        dom('p', null, r.desc),
      ]);
      b.onclick = () => {
        sim.chooseRelic(i);
      };
      ch.appendChild(b);
    });
    $('relic').style.display = 'flex';
  }

  function showTitle(selectedMode, onSelectMode) {
    $('hud').style.display = 'none';
    $('relic').style.display = 'none';
    $('unitCard').style.display = 'none';
    $('codexModal').style.display = 'none';
    hideBannerNow();

    const home = $('home');
    if (home) home.style.display = hideHome ? 'none' : 'flex';

    const scr = $('screen');
    scr.textContent = '';
    const weekly = getWeeklyInfo();

    const modeGrid = dom('div', 'modeGrid');
    Object.values(MODES).forEach((m) => {
      const bScore = loadBest(m.id);
      const tagText = m.id === 'weekly' ? weekly.key : m.tag;
      const card = dom('button', `modeCard${selectedMode === m.id ? ' active' : ''}`, null, [
        dom('div', 'modeTop', null, [
          dom('span', 'modeName kai', m.name),
          dom('span', 'modeTag', tagText),
        ]),
        dom('div', 'modeSub', m.sub + (bScore ? `（纪录 ${bScore.toLocaleString()}）` : '')),
      ]);
      card.dataset.mode = m.id;
      card.onclick = () => {
        onSelectMode(m.id);
        modeGrid.querySelectorAll('.modeCard').forEach((el) => {
          el.className = `modeCard${el.dataset.mode === m.id ? ' active' : ''}`;
        });
      };
      modeGrid.appendChild(card);
    });

    const help = dom('div', 'help', null, [
      dom('b', null, '摇人'), document.createTextNode('：9 种法器 8 条线，双印召天师印，三印召钟馗，连空 3 次保底必中'), dom('br'),
      dom('b', null, '炼化'), document.createTextNode('：拖到同类或天师印上叠层，叠 3 层觉醒；阵位分镇煞/聚灵/增幅，凑双法器激活羁绊'), dom('br'),
      dom('b', null, '天劫'), document.createTextNode('：天劫递增 / 无尽 W15 双煞与 W20 旱魃分波降临，18 件法宝构筑破局'), dom('br'),
      dom('b', null, '操作'), document.createTextNode('：空格摇人 · 回车开波 · P 暂停 · M 静音 · 1×/2×/3× 倍速'),
    ]);

    const goBtn = dom('button', 'go kai', '开坛');
    goBtn.id = 'go';
    goBtn.onclick = () => { onAudio(); onStartGame(); };

    const codexBtn = dom('button', 'btnSec', '功德图鉴');
    codexBtn.style.marginTop = '8px';
    codexBtn.onclick = () => openCodex();

    const btnWrap = dom('div', 'endBtns', null, [goBtn, codexBtn]);

    [
      dom('div', 'tag', '天师摇人 V3 · 八卦阵法羁绊版'),
      dom('h1', 'kai', '天师摇人'),
      dom('div', 'sub', '拉一把八卦功德机，排布前中后三阵位与双法器羁绊，在妖雾天劫中守住鬼门关结界。'),
      modeGrid,
      help,
      btnWrap,
    ].forEach((n) => scr.appendChild(n));

    scr.style.display = 'flex';
  }

  function showFinish(ok, S) {
    const { best: recBest, isNew } = saveBest(S.mode, S.score);
    $('hud').style.display = 'none';
    $('relic').style.display = 'none';
    $('unitCard').style.display = 'none';
    $('codexModal').style.display = 'none';
    hideBannerNow();

    const home = $('home');
    if (home) home.style.display = hideHome ? 'none' : 'flex';

    const rank = RANKS.find((r) => S.score >= r[0])[1];
    const m = MODES[S.mode];
    const maxW = m.maxWave === Infinity ? '∞' : m.maxWave;

    const scr = $('screen');
    scr.textContent = '';

    const tbl = dom('table', null, null, [
      dom('tr', null, null, [dom('td', null, '模式 / 波次'), dom('td', null, `${m.name} · 第 ${S.wave}/${maxW} 波`)]),
      dom('tr', null, null, [dom('td', null, '摇人 / 连线'), dom('td', null, `${S.stats.spins} 次 · ${S.stats.lines} 条`)]),
      dom('tr', null, null, [dom('td', null, '炼化次数'), dom('td', null, `${S.stats.merges} 次`)]),
      dom('tr', null, null, [dom('td', null, '收妖总数'), dom('td', null, `${S.stats.kills} 只`)]),
      dom('tr', null, null, [dom('td', null, '总输出 / 最高一击'), dom('td', null, `${Math.round(S.dps.allTotal).toLocaleString()} / ${S.stats.maxDmg.toLocaleString()}`)]),
    ]);

    const btns = dom('div', 'endBtns');
    if (ok && S.mode === 'normal') {
      const endlessBtn = dom('button', 'btnEndless kai', '继续无尽镇妖');
      endlessBtn.onclick = () => { onAudio(); onContinueEndless(); };
      btns.appendChild(endlessBtn);
    }
    const againBtn = dom('button', 'go kai', '再摇一局');
    againBtn.id = 'go';
    againBtn.onclick = () => { onAudio(); onStartGame(); };
    const titleBtn = dom('button', 'btnSec', '切换模式');
    titleBtn.onclick = () => onTitle();
    btns.appendChild(againBtn);
    btns.appendChild(titleBtn);

    const heading = dom('h1', 'kai', ok ? '镇妖大捷' : '功亏一篑');
    heading.style.fontSize = 'clamp(36px,8.5vw,66px)';
    const rec = dom('div', null, isNew ? `${m.name}新纪录！` : `${m.name}最高 ${recBest.toLocaleString()} 功德`);
    rec.style.fontSize = '13px';
    rec.style.color = '#7df0ff';

    [
      dom('div', 'tag', ok ? `${m.name}全清` : `${m.name} · 结界破了`),
      heading,
      dom('div', 'rank kai', rank),
      dom('div', 'big', S.score.toLocaleString()),
      rec,
      tbl,
      btns,
    ].forEach((n) => scr.appendChild(n));

    scr.style.display = 'flex';
  }

  function toggleDps() {
    dpsOpen = !dpsOpen;
    $('dpsBtn').className = dpsOpen ? 'on' : '';
    const L = renderer.getL();
    if (L && L.P && dpsOpen) {
      sim.S.sel = -1;
      hoverSlot = -1;
      pinnedLegend = null;
      refreshUnitCard();
    }
    refreshDpsPanel();
  }

  return {
    get hoverSlot() { return hoverSlot; },
    setHoverSlot: (v) => { hoverSlot = v; },
    clearHover: () => {
      hoverSlot = -1;
      hoverLegend = null;
      pinnedLegend = null;
      refreshUnitCard();
    },
    setDpsOpen: (v) => {
      dpsOpen = !!v;
      $('dpsBtn').className = dpsOpen ? 'on' : '';
      refreshDpsPanel();
    },
    isDpsOpen: () => dpsOpen,
    toggleDps,
    status,
    banner,
    hideBannerNow,
    applyLayoutPositions,
    hud,
    renderAffixBar,
    renderLegend,
    refreshDpsPanel,
    refreshUnitCard,
    openCodex,
    markCodex,
    showRelics,
    showTitle,
    showFinish,
    onNewGameUI: () => {
      const home = $('home');
      if (home) home.style.display = 'none';
      $('screen').style.display = 'none';
      $('relic').style.display = 'none';
      $('codexModal').style.display = 'none';
      $('hud').style.display = 'block';
      $('tip').style.display = '';
      $('speed').textContent = '1×';
      const L = renderer.getL();
      dpsOpen = L ? !L.P : (innerWidth >= 720);
      $('dpsBtn').className = dpsOpen ? 'on' : '';
      hoverSlot = -1;
      hoverLegend = null;
      pinnedLegend = null;
      renderAffixBar();
      renderLegend();
      hud();
      refreshDpsPanel();
      refreshUnitCard();
    },
    resetDpsShell: () => { dpsStruct = null; ucCacheKey = ''; },
    bindTopButtons: () => {
      $('dpsBtn').onclick = toggleDps;
      $('pauseBtn').onclick = onTogglePause;
      $('mute').onclick = onToggleMute;
      $('codexBtn').onclick = openCodex;
      $('codexClose').onclick = () => { $('codexModal').style.display = 'none'; };
    },
  };
}
