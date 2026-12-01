import { SWEETS, SWEET_ORDER, ANTS, ANT_ORDER, SPELLS, SPELL_ORDER, SWEET_CATS, ANT_CATS } from './data.js';
import { t, getLang } from './i18n.js';
import { calcEarlyWaveBonus } from './state.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function drawAtlasThumb(canvas, A, spriteId, pose = 'idle', wear = null) {
  const w = canvas.width;
  const h = canvas.height;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, w, h);
  if (!A || !A.frames || !A.imgs) return;
  const f = A.frames[`${spriteId}/${pose}/0`] || A.frames[`${spriteId}/idle/0`] || A.frames[`${spriteId}/walk/0`];
  if (!f || !A.imgs[f.p]) return;
  const pad = 6;
  const s = Math.min((w - pad * 2) / f.w, (h - pad * 2) / f.h);
  const dx = (w - f.w * s) / 2;
  const dy = (h - f.h * s) / 2;
  g.drawImage(A.imgs[f.p], f.x, f.y, f.w, f.h, dx, dy, f.w * s, f.h * s);

  if (wear === 'flag') {
    const wf = A.frames['flag/idle/0'];
    if (wf && A.imgs[wf.p]) g.drawImage(A.imgs[wf.p], wf.x, wf.y, wf.w, wf.h, dx + f.w * s * 0.62, dy + 2, wf.w * s * 0.7, wf.h * s * 0.7);
  } else if (wear === 'leaf') {
    const wf = A.frames['leaf/whole/0'];
    if (wf && A.imgs[wf.p]) g.drawImage(A.imgs[wf.p], wf.x, wf.y, wf.w, wf.h, dx + f.w * s * 0.35, dy, wf.w * s * 0.85, wf.h * s * 0.85);
  } else if (wear === 'cap') {
    const wf = A.frames['cap/a/0'];
    if (wf && A.imgs[wf.p]) g.drawImage(A.imgs[wf.p], wf.x, wf.y, wf.w, wf.h, dx + f.w * s * 0.12, dy - 2, wf.w * s * 0.9, wf.h * s * 0.9);
  }
}

export function getAntTraits(id) {
  const d = ANTS[id];
  if (!d) return [];
  const traits = [];
  if (d.boss) traits.push('traitBoss');
  if (d.armor > 0) traits.push('traitArmored');
  if (d.speed >= 0.36) traits.push('traitFast');
  if (d.steal) traits.push('traitSteal');
  if (d.bomb) traits.push('traitBomb');
  if (d.fly) traits.push('traitFly');
  if (d.hex) traits.push('traitHex');
  if (d.heal) traits.push('traitHeal');
  if (d.heavy && !d.boss) traits.push('traitHeavy');
  if (id === 'tiny') traits.push('traitSwarm');
  if (id === 'flag') traits.push('traitBanner');
  if (id === 'worker') traits.push('traitScout');
  return traits;
}

