// App shell: menu, routing between menu / play / workshop, visibility pause, quality scaling, daily room & i18n.
import * as THREE from 'three';
import { generate } from './generator.js';
import { THEMES, THEME_IDS } from './themes.js';
import { parseLevel, decodeShare, checkLevel } from './manifest.js';
import { randomSeed } from './rng.js';
import { World, makeRenderer } from './world.js';
import { Game } from './game.js';
import { el, $, toast, closeModal, setMuted, muted, ambience, pauseAudio, resumeAudio } from './ui.js';
import { t, getLang, toggleLang, onLangChange, locTheme } from './i18n.js';
import { getQuality, setQuality, nextQuality, getQualityPreset, FpsMonitor, getLocalDateKey, dailyConfig, loadDailyState } from './v2.js';

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Slow pan around a generated room behind the menu.
class MenuScene {
  constructor(app) {
    this.app = app;
    this.world = new World(generate({ difficulty: 'medium' }), app.qualityPreset);
    app.look(this.world.theme);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.05, 60);
    this.t = Math.random() * 6;
  }
  frame(dt) {
    const { w, h } = this.app.size;
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.t += dt * 0.07;
    this.camera.position.set(Math.sin(this.t * 0.7) * 0.5, 1.62, Math.cos(this.t * 0.5) * 0.4);
    this.camera.rotation.set(-0.08, this.t, 0, 'YXZ');
    this.app.renderer.render(this.world.scene, this.camera);
  }
  dispose() { this.world.dispose(); }
}

