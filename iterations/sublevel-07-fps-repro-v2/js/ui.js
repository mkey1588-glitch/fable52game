import { TACTICAL_MODS } from './config.js';
import { $ } from './engine.js';
import { t, getLang } from './i18n.js';
import { curWep, WP, drawAmmoScreen } from './weapons.js';

export const hud = {
  root: $('hud'),
  menu: $('menu'),
  mt: $('mt'),
  ms: $('ms'),
  modes: $('modes'),
  mdCamp: $('mdCamp'),
  mdEnd: $('mdEnd'),
  mrec: $('mrec'),
  mstat: $('mstat'),
  go: $('go'),
  abortBtn: $('abortBtn'),
  slSens: $('slSens'),
  vSens: $('vSens'),
  slVol: $('slVol'),
  vVol: $('vVol'),
  btnGfx: $('btnGfx'),
  btnLang: $('btnLang'),
  lblSens: $('lblSens'),
  lblVol: $('lblVol'),
  lblGfx: $('lblGfx'),
  lblLang: $('lblLang'),
  keysBox: $('keysBox'),
  hpn: $('hpn'),
  hpb: $('hpb'),
  hp: $('hp'),
  lblVitals: $('lblVitals'),
  amn: $('amn'),
  amr: $('amr'),
  lblRes: $('lblRes'),
  am: $('am'),
  wpn: $('wpn'),
  ws0: $('ws0'),
  ws1: $('ws1'),
  modBadges: $('modBadges'),
  lblScore: $('lblScore'),
  scn: $('scn'),
  zoneTag: $('zoneTag'),
  bossHud: $('bossHud'),
  bossName: $('bossName'),
  bossShieldBar: $('bossShieldBar'),
  bossHpBar: $('bossHpBar'),
  wcard: $('wcard'),
  wct: $('wct'),
  wcm: $('wcm'),
  wcb: $('wcb'),
  xh: $('xh'),
  hit: $('hit'),
  wv: $('wv'),
  pips: $('pips'),
  banner: $('banner'),
  feed: $('feed'),
  dmg: $('dmg'),
  hint: $('hint'),
  plerr: $('plerr'),
  modPicker: $('modPicker'),
  mpTitle: $('mpTitle'),
  mpSub: $('mpSub'),
  modCards: $('modCards'),
  touchUI: $('touchUI'),
};

let bannerTO = 0, wcardTO = 0, plerrTO = 0, hitT = 0;

