import {
  chirp,
  playCleanSweep,
  playHappySqueak,
  playTreatDrop,
  playUiClick,
  resumeAudio,
  suspendAudio,
  toggleSound
} from './audio.js';
import {
  actionLabel,
  applyStaticTranslations,
  clockAt,
  coatLabel,
  dayText,
  format2,
  formatEvent,
  getLang,
  habitatThemeLabel,
  setLang,
  stageLabel,
  t,
  traitLabel,
  wheelThemeLabel
} from './i18n.js';
import { CHARTS, icon, injectSymbols, safeIconName } from './icons.js';
import {
  exportPedigreePng,
  initPedigreeModal,
  openPedigreeModal,
  refreshPedigreeIfOpen,
  resetPedigreeSelection
} from './pedigree.js';
import {
  addNote,
  birth,
  cleanBedding,
  cycleHabitatTheme,
  cycleWheelTheme,
  rebuildGrid,
  recommendPairing,
  seedInitialActions,
  spawnTreat,
  step,
  toggleTunnel
} from './sim.js';
import {
  ACTION_COLORS,
  CAPACITY,
  COATS,
  HABITAT_THEMES,
  MAX_PENDING_SECONDS,
  WHEEL_THEMES,
  ageOf,
  clamp,
  exportSnapshotJSON,
  initialState,
  loadColony,
  parseAndMigrateSnapshot,
  saveColony,
  snapshotFileName,
  stageKeyOf
} from './state.js';
import {
  applyHabitatTheme,
  applyWheelTheme,
  captureHabitatPhoto,
  clearPointerState,
  disposeWorld,
  getDropMode,
  getMemoryStats,
  getPortraits,
  getSelectedId,
  initWorld,
  isDirectorOn,
  isDragging,
  renderFrame,
  resetCamera,
  resize,
  selectHam,
  setDropMode,
  stepWheelPhysics,
  syncAfterSnapshot,
  syncAnimals,
  syncSoiledSpots,
  syncTreats,
  syncTunnel,
  toggleDirector,
  triggerCleanEffect,
  updateCameraLabels,
  updateCanvasAria,
  updateLight
} from './world.js';

function $(id) {
  return document.getElementById(id);
}