class App {
  constructor() {
    this.canvas = $('#view');
    this.quality = getQuality();
    this.qualityPreset = getQualityPreset(this.quality);
    this.dprScale = 1.0;
    this.renderer = makeRenderer(this.canvas, this.qualityPreset);
    this.size = { w: 1, h: 1 };
    this.mode = null;
    this.editor = null;
    this.paused = false;
    this.fpsMonitor = new FpsMonitor({
      onScaleChange: (scale) => {
        this.dprScale = scale;
        this.applyRendererQuality();
      },
    });
    this.resize();
    addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => this.onVisibilityChange());
    this.bindMenu();
    this.renderMenuTexts();
    onLangChange(() => this.renderMenuTexts());
    this.lastTime = performance.now();
    const loop = (now) => {
      if (!this.paused && !document.hidden) {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.fpsMonitor.tick(dt);
        if (this.mode) this.mode.frame(dt);
      } else {
        this.lastTime = now;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    this.route();
  }

  onVisibilityChange() {
    if (document.hidden) {
      this.paused = true;
      pauseAudio();
      if (this.mode && this.mode.onPause) this.mode.onPause();
    } else {
      this.paused = false;
      this.lastTime = performance.now();
      this.fpsMonitor.reset();
      resumeAudio();
      if (this.mode && this.mode.onResume) this.mode.onResume();
    }
  }

  applyRendererQuality() {
    const p = this.qualityPreset;
    const pr = Math.max(0.75, Math.min(window.devicePixelRatio || 1, p.dprCap) * this.dprScale);
    this.renderer.setPixelRatio(pr);
    this.renderer.shadowMap.enabled = !!p.castShadow;
    this.renderer.shadowMap.needsUpdate = true;
    this.resize();
    if (this.mode && this.mode.world) {
      this.mode.world.applyQuality(p);
    }
  }

  setQualityMode(q) {
    this.quality = setQuality(q);
    this.qualityPreset = getQualityPreset(this.quality);
    this.dprScale = 1.0;
    this.fpsMonitor.dprScale = 1.0;
    this.fpsMonitor.reset();
    this.applyRendererQuality();
    this.renderMenuTexts();
    return this.quality;
  }

  cycleQuality() {
    return this.setQualityMode(nextQuality(this.quality));
  }

  resize() {
    this.size = { w: innerWidth, h: innerHeight };
    this.renderer.setSize(innerWidth, innerHeight, false);
  }

  setMode(mode) { if (this.mode) this.mode.dispose(); this.mode = mode; }

  // per-setting colour grade: exposure, vignette and tint
  look(theme) {
    const m = theme && theme.mood;
    this.renderer.toneMappingExposure = m ? m.exposure : 1.05;
    $('#grade').style.background = m ? `radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,${m.vignette}) 118%), ${m.tint.startsWith('rgba') ? `linear-gradient(${m.tint}, ${m.tint})` : 'none'}` : 'none';
  }

  renderMenuTexts() {
    document.title = t('app.title');
    document.documentElement.lang = getLang() === 'zh' ? 'zh-CN' : 'en';
    $('#menu-kicker').textContent = t('app.kicker');
    $('#menu-logo').replaceChildren(
      document.createTextNode(t('app.logo.pre')),
      el('span', {}, t('app.logo.mid')),
      document.createTextNode(t('app.logo.post'))
    );
    $('#menu-lead').textContent = t('app.lead');
    $('#btn-surprise').textContent = t('menu.surprise');
    $('#lbl-setting').textContent = t('menu.setting');
    $('#lbl-diff').textContent = t('menu.difficulty');
    $('#lbl-seed').textContent = t('menu.roomNumber');
    $('#inp-seed').placeholder = t('menu.randomPlaceholder');
    $('#btn-play').textContent = t('menu.playRoom');
    $('#btn-editor').textContent = t('menu.editor');
    $('#btn-load').textContent = t('menu.load');
    $('#btn-mute').textContent = muted ? t('menu.soundOff') : t('menu.soundOn');
    $('#btn-lang').textContent = t('menu.langLabel');
    $('#btn-quality').textContent = `${t('menu.quality')}: ${t('quality.' + this.quality)}`;
    $('#menu-controls').textContent = t('menu.controls');

    const sel = $('#sel-theme');
    const prevTheme = sel.value;
    sel.replaceChildren(
      el('option', { value: '' }, t('menu.anySetting')),
      ...THEME_IDS.map((id) => el('option', { value: id }, `${locTheme(THEMES[id]).name} (${THEMES[id].year})`))
    );
    sel.value = prevTheme;

    const diff = $('#sel-diff');
    const prevDiff = diff.value || 'medium';
    diff.replaceChildren(
      el('option', { value: '' }, t('menu.diff.any')),
      el('option', { value: 'easy' }, t('menu.diff.easy')),
      el('option', { value: 'medium' }, t('menu.diff.medium')),
      el('option', { value: 'hard' }, t('menu.diff.hard'))
    );
    diff.value = prevDiff;

    this.refreshDailyCard();
  }

  refreshDailyCard() {
    const card = $('#daily-card');
    if (!card) return;
    const today = getLocalDateKey();
    const cfg = dailyConfig(today);
    const state = loadDailyState();
    const doneToday = state.completedDates[today];
    const themeName = locTheme(THEMES[cfg.theme]).name;
    const diffName = t('menu.diff.' + cfg.difficulty);
    const bestText = state.bestTime !== null ? t('daily.best', { time: fmtTime(state.bestTime) }) : t('daily.bestNone');
    const statusText = doneToday ? t('daily.done', { time: fmtTime(doneToday.time) }) : t('daily.pending');

    card.replaceChildren(
      el('div', { class: 'daily-head' },
        el('div', {},
          el('span', { class: 'kicker' }, `${t('daily.title')} · ${today}`),
          el('strong', { class: 'daily-meta' }, `${themeName} · ${diffName} · #${cfg.seed}`)
        ),
        el('button', {
          id: 'btn-daily',
          class: 'btn' + (doneToday ? '' : ' primary'),
          onclick: () => this.playDaily(),
        }, doneToday ? t('daily.replay') : t('daily.play'))
      ),
      el('div', { class: 'daily-stats' },
        el('span', {}, t('daily.streak', { n: state.streak })),
        el('span', {}, bestText),
        el('span', { class: doneToday ? 'daily-cleared' : '' }, statusText)
      )
    );
  }

  playDaily() {
    const cfg = dailyConfig(getLocalDateKey());
    this.playGenerated({ seed: cfg.seed, theme: cfg.theme, difficulty: cfg.difficulty }, { dailyDate: cfg.date });
  }

  bindMenu() {
    $('#btn-surprise').onclick = () => this.surprise();
    $('#btn-play').onclick = () => {
      const seed = parseInt($('#inp-seed').value, 10);
      this.playGenerated({
        seed: Number.isFinite(seed) ? seed : randomSeed(),
        theme: $('#sel-theme').value || undefined,
        difficulty: $('#sel-diff').value || undefined,
      });
    };
    $('#btn-editor').onclick = () => this.openEditor();
    $('#btn-load').onclick = () => $('#file-load').click();
    $('#file-load').onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if (f) this.loadText(await f.text());
    };
    $('#btn-mute').onclick = () => {
      setMuted(!muted);
      if (muted) ambience(null);
      $('#btn-mute').textContent = muted ? t('menu.soundOff') : t('menu.soundOn');
    };
    $('#btn-lang').onclick = () => toggleLang();
    $('#btn-quality').onclick = () => {
      const q = this.cycleQuality();
      toast(t('quality.toast', { label: t('quality.' + q) }), 2200);
    };
    addEventListener('dragover', (e) => e.preventDefault());
    addEventListener('drop', async (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && !$('#menu').hidden) this.loadText(await f.text()); });
    addEventListener('hashchange', () => this.route());
  }

  loadText(text) {
    try {
      const level = parseLevel(text);
      const res = checkLevel(level);
      if (!res.ok) { toast(t('menu.badLevel', { msg: res.errors[0] }), 6000); return this.openEditor(level); }
      this.play(level);
    } catch (err) { toast(err.message, 5000); }
  }

  async route() {
    const h = location.hash.slice(1);
    if (!h) return this.showMenu();
    const q = new URLSearchParams(h);
    try {
      if (q.get('level')) return this.play(await decodeShare(q.get('level')));
      if (q.get('seed')) return this.playGenerated({ seed: parseInt(q.get('seed'), 10) || 1, theme: q.get('theme'), difficulty: q.get('diff') });
    } catch (err) { toast(t('menu.badShare', { msg: err.message }), 6000); }
    this.showMenu();
  }

  showMenu() {
    if (location.hash) history.replaceState(null, '', location.pathname);
    closeModal();
    $('#editor').hidden = true;
    $('#menu').hidden = false;
    this.canvas.hidden = false;
    this.refreshDailyCard();
    this.setMode(null);
    this.setMode(new MenuScene(this));
  }

  surprise() { this.playGenerated({ seed: randomSeed() }); }

  playGenerated(genOpts, gameOpts = {}) {
    try { this.play(generate(genOpts), gameOpts); } catch (err) { toast(err.message, 5000); }
  }

  play(level, opts = {}) {
    $('#menu').hidden = true;
    $('#editor').hidden = true;
    this.canvas.hidden = false;
    this.setMode(null); // tear the previous mode down before the new one builds its HUD
    this.setMode(new Game(this, level, { onExit: () => (opts.fromEditor ? this.openEditor() : this.showMenu()), ...opts }));
  }

  async openEditor(level) {
    const { Editor } = await import('./editor.js');
    this.setMode(null);
    this.look(null);
    $('#menu').hidden = true;
    this.canvas.hidden = true;
    if (!this.editor) this.editor = new Editor(this);
    this.editor.show(level);
  }
}

window.app = new App();