export function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = (sec % 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${s}`;
}

export function banner(h, p, ms = 2600) {
  hud.banner.querySelector('h2').textContent = h;
  hud.banner.querySelector('p').textContent = p;
  hud.banner.style.transition = '';
  hud.banner.style.opacity = 1;
  clearTimeout(bannerTO);
  bannerTO = setTimeout(() => { hud.banner.style.opacity = 0; }, ms);
}

// Phase 1.2 Fix: Hide all active HUD banners/cards immediately when pausing or resetting to prevent text overlap!
export function clearHudOverlays(clearFeed = false) {
  clearTimeout(bannerTO);
  clearTimeout(wcardTO);
  clearTimeout(plerrTO);
  hud.banner.style.transition = 'none';
  hud.banner.style.opacity = 0;
  hud.banner.classList.remove('on');
  hud.wcard.classList.remove('on');
  hud.hint.style.transition = 'none';
  hud.hint.style.opacity = 0;
  hud._h = '';
  hud.hit.style.opacity = 0;
  hitT = 0;
  hud.plerr.classList.remove('on');
  if (clearFeed) {
    hud.feed.innerHTML = '';
    hud.dmg.innerHTML = '';
  }
}

export function feed(text) {
  const d = document.createElement('div');
  d.textContent = text;
  hud.feed.appendChild(d);
  setTimeout(() => d.remove(), 2500);
}

export function showPlErr(msg) {
  hud.plerr.textContent = msg;
  hud.plerr.classList.add('on');
  clearTimeout(plerrTO);
  plerrTO = setTimeout(() => hud.plerr.classList.remove('on'), 4000);
}

export function triggerHitMarker(isKill, isCrit) {
  hud.hit.classList.toggle('kill', isKill);
  hud.hit.classList.toggle('crit', !isKill && isCrit);
  hud.hit.style.opacity = 1;
  hitT = 0.18;
}

export function updateHitMarker(dt) {
  if (hitT > 0) {
    hitT -= dt;
    if (hitT <= 0) hud.hit.style.opacity = 0;
  }
}

export function pips(waveSize, killed) {
  hud.pips.innerHTML = '';
  const cap = Math.min(24, waveSize);
  for (let i = 0; i < cap; i++) {
    const e = document.createElement('i');
    if (i < killed) e.className = 'x';
    hud.pips.appendChild(e);
  }
}

export function hudScore(score) {
  hud.scn.textContent = score.toLocaleString();
}

export function hudAmmo() {
  const w = curWep(), isSG = WP.slot === 1;
  hud.amn.textContent = w.ammo;
  hud.amr.textContent = w.res;
  hud.wpn.textContent = t(w.nameKey);
  hud.am.classList.toggle('low', isSG ? w.ammo <= 2 : w.ammo <= 6);
  hud.ws0.textContent = t('slot_vk9');
  hud.ws1.textContent = t('slot_sg12');
  hud.ws0.classList.toggle('on', !isSG);
  hud.ws1.classList.toggle('on', isSG);
  hud.xh.classList.toggle('sg', isSG);
  drawAmmoScreen(w.ammo, w.magMax, isSG);
}

export function hudHp(hp) {
  const h = Math.max(0, Math.ceil(hp));
  hud.hpn.textContent = h;
  hud.hpb.style.width = h + '%';
  hud.hp.classList.toggle('low', h <= 35);
}

export function updateBossHud(bosses) {
  if (bosses.length === 0) {
    hud.bossHud.classList.remove('on');
    return;
  }
  const b = bosses[0];
  hud.bossHud.classList.add('on');
  hud.bossName.textContent = t('boss_name');
  hud.bossShieldBar.style.width = Math.max(0, (b.shieldHp / b.maxShield) * 100).toFixed(1) + '%';
  hud.bossHpBar.style.width = Math.max(0, (b.hp / b.maxHp) * 100).toFixed(1) + '%';
}

export function renderModBadges(mods) {
  hud.modBadges.innerHTML = '';
  for (const m of TACTICAL_MODS) {
    const lv = mods[m.id] || 0;
    if (lv <= 0) continue;
    const sp = document.createElement('span');
    sp.textContent = `${m.icon} ${t(`mod_${m.id}_n`)}${lv > 1 ? ' ×' + lv : ''}`;
    hud.modBadges.appendChild(sp);
  }
}

// Phase 1.6 Fix: Synchronize volume slider value & visual state on M-key mute toggle!
export function syncVolumeUI(vol, muted) {
  hud.slVol.value = muted ? 0 : vol;
  hud.slVol.classList.toggle('muted', muted);
  hud.vVol.textContent = muted ? t('mute_val') : vol + '%';
}

export function refreshMenuRecord(CFG, REC) {
  if (CFG.mode === 'campaign') {
    const r = REC.campaign;
    hud.mrec.textContent = r.clears > 0
      ? t('rec_camp_fmt', { rank: r.bestRank, score: r.bestScore.toLocaleString(), time: fmtTime(r.bestTime), crit: r.bestCrit })
      : t('rec_camp_none');
  } else {
    const r = REC.endless;
    hud.mrec.textContent = r.bestScore > 0
      ? t('rec_end_fmt', { wave: r.bestWave, score: r.bestScore.toLocaleString(), rank: r.bestRank, crit: r.bestCrit })
      : t('rec_end_none');
  }
  hud.mdCamp.classList.toggle('on', CFG.mode === 'campaign');
  hud.mdEnd.classList.toggle('on', CFG.mode === 'endless');
}

export function applyI18nToDOM(state, CFG, REC, G, pauseReasonKey, playerX = -9.5) {
  document.documentElement.lang = getLang() === 'zh' ? 'zh-CN' : 'en';
  hud.mdCamp.textContent = t('mode_campaign');
  hud.mdEnd.textContent = t('mode_endless');
  hud.abortBtn.textContent = t('main_menu');
  hud.lblSens.textContent = t('lbl_sens');
  hud.lblVol.textContent = t('lbl_vol');
  hud.lblGfx.textContent = t('lbl_gfx');
  hud.lblLang.textContent = t('lbl_lang');
  hud.btnLang.textContent = t('lang_val');
  hud.keysBox.innerHTML = t('keys_html');
  hud.lblVitals.textContent = t('vitals');
  hud.lblRes.textContent = t('res');
  hud.lblScore.textContent = t('score');
  hud.bossName.textContent = t('boss_name');
  hud.mpTitle.textContent = t('mod_title');
  hud.mpSub.textContent = t('mod_sub');
  const zKey = playerX > 38.8 ? 'z_sector08' : playerX > 15.6 ? 'z_corridor' : playerX > 12.4 ? 'z_airlock' : 'z_substation';
  hud._zt = t(zKey);
  hud.zoneTag.textContent = hud._zt;

  if (state === 'menu') {
    hud.mt.innerHTML = 'SUBLEVEL <span>07</span>';
    hud.ms.textContent = t('sub_title');
    hud.go.textContent = t('deploy');
  } else if (state === 'paused') {
    hud.mt.innerHTML = t('paused_title');
    hud.ms.textContent = t(pauseReasonKey || 'paused_sub');
    hud.go.textContent = t('resume');
  } else if (state === 'win' || state === 'over') {
    const win = state === 'win';
    hud.mt.innerHTML = t(win ? 'win_title' : 'lose_title');
    hud.ms.textContent = win ? t('win_sub') : t(G.mode === 'campaign' ? 'lose_sub_camp' : 'lose_sub_end', { w: G.wave });
    hud.go.textContent = t(win ? 'run_again' : 'redeploy');
  }

  if (G.wave > 0) {
    hud.wv.innerHTML = G.mode === 'campaign' ? t('wave_fmt', { w: G.wave }) : t('endless_wave_fmt', { w: G.wave });
  } else {
    hud.wv.textContent = t('stand_by');
  }
  hudAmmo();
  renderModBadges(G.mods);
  refreshMenuRecord(CFG, REC);
}

export function showWaveCard({ wave, rank, bonus, wt, acc, crit, flawless, isPB, prevBest }) {
  hud.wct.innerHTML = t('wcard_title', { w: wave, rank, pts: bonus.toLocaleString() });
  hud.wcm.innerHTML = t('wcard_metrics', { time: fmtTime(wt), acc, crit });
  hud.wcb.textContent = (flawless ? t('wcard_flawless') : '') + (isPB ? t('wcard_new_pb') : t('wcard_best_pb', { time: fmtTime(prevBest) }));
  hud.wcard.classList.add('on');
  clearTimeout(wcardTO);
  wcardTO = setTimeout(() => hud.wcard.classList.remove('on'), 4400);
}

export function openModPickerUI(choices, onSelect) {
  hud.modCards.innerHTML = '';
  choices.forEach((mod, idx) => {
    const btn = document.createElement('button');
    btn.className = 'mcard';
    btn.innerHTML = `<span class="mk">${t('mod_key', { k: idx + 1 })}</span><span class="mn">${mod.icon} ${t(`mod_${mod.id}_n`)}</span><span class="md">${t(`mod_${mod.id}_d`)}</span>`;
    btn.addEventListener('click', () => onSelect(idx));
    hud.modCards.appendChild(btn);
  });
  hud.modPicker.classList.remove('hide');
}

export function closeModPickerUI() {
  hud.modPicker.classList.add('hide');
}