function escapeText(str) {
  return String(str).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

let state = null;
let tab = 'habitat';
let filter = 'all';
let lastEventVersion = 0;
let currentJournalStamp = '';
let uiStamp = '';
let rosterKeys = '';
let previousStats = '';
let previousLight = '';
let lastActive = '';
let lastArtKey = '';
let toastTimer = null;
let resetArmed = false;
let resetArmTimer = null;

let pendingSeconds = 0;
let lastAdvance = 0;
let lastDraw = 0;
let lastShadow = -1e5;
let lastUI = -1e5;
let lastSave = 0;
let active = false;
let threeLoaded = false;

let awayReport = null;

function createAwayTracker(seconds) {
  return {
    awaySeconds: seconds,
    births: [],
    deaths: [],
    foodUsed: 0,
    waterUsed: 0,
    wheelByHam: new Map(),
    newCoats: []
  };
}

const simCallbacks = {
  onEvent() {
    lastEventVersion++;
  },
  onTreatArrive() {
    playHappySqueak();
  },
  onTreatConsumed() {
    syncTreats();
    updateUI();
  },
  onTreatEvicted() {
    syncTreats();
  },
  onResidentRemoved(id) {
    if (getSelectedId() === id) selectHam(null);
  },
  onBirth(child, isNewCoat) {
    if (isNewCoat) {
      toast(t('toast.almanacUnlock', { coat: coatLabel(child.coat), name: child.name }));
      if (awayReport) awayReport.newCoats.push(child.coat);
    }
    if (awayReport) awayReport.births.push(child.name);
  },
  onDeath(h) {
    if (awayReport) awayReport.deaths.push(h.name);
  },
  onConsumeSupply(key, amt) {
    if (!awayReport) return;
    if (key === 'food') awayReport.foodUsed += amt;
    else if (key === 'water') awayReport.waterUsed += amt;
  },
  onWheelStep(h, dt) {
    if (!awayReport) return;
    awayReport.wheelByHam.set(h.name, (awayReport.wheelByHam.get(h.name) || 0) + dt);
  }
};

function toast(message) {
  const el = $('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function save() {
  const ok = saveColony(state, pendingSeconds);
  const saveEl = $('saveinfo');
  if (saveEl) {
    saveEl.innerHTML = icon('save') + escapeText(t(ok ? 'footer.save' : 'footer.saveError'));
  }
}

function renderStatsShell() {
  const items = [
    ['paw', t('stats.pop'), 'lime'],
    ['sprout', t('stats.births'), 'aqua'],
    ['leaf', t('stats.deaths'), 'coral'],
    ['tree', t('stats.gen'), 'violet']
  ];
  $('stats').innerHTML = items
    .map(
      ([ico, label, tone], k) =>
        `<div class="stat" style="--tone:var(--${tone})">` +
        `<div class="stat-name">${icon(ico)}${escapeText(label)}</div>` +
        `<div class="statline"><b class="figure" id="stat${k}">0</b>` +
        `<span aria-hidden="true" class="statart"><svg viewBox="0 0 76 24">${CHARTS[k]}</svg></span></div></div>`
    )
    .join('');
  previousStats = '';
  lastArtKey = '';
}

function renderRoster() {
  const portraits = getPortraits();
  const keys = state.residents.map((h) => h.id).join('.') + '-' + portraits.length + '-' + getLang();
  if (rosterKeys !== keys) {
    rosterKeys = keys;
    $('roster').innerHTML = state.residents
      .map(
        (h) =>
          `<button class="resident" id="res${h.id}" data-id="${h.id}">` +
          `<img class="face" alt="" src="${portraits[h.coat] || ''}">` +
          `<span class="rtext"><span class="rname">${escapeText(h.name)}</span>` +
          `<span class="rstate"><i class="dot"></i><span></span></span></span>` +
          `${icon('chev')}</button>`
      )
      .join('');
  }
  for (const h of state.residents) {
    const btn = $('res' + h.id);
    if (!btn) continue;
    const text = actionLabel(h.action, h.phase);
    const [dot, span] = btn.querySelector('.rstate').children;
    if (span.textContent !== text) {
      span.textContent = text;
      dot.style.background = ACTION_COLORS[h.action] || '#b8d09b';
      btn.setAttribute('aria-label', `${h.name}: ${text}`);
    }
  }
}

function renderDetail(h) {
  const portraits = getPortraits();
  const pairSig = state.pairBoost ? `${state.pairBoost.idA}-${state.pairBoost.idB}` : 'none';
  const resIds = state.residents.map((r) => r.id).join(',');
  const key = `${h.id}-${portraits.length}-${getLang()}-${pairSig}-${resIds}`;
  if (uiStamp !== key) {
    uiStamp = key;
    const famHtml = h.parent
      ? `${escapeText(t('detail.family'))} <strong>${escapeText(h.parent + (h.otherParent ? ' × ' + h.otherParent : ''))}</strong>`
      : escapeText(t('detail.founder'));

    const others = state.residents.filter((a) => a.id !== h.id);
    const pairOptions = others
      .map((a) => `<option value="${a.id}">${escapeText(a.name)} (${escapeText(coatLabel(a.coat))})</option>`)
      .join('');

    let pairActiveHtml = '';
    if (state.pairBoost && state.t < state.pairBoost.expiresAt) {
      const pA = state.residents.find((a) => a.id === state.pairBoost.idA);
      const pB = state.residents.find((a) => a.id === state.pairBoost.idB);
      if (pA && pB) {
        pairActiveHtml = `<div class="pair-active-badge">${escapeText(
          t('pair.active', { a: pA.name, b: pB.name })
        )}</div>`;
      }
    }

    $('detail').innerHTML =
      `<div class="detailhero"><img class="face" alt="" src="${portraits[h.coat] || ''}">` +
      `<div><strong>${escapeText(h.name)}</strong><small id="age"></small></div></div>` +
      `<div class="needs">${[
        ['food', t('need.food'), 'gold'],
        ['water', t('need.water'), 'aqua'],
        ['energy', t('need.energy'), 'lime'],
        ['social', t('need.social'), 'violet'],
        ['joy', t('need.joy'), 'blush']
      ]
        .map(
          ([k, label, c]) =>
            `<div class="need"><div class="needhead">${escapeText(label)}<span id="n${k}"></span></div>` +
            `<div class="bar"><i id="b${k}" style="background:var(--${c})"></i></div></div>`
        )
        .join('')}</div>` +
      `<div class="detailstate"><i class="dot" id="ddot"></i><span id="daction"></span></div>` +
      `<div class="detailmeta"><span>${escapeText(t('detail.gen'))} <strong>${format2(h.gen)}</strong></span>` +
      `<strong>${escapeText(traitLabel(h.trait))}</strong></div>` +
      `<div class="detailmeta"><span>${escapeText(t('detail.coat'))} <strong>${escapeText(coatLabel(h.coat))}</strong></span>` +
      `<span>${famHtml}</span></div>` +
      `<div class="pair-box"><div class="pair-title">${icon('nest')}<span>${escapeText(t('pair.title'))}</span></div>` +
      `<div class="pair-row"><select class="pair-select" id="pairSelect" aria-label="${escapeText(t('pair.title'))}">` +
      `<option value="">${escapeText(t('pair.selectPartner'))}</option>${pairOptions}</select>` +
      `<button class="pedigree-btn" id="pairBtn" type="button">${escapeText(t('pair.btn'))}</button></div>${pairActiveHtml}</div>` +
      `<button class="pedigree-inline-btn" id="detailPedigreeBtn" type="button">${icon('lineage')}${escapeText(t('detail.viewPedigree'))}</button>`;

    $('detailPedigreeBtn').onclick = () => openPedigreeModal(h.id);
    $('pairBtn').onclick = () => {
      const partnerId = Number($('pairSelect')?.value);
      if (!partnerId) return;
      const res = recommendPairing(state, h.id, partnerId, simCallbacks);
      if (res.ok) {
        playUiClick();
        toast(t('pair.toast', { a: res.pairA, b: res.pairB }));
        uiStamp = '';
        updateUI();
        save();
      }
    };
  }
  $('age').textContent = t('detail.age', {
    stage: stageLabel(stageKeyOf(state, h)),
    days: Math.floor(ageOf(state, h))
  });
  $('daction').textContent = actionLabel(h.action, h.phase);
  $('ddot').style.background = ACTION_COLORS[h.action] || '#b8d09b';
  for (const [k, v] of Object.entries(h.needs)) {
    const nEl = $('n' + k);
    const bEl = $('b' + k);
    if (nEl) nEl.textContent = Math.round(v) + '%';
    if (bEl) bEl.style.width = clamp(v, 0, 100) + '%';
  }
}

function renderJournal() {
  const stamp = filter + '-' + lastEventVersion + '-' + state.events.length + '-' + getLang();
  if (stamp === currentJournalStamp) return;
  currentJournalStamp = stamp;
  const events =
    filter === 'life'
      ? state.milestones
      : state.events.filter((e) => filter === 'all' || e.kind === filter);
  $('events').innerHTML = events.length
    ? events
        .map(
          (e) =>
            `<div class="event"><span class="eventicon">${icon(safeIconName(e.icon, 'paw'))}</span>` +
            `<time>${escapeText(dayText(e.t))}</time><span>${escapeText(formatEvent(e))}</span></div>`
        )
        .join('')
    : `<p class="empty">${escapeText(t('journal.empty'))}</p>`;
}

function updateCareToolbar() {
  const cleanPct = Math.round(state.cleanliness);
  const cleanBadge = $('cleanBadge');
  if (cleanBadge) cleanBadge.textContent = cleanPct + '%';

  const wheelTheme = WHEEL_THEMES[state.wheelTheme] || WHEEL_THEMES.sage;
  const wSwatch = $('wheelSwatch');
  const wBadge = $('wheelBadge');
  if (wSwatch) wSwatch.style.background = wheelTheme.swatch;
  if (wBadge) wBadge.textContent = wheelThemeLabel(wheelTheme.id);

  const habTheme = HABITAT_THEMES[state.habitatTheme] || HABITAT_THEMES.sunflower;
  const tSwatch = $('themeSwatch');
  const tBadge = $('themeBadge');
  if (tSwatch) tSwatch.style.background = habTheme.swatch;
  if (tBadge) tBadge.textContent = habitatThemeLabel(habTheme.id, true);

  const tunnelBtn = $('toolTunnel');
  const tunnelBadge = $('tunnelBadge');
  if (tunnelBtn) {
    tunnelBtn.classList.toggle('toggle-on', !!state.tunnelInstalled);
    tunnelBtn.setAttribute('aria-pressed', String(!!state.tunnelInstalled));
  }
  if (tunnelBadge) tunnelBadge.textContent = t(state.tunnelInstalled ? 'care.tunnelOn' : 'care.tunnelOff');

  const mode = getDropMode();
  $('toolSeed')?.classList.toggle('active', mode === 'seed');
  $('toolBerry')?.classList.toggle('active', mode === 'berry');
}

function updateUI() {
  if (!state) return;
  const s = state;
  const time = clockAt(s.t);
  const night = time.hour < 5.8 || time.hour >= 19.4;
  const periodKey = night
    ? 'period.night'
    : time.hour < 7.5
      ? 'period.sunrise'
      : time.hour >= 17.8
        ? 'period.sunset'
        : 'period.daylight';

  $('daynum').textContent = t('day.format', { d: format2(time.day) });
  $('daytime').textContent = time.time + ' · ' + t(periodKey);

  const lightStamp = periodKey + '-' + getLang();
  if (previousLight !== lightStamp) {
    previousLight = lightStamp;
    $('sunicon').innerHTML = icon(night ? 'moon' : 'sun');
    $('sunicon').style.color = night ? '#bdb7df' : 'var(--gold)';
  }

  if (tab === 'journal') renderJournal();

  const labelKey = s.paused ? 'sim.paused' : 'sim.online';
  const activeStamp = labelKey + '-' + getLang();
  if (lastActive !== activeStamp) {
    lastActive = activeStamp;
    $('systemText').textContent = t(labelKey);
    $('systemDot').style.background = s.paused ? 'var(--gold)' : 'var(--lime)';
    $('liveText').textContent = t(s.paused ? 'live.paused' : 'live.online');
    $('liveDot').style.background = s.paused ? 'var(--gold)' : 'var(--lime)';
    $('pause').innerHTML = icon(s.paused ? 'play' : 'pause');
    const pLabel = t('aria.pause');
    $('pause').title = pLabel;
    $('pause').setAttribute('aria-label', pLabel);
    $('pause').setAttribute('aria-pressed', String(s.paused));
  }

  document.querySelectorAll('[data-speed]').forEach((b) => {
    const on = +b.dataset.speed === s.speed;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });

  if (tab !== 'habitat') return;

  // Unified rounding (Math.round) across both Care Bar and Supplies panel.
  for (const [k, barId, valId] of [
    ['food', 'foodbar', 'foodval'],
    ['water', 'waterbar', 'waterval'],
    ['cleanliness', 'cleanbar', 'cleanval']
  ]) {
    const v = Math.round(s[k]);
    $(valId).textContent = v + '%';
    $(barId).style.width = clamp(v, 0, 100) + '%';
  }

  updateCareToolbar();

  const vals = [s.residents.length, s.births, s.deaths, s.generation];
  const statsKey = vals.join('/') + '-' + getLang();
  if (statsKey !== previousStats) {
    previousStats = statsKey;
    vals.forEach((v, i) => {
      const el = $('stat' + i);
      if (el) el.textContent = format2(v);
    });
    $('residentcount').textContent = format2(vals[0]);
  }

  const artKey = statsKey + '/' + s.sample;
  if (lastArtKey !== artKey) {
    lastArtKey = artKey;
    const art = document.querySelectorAll('.statart');
    if (art[0]) {
      art[0].innerHTML =
        '<svg viewBox="0 0 76 24">' +
        Array.from(
          { length: CAPACITY },
          (_, i) =>
            `<rect x="${2 + i * 7.35}" y="${14 - i * 0.72}" width="4.6" height="${8 + i * 0.72}" rx=".8" fill="currentColor" opacity="${i < s.residents.length ? 1 : 0.17}"/>`
        ).join('') +
        '</svg>';
    }
    for (let k = 1; k <= 2; k++) {
      if (!art[k]) continue;
      const history = s.hist.slice(-15);
      let line = 'M2 19';
      const baseline = history[0]?.[k] || 0;
      const range = Math.max(1, vals[k] - baseline);
      const offset = 15 - history.length;
      line += ' H' + (2 + offset * 4.85);
      for (let j = 0; j < history.length; j++) {
        line += 'H' + (2 + (offset + j) * 4.85) + 'V' + (19 - ((history[j][k] - baseline) / range) * 13);
      }
      const endY = 19 - ((vals[k] - baseline) / range) * 13;
      line += 'H73V' + endY;
      art[k].innerHTML =
        `<svg viewBox="0 0 76 24"><path d="M1 21H75" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 3"/>` +
        `<path d="${line}" stroke="currentColor" fill="none" stroke-width="1.65"/>` +
        `<circle cx="73" cy="${endY}" r="2" fill="currentColor"/></svg>`;
    }
  }

  const latest = s.events[0];
  if (latest) {
    $('astream').innerHTML = `<time>${escapeText(dayText(latest.t))}</time>${escapeText(formatEvent(latest))}`;
  }

  const sel = getSelectedId();
  if (sel) {
    const h = s.residents.find((a) => a.id === sel);
    if (h) renderDetail(h);
  } else {
    renderRoster();
  }
}

function renderAlmanacModal() {
  const portraits = getPortraits();
  const almanac = state.coatAlmanac || {};
  let unlockedCount = 0;
  for (let i = 0; i < COATS.length; i++) {
    if (almanac[i]?.unlocked) unlockedCount++;
  }
  $('almanacTitle').textContent = t('almanac.title');
  $('almanacProgress').textContent = t('almanac.progress', { n: unlockedCount, total: COATS.length });

  $('almanacGrid').innerHTML = COATS.map((c, idx) => {
    const entry = almanac[idx] || { unlocked: false, firstDay: null, firstName: null, count: 0 };
    const cls = `coat-card${entry.unlocked ? '' : ' locked'}${c.rare ? ' rare' : ''}`;
    const statusBadge = `<span class="coat-badge ${entry.unlocked ? '' : 'locked'}">${escapeText(
      t(entry.unlocked ? 'almanac.unlocked' : 'almanac.locked')
    )}</span>`;
    const rarityBadge = `<span class="coat-badge ${c.rare ? 'rare' : ''}">${escapeText(
      t(c.rare ? 'almanac.rare' : 'almanac.standard')
    )}</span>`;
    const metaHtml = entry.unlocked
      ? `${escapeText(t('almanac.firstFound', { day: entry.firstDay || 1, name: entry.firstName || '-' }))}<br/>${escapeText(
          t('almanac.count', { n: entry.count || 1 })
        )}`
      : escapeText(t('almanac.lockedHint'));

    return `
      <div class="${cls}">
        <div class="coat-card-top">
          <img class="coat-card-face" alt="" src="${portraits[idx] || ''}" />
          <div>
            <div class="coat-card-name">${escapeText(coatLabel(idx))}</div>
            <div class="coat-card-badges">${rarityBadge}${statusBadge}</div>
          </div>
        </div>
        <div class="coat-card-meta">${metaHtml}</div>
      </div>
    `;
  }).join('');
}

function openAlmanacModal() {
  renderAlmanacModal();
  if (!$('almanacDialog').open) $('almanacDialog').showModal();
}

function showBriefingModal(summary) {
  if (!summary) return;
  const mins = Math.max(1, Math.round(summary.awaySeconds / 60));
  $('briefingTitle').textContent = t('briefing.title');
  $('briefingAway').textContent = t('briefing.away', { mins });
  $('briefingGrid').innerHTML = `
    <div class="brief-stat"><span>${escapeText(t('briefing.births'))}</span><strong>${summary.births.length}</strong></div>
    <div class="brief-stat"><span>${escapeText(t('briefing.deaths'))}</span><strong>${summary.deaths.length}</strong></div>
    <div class="brief-stat"><span>${escapeText(t('briefing.supplies'))}</span><strong>${Math.round(summary.foodUsed)}% / ${Math.round(summary.waterUsed)}%</strong></div>
  `;

  const notes = [];
  if (summary.births.length) {
    notes.push(`<div>• ${escapeText(summary.births.join(', '))}</div>`);
  }
  let topRunner = null;
  let topSec = 0;
  summary.wheelByHam.forEach((sec, name) => {
    if (sec > topSec) {
      topSec = sec;
      topRunner = name;
    }
  });
  if (topRunner) {
    notes.push(`<div>• ${escapeText(t('briefing.wheelChamp', { name: topRunner, sec: Math.round(topSec) }))}</div>`);
  }
  if (summary.newCoats.length) {
    const names = [...new Set(summary.newCoats)].map((idx) => coatLabel(idx)).join(', ');
    notes.push(`<div>• ${escapeText(t('briefing.newCoats', { coats: names }))}</div>`);
  }
  $('briefingNotes').innerHTML = notes.join('');
  if (!$('briefingDialog').open) $('briefingDialog').showModal();
}

async function takeHabitatPhoto() {
  const canvas = captureHabitatPhoto();
  if (!canvas) return false;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  const c = clockAt(state.t);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hamster-habitat-day${format2(c.day)}.png`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(t('briefing.photoSaved'));
  return true;
}

function navigate(dest) {
  tab = dest;
  $('habitat').hidden = dest !== 'habitat';
  $('journal').hidden = dest !== 'journal';
  $('habNav').classList.toggle('on', dest === 'habitat');
  $('journalNav').classList.toggle('on', dest === 'journal');
  $('habNav').setAttribute('aria-current', dest === 'habitat' ? 'page' : 'false');
  $('journalNav').setAttribute('aria-current', dest === 'journal' ? 'page' : 'false');
  $('pageTitle').textContent = t(dest === 'habitat' ? 'title.habitat' : 'title.journal');
  $('kicker').textContent = t(dest === 'habitat' ? 'kicker.habitat' : 'kicker.journal');
  document.title = t(dest === 'habitat' ? 'doc.title.habitat' : 'doc.title.journal');
  updateUI();
  if (dest === 'habitat' && threeLoaded) resize();
}

async function expand() {
  const el = $('viewer');
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (el.classList.contains('theater')) el.classList.remove('theater');
    else if (el.requestFullscreen) await el.requestFullscreen();
    else el.classList.add('theater');
  } catch {
    el.classList.toggle('theater');
  }
}

function setSpeed(v) {
  advance(performance.now());
  state.speed = v;
  updateUI();
  save();
}

function setPause() {
  advance(performance.now());
  state.paused = !state.paused;
  updateUI();
  save();
}

function handleDropTreat(kind, x, z) {
  const { treat } = spawnTreat(state, kind, x, z, simCallbacks);
  if (threeLoaded) syncTreats();
  playTreatDrop();
  toast(t(treat.kind === 'seed' ? 'toast.seedDropped' : 'toast.berryDropped'));
  updateUI();
  save();
  return treat;
}

function setSnapshotStatus(msg, isError = false) {
  const el = $('snapshotStatus');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('err', isError);
}

function applySnapshotText(jsonText) {
  const res = parseAndMigrateSnapshot(jsonText);
  if (!res.ok) {
    setSnapshotStatus(t(res.errorKey), true);
    return false;
  }
  state = res.state;
  pendingSeconds = clamp(Number(state.pending) || 0, 0, MAX_PENDING_SECONDS);
  resetPedigreeSelection();
  rebuildGrid(state.tunnelInstalled);
  if (threeLoaded) syncAfterSnapshot(state);
  addNote(state, 'care', 'save', 'event.migrated', {}, simCallbacks.onEvent);
  save();
  previousStats = '';
  rosterKeys = '';
  uiStamp = '';
  currentJournalStamp = '';
  updateUI();
  refreshPedigreeIfOpen();
  if ($('almanacDialog')?.open) renderAlmanacModal();
  const msg = t('snap.imported', { n: state.residents.length, gen: state.generation });
  setSnapshotStatus(msg, false);
  toast(msg);
  $('snapshotText').value = exportSnapshotJSON(state);
  return true;
}

function openSnapshotModal() {
  resetArmed = false;
  $('snapResetLabel').textContent = t('snap.reset');
  $('snapshotText').value = exportSnapshotJSON(state);
  setSnapshotStatus('', false);
  $('snapshotDialog').showModal();
}

function switchLanguage(nextLang) {
  const lang = nextLang || (getLang() === 'zh' ? 'en' : 'zh');
  setLang(lang);
  applyStaticTranslations();
  renderStatsShell();
  updateCameraLabels();
  updateCanvasAria(t('canvas.aria'));
  const saveEl = $('saveinfo');
  if (saveEl) saveEl.innerHTML = icon('save') + escapeText(t('footer.save'));
  $('footerTag').textContent = t('footer.tag');
  navigate(tab);
  const mode = getDropMode();
  if (mode) setDropMode(mode);
  if (getSelectedId()) {
    const h = state.residents.find((a) => a.id === getSelectedId());
    if (h) $('rosterTitle').innerHTML = icon('track') + '<h2>' + escapeText(t('panel.profile')) + '</h2>';
  } else {
    $('rosterTitle').innerHTML = icon('paw') + '<h2>' + escapeText(t('panel.residents')) + '</h2>';
  }
  previousStats = '';
  previousLight = '';
  lastActive = '';
  rosterKeys = '';
  uiStamp = '';
  currentJournalStamp = '';
  updateUI();
  refreshPedigreeIfOpen();
  if ($('almanacDialog')?.open) renderAlmanacModal();
  if ($('snapshotDialog').open) {
    $('snapshotTitle').textContent = t('snap.title');
    $('snapshotDesc').textContent = t('snap.desc');
    $('snapResetLabel').textContent = t(resetArmed ? 'snap.resetConfirm' : 'snap.reset');
  }
}

function bindEvents() {
  $('speeds').addEventListener('click', (e) => {
    const b = e.target.closest('[data-speed]');
    if (b) setSpeed(+b.dataset.speed);
  });
  $('director').onclick = () => toggleDirector(!isDirectorOn());
  $('pause').onclick = setPause;
  $('roster').onclick = (e) => {
    const b = e.target.closest('[data-id]');
    if (b) {
      selectHam(+b.dataset.id);
      updateUI();
    }
  };
  $('resetcam').onclick = () => {
    setDropMode(null);
    resetCamera();
    updateUI();
  };
  $('back').onclick = () => {
    selectHam(null);
    updateUI();
  };
  $('expand').onclick = expand;
  $('photoBtn').onclick = takeHabitatPhoto;

  $('audio').onclick = async () => {
    try {
      const on = await toggleSound();
      $('audio').innerHTML = icon(on ? 'sound' : 'muted');
      $('audio').setAttribute('aria-pressed', String(on));
      $('audio').classList.toggle('active-icon', on);
    } catch {
      toast(t('toast.audioUnavailable'));
    }
  };

  $('refill').onclick = () => {
    if (state.food >= 99.95 && state.water >= 99.95) {
      toast(t('toast.suppliesFull'));
      return;
    }
    state.food = 100;
    state.water = 100;
    state.waterDue = state.foodDue = 0;
    addNote(state, 'supplies', 'supplies', 'event.playerRefill', {}, simCallbacks.onEvent);
    updateUI();
    if (threeLoaded) updateLight();
    playUiClick();
    toast(t('toast.suppliesRefilled'));
    save();
  };

  $('toolSeed').onclick = () => {
    if (getDropMode() === 'seed') {
      setDropMode(null);
      return;
    }
    handleDropTreat('seed');
    setDropMode('seed');
  };

  $('toolBerry').onclick = () => {
    if (getDropMode() === 'berry') {
      setDropMode(null);
      return;
    }
    handleDropTreat('berry');
    setDropMode('berry');
  };

  $('toolClean').onclick = () => {
    const res = cleanBedding(state, simCallbacks);
    if (res.skipped) {
      toast(t('toast.beddingAlreadyClean'));
      return;
    }
    if (threeLoaded) {
      syncSoiledSpots();
      triggerCleanEffect();
    }
    playCleanSweep();
    toast(t('toast.beddingCleaned'));
    updateUI();
    save();
  };

  $('toolWheel').onclick = () => {
    const next = cycleWheelTheme(state, simCallbacks);
    if (threeLoaded) applyWheelTheme(next);
    playUiClick();
    toast(t('toast.wheelChanged', { theme: wheelThemeLabel(next) }));
    updateUI();
    save();
  };

  $('toolTheme').onclick = () => {
    const next = cycleHabitatTheme(state, simCallbacks);
    if (threeLoaded) applyHabitatTheme(next);
    playUiClick();
    toast(t('toast.themeChanged', { theme: habitatThemeLabel(next, false) }));
    updateUI();
    save();
  };

  $('toolTunnel').onclick = () => {
    const on = toggleTunnel(state, simCallbacks);
    if (threeLoaded) syncTunnel(on);
    playUiClick();
    toast(t(on ? 'toast.tunnelOn' : 'toast.tunnelOff'));
    updateUI();
    save();
  };

  $('langToggle').onclick = () => switchLanguage();

  $('openPedigreeSide').onclick = () => openPedigreeModal(getSelectedId());
  $('openPedigreeJournal').onclick = () => openPedigreeModal(getSelectedId());
  $('pedigreeExportPng').onclick = async () => {
    const ok = await exportPedigreePng();
    if (ok) toast(t('pedigree.pngSaved'));
  };

  $('openAlmanacSide').onclick = openAlmanacModal;
  $('openAlmanacJournal').onclick = openAlmanacModal;
  $('openAlmanacFromPed').onclick = openAlmanacModal;
  $('closeAlmanac').onclick = () => $('almanacDialog').close();
  $('almanacDialog').addEventListener('click', (e) => {
    if (e.target === $('almanacDialog')) $('almanacDialog').close();
  });

  $('closeBriefing').onclick = () => $('briefingDialog').close();
  $('briefingOkBtn').onclick = () => $('briefingDialog').close();
  $('briefingPhotoBtn').onclick = takeHabitatPhoto;
  $('briefingDialog').addEventListener('click', (e) => {
    if (e.target === $('briefingDialog')) $('briefingDialog').close();
  });

  $('snapshotBtn').onclick = openSnapshotModal;
  $('closeSnapshot').onclick = () => $('snapshotDialog').close();
  $('snapshotDialog').addEventListener('click', (e) => {
    if (e.target === $('snapshotDialog')) $('snapshotDialog').close();
  });

  $('snapDownload').onclick = () => {
    const json = exportSnapshotJSON(state);
    const filename = snapshotFileName(clockAt(state.t).day);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSnapshotStatus(t('snap.downloaded', { file: filename }), false);
  };

  $('snapCopy').onclick = async () => {
    const txt = exportSnapshotJSON(state);
    const area = $('snapshotText');
    area.value = txt;
    let copied = false;
    try {
      await navigator.clipboard.writeText(txt);
      copied = true;
    } catch {
      try {
        area.select();
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
    }
    setSnapshotStatus(t(copied ? 'snap.copied' : 'snap.copyFail'), !copied);
  };

  $('snapUpload').onclick = () => $('snapshotFile').click();
  $('snapshotFile').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      $('snapshotText').value = content;
      applySnapshotText(content);
    } catch {
      setSnapshotStatus(t('snap.errJson'), true);
    }
    e.target.value = '';
  };

  $('snapApply').onclick = () => applySnapshotText($('snapshotText').value);

  $('snapReset').onclick = () => {
    if (!resetArmed) {
      resetArmed = true;
      $('snapResetLabel').textContent = t('snap.resetConfirm');
      clearTimeout(resetArmTimer);
      resetArmTimer = setTimeout(() => {
        resetArmed = false;
        $('snapResetLabel').textContent = t('snap.reset');
      }, 3000);
      return;
    }
    resetArmed = false;
    $('snapResetLabel').textContent = t('snap.reset');
    state = initialState();
    pendingSeconds = 0;
    resetPedigreeSelection();
    rebuildGrid(state.tunnelInstalled);
    seedInitialActions(state);
    if (threeLoaded) syncAfterSnapshot(state);
    save();
    previousStats = '';
    rosterKeys = '';
    uiStamp = '';
    currentJournalStamp = '';
    updateUI();
    refreshPedigreeIfOpen();
    if ($('almanacDialog')?.open) renderAlmanacModal();
    $('snapshotText').value = exportSnapshotJSON(state);
    setSnapshotStatus(t('snap.resetDone'), false);
    toast(t('snap.resetDone'));
  };

  $('help').onclick = () => $('helpdialog').showModal();
  $('closehelp').onclick = () => $('helpdialog').close();
  $('helpdialog').addEventListener('click', (e) => {
    if (e.target === $('helpdialog')) $('helpdialog').close();
  });

  $('habNav').onclick = $('brand').onclick = () => navigate('habitat');
  $('journalNav').onclick = $('viewlog').onclick = () => navigate('journal');
  $('filters').onclick = (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((el) => el.classList.toggle('active', el === b));
    renderJournal();
  };

  window.addEventListener('keydown', (e) => {
    if (
      $('helpdialog').open ||
      $('pedigreeDialog').open ||
      $('snapshotDialog').open ||
      $('almanacDialog').open ||
      $('briefingDialog').open
    ) {
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.code === 'Space') {
      if (e.target.tagName === 'BUTTON') return;
      e.preventDefault();
      setPause();
    } else if (['1', '2', '3', '4'].includes(e.key)) {
      setSpeed([0.5, 1, 2, 4][+e.key - 1]);
    } else if (e.key.toLowerCase() === 'd' && tab === 'habitat') {
      toggleDirector(!isDirectorOn());
    } else if (e.key.toLowerCase() === 'f' && tab === 'habitat') {
      expand();
    } else if (e.key === 'Escape') {
      if (getDropMode()) setDropMode(null);
      else if ($('viewer').classList.contains('theater')) $('viewer').classList.remove('theater');
      else if (getSelectedId()) {
        selectHam(null);
        updateUI();
      } else {
        navigate('habitat');
      }
    }
  });
}

function advance(now, { showBriefingOnLargeCatchup = true } = {}) {
  if (!active || !lastAdvance) {
    lastAdvance = now;
    return;
  }
  const elapsed = Math.max(0, (now - lastAdvance) / 1000);
  lastAdvance = now;
  if (state.paused) return;

  // Hard cap pendingSeconds accumulator <= 600s to prevent multi-frame spiral-of-death.
  pendingSeconds = Math.min(MAX_PENDING_SECONDS, pendingSeconds + elapsed * state.speed);
  let remaining = pendingSeconds;
  pendingSeconds = 0;

  const trackAway = showBriefingOnLargeCatchup && remaining >= 60;
  if (trackAway) awayReport = createAwayTracker(remaining);

  while (remaining > 0.000001) {
    const dt = Math.min(0.14, remaining);
    step(state, dt, simCallbacks);
    stepWheelPhysics(dt);
    remaining -= dt;
  }

  if (trackAway) {
    const report = awayReport;
    awayReport = null;
    showBriefingModal(report);
  }
}

function frame(now) {
  if (!active) return;
  advance(now);
  if (now - lastUI >= 250) {
    updateUI();
    updateLight();
    chirp(state.paused);
    lastUI = now;
  }
  if (now - lastSave > 5000) {
    save();
    lastSave = now;
  }
  if (tab === 'habitat' && !document.hidden && now - lastDraw >= 1000 / 45) {
    const dt = Math.max(0.001, Math.min((now - lastDraw) / 1000, 0.3));
    lastDraw = now;
    const shadowRefresh = now - lastShadow > 160 || isDragging();
    if (shadowRefresh) lastShadow = now;
    renderFrame(dt, now, shadowRefresh);
  }
  requestAnimationFrame(frame);
}

async function loadThree() {
  try {
    return await import('three');
  } catch {
    return await import('three/cdn');
  }
}

async function bootstrap() {
  injectSymbols($('symbols'));
  applyStaticTranslations();
  renderStatsShell();

  const saved = loadColony();
  state = saved || initialState();
  pendingSeconds = clamp(Number(state.pending) || 0, 0, MAX_PENDING_SECONDS);
  rebuildGrid(state.tunnelInstalled);
  if (!saved) seedInitialActions(state);

  initPedigreeModal({
    dialogEl: $('pedigreeDialog'),
    onFocusResident: (id) => {
      navigate('habitat');
      selectHam(id);
      updateUI();
    },
    getPortraits,
    getState: () => state
  });

  bindEvents();
  navigate('habitat');

  let threeMod;
  try {
    threeMod = await loadThree();
  } catch (err) {
    console.error(err);
    $('loading').textContent = t('loading.noThree');
    return;
  }

  try {
    initWorld({
      threeModule: threeMod,
      containerEl: $('scene'),
      initialStateRef: state,
      hooks: {
        onSelectChange: () => updateUI(),
        onDropTreatAt: (mode, x, z) => handleDropTreat(mode, x, z),
        onDropModeChange: () => updateCareToolbar()
      }
    });
    threeLoaded = true;
    active = true;
    lastAdvance = performance.now();
    updateUI();
    requestAnimationFrame(frame);

    setInterval(() => {
      if (document.hidden && active) {
        advance(performance.now(), { showBriefingOnLargeCatchup: false });
        save();
      }
    }, 4000);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearPointerState();
        suspendAudio();
        advance(performance.now(), { showBriefingOnLargeCatchup: false });
        save();
      } else {
        resumeAudio();
        advance(performance.now(), { showBriefingOnLargeCatchup: true });
        updateUI();
      }
    });

    window.addEventListener('pagehide', save);
    window.addEventListener('beforeunload', disposeWorld);
  } catch (err) {
    console.error(err);
    $('loading').textContent = t('loading.noWebgl');
  }
}

// Expose debug helpers strictly under ?debug=1.
if (new URLSearchParams(window.location.search).get('debug') === '1') {
  window.__BURROW__ = {
    getState: () => state,
    getMemoryStats: () => getMemoryStats(),
    getSelectedLineageId: () => import('./pedigree.js').then((m) => m.getSelectedLineageId()),
    setLang: (lang) => switchLanguage(lang),
    openPedigree: (id) => openPedigreeModal(id),
    openAlmanac: () => openAlmanacModal(),
    exportSnapshot: () => exportSnapshotJSON(state),
    importSnapshot: (json) => applySnapshotText(json),
    triggerBirthForTest: () => {
      if (state.residents.length >= CAPACITY) return null;
      const child = birth(state, simCallbacks);
      if (threeLoaded) syncAnimals();
      updateUI();
      return child;
    },
    simulateAway: (seconds = 180) => {
      const clamped = clamp(Number(seconds) || 0, 0, MAX_PENDING_SECONDS);
      awayReport = createAwayTracker(clamped);
      let rem = clamped;
      while (rem > 0.000001) {
        const dt = Math.min(0.14, rem);
        step(state, dt, simCallbacks);
        stepWheelPhysics(dt);
        rem -= dt;
      }
      const rep = awayReport;
      awayReport = null;
      if (threeLoaded) syncAnimals();
      updateUI();
      showBriefingModal(rep);
      return rep;
    }
  };
}

bootstrap();