export function createOverlayUI({ A, audio, actions }) {
  const quickBar = document.getElementById('quick-bar');
  const modal = document.getElementById('guide-modal');

  const state = {
    open: false,
    wasPausedBeforeGuide: false,
    tab: 'sweets', // 'sweets' | 'ants' | 'spells'
    filter: 'all',
    selectedId: 'gumball',
    lastSignature: '',
  };

  // Build Quick Bar buttons safely via DOM API
  const btnPlay = el('button', 'qb-btn qb-primary');
  btnPlay.type = 'button';
  btnPlay.dataset.action = 'play';

  const btnRetry = el('button', 'qb-btn');
  btnRetry.type = 'button';
  btnRetry.dataset.action = 'retry';

  const btnSpeed = el('button', 'qb-btn');
  btnSpeed.type = 'button';
  btnSpeed.dataset.action = 'speed';

  const btnEarly = el('button', 'qb-btn qb-accent');
  btnEarly.type = 'button';
  btnEarly.dataset.action = 'early';

  const btnGuide = el('button', 'qb-btn');
  btnGuide.type = 'button';
  btnGuide.dataset.action = 'guide';

  const btnMute = el('button', 'qb-btn');
  btnMute.type = 'button';
  btnMute.dataset.action = 'mute';

  const btnLang = el('button', 'qb-btn qb-lang');
  btnLang.type = 'button';
  btnLang.dataset.action = 'lang';

  quickBar.replaceChildren(btnPlay, btnRetry, btnSpeed, btnEarly, btnGuide, btnMute, btnLang);

  btnPlay.addEventListener('click', (e) => { e.stopPropagation(); actions.onPlayPause(); });
  btnRetry.addEventListener('click', (e) => { e.stopPropagation(); actions.onRetry(); });
  btnSpeed.addEventListener('click', (e) => { e.stopPropagation(); actions.onToggleSpeed(); });
  btnEarly.addEventListener('click', (e) => { e.stopPropagation(); actions.onEarlyWave(); });
  btnGuide.addEventListener('click', (e) => { e.stopPropagation(); toggleGuide(); });
  btnMute.addEventListener('click', (e) => { e.stopPropagation(); actions.onToggleMute(); });
  btnLang.addEventListener('click', (e) => { e.stopPropagation(); actions.onToggleLang(); });

  // Build Guide Modal Skeleton
  const dialog = el('div', 'gm-card');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'gm-title');

  const header = el('div', 'gm-header');
  const titleWrap = el('div', 'gm-title-wrap');
  const titleEl = el('h2', 'gm-title');
  titleEl.id = 'gm-title';
  const subEl = el('p', 'gm-sub');
  titleWrap.append(titleEl, subEl);

  const headerRight = el('div', 'gm-header-actions');
  const modalLangBtn = el('button', 'qb-btn qb-lang');
  modalLangBtn.type = 'button';
  modalLangBtn.addEventListener('click', () => actions.onToggleLang());

  const closeBtn = el('button', 'gm-close');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeGuide());
  headerRight.append(modalLangBtn, closeBtn);
  header.append(titleWrap, headerRight);

  const tabsRow = el('div', 'gm-tabs');
  const filterRow = el('div', 'gm-filters');
  const bodyWrap = el('div', 'gm-body');
  const gridEl = el('div', 'gm-grid');
  const detailEl = el('div', 'gm-detail');
  bodyWrap.append(gridEl, detailEl);

  dialog.append(header, tabsRow, filterRow, bodyWrap);
  modal.replaceChildren(dialog);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeGuide();
  });

  function renderTabsAndFilters() {
    titleEl.textContent = t('guideTitle');
    subEl.textContent = t('guideSubtitle');
    closeBtn.textContent = `✕ ${t('guideClose')}`;
    closeBtn.setAttribute('aria-label', t('guideClose'));
    modalLangBtn.textContent = t('qbLang');

    const tabs = [
      { id: 'sweets', label: t('guideTabSweets') },
      { id: 'ants', label: t('guideTabAnts') },
      { id: 'spells', label: t('guideTabSpells') },
    ];
    const tabBtns = tabs.map((tb) => {
      const b = el('button', `gm-tab${state.tab === tb.id ? ' active' : ''}`, tb.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        state.tab = tb.id;
        state.filter = 'all';
        state.selectedId = tb.id === 'sweets' ? SWEET_ORDER[0] : tb.id === 'ants' ? ANT_ORDER[0] : SPELL_ORDER[0];
        audio.sfx('click');
        renderGuideContent();
      });
      return b;
    });
    tabsRow.replaceChildren(...tabBtns);

    let filters = [];
    if (state.tab === 'sweets') {
      filters = [
        { id: 'all', label: t('guideFilterAll') },
        { id: 'offense', label: t('guideFilterOffense') },
        { id: 'defense', label: t('guideFilterDefense') },
        { id: 'utility', label: t('guideFilterUtility') },
      ];
    } else if (state.tab === 'ants') {
      filters = [
        { id: 'all', label: t('guideFilterAll') },
        { id: 'vanguard', label: t('guideFilterVanguard') },
        { id: 'special', label: t('guideFilterSpecial') },
        { id: 'armored', label: t('guideFilterArmored') },
      ];
    }
    const filterBtns = filters.map((fl) => {
      const b = el('button', `gm-filter${state.filter === fl.id ? ' active' : ''}`, fl.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        state.filter = fl.id;
        audio.sfx('click');
        renderGuideContent();
      });
      return b;
    });
    filterRow.replaceChildren(...filterBtns);
    filterRow.style.display = filters.length ? 'flex' : 'none';
  }

  function renderDetailCard() {
    detailEl.replaceChildren();
    if (state.tab === 'sweets') {
      const id = SWEET_ORDER.includes(state.selectedId) ? state.selectedId : SWEET_ORDER[0];
      const d = SWEETS[id];
      const top = el('div', 'gm-detail-head');
      const thumb = el('canvas', 'gm-detail-thumb');
      thumb.width = 96;
      thumb.height = 96;
      drawAtlasThumb(thumb, A, id, 'idle');

      const meta = el('div', 'gm-detail-meta');
      const badge = el('span', 'gm-pill', t(`sweet_${id}_role`));
      const name = el('h3', 'gm-detail-name', t(`sweet_${id}_name`));
      const desc = el('p', 'gm-detail-desc', t(`sweet_${id}_desc`));
      meta.append(badge, name, desc);
      top.append(thumb, meta);

      const stats = el('div', 'gm-stats');
      const statItems = [
        [t('guideCost'), `${d.cost} ${t('guideSugarUnit')}`],
        [t('guideHp'), d.hp >= 9999 ? t('guideInfinite') : String(d.hp)],
        [t('guideRecharge'), t('guideSeconds', { s: d.recharge })],
      ];
      for (const [k, v] of statItems) {
        const box = el('div', 'gm-stat');
        box.append(el('span', 'gm-stat-k', k), el('strong', 'gm-stat-v', v));
        stats.append(box);
      }

      const sec1 = el('div', 'gm-callout');
      sec1.append(el('div', 'gm-callout-title', t('guideCounters')), el('p', 'gm-callout-body', t(`sweet_${id}_counter`)));
      const sec2 = el('div', 'gm-callout gm-callout-tip');
      sec2.append(el('div', 'gm-callout-title', t('guideTactic')), el('p', 'gm-callout-body', t(`sweet_${id}_tip`)));

      detailEl.append(top, stats, sec1, sec2);
    } else if (state.tab === 'ants') {
      const id = ANT_ORDER.includes(state.selectedId) ? state.selectedId : ANT_ORDER[0];
      const d = ANTS[id];
      const top = el('div', 'gm-detail-head');
      const thumb = el('canvas', 'gm-detail-thumb');
      thumb.width = 96;
      thumb.height = 96;
      drawAtlasThumb(thumb, A, d.sprite || id, 'walk', d.wear || null);

      const meta = el('div', 'gm-detail-meta');
      const traitsWrap = el('div', 'gm-traits');
      for (const tr of getAntTraits(id)) {
        traitsWrap.append(el('span', 'gm-pill gm-pill-ant', t(tr)));
      }
      const name = el('h3', 'gm-detail-name', t(`ant_${id}_name`));
      const desc = el('p', 'gm-detail-desc', t(`ant_${id}_desc`));
      meta.append(traitsWrap, name, desc);
      top.append(thumb, meta);

      const stats = el('div', 'gm-stats');
      const statItems = [
        [t('guideHp'), String(d.hp)],
        [t('guideArmor'), d.armor ? String(d.armor) : '0'],
        [t('guideSpeed'), `${(d.speed / 0.258).toFixed(1)}x`],
        [t('guideBite'), d.bite ? `${d.bite}/s` : '—'],
      ];
      for (const [k, v] of statItems) {
        const box = el('div', 'gm-stat');
        box.append(el('span', 'gm-stat-k', k), el('strong', 'gm-stat-v', v));
        stats.append(box);
      }

      const sec1 = el('div', 'gm-callout');
      sec1.append(el('div', 'gm-callout-title', t('guideCounters')), el('p', 'gm-callout-body', t(`ant_${id}_counter`)));
      const sec2 = el('div', 'gm-callout gm-callout-tip');
      sec2.append(el('div', 'gm-callout-title', t('guideTactic')), el('p', 'gm-callout-body', t(`ant_${id}_tip`)));

      detailEl.append(top, stats, sec1, sec2);
    } else {
      const id = SPELL_ORDER.includes(state.selectedId) ? state.selectedId : SPELL_ORDER[0];
      const sp = SPELLS[id];
      const top = el('div', 'gm-detail-head');
      const thumb = el('canvas', 'gm-detail-thumb');
      thumb.width = 96;
      thumb.height = 96;
      drawAtlasThumb(thumb, A, sp.icon, 'idle');

      const meta = el('div', 'gm-detail-meta');
      meta.append(
        el('span', 'gm-pill', `Rush ${sp.cost}%`),
        el('h3', 'gm-detail-name', t(`spell_${id}_name`)),
        el('p', 'gm-detail-desc', t(`spell_${id}_desc`)),
      );
      top.append(thumb, meta);

      const sec1 = el('div', 'gm-callout gm-callout-tip');
      sec1.append(el('div', 'gm-callout-title', t('guideTactic')), el('p', 'gm-callout-body', t(`spell_${id}_tip`)));

      const tipsBox = el('div', 'gm-callout');
      tipsBox.append(el('div', 'gm-callout-title', t('guideTipsTitle')));
      const ul = el('ul', 'gm-tips-list');
      for (const k of ['guideTip1', 'guideTip2', 'guideTip3', 'guideTip4']) {
        ul.append(el('li', '', t(k)));
      }
      tipsBox.append(ul);

      detailEl.append(top, sec1, tipsBox);
    }
  }

  function renderGrid() {
    const cards = [];
    if (state.tab === 'sweets') {
      const list = SWEET_ORDER.filter((id) => state.filter === 'all' || SWEET_CATS[id] === state.filter);
      if (!list.includes(state.selectedId) && list.length) state.selectedId = list[0];
      for (const id of list) {
        const d = SWEETS[id];
        const card = el('button', `gm-item${state.selectedId === id ? ' selected' : ''}`);
        card.type = 'button';
        const cv = el('canvas', 'gm-item-thumb');
        cv.width = 64;
        cv.height = 64;
        drawAtlasThumb(cv, A, id, 'idle');
        const info = el('div', 'gm-item-info');
        info.append(
          el('div', 'gm-item-name', t(`sweet_${id}_name`)),
          el('div', 'gm-item-sub', `${d.cost} ${t('guideSugarUnit')} · ${t(`sweet_${id}_role`)}`),
        );
        card.append(cv, info);
        card.addEventListener('click', () => {
          state.selectedId = id;
          audio.sfx('pick');
          renderGrid();
          renderDetailCard();
        });
        cards.push(card);
      }
    } else if (state.tab === 'ants') {
      const list = ANT_ORDER.filter((id) => state.filter === 'all' || ANT_CATS[id] === state.filter);
      if (!list.includes(state.selectedId) && list.length) state.selectedId = list[0];
      for (const id of list) {
        const d = ANTS[id];
        const card = el('button', `gm-item${state.selectedId === id ? ' selected' : ''}`);
        card.type = 'button';
        const cv = el('canvas', 'gm-item-thumb');
        cv.width = 64;
        cv.height = 64;
        drawAtlasThumb(cv, A, d.sprite || id, 'walk', d.wear || null);
        const info = el('div', 'gm-item-info');
        const totalHp = d.hp + (d.armor || 0);
        info.append(
          el('div', 'gm-item-name', t(`ant_${id}_name`)),
          el('div', 'gm-item-sub', `${t('guideHp')} ${totalHp}${d.armor ? ` (${d.armor} ${t('guideArmor')})` : ''}`),
        );
        card.append(cv, info);
        card.addEventListener('click', () => {
          state.selectedId = id;
          audio.sfx('pick');
          renderGrid();
          renderDetailCard();
        });
        cards.push(card);
      }
    } else {
      for (const id of SPELL_ORDER) {
        const sp = SPELLS[id];
        const card = el('button', `gm-item${state.selectedId === id ? ' selected' : ''}`);
        card.type = 'button';
        const cv = el('canvas', 'gm-item-thumb');
        cv.width = 64;
        cv.height = 64;
        drawAtlasThumb(cv, A, sp.icon, 'idle');
        const info = el('div', 'gm-item-info');
        info.append(
          el('div', 'gm-item-name', t(`spell_${id}_name`)),
          el('div', 'gm-item-sub', `Rush ${sp.cost}%`),
        );
        card.append(cv, info);
        card.addEventListener('click', () => {
          state.selectedId = id;
          audio.sfx('pick');
          renderGrid();
          renderDetailCard();
        });
        cards.push(card);
      }
    }
    gridEl.replaceChildren(...cards);
  }

  function renderGuideContent() {
    renderTabsAndFilters();
    renderGrid();
    renderDetailCard();
  }

  function openGuide(initialTab = null) {
    if (initialTab) {
      state.tab = initialTab;
      state.filter = 'all';
      state.selectedId = initialTab === 'ants' ? ANT_ORDER[0] : initialTab === 'spells' ? SPELL_ORDER[0] : SWEET_ORDER[0];
    }
    state.wasPausedBeforeGuide = actions.pauseForModal();
    state.open = true;
    modal.hidden = false;
    renderGuideContent();
    closeBtn.focus();
  }

  function closeGuide() {
    if (!state.open) return;
    state.open = false;
    modal.hidden = true;
    actions.resumeFromModal(state.wasPausedBeforeGuide);
    btnGuide.focus();
  }

  function toggleGuide() {
    audio.sfx('click');
    if (state.open) closeGuide();
    else openGuide();
  }

  function syncQuickBar({ scene, G, save, fastSpeed }) {
    const lang = getLang();
    const isPlay = scene === 'play' && G;
    const isOver = Boolean(isPlay && G.over);
    const moreWaves = Boolean(isPlay && !isOver && (G.lv.endless || G.wave < G.lv.waves - 1));
    const bonus = moreWaves ? calcEarlyWaveBonus(G.waveT) : 0;
    const muted = audio.muted;

    const sig = [
      lang,
      scene,
      isPlay ? (G.paused ? 'p' : 'r') : 'n',
      isOver ? 'o' : 'a',
      isPlay ? (fastSpeed ? '2' : '1') : '0',
      moreWaves ? bonus : -1,
      muted ? 'm' : 'u',
      save.unlocked > 1 ? 'c' : 's',
      state.open ? 'g1' : 'g0',
    ].join('|');

    if (sig === state.lastSignature) return;
    state.lastSignature = sig;

    // Play / Pause / Retry button
    if (scene === 'title') {
      btnPlay.textContent = save.unlocked > 1 ? t('qbContinue') : t('qbPlay');
    } else if (scene === 'levels') {
      btnPlay.textContent = t('qbPlay');
    } else if (isOver) {
      btnPlay.textContent = t('qbRetry');
    } else if (isPlay) {
      btnPlay.textContent = G.paused ? t('qbResume') : t('qbPause');
    } else {
      btnPlay.textContent = t('qbPlay');
    }
    btnPlay.setAttribute('aria-label', t('qbPlayAria'));

    // Retry button (visible in play scene)
    btnRetry.hidden = !isPlay || isOver;
    btnRetry.textContent = t('qbRetry');
    btnRetry.setAttribute('aria-label', t('qbRetryAria'));

    // Speed button
    btnSpeed.hidden = !isPlay;
    btnSpeed.textContent = fastSpeed ? t('qbSpeed2') : t('qbSpeed1');
    btnSpeed.classList.toggle('is-active', Boolean(fastSpeed));
    btnSpeed.setAttribute('aria-label', t('qbSpeedAria'));

    // Early Wave button
    btnEarly.hidden = !isPlay;
    btnEarly.disabled = !moreWaves || G.paused || bonus <= 0;
    btnEarly.textContent = bonus > 0 ? t('qbEarlyBonus', { bonus }) : t('qbEarly');
    btnEarly.setAttribute('aria-label', t('qbEarlyAria'));

    // Field Guide
    btnGuide.textContent = t('qbGuide');
    btnGuide.classList.toggle('is-active', state.open);
    btnGuide.setAttribute('aria-label', t('qbGuideAria'));

    // Mute
    btnMute.textContent = muted ? t('qbUnmute') : t('qbMute');
    btnMute.classList.toggle('is-muted', muted);
    btnMute.setAttribute('aria-label', t('qbMuteAria'));

    // Lang
    btnLang.textContent = t('qbLang');
    btnLang.setAttribute('aria-label', t('qbLangAria'));
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
  }

  return {
    get isOpen() { return state.open; },
    openGuide,
    closeGuide,
    toggleGuide,
    syncQuickBar,
    refreshLanguage() {
      state.lastSignature = '';
      if (state.open) renderGuideContent();
    },
  };
}
