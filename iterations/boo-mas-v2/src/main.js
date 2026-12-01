// Boo-mas — a small game about a ghost in a Santa hat.
// This file is the conductor: renderer, camera, rules, scoring, and the flow of a night.
import * as THREE from 'three';
import { UnrealBloomPass } from '../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '../vendor/three/addons/postprocessing/ShaderPass.js';
import { CFG, applyBulbPalette } from './config.js';
import { U, poolGeometry, RENDER_ORDER } from './materials.js';
import { Sky } from './sky.js';
import { World } from './world.js';
import { Ghost } from './ghost.js';
import { Garland } from './garland.js';
import { Fx } from './fx.js';
import { Humbugs } from './humbugs.js';
import { Presents, PRESENT_GLOW } from './presents.js';
import { Pickups, PICKUP } from './pickups.js';
import { Wreath } from './wreath.js';
import { AudioEngine } from './audio.js';
import { UI } from './ui.js';
import { Minimap } from './minimap.js';
import { Input } from './input.js';
import { t, getLang, setLang, biomeName, weatherName, weatherNote, fmtNum } from './i18n.js';
import {
  V2_KEYS, QUALITY_MODES, QUALITY_TIERS,
  getTodayDateKey, getDailySeed, loadStats, loadBestScore,
  loadSelectedSkin, loadSelectedPalette, loadQualityMode,
  loadDailyRecords, loadHistory, getSkin, getPalette,
  recordNightResult, AutoQualityScaler, FixedStepAccumulator, safeWriteStr,
} from './v2state.js';
import {
  clamp, lerp, TAU, RNG, anyTangent, gnomonic, pointInPoly, polyArea, easeInOutCubic,
  tangentToward, projectTangent, offsetOnSphere, quatFromUpYaw,
} from './utils.js';

const ZERO2 = new THREE.Vector2();
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _n = new THREE.Vector3();
const _p2 = new THREE.Vector2();
const _dir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();

const SEED_WORDS = ['tinsel', 'holly', 'nutmeg', 'mitten', 'cocoa', 'jingle', 'frosty', 'cinder', 'marzipan', 'icicle', 'bauble', 'chestnut', 'ginger', 'pudding', 'sleigh', 'figgy', 'yule', 'cranberry', 'twinkle', 'pinecone'];
const NAME_A = ['Tinsel', 'Mitten', 'Nutmeg', 'Cocoa', 'Frost', 'Jingle', 'Holly', 'Pudding', 'Icicle', 'Ginger', 'Bauble', 'Figgy', 'Snowdrop', 'Chestnut'];
const NAME_B = ['ton', 'berg', ' Hollow', 'wick', ' Crossing', 'ville', ' Nook', 'stead', ' Drift', 'by-the-Pole'];
const NAME_ZH_A = ['金箔', '暖绒', '豆蔻', '可可', '霜晶', '铃铛', '冬青', '布丁', '冰柱', '姜饼', '彩球', '无花果', '雪铃', '栗子'];
const NAME_ZH_B = ['镇', '山谷', '林间', '驿站', '雪原', '小筑', '村落', '港湾', '极地角', '星野'];
const BAHS_EN = ['Bah!', 'Humbug!', 'Hmph.', 'Bah!', 'Tsk.', 'Bah, lights.'];
const BAHS_ZH = ['呸！', '扫兴！', '哼。', '讨厌灯光！', '切。', '全灭掉！'];
const STREAK_TIME = 7;
// Screen markers live in fixed slots, so each DOM element keeps the same job from frame to frame.
const SLOT = { bug: 0, bugN: 4, pick: 4, gift: 5, giftN: 3, group: 8, groupN: 6, bulb: 14, bulbN: 6 };
const MARKER_SLOTS = 20;
const GOLD_PRESENT = 4; // the yellow one with the red ribbon
const times = (k) => '×' + String(+k.toFixed(2));

const FinalShader = {
  name: 'BooFinal',
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uShock: { value: new THREE.Vector4(0.5, 0.5, 0, 0) }, // xy: centre (uv), z: radius, w: strength
    uAspect: { value: 1 },
    uVignette: { value: 0.46 },
    uAberration: { value: 0.01 },
    uFlash: { value: 0 },
    uDanger: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime; uniform vec4 uShock; uniform float uAspect;
    uniform float uVignette; uniform float uAberration; uniform float uFlash; uniform float uDanger;
    varying vec2 vUv;
    float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main(){
      vec2 uv = vUv;
      // BOO: a ring of refraction racing outward from the ghost
      vec2 d = uv - uShock.xy; d.x *= uAspect;
      float dist = length(d);
      float ring = (1.0 - smoothstep(0.0, 0.075, abs(dist - uShock.z))) * uShock.w;
      vec2 dn = d / max(dist, 1e-4); dn.x /= uAspect;
      uv -= dn * ring * 0.03;
      // lens fringe toward the edges
      vec2 c = uv - 0.5;
      vec2 off = c * dot(c, c) * (uAberration + ring * 0.1);
      vec3 col;
      col.r = texture2D(tDiffuse, uv + off).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - off).b;
      float v = smoothstep(1.08, 0.3, length(c * vec2(1.0, 0.92)) * 1.36);
      col *= mix(1.0 - uVignette, 1.0, v);
      col += vec3(0.42, 0.02, 0.05) * (1.0 - v) * uDanger;   // nearly midnight
      col += uFlash * vec3(1.0, 0.94, 0.82);
      col += (hash(vUv * 1024.0 + fract(uTime) * 61.0) - 0.5) * 0.014 * (0.35 + col); // a whisper of grain
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};

function randomSeed() {
  return SEED_WORDS[(Math.random() * SEED_WORDS.length) | 0] + '-' + (10 + ((Math.random() * 90) | 0));
}

class Game {
  constructor() {
    const q = new URLSearchParams(location.search);
    this.todayKey = getTodayDateKey();
    this.dailySeed = getDailySeed(this.todayKey);
    this.classicSeed = (q.get('seed') || randomSeed()).slice(0, 40);
    this.mode = q.get('mode') === 'daily' ? 'daily' : 'classic';
    this.seed = this.mode === 'daily' ? this.dailySeed : this.classicSeed;
    this.night = Math.max(1, parseInt(q.get('night'), 10) || 1);
    this.canvas = document.getElementById('game');

    // Load V2 persistence before building scene so palette/skin/quality apply from frame 1
    this.career = loadStats();
    this.best = Math.max(this.career.bestScore, loadBestScore());
    this.skinId = loadSelectedSkin(this.career);
    this.paletteId = loadSelectedPalette(this.career);
    this.qualityMode = loadQualityMode();
    this.activeTier = this.qualityMode === 'auto' ? 'high' : this.qualityMode;
    this.autoScaler = new AutoQualityScaler({ initialTier: 'high', thresholdFps: 50, sampleFrames: 60, cooldownSec: 2.5 });
    this.accum = new FixedStepAccumulator(1 / 60, 0.05, 5);

    const initPalette = getPalette(this.paletteId);
    applyBulbPalette(initPalette.hdr);

    // ---------------------------------------------------------- renderer
    const renderer = (this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
      outputBufferType: THREE.HalfFloatType,
      stencil: false,
    }));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x05071c, 1);
    this.quality = 1;
    this.bloomBase = 0.3;

    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.55, 1.0);
    this.final = new ShaderPass(FinalShader);
    renderer.setEffects([this.bloom, this.final]);

    const scene = (this.scene = new THREE.Scene());
    scene.fog = new THREE.FogExp2(0x16245f, 0.0105);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.4, 2400);

    // moonlight rig
    this.ambient = new THREE.AmbientLight(0x5b74cc, 1.0);
    this.key = new THREE.DirectionalLight(0xcfe0ff, 1.15);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.camera.near = 1;
    this.key.shadow.camera.far = 220;
    this.key.shadow.bias = -0.0008;
    this.key.shadow.normalBias = 0.05;
    this.key.shadow.radius = 2.5;
    this.fill = new THREE.DirectionalLight(0x7f8cff, 0.62);
    scene.add(this.ambient, this.key, this.key.target, this.fill, this.fill.target);
    this.shadowSize = 0;

    // ---------------------------------------------------------- world & actors
    this.world = new World(scene, this.seed, this.night);
    this.worldFresh = true;
    const W = this.world;
    const right0 = new THREE.Vector3().crossVectors(W.startUp, W.start);
    const moonDir = new THREE.Vector3().addScaledVector(W.startUp, 0.68).addScaledVector(right0, -0.72).addScaledVector(W.start, -0.15);
    this.sky = new Sky(scene, moonDir);
    this._applyLook();
    this.fx = new Fx(scene);
    this.fx.onBang = (k) => this.audio.bang(0.5 + k.power * 0.3);
    this.ghost = new Ghost(scene, W);
    this.ghost.applySkin(getSkin(this.skinId));
    this.ghost.place(W.start, W.startUp);
    this.garland = new Garland(scene, W, { onLoop: (l) => this.onLoop(l), onBreak: (b) => this.onBreak(b) });
    this.garland.enabled = false;
    this.humbugs = new Humbugs(scene, W, this);
    this.presents = new Presents(scene, W, this);
    this.audio = new AudioEngine();
    this.ui = new UI();
    this.ui.setGarlandColors(initPalette.css);
    this.input = new Input(this.canvas, { stick: document.getElementById('stick') });
    this.minimap = new Minimap(document.getElementById('globe'));
    this.input.onGlobe = (x, y) => this.state === 'play' && !this.paused && this.minimap.contains(x, y);
    this._wireWorld();

    // ---------------------------------------------------------- state
    this.state = 'title'; // title | play | finale | results
    this.paused = false;
    this.time = 0;
    this.elapsed = 0;
    this.duration = CFG.night.duration;
    this.score = 0;
    this.scoreAtStart = 0;
    this.streak = 0;
    this.streakT = 0;
    this.booCool = 0;
    this.hitStop = 0;
    this.timers = [];
    this.seen = {};
    this.stats = { loops: 0, biggest: 0, wrapped: 0, presents: 0, hats: 0, live: 0, bestMul: 1 };
    this.shockT = 1;
    this.flash = 0;
    this.trailT = 0;

    this.guideMat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uAlpha: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uAlpha; varying vec2 vUv;
        void main(){
          vec2 c = vUv - 0.5;
          float d = length(c) * 2.0;
          float ang = atan(c.y, c.x) / 6.2831853;
          float ring = smoothstep(0.9, 0.925, d) * smoothstep(1.0, 0.975, d);
          float dash = smoothstep(0.42, 0.5, abs(fract(ang * 22.0 - uTime * 0.6) - 0.5) * 2.0);
          float lead = pow(1.0 - abs(fract(ang - uTime * 0.28) - 0.5) * 2.0, 6.0);
          gl_FragColor = vec4(vec3(1.3, 0.95, 0.35) * ring * (dash * 0.75 + lead * 1.6) * uAlpha, 1.0);
        }`,
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: false, fog: false,
    });
    this.guide = new THREE.Mesh(poolGeometry(), this.guideMat);
    this.guide.renderOrder = RENDER_ORDER.pools + 2;
    this.guide.frustumCulled = false;
    this.guide.visible = false;
    scene.add(this.guide);
    this.guideOn = false;

    this.pickups = new Pickups(scene, this);
    this.wreath = new Wreath(scene);
    this.wreathHeld = false;
    this.wreathGood = false;
    this.wreathScanT = 0;
    this.wreathDingT = -99;
    this.wreathA = 0;
    this.power = 0;
    this.rush = 0;
    this.buffs = [];
    this.prog = this._assumedProgress(this.night);
    this.progAtStart = { ...this.prog };
    this.reward = { len: 0, speed: 0 };
    this.pingT = 0;
    this.markers = new Array(MARKER_SLOTS).fill(null);
    this.markPool = Array.from({ length: MARKER_SLOTS }, () => ({ pos: new THREE.Vector3(), kind: '', pin: false, edge: true, p: 0, n: 0 }));
    this.autopilot = q.has('autopilot');
    this.apTarget = null;
    this.calmMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.touch = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);

    this.cam = {
      mode: 'title', blend: 1, dur: 1,
      pos: new THREE.Vector3(), target: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), fov: 38,
      from: { pos: new THREE.Vector3(), target: new THREE.Vector3(), up: new THREE.Vector3(), fov: 38 },
      want: { pos: new THREE.Vector3(), target: new THREE.Vector3(), up: new THREE.Vector3(), fov: 38 },
      orbit: 0,
    };

    this.ui.bind({
      start: () => this.start(),
      resume: () => this.togglePause(false),
      restart: () => { this.togglePause(false); this.score = this.scoreAtStart; this.prog = { ...this.progAtStart }; this.startNight(this.night); },
      toTitle: () => this.returnToTitle(),
      next: () => { this._bankReward(); this.startNight(this.night + 1); },
      retry: () => { this.score = this.scoreAtStart; this.prog = { ...this.progAtStart }; this.startNight(this.night); },
      share: (e) => this.share(e.currentTarget),
      mute: () => this.toggleMute(),
      pause: () => this.togglePause(),
      boo: () => { this.audio.start(); this.input.events.boo = true; },
      wreath: () => { this.audio.start(); this.input.events.wreath = true; },
      sound: (kind) => this.audio.ui(kind),
      toggleLang: () => this.toggleLanguage(),
      cycleQuality: () => this.cycleQualityMode(),
      setQuality: (mode) => this.setQualityMode(mode),
      setMode: (mode) => this.setGameMode(mode),
      openCustom: () => this.openCustomize(),
      closeCustom: () => this.ui.showCustomModal(false),
      openRecords: () => this.openRecords(),
      closeRecords: () => this.ui.showRecordsModal(false),
    });

    this.ui.setMuted(this.audio.muted);
    this.applyQualityTier(this.activeTier);
    this._syncModeUI();
    this.ui.setSeed(this.seed, this.best);
    document.documentElement.lang = getLang() === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
    this.ui.applyLanguage();

    // browsers only let audio begin from inside a real user gesture
    const wake = () => this.audio.start();
    window.addEventListener('pointerdown', wake, { capture: true });
    window.addEventListener('keydown', wake, { capture: true });

    window.addEventListener('resize', () => this.resize());
    this.resize();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.input.keys.clear();
        this.input.pointer.active = false;
        this.accum.reset();
        if (this.state === 'play' && !this.paused) this.togglePause(true);
        this.audio.suspend();
      } else {
        this.last = performance.now();
        this.accum.reset();
        this.audio.resume();
      }
    });

    // first frame, then lift the curtain
    this._desired(this.cam.want);
    this.cam.pos.copy(this.cam.want.pos);
    this.cam.target.copy(this.cam.want.target);
    this.cam.up.copy(this.cam.want.up);
    this.last = performance.now();
    this.manual = q.has('manual'); // tests drive frames themselves
    if (!this.manual) renderer.setAnimationLoop((now) => this.tick(now));
    requestAnimationFrame(() => this.ui.hideLoading());
  }

  _wireWorld() {
    this.world.onGreatTier = (i) => {
      if (this.state !== 'play') return;
      const G = this.world.great;
      this.audio.tier(i);
      const tierY = 3 + i * 2.2;
      _v.copy(G.pos).addScaledVector(G.n, tierY);
      this.fx.burst(_v, G.n, 40, CFG.bulbColors, { speed: 9, life: 1.0, size: 0.45, spread: 1.4, upBias: 0.2, jitter: 3 });
      this.ui.popup(_v2.copy(G.top), t(i === 4 ? 'popGreatReady' : 'popGreatGlows'), 'note', 1.6);
    };
  }

  // ============================================================ V2 settings, mode, skins, palettes

  applyQualityTier(tierId) {
    const tier = QUALITY_TIERS[tierId] || QUALITY_TIERS.high;
    this.activeTier = tier.id;
    const r = this.renderer;
    r.toneMapping = tier.hdr ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    r.toneMappingExposure = 1.1;

    if (tier.bloom && tier.finalPass) r.setEffects([this.bloom, this.final]);
    else if (tier.finalPass) r.setEffects([this.final]);
    else r.setEffects([]);

    if (this.key.shadow.mapSize.x !== tier.shadowSize) {
      this.key.shadow.mapSize.set(tier.shadowSize, tier.shadowSize);
      if (this.key.shadow.map) {
        this.key.shadow.map.dispose();
        this.key.shadow.map = null;
      }
    }
    this.quality = tier.dprScale;
    if (this.sky) this.sky.setSnowScale(tier.snowScale);
    this.resize();
    this.ui.setQualityUI(this.qualityMode, this.activeTier);
  }

  setQualityMode(mode) {
    const valid = QUALITY_MODES.includes(mode) ? mode : 'auto';
    this.qualityMode = valid;
    safeWriteStr(V2_KEYS.quality, valid);
    if (valid === 'auto') {
      this.autoScaler.reset('high');
      this.applyQualityTier('high');
    } else {
      this.applyQualityTier(valid);
    }
  }

  cycleQualityMode() {
    const idx = QUALITY_MODES.indexOf(this.qualityMode);
    const next = QUALITY_MODES[(idx + 1) % QUALITY_MODES.length];
    this.setQualityMode(next);
  }

  toggleLanguage() {
    const next = getLang() === 'en' ? 'zh' : 'en';
    setLang(next);
    this.ui.applyLanguage();
    if (this.state === 'play' && this.world) {
      this._refreshPauseInfo();
    }
    if (!this.ui.customModal.classList.contains('hidden')) this.openCustomize();
    if (!this.ui.recordsModal.classList.contains('hidden')) this.openRecords();
    if (this.state === 'results' && this.lastResult) {
      this._presentResults(this.lastResult.stars, this.lastResult.isBest, this.lastResult.unlockText);
    }
  }

  _syncModeUI() {
    const daily = loadDailyRecords();
    const todayRec = daily[this.todayKey];
    this.ui.setModeUI(this.mode, this.todayKey, todayRec ? todayRec.bestScore : 0);
  }

  setGameMode(mode) {
    const m = mode === 'daily' ? 'daily' : 'classic';
    if (this.mode === m) return;
    this.mode = m;
    this.seed = m === 'daily' ? this.dailySeed : this.classicSeed;
    this._syncModeUI();
    this.ui.setSeed(this.seed, this.best);
    if (this.state === 'title') {
      this.night = 1;
      this.world.dispose();
      this.world = new World(this.scene, this.seed, 1);
      this.worldFresh = true;
      this._wireWorld();
      this._applyLook();
      this.ghost.setWorld(this.world);
      this.ghost.place(this.world.start, this.world.startUp);
      this._desired(this.cam.want);
      this.cam.pos.copy(this.cam.want.pos);
      this.cam.target.copy(this.cam.want.target);
      this.cam.up.copy(this.cam.want.up);
    }
  }

  setSkin(id) {
    const skin = getSkin(id);
    this.skinId = skin.id;
    safeWriteStr(V2_KEYS.skin, skin.id);
    this.ghost.applySkin(skin);
    if (!this.ui.customModal.classList.contains('hidden')) this.openCustomize();
  }

  setPalette(id) {
    const pal = getPalette(id);
    this.paletteId = pal.id;
    safeWriteStr(V2_KEYS.palette, pal.id);
    applyBulbPalette(pal.hdr);
    if (this.world) this.world.refreshPalette();
    this.ui.setGarlandColors(pal.css);
    if (!this.ui.customModal.classList.contains('hidden')) this.openCustomize();
  }

  openCustomize() {
    this.career = loadStats();
    this.ui.renderCustomize({
      stats: this.career,
      skinId: this.skinId,
      paletteId: this.paletteId,
      onSkin: (id) => this.setSkin(id),
      onPalette: (id) => this.setPalette(id),
    });
    this.ui.showCustomModal(true);
  }

  openRecords() {
    this.career = loadStats();
    this.ui.renderRecords({
      stats: this.career,
      dailyRecords: loadDailyRecords(),
      history: loadHistory(),
      todayKey: this.todayKey,
    });
    this.ui.showRecordsModal(true);
  }

  // ============================================================ sizing

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const budget = 3.3e6; // cap the pixel count: bloom + MSAA at 4K is not a kindness
    const pr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / Math.max(1, w * h))) * this.quality;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.final.uniforms.uAspect.value = w / Math.max(1, h);
  }

  // ============================================================ tonight's biome & weather

  _applyLook() {
    const P = this.world.params, B = P.biome;
    this.scene.fog.color.setHex(B.fog);
    this.fogK = P.weather.fog;
    this.ambient.color.setHex(B.ambient);
    this.ambient.intensity = B.ambientK;
    this.key.color.setHex(B.key);
    this.fill.color.setHex(B.fill);
    const r = new RNG(this.seed + ':wind:' + this.world.night);
    this.windAxis = anyTangent(this.world.start).applyAxisAngle(this.world.start, r.range(0, TAU)).normalize();
    this.gust = 0;
    this.sky.setLook(P, this.windAxis);
  }

  // ============================================================ progression

  _assumedProgress(night) {
    const P = CFG.progress, n = Math.max(0, night - 1);
    return {
      len: Math.min(P.maxStartLen, CFG.garland.startLen + n * (2 * P.lenPerStar + 5)),
      speed: Math.min(P.maxSpeed, 1 + n * 2 * P.speedPerStar),
    };
  }

  _reward(stars) {
    const P = CFG.progress, pr = this.prog;
    const gained = Math.max(0, this.garland.maxLen - pr.len);
    const len = Math.min(P.maxStartLen - pr.len, Math.round(gained * P.keep) + stars * P.lenPerStar);
    const speed = Math.min(P.maxSpeed - pr.speed, stars * P.speedPerStar);
    return { len: Math.max(0, len), speed: Math.max(0, +speed.toFixed(3)) };
  }

  _bankReward() {
    this.prog = { len: this.progAtStart.len + this.reward.len, speed: +(this.progAtStart.speed + this.reward.speed).toFixed(3) };
  }

  _progText(pr = this.prog) {
    const pct = Math.round((pr.speed - 1) * 100);
    return t('progText', { len: Math.round(pr.len) }) + (pct > 0 ? t('progSpeed', { pct }) : '');
  }

  _refreshPauseInfo() {
    const P = this.world.params;
    const params = {
      n: this.night,
      date: this.todayKey,
      biome: biomeName(P.biomeKey),
      weather: weatherName(P.weatherKey),
      prog: this._progText(),
    };
    this.ui.setPauseInfo(t(this.mode === 'daily' ? 'pauseInfoDailyFmt' : 'pauseInfoFmt', params));
  }

  // ============================================================ timers

  after(sec, fn) {
    this.timers.push({ t: sec, fn });
  }

  _timers(dt) {
    for (let i = this.timers.length - 1; i >= 0; i--) {
      const tm = this.timers[i];
      tm.t -= dt;
      if (tm.t <= 0) {
        this.timers.splice(i, 1);
        tm.fn();
      }
    }
  }

  // ============================================================ flow

  start() {
    if (this.state !== 'title') return;
    this.ui.showCustomModal(false);
    this.ui.showRecordsModal(false);
    this.audio.start();
    this.score = 0;
    this.night = 1;
    this.prog = this._assumedProgress(1);
    this.startNight(1);
  }

  returnToTitle() {
    this.timers.length = 0;
    this.paused = false;
    this.state = 'title';
    this.input.enabled = false;
    this.garland.clear(false);
    this.garland.enabled = false;
    this.humbugs.enabled = false;
    this.wreath.stop();
    this.wreathHeld = false;
    this.ui.setWreath(false);
    this.ui.hint(null);
    this.ui.clearBanner();
    this.ui.showPause(false);
    this.ui.showHUD(false);
    this.ui.showResults(null);
    this.ui.showTitle(true);
    this.audio.setMode('title');
    this._syncModeUI();
    this.ui.setSeed(this.seed, this.best);

    this.night = 1;
    this.world.dispose();
    this.world = new World(this.scene, this.seed, 1);
    this.worldFresh = true;
    this._wireWorld();
    this._applyLook();
    this.ghost.setWorld(this.world);
    this.ghost.resetHat();
    this.ghost.place(this.world.start, this.world.startUp);
    this.humbugs.reset(this.world);
    this.presents.reset(this.world);
    this.pickups.reset(1, 1);
    this.setCam('title', 1.2);
    this.accum.reset();
  }

  planetName() {
    const r = new RNG(this.seed + ':name:' + this.night);
    if (getLang() === 'zh') return r.pick(NAME_ZH_A) + r.pick(NAME_ZH_B);
    return r.pick(NAME_A) + r.pick(NAME_B);
  }

  startNight(n) {
    this.timers.length = 0;
    this.accum.reset();
    this.ui.showResults(null);
    this.ui.clearBanner();
    if (!this.worldFresh || n !== this.world.night) {
      this.world.dispose();
      this.world = new World(this.scene, this.seed, n);
      this._wireWorld();
    }
    this.worldFresh = false;
    const W = this.world, g = this.ghost;
    this.night = n;
    g.setWorld(W);
    g.resetHat();
    g.place(W.start, W.startUp);
    this.garland.setWorld(W);
    this.garland.clear(false);
    this.garland.maxLen = this.prog.len;
    this.garland.enabled = true;
    this.humbugs.reset(W);
    this.humbugs.enabled = true;
    this.presents.reset(W);

    this._applyLook();
    this.elapsed = 0;
    this.duration = W.params.duration;
    this.booCool = 0;
    this.streak = 0;
    this.streakT = 0;
    this.pickups.reset(n, W.params.weather.pickups);
    this.wreath.stop();
    this.wreathHeld = false;
    this.ui.setWreath(false);
    this.power = 0;
    this.rush = 0;
    this.garland.bonus = 0;
    this.ui.setPower(false);
    this.ui.setBuffs(this.buffs = []);
    this.markers.fill(null);
    this.progAtStart = { ...this.prog };
    this.reward = { len: 0, speed: 0 };
    this.warned = false;
    this.lastTick = -1;
    this.won = false;
    this.apTarget = null;
    this.stats = { loops: 0, biggest: 0, wrapped: 0, presents: 0, hats: 0, live: 0, bestMul: 1 };
    this.scoreAtStart = this.score;
    this.state = 'play';
    this.paused = false;
    this.input.enabled = true;
    this.input.take('boo');

    this.setCam('play', 2.3);
    this.ui.showTitle(false);
    this.ui.showPause(false);
    this.ui.showHUD(true);
    this.ui.setSpirit(0);
    this.ui.setScore(this.score, true);
    this.ui.setLights(this.garland.maxLen);
    this.ui.setClock(0, this.duration);
    this.audio.setMode('play');

    const P = W.params, carried = this.prog.len > CFG.garland.startLen || this.prog.speed > 1;
    const titleBanner = this.mode === 'daily' ? t('dailyBanner', { n }) : t('nightBanner', { n });
    const subBanner = n === 1
      ? t('nightBanner1Sub', { planet: this.planetName() })
      : t('nightBannerNSub', { planet: this.planetName(), biome: biomeName(P.biomeKey), weather: weatherName(P.weatherKey) });
    this.ui.banner(titleBanner, subBanner);
    this._refreshPauseInfo();

    const brief = [];
    const wNote = weatherNote(P.weatherKey);
    if (wNote) brief.push(t('briefWeather', { weather: weatherName(P.weatherKey), note: wNote }));
    if (carried) {
      const pct = Math.round((this.prog.speed - 1) * 100);
      brief.push(pct > 0
        ? t('briefCarrySpeed', { len: Math.round(this.prog.len), pct })
        : t('briefCarry', { len: Math.round(this.prog.len) }));
    }
    if (n > 1 && brief.length) this.after(1.6, () => { if (this.state === 'play') this.ui.hint(brief.join(' '), 8); });
    this.guideOn = false;
    if (n === 1 && !this.seen.loop) {
      this.after(2.6, () => { if (!this.seen.loop) this.ui.hint(t('hintFirstLoop'), 9); });
      this._placeGuide();
    }
  }

  togglePause(force) {
    if (this.state !== 'play') return;
    this.paused = force === undefined ? !this.paused : force;
    this.ui.showPause(this.paused);
    this.last = performance.now();
    this.accum.reset();
  }

  toggleMute() {
    this.audio.setMuted(!this.audio.muted);
    this.ui.setMuted(this.audio.muted);
  }

  finish(win) {
    if (this.state !== 'play') return;
    const W = this.world;
    this.state = 'finale';
    this.won = win;
    this.input.enabled = false;
    this.garland.clear(true);
    this.garland.enabled = false;
    this.humbugs.enabled = false;
    this.humbugs.calm = true;
    this.ui.hint(null);
    this.ui.showHUD(false);
    this.ui.setHatArrow(null);
    this.ui.setMarkers(this.markers.fill(null), this.camera);
    this.pickups.clear();
    this.wreath.stop();
    this.wreathHeld = false;
    this.ui.setWreath(false);
    this.power = 0;
    this.rush = 0;
    this.garland.bonus = 0;
    this.ui.setBuffs(this.buffs = []);

    if (this.ghost.hatState !== 'on') {
      for (const b of this.humbugs.list) if (b.hasHat) { b.hasHat = false; b.hat.visible = true; }
      this.humbugs.thief = null;
      this.ghost.resetHat();
    }
    this.timeLeft = Math.max(0, this.duration - this.elapsed);
    const spirit = W.spirit;
    this.score += Math.round(spirit * 100) * 20 + (win ? Math.ceil(this.timeLeft) * 25 : 0);
    this.cam.orbit = Math.atan2(this.ghost.p.z, this.ghost.p.x);
    this.setCam('finale', 3.4);
    this.audio.setMode('finale');

    if (win) {
      W.great.starTarget = 1;
      this.flash = 0.55;
      this.audio.fanfare();
      this.ui.banner(t('finaleWinTitle'), t('finaleWinSub'));
      this.humbugs.list.slice().forEach((b, i) => this.after(0.4 + i * 0.16, () => this._wrapBug(b, i, 1, 1, true)));
      for (let i = 0; i < 20; i++) this.after(0.7 + i * 0.33 + Math.random() * 0.2, () => this._firework(2.6));
      this.after(1.2, () => this.audio.toll(0, 0.22));
    } else {
      this.ui.banner(t('finaleLoseTitle'), t('finaleLoseSub', { pct: Math.round(spirit * 100) }));
      for (let i = 0; i < 4; i++) this.audio.toll(i * 1.25, 0.3);
      this.audio.sad();
      const n = Math.round(spirit * 8);
      for (let i = 0; i < n; i++) this.after(1.2 + i * 0.45, () => this._firework(2.0));
    }
    this.after(win ? 7.4 : 5.6, () => this.showResults());
  }

  _firework(power) {
    const W = this.world;
    const lit = W.lightables.filter((o) => o.lit);
    const n = lit.length && Math.random() < 0.7 ? lit[(Math.random() * lit.length) | 0].n : W.pole;
    const t1 = anyTangent(n), t2 = _v.crossVectors(n, t1);
    const at = offsetOnSphere(n, t1, t2, Math.random() * TAU, (Math.random() * 6) / CFG.R);
    const cols = CFG.bulbColors;
    const a = cols[(Math.random() * cols.length) | 0], b = cols[(Math.random() * cols.length) | 0];
    const dim = (c) => [c[0] * 0.62, c[1] * 0.62, c[2] * 0.62];
    this.fx.firework(at, W, [dim(a), dim(a), dim(a), dim(b)], power);
    this.audio.whistle();
  }

  _presentResults(stars, isBest, unlockText) {
    const W = this.world, win = this.won, spirit = W.spirit;
    const pct = Math.round(spirit * 100);
    const title = t('resTitle' + stars);
    const sub = t('resSub' + stars, { pct, planet: this.planetName() });
    this.reward = this._reward(stars);
    const rw = this.reward;
    const speedPct = Math.round(rw.speed * 100);
    let keep = '';
    if (rw.len > 0 && speedPct > 0) keep = t('resKeepBoth', { n: this.night + 1, len: rw.len, speed: speedPct });
    else if (rw.len > 0) keep = t('resKeepLen', { n: this.night + 1, len: rw.len });
    else if (speedPct > 0) keep = t('resKeepSpeed', { n: this.night + 1, speed: speedPct });
    else if (!stars) keep = t('resKeepNone');

    this.ui.showResults({
      title, sub, win, spirit, stars, night: this.night,
      loops: this.stats.loops, biggest: this.stats.biggest, wrapped: this.stats.wrapped, live: this.stats.live,
      timeLeft: this.timeLeft, score: this.score, best: this.best, isBest, keep, unlockText,
    });
  }

  showResults() {
    const W = this.world, win = this.won, spirit = W.spirit;
    const stars = win ? 3 : spirit >= 0.75 ? 2 : spirit >= 0.4 ? 1 : 0;
    const isBest = this.score > this.best;
    if (isBest) this.best = this.score;

    const rec = recordNightResult({
      mode: this.mode,
      dateKey: this.todayKey,
      seed: this.seed,
      night: this.night,
      score: this.score,
      spirit,
      stars,
      win,
      elapsed: this.elapsed,
      loops: this.stats.loops,
      wrapped: this.stats.wrapped,
      skin: this.skinId,
      palette: this.paletteId,
    });
    this.career = rec.stats;
    this.best = Math.max(this.best, rec.stats.bestScore);

    const lang = getLang();
    const unlockedNames = [
      ...rec.newlyUnlockedSkins.map((s) => s.name[lang] || s.name.en),
      ...rec.newlyUnlockedPalettes.map((p) => p.name[lang] || p.name.en),
    ];
    const unlockText = unlockedNames.length ? t('resUnlocked', { items: unlockedNames.join(', ') }) : '';

    this.state = 'results';
    this.ui.clearBanner();
    this.ui.setSeed(this.seed, this.best);
    this._syncModeUI();
    this.lastResult = {
      win, spirit, stars, night: this.night, score: this.score,
      wrapped: this.stats.wrapped, isBest, unlockText,
    };

    const encore = () => {
      if (this.state !== 'results') return;
      this._firework(2.2);
      this.after(0.7 + Math.random() * 0.9, encore);
    };
    if (stars >= 2) this.after(0.4, encore);
    this._presentResults(stars, isBest, unlockText);
  }

  share(btn) {
    const r = this.lastResult;
    if (!r) return;
    const modePrefix = this.mode === 'daily' ? t('shareDailyPrefix', { date: this.todayKey }) : '';
    const line = t('shareLine', {
      mode: modePrefix,
      night: r.night,
      seed: this.seed,
      pct: Math.round(r.spirit * 100),
      stars: '⭐'.repeat(r.stars) || '🪨',
      score: fmtNum(r.score),
      wrapped: r.wrapped,
    });
    const done = () => { const old = btn.textContent; btn.textContent = t('resCopied'); setTimeout(() => (btn.textContent = old), 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(done, () => window.prompt(t('resCopyPrompt'), line));
    else window.prompt(t('resCopyPrompt'), line);
  }

  // ============================================================ the BOO

  boo() {
    const g = this.ghost, W = this.world;
    if (this.booCool > 0 || !g.booReady) { this.audio.booNotReady(); return; }
    this.booCool = CFG.boo.cooldown;
    g.boo();
    this.audio.boo();
    this.ui.booFired();
    this.after(0.09, () => {
      const n = g.p.clone();
      const rad = CFG.boo.radius;
      this.fx.ring(n, W, [0.6, 0.85, 2.0], 1.0, rad, 0.62, 0.15);
      this.fx.ring(n, W, [0.28, 0.42, 1.0], 0.5, rad * 0.7, 0.8, 0.34);
      this.fx.addShake(0.55);
      this.sky.blastSnow(n);
      this.minimap.ping(n, 'boo');
      this.shockT = 0;
      this.ui.popup(g.headWorld(_v, 2.3), t('popBoo'), 'boo', 0.85);
      this.fx.burst(g.pos, g.p, 30, [[1.4, 2.2, 4.2], [3, 3.2, 3.6]], { speed: 12, life: 0.5, size: 0.42, gravity: 2, drag: 2.6, spread: 1.6, upBias: 0.1 });
      const flipped = this.humbugs.boo(n, rad);
      for (const o of W.near(n, rad)) {
        const delay = Math.acos(clamp(o.n.dot(n), -1, 1)) * CFG.R * 0.04;
        this.after(delay, () => {
          W.jolt(o, 5.5);
          if (o.type === 'tree') this.fx.snowPuff(o.top, o.n, 4, 2.2, 0.75);
        });
      }
      if (flipped && !this.seen.flip) {
        this.seen.flip = true;
        this.ui.hint(t('hintFlip'), 6);
      }
    });
  }

  // ============================================================ loops

  onLoop({ pts, bulbs }) {
    const W = this.world, g = this.ghost;
    bulbs.forEach((b, i) => {
      this.fx.burst(b.pos, _n.copy(b.pos).normalize(), 2, CFG.bulbColors[b.ci], { speed: 3.6, life: 0.55, size: 0.3, gravity: 5, delay: i * 0.004 });
    });

    const c = new THREE.Vector3();
    for (const p of pts) c.add(p);
    if (c.lengthSq() < 1e-8) return;
    c.normalize();
    const e1 = anyTangent(c), e2 = new THREE.Vector3().crossVectors(c, e1);
    const plane = [];
    for (const p of pts) {
      const v = new THREE.Vector2();
      if (!gnomonic(p, c, e1, e2, v)) { this.audio.fizzle(); return; }
      plane.push(v);
    }
    const area = Math.abs(polyArea(plane)) * CFG.R * CFG.R;
    if (area < CFG.garland.minArea) { this.audio.fizzle(); return; }

    const inside = (n) => n.dot(c) > 0.2 && gnomonic(n, c, e1, e2, _p2) && pointInPoly(_p2.x, _p2.y, plane);
    const lights = W.lightables.filter((o) => !o.lit && inside(o.n));
    const bugs = this.humbugs.select(inside);
    const count = lights.length + bugs.length;
    const center = W.surface(c, 2.4);

    let perfect = false;
    if (this.wreath.on) {
      perfect = this.wreath.matches(c, area);
      if (perfect) this.wreath.stop(); else this._anchorWreath();
    }

    if (count === 0) {
      const already = W.lightables.some((o) => o.lit && inside(o.n));
      this.fx.fill(pts, plane, W, [0.14, 0.22, 0.5]);
      this.audio.fizzle();
      this.ui.popup(center, t(already ? 'popAlreadyLit' : 'popNothing'), 'note', 1.3);
      return;
    }

    this.streak = this.streakT > 0 ? this.streak + 1 : 1;
    this.streakT = STREAK_TIME;
    const streakMul = 1 + Math.min(this.streak - 1, 8) * 0.25;

    const live = bugs.filter((b) => this.humbugs.isLive(b));
    const B = CFG.bonus, bonuses = [];
    if (streakMul > 1) bonuses.push([t('bonusStreak'), streakMul]);
    if (live.length) {
      const label = live.length > 1 ? t('bonusLiveMany', { n: live.length }) : t('bonusLiveOne');
      bonuses.push([label, B.live + (live.length - 1) * B.liveExtra]);
    }
    if (bugs.length > 1) {
      const packLabel = bugs.length === 2 ? t('bonusPack2') : bugs.length === 3 ? t('bonusPack3') : t('bonusPackMany');
      bonuses.push([packLabel, 1 + (bugs.length - 1) * B.pack]);
    }
    if (perfect) bonuses.push([t('bonusCircle'), B.circle]);
    const mul = bonuses.reduce((k, b) => k * b[1], 1);

    this.stats.loops++;
    this.stats.biggest = Math.max(this.stats.biggest, count);
    this.stats.live += live.length;
    this.stats.bestMul = Math.max(this.stats.bestMul, count * mul);
    if (!this.seen.loop) {
      this.seen.loop = true;
      this.ui.hint(t('hintAfterLoop'), 6);
    }

    this.fx.fill(pts, plane, W, count >= 6 ? [1.15, 0.45, 0.8] : count >= 3 ? [1.05, 0.7, 0.22] : [0.7, 0.55, 0.3]);
    this.audio.loopClose(count);
    if (count >= 3) { if (!this.calmMotion) this.hitStop = 0.085; this.fx.addShake(0.18 + Math.min(0.45, count * 0.045)); }
    g.celebrate(Math.min(1, 0.45 + count * 0.1));

    const origin = pts[0];
    const targets = [...lights.map((o) => ({ o, n: o.n })), ...bugs.map((b) => ({ b, n: b.n }))];
    targets.sort((a, b) => b.n.dot(origin) - a.n.dot(origin));
    targets.forEach((tg, i) => {
      const isLive = !!tg.b && live.includes(tg.b);
      this.after(0.07 + i * 0.075, () => {
        if (tg.o) this._lightUp(tg.o, i, count, mul);
        else this._wrapBug(tg.b, i, count, mul, false, isLive);
      });
    });

    const wordIdx = Math.min(count, 9);
    const word = perfect ? t('popPerfectCircle') : (wordIdx >= 1 ? t('word' + wordIdx) : '');
    const formattedBonuses = bonuses.map(([label, k]) => [label, times(k)]);
    this.ui.comboPopup(W.surface(c, 8.5), count, word, formattedBonuses, formattedBonuses.length ? 2.5 : 1.6);

    const extra = bonuses.length - (streakMul > 1 ? 1 : 0);
    if (extra > 0) {
      this.audio.bonus(extra);
      this.fx.addShake(0.2);
    }
    if (live.length && !this.seen.live) {
      this.seen.live = true;
      this.ui.hint(t('hintLiveCatch'), 7);
    }
  }

  _lightUp(o, i, mult, streakMul) {
    const W = this.world;
    if (!W.setLit(o, true)) return;
    this.addScore(Math.round(100 * mult * streakMul), o.top);
    this.audio.ding(i);
    this.fx.burst(o.top, o.n, o.type === 'house' ? 24 : 14, CFG.bulbColors, { speed: 6.5, life: 0.8, size: 0.36 });
    const warm = o.type === 'snowman' ? [0.5, 0.85, 1.5] : [1.4, 0.85, 0.3];
    this.fx.ring(o.n, W, warm, 0.5, o.type === 'house' ? 6.5 : 4.2, 0.55, 0.3);
    if (o.type === 'tree') this.fx.snowPuff(o.top, o.n, 5, 2.4, 0.8);
    if (o.type === 'snowman' && !this.seen.snowman) {
      this.seen.snowman = true;
      this.ui.hint(t('hintSnowman'), 6);
    }
    this._spiritChanged();
  }

  _wrapBug(b, i, mult, streakMul, quiet = false, live = false) {
    if (!this.humbugs.wrap(b)) return;
    this.stats.wrapped++;
    const pos = b.group.position.clone().addScaledVector(b.n, 0.6);
    const n = b.n.clone();
    if (!quiet) this.addScore(Math.round(250 * mult * streakMul), pos);
    if (live) this.ui.popup(pos.clone().addScaledVector(n, 2.1), t('popLiveCatch'), 'live', 1.5);
    this.audio.wrap();
    this.fx.burst(pos, n, live ? 30 : 18, [[6, 5, 2.5], [5, 5, 5], [6, 1.5, 3]], { speed: live ? 8 : 6, life: 0.7, size: 0.38 });
    this.fx.snowPuff(pos, n, 6, 2.2, 0.9, [1, 0.96, 0.86]);
    this.after(0.26, () => (live ? this.presents.spawn(pos, n, 0, GOLD_PRESENT, true) : this.presents.spawn(pos, n)));
    if (!quiet && !this.seen.wrap) {
      this.seen.wrap = true;
      this.ui.hint(t('hintWrap'), 6);
    }
  }

  addScore(pts, pos) {
    this.score += pts;
    this.ui.setScore(this.score);
    if (pos) this.ui.popup(pos, '+' + pts.toLocaleString('en-US'), 'score');
  }

  _spiritChanged() {
    this.ui.setSpirit(this.world.spirit);
    if (this.state === 'play' && this.world.litCount >= this.world.lightables.length) this.finish(true);
  }

  onBreak(bulbs) {
    bulbs.forEach((b, i) => {
      this.fx.burst(b.pos, _n.copy(b.pos).normalize(), 2, CFG.bulbColors[b.ci], { speed: 2.6, life: 0.5, size: 0.24, gravity: 6, delay: i * 0.012 });
      if (i < 7) this.audio.pop(i);
    });
  }

  // ============================================================ callbacks from the humbugs & presents

  onBugSpawn(b) {
    const W = this.world;
    this.audio.bugSpawn();
    W.surface(b.n, 0.4, _v);
    this.fx.snowPuff(_v, b.n, 9, 3, 1.0, [0.3, 0.29, 0.36]);
    this.ui.popup(_v2.copy(_v).addScaledVector(b.n, 1.6), t('popBah'), 'bah');
    if (!this.seen.bug && this.state === 'play') {
      this.seen.bug = true;
      this.ui.hint(t(this.touch ? 'hintBugTouch' : 'hintBugKey'), 8);
    }
  }

  onBah(b) {
    if (b.n.dot(this.ghost.p) < Math.cos(24 / CFG.R)) return;
    const pool = getLang() === 'zh' ? BAHS_ZH : BAHS_EN;
    this.ui.popup(_v.copy(b.group.position).addScaledVector(b.n, 1.7), pool[(Math.random() * pool.length) | 0], 'bah');
    this.audio.bah();
  }

  onGnawStart(b, o) {
    this.ui.popup(_v.copy(o.top).addScaledVector(o.n, 0.6), t('popNom'), 'bah', 1.3);
    this.audio.nibble();
  }

  onGnawTick(b, o) {
    if (b.n.dot(this.ghost.p) > Math.cos(22 / CFG.R)) this.audio.gnaw();
    _v.copy(b.group.position).addScaledVector(b.n, 0.6).addScaledVector(b.heading, 0.7);
    this.fx.burst(_v, b.n, 1, [6, 3.5, 0.6], { speed: 3, life: 0.35, size: 0.2, gravity: 8 });
  }

  onUnlit(o) {
    this.world.setLit(o, false);
    this.audio.unlight();
    this.ui.popup(o.top, t('popLightsOut'), 'sad', 1.4);
    this.ui.lost();
    this.fx.snowPuff(o.top, o.n, 6, 1.6, 0.9, [0.28, 0.28, 0.38]);
    this._spiritChanged();
  }

  onBugFlip(b) {
    this.audio.flip();
    this.fx.snowPuff(b.group.position, b.n, 5, 2.6, 0.7);
    _v.copy(b.group.position).addScaledVector(b.n, 1.2);
    this.fx.burst(_v, b.n, 6, [6, 5, 1.5], { speed: 3, life: 0.6, size: 0.3, gravity: 1, spread: 2 });
  }

  onSnip(b, pos) {
    this.audio.snip();
    this.ui.popup(pos, t('popSnip'), 'sad', 1.1);
    this.fx.burst(pos, _n.copy(pos).normalize(), 12, [6, 5, 2], { speed: 5, life: 0.5, size: 0.3 });
    if (!this.seen.snip) {
      this.seen.snip = true;
      this.ui.hint(t('hintSnip'), 7);
    }
  }

  onGhostHit(b, away) {
    const g = this.ghost;
    if (this.state !== 'play') return;
    if (g.hasHat) {
      projectTangent(away, g.p);
      if (away.lengthSq() < 1e-8) anyTangent(g.p, away);
      away.normalize().applyAxisAngle(g.p, (Math.random() - 0.5) * 1.3);
      g.knockHat(away, 5.5 + Math.random() * 2.5);
      this.garland.clear(true);
      this.wreath.stop();
      this.audio.hatOff();
      this.fx.addShake(0.75);
      this.fx.burst(g.pos, g.p, 22, [[6, 1, 1], [5, 5, 5]], { speed: 7, life: 0.6, size: 0.36 });
      this.ui.popup(g.headWorld(_v, 2.1), t('popMyHat'), 'sad', 1.5);
      this.streak = 0;
      this.streakT = 0;
      this.stats.hats++;
      this.ui.hint(t('hintHatLost'), 0);
    } else {
      g.invuln = 1.2;
      g.shock = 1;
      this.audio.bah();
    }
  }

  onHatStolen(b) {
    this.audio.bah();
    this.audio.steal();
    this.ui.popup(_v.copy(b.group.position).addScaledVector(b.n, 2.2), t('popMine'), 'bah', 1.5);
    this.fx.snowPuff(b.group.position, b.n, 6, 2.4, 0.8);
    this.ui.hint(t(this.touch ? 'hintHatStolenTouch' : 'hintHatStolenKey'), 0);
  }

  onHatDropped(b) {
    tangentToward(b.n, this.ghost.p, _dir).negate();
    if (_dir.lengthSq() < 1e-8) anyTangent(b.n, _dir);
    _dir.applyAxisAngle(b.n, (Math.random() - 0.5) * 1.6);
    this.ghost.dropHat(_dir, 3.4);
    if (this.state === 'play') this.ui.hint(t('hintHatDropped'), 0);
  }

  onSnowball() {
    this.audio.snowball();
  }

  onSnowballHit(b, pos) {
    this.audio.splat();
    this.fx.snowPuff(pos, b.n, 10, 3.2, 0.9);
  }

  onPresentLand(p) {
    this.fx.snowPuff(p.to, p.n, 4, 1.6, 0.6);
  }

  onPresentTrail(p) {
    if (Math.random() < 0.6) this.fx.twinkle(p.pos, PRESENT_GLOW[p.ci], 0.3, 0.4);
  }

  onPresent(p) {
    const g = this.ghost;
    this.stats.presents++;
    const before = this.garland.maxLen;
    this.garland.maxLen = Math.min(CFG.garland.maxLen, before + CFG.garland.perPresent * (p.gold ? 2 : 1));
    this.addScore(p.gold ? 150 : 50, null);
    this.audio.present();
    this.fx.burst(g.pos, g.p, 14, PRESENT_GLOW[p.ci], { speed: 6, life: 0.6, size: 0.36 });
    g.celebrate(0.6);
    const gain = Math.round(this.garland.maxLen - before);
    this.ui.popup(g.headWorld(_v, 1.9), gain > 0 ? t('popMoreLights', { gain }) : '+50', 'note', 1.3);
    this.ui.setLights(this.garland.maxLen + this.garland.bonus);
  }

  // ============================================================ ambience

  _ambient(dt) {
    const W = this.world, g = this.ghost;
    for (const o of W.lightables) {
      if (o.type !== 'house' || !o.lit || o.anim < 1) continue;
      o.smokeT -= dt;
      if (o.smokeT <= 0) { o.smokeT = 0.45 + Math.random() * 0.5; this.fx.smoke(o.chimney, o.n); }
      if (this.state !== 'play') continue;
      if (o.giftT === undefined) o.giftT = 10 + Math.random() * 18;
      o.giftT -= dt;
      if (o.giftT <= 0) {
        o.giftT = 22 + Math.random() * 16;
        if (this.presents.list.length < 5) {
          const t1 = anyTangent(o.n), t2 = _v.crossVectors(o.n, t1);
          const n = offsetOnSphere(o.n, t1, t2, Math.random() * TAU, 4.2 / CFG.R);
          this.presents.spawn(o.chimney, n);
          this.fx.snowPuff(o.chimney, o.n, 5, 2, 0.6);
          this.audio.pop(3);
        }
      }
    }
    this.trailT -= dt;
    if (g.speed > 4 && this.trailT <= 0) {
      this.trailT = 0.04;
      _v.copy(g.pos).addScaledVector(g.p, -0.55 + Math.random() * 0.5);
      _v.x += (Math.random() - 0.5) * 0.7; _v.y += (Math.random() - 0.5) * 0.7; _v.z += (Math.random() - 0.5) * 0.7;
      this.fx.twinkle(_v, [0.8, 1.2, 2.3], 0.2 + Math.random() * 0.18, 0.55);
    }
    if (g.hatState === 'ground' && Math.random() < dt * 14) {
      g.hatWorld(_v);
      this.fx.twinkle(_v, [6, 4, 1], 0.4, 0.8, _v2.copy(g.hatN).multiplyScalar(4 + Math.random() * 3));
    }
  }

  _placeGuide() {
    const W = this.world;
    let first = null, bd = -2;
    for (const o of W.lightables) if (o.type === 'tree' && o.n.dot(W.start) > bd) { bd = o.n.dot(W.start); first = o; }
    if (!first) return;
    const group = W.lightables.filter((o) => o.n.dot(first.n) > Math.cos(6 / CFG.R));
    const c = new THREE.Vector3();
    for (const o of group) c.add(o.n);
    c.normalize();
    let r = 0;
    for (const o of group) r = Math.max(r, Math.acos(clamp(o.n.dot(c), -1, 1)) * CFG.R);
    r = Math.min(8.2, r + 2.6);
    W.surface(c, 0.2, this.guide.position);
    quatFromUpYaw(c, 0, this.guide.quaternion);
    this.guide.scale.setScalar(r);
    this.guideOn = true;
  }

  // ============================================================ power-ups

  pickupBlocked(kind) {
    return (kind === 'star' && this.power > 0) || (kind === 'wreath' && (this.wreath.on || this.wreathHeld)) || (kind === 'cane' && this.rush > 0);
  }

  onPickupLand(item) {
    const key = 'pick_' + item.kind;
    if (this.seen[key]) return;
    this.seen[key] = true;
    const map = { star: 'hintPickupStar', wreath: 'hintPickupWreath', cane: 'hintPickupCane' };
    this.ui.hint(t(map[item.kind]), 7);
  }

  onPickup(item) {
    const g = this.ghost, W = this.world, P = PICKUP[item.kind];
    this.flash = 0.3;
    this.audio.starPower();
    this.fx.burst(g.pos, g.p, 44, [P.glow, [5, 5, 4]], { speed: 10, life: 0.9, size: 0.45, spread: 1.6 });
    this.fx.ring(g.p, W, P.ring, 1, 12, 0.7, 0.18);
    g.celebrate(1);
    this.addScore(100, null);
    if (item.kind === 'star') {
      this.power = CFG.star.time;
      this.garland.bonus = CFG.star.bonus;
      this.ui.popup(g.headWorld(_v, 3.4), t('popStarPower'), 'combo', 1.9);
      this.ui.setPower(true);
      this.ui.setLights(this.garland.maxLen + this.garland.bonus);
      if (this.wreath.on) this._anchorWreath();
    } else if (item.kind === 'wreath') {
      this.wreathHeld = true;
      this.wreathGood = false;
      this.wreathScanT = 0;
      this.ui.popup(g.headWorld(_v, 3.4), t('popWreathHeld'), 'combo', 1.9);
      if (!this.seen.wreathHeld) {
        this.seen.wreathHeld = true;
        this.ui.hint(t(this.touch ? 'hintWreathHeldTouch' : 'hintWreathHeldKey'), 9);
      }
    } else {
      this.rush = CFG.cane.time;
      this.audio.rush();
      this.ui.popup(g.headWorld(_v, 3.4), t('popSugarRush'), 'combo', 1.9);
    }
  }

  _worth(c, a, plain = false) {
    const cosA = Math.cos(a);
    let w = 0;
    for (const o of this.world.lightables) if (!o.lit && o.n.dot(c) > cosA) w++;
    for (const b of this.humbugs.list) if (b.state !== 'wrapped' && b.n.dot(c) > cosA) w += plain ? 1 : 2;
    return w;
  }

  _surveyWreath() {
    return this.wreath.survey(
      this.ghost, this.garland.maxLen + this.garland.bonus,
      (c, a) => this._worth(c, a),
      (c, a) => { this.wreathA = a; return this._worth(c, a, true); }
    );
  }

  useWreath() {
    if (!this.wreathHeld || this.state !== 'play') return;
    const g = this.ghost;
    const here = g.hasHat ? this._surveyWreath() : 0;
    if (here <= 0) {
      this.audio.booNotReady();
      this.ui.wreathNope();
      this.ui.popup(g.headWorld(_v, 2.2), t(g.hasHat ? 'popWreathEmpty' : 'popWreathNeedHat'), 'note', 1.2);
      return;
    }
    this.wreathHeld = false;
    this.ui.setWreath(false);
    this.wreath.begin(this.world, g, this.garland.maxLen + this.garland.bonus, (c, a) => this._worth(c, a));
    this.audio.starPower();
    this.flash = 0.2;
    this.fx.ring(g.p, this.world, PICKUP.wreath.ring, 1, 12, 0.7, 0.18);
    g.celebrate(0.7);
    this.ui.popup(g.headWorld(_v, 3.4), t('popWreathActive'), 'combo', 1.9);
  }

  _anchorWreath() {
    this.wreath.anchor(this.world, this.ghost, this.garland.maxLen + this.garland.bonus, (c, a) => this._worth(c, a));
  }

  _powers(dt) {
    const g = this.ghost;
    if (this.power > 0) {
      this.power -= dt;
      if (Math.random() < dt * 40) {
        _v.copy(g.pos).addScaledVector(g.p, -0.4 + Math.random());
        this.fx.twinkle(_v, PICKUP.star.glow, 0.3, 0.7, null, 0);
      }
      if (this.power <= 0) {
        this.power = 0;
        this.garland.bonus = 0;
        this.audio.powerEnd();
        this.ui.setPower(false);
        this.ui.setLights(this.garland.maxLen);
        if (this.wreath.on) this._anchorWreath();
      }
    }
    if (this.rush > 0) {
      this.rush -= dt;
      if (g.speed > 4 && Math.random() < dt * 55) {
        _v.copy(g.pos).addScaledVector(g.p, -0.5 + Math.random() * 0.9).addScaledVector(g.vel, -0.03);
        this.fx.twinkle(_v, Math.random() < 0.5 ? PICKUP.cane.glow : [4, 4, 4.4], 0.3, 0.5, null, 0);
      }
      if (this.rush <= 0) { this.rush = 0; this.audio.powerEnd(); }
    }
    if (this.wreathHeld) {
      this.wreathScanT -= dt;
      if (this.wreathScanT <= 0) {
        this.wreathScanT = 0.2;
        const n = g.hasHat ? this._surveyWreath() : 0;
        const left = this.world.lightables.length - this.world.litCount;
        const share = (1 - Math.cos(this.wreathA)) / 2;
        const k = lerp(3.5, 2, clamp((share - 0.02) / 0.08));
        const good = n > 0 && (n >= Math.max(4, Math.ceil(left * share * k)) || n >= left);
        if (good && !this.wreathGood && this.time - this.wreathDingT > 4) { this.wreathDingT = this.time; this.audio.ding(7); }
        this.wreathGood = good;
        this.ui.setWreath(true, n, good);
      }
    }
    const wasOn = this.wreath.on;
    this.wreath.update(dt, g);
    if (wasOn && !this.wreath.on && this.state === 'play') this.audio.powerEnd();
    g.speedMul = this.prog.speed * (this.rush > 0 ? CFG.cane.speed : 1);

    const b = this.buffs;
    b.length = 0;
    if (this.power > 0) b.push({ kind: 'star', p: this.power / CFG.star.time });
    if (this.wreath.on) b.push({ kind: 'wreath', p: 1 - this.wreath.t / this.wreath.dur });
    if (this.rush > 0) b.push({ kind: 'cane', p: this.rush / CFG.cane.time });
    this.ui.setBuffs(b);
  }

  // ============================================================ markers

  _mark(slot, pos, kind, pin = false, edge = true, p = 0, n = 0) {
    const it = this.markPool[slot];
    it.pos.copy(pos); it.kind = kind; it.pin = pin; it.edge = edge; it.p = p; it.n = n;
    this.markers[slot] = it;
  }

  _markers(dt) {
    const W = this.world, g = this.ghost, M = this.markers;
    M.fill(null);
    if (this.state === 'play') {
      let k = 0;
      const chewing = this.humbugs.list.filter((b) => b.state === 'gnaw' && b.target).sort((a, b) => b.t - a.t);
      for (const b of chewing) {
        if (k >= SLOT.bugN) break;
        this._mark(SLOT.bug + k++, b.target.top, 'bug', true, true, clamp(b.t / CFG.humbug.gnawTime));
      }
      const it = this.pickups.item;
      if (it.state === 'idle') this._mark(SLOT.pick, it.pos, it.kind, false, true, 1 - it.t / CFG.pickup.linger);
      k = 0;
      for (const p of this.presents.list) {
        if (p.state !== 'idle' || k >= SLOT.giftN) continue;
        this._mark(SLOT.gift + k++, p.pos, p.gold ? 'gift gold' : 'gift');
      }

      const left = W.lightables.length - W.litCount;
      const few = left > 0 && left <= 5;
      const cls = W.clusters;
      for (const cl of cls) {
        cl.unlit = 0;
        cl.un.set(0, 0, 0);
        for (const o of cl.members) if (!o.lit) { cl.unlit++; cl.un.add(o.n); }
        if (cl.unlit) { cl.un.normalize(); cl.dot = cl.un.dot(g.p); } else cl.dot = -2;
      }
      cls.sort((a, b) => b.dot - a.dot);
      let gi = 0, bi = 0;
      for (const cl of cls) {
        if (!cl.unlit) continue;
        const straggling = cl.unlit <= 2 && cl.unlit < cl.members.length;
        if (few || straggling) {
          for (const o of cl.members) {
            if (o.lit || bi >= SLOT.bulbN) continue;
            this._mark(SLOT.bulb + bi++, o.top, 'bulb', true, true);
          }
        } else if (gi < SLOT.groupN) {
          this._mark(SLOT.group + gi++, W.surface(cl.un, 3.2, _v), cl.unlit > 1 ? 'group' : 'bulb', false, true, 0, cl.unlit);
        }
      }
      if (few) {
        this.pingT -= dt;
        if (this.pingT <= 0) {
          this.pingT = 1.5;
          for (const o of W.lightables) if (!o.lit) this.fx.ring(o.n, W, [1.3, 0.9, 0.25], 0.4, 3.6, 0.9, 0.25);
        }
      }
    }
    this.ui.setMarkers(M, this.camera, g);
  }

  _autopilot() {
    const W = this.world, g = this.ghost;
    if (!g.hasHat) {
      g.hatWorld(_v).normalize();
      if (g.hatState === 'stolen' && this.booCool <= 0 && _v.dot(g.p) > Math.cos(8 / CFG.R)) this.boo();
      tangentToward(g.p, _v, _dir);
      return _p2.set(_dir.dot(g.right), _dir.dot(g.u));
    }
    if (!this.apTarget || this.apTarget.lit) {
      let best = null, bd = -2;
      for (const o of W.lightables) if (!o.lit && o.n.dot(g.p) > bd) { bd = o.n.dot(g.p); best = o; }
      this.apTarget = best;
    }
    if (!this.apTarget) return ZERO2;
    const c = this.apTarget.n;
    const d = Math.acos(clamp(g.p.dot(c), -1, 1)) * CFG.R;
    tangentToward(g.p, c, _dir);
    _v.crossVectors(g.p, _dir);
    const radial = clamp((d - 4.6) / 2.5, -1, 1);
    _dir.multiplyScalar(radial).addScaledVector(_v, 1 - Math.abs(radial) * 0.6).normalize();
    return _p2.set(_dir.dot(g.right), _dir.dot(g.u));
  }

  // ============================================================ camera

  setCam(mode, dur) {
    const c = this.cam;
    c.from.pos.copy(c.pos); c.from.target.copy(c.target); c.from.up.copy(c.up); c.from.fov = c.fov;
    c.mode = mode;
    c.blend = dur > 0 ? 0 : 1;
    c.dur = Math.max(0.001, dur);
  }

  _desired(out) {
    const g = this.ghost, W = this.world, c = this.cam;
    const aspect = this.camera.aspect;
    const tall = clamp((1.3 - aspect) / 0.8);
    const base = _v.copy(g.p).multiplyScalar(CFG.R + W.heightAt(g.p) + CFG.ghost.hover);
    if (c.mode === 'title') {
      const k = 1 + tall * 0.32;
      out.pos.copy(base).addScaledVector(g.u, -8.0 * k).addScaledVector(g.right, 5.0 * k + Math.sin(this.time * 0.27) * 0.3).addScaledVector(g.p, 1.9 + tall * 1.3 + Math.sin(this.time * 0.4) * 0.15);
      out.target.copy(base).addScaledVector(g.p, 0.3 - tall * 1.05);
      out.up.copy(g.p);
      out.fov = 36;
    } else if (c.mode === 'play') {
      const lenK = clamp((this.garland.maxLen - CFG.garland.startLen) / (CFG.garland.maxLen - CFG.garland.startLen));
      const dist = (25.5 + lenK * 6.5) * (1 + tall * 0.6);
      const pitch = 0.95;
      out.pos.copy(base).addScaledVector(g.p, dist * Math.sin(pitch)).addScaledVector(g.u, -dist * Math.cos(pitch));
      out.target.copy(base).addScaledVector(g.p, 0.3).addScaledVector(g.vel, 0.12);
      out.up.copy(g.p);
      out.fov = this.rush > 0 ? 45.5 : 42;
    } else {
      const k = CFG.R / CFG.grow.radius;
      const d = 124 * k * (1 + tall * 0.75);
      const lat = 0.62;
      out.pos.set(Math.cos(c.orbit) * Math.cos(lat) * d, Math.sin(lat) * d, Math.sin(c.orbit) * Math.cos(lat) * d);
      out.target.set(0, 15 * k, 0);
      out.up.set(0, 1, 0);
      out.fov = 40;
    }
    return out;
  }

  _camera(dt) {
    const c = this.cam, cam = this.camera;
    if (c.mode === 'finale') c.orbit += dt * 0.11;
    const want = this._desired(c.want);
    if (c.blend < 1) {
      c.blend = Math.min(1, c.blend + dt / c.dur);
      const k = easeInOutCubic(c.blend);
      c.pos.lerpVectors(c.from.pos, want.pos, k);
      c.target.lerpVectors(c.from.target, want.target, k);
      c.up.lerpVectors(c.from.up, want.up, k).normalize();
      c.fov = lerp(c.from.fov, want.fov, k);
    } else {
      const kp = 1 - Math.exp(-(c.mode === 'play' ? 5.5 : 3) * dt);
      const kt = 1 - Math.exp(-(c.mode === 'play' ? 8 : 3) * dt);
      c.pos.lerp(want.pos, kp);
      c.target.lerp(want.target, kt);
      c.up.lerp(want.up, kp).normalize();
      c.fov = lerp(c.fov, want.fov, kp);
    }
    cam.position.copy(c.pos);
    cam.up.copy(c.up);
    if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
    cam.lookAt(c.target);

    const s = this.fx.shake * this.fx.shake * (this.calmMotion ? 0.15 : 1);
    if (s > 0.0005) {
      const tm = this.time * 43;
      cam.position.x += Math.sin(tm * 1.3) * s * 0.9;
      cam.position.y += Math.sin(tm * 1.7 + 1) * s * 0.9;
      cam.position.z += Math.sin(tm * 2.1 + 2) * s * 0.9;
      cam.rotateZ(Math.sin(tm * 0.9) * s * 0.02);
    }
    cam.updateMatrixWorld();

    this.world.fadeGreat(cam.position, this.ghost.pos, c.mode === 'play' ? dt : -1);

    const far = c.mode === 'finale' ? 0.0016 : (c.mode === 'title' ? 0.009 : 0.0105) * this.fogK;
    this.scene.fog.density += (far - this.scene.fog.density) * Math.min(1, dt * 1.5);

    cam.getWorldDirection(_dir);
    _right.crossVectors(_dir, cam.up).normalize();
    _up.crossVectors(_right, _dir);
    const focus = c.mode === 'finale' ? _v.set(0, 0, 0) : _v.copy(this.ghost.pos);
    if (c.blend < 1 && c.from && c.mode === 'finale') focus.copy(this.ghost.pos).multiplyScalar(1 - easeInOutCubic(c.blend));
    this.key.position.copy(focus).addScaledVector(_dir, -0.35 * 90).addScaledVector(_up, 0.75 * 90).addScaledVector(_right, -0.55 * 90);
    this.key.target.position.copy(focus);
    this.key.target.updateMatrixWorld();
    this.fill.position.copy(focus).addScaledVector(_right, 60).addScaledVector(_up, 14).addScaledVector(_dir, -22);
    this.fill.target.position.copy(focus);
    this.fill.target.updateMatrixWorld();
    const size = c.mode === 'finale' ? Math.round((50 * CFG.R) / CFG.grow.radius) : c.mode === 'title' ? 20 : 36;
    if (size !== this.shadowSize) {
      this.shadowSize = size;
      const sc = this.key.shadow.camera;
      sc.left = -size; sc.right = size; sc.top = size; sc.bottom = -size;
      sc.updateProjectionMatrix();
    }
  }

  // ============================================================ frame & fixed 60Hz loop

  tick(now) {
    if (document.hidden) {
      this.last = now;
      this.accum.reset();
      return;
    }
    const raw = Math.max(0, (now - this.last) / 1000);
    this.last = now;
    this.frame(raw);

    if (!this.paused && !document.hidden && this.qualityMode === 'auto') {
      const nextTier = this.autoScaler.record(raw);
      if (nextTier) {
        this.applyQualityTier(nextTier);
        if (this.state === 'play') {
          const tierLabel = t('quality' + nextTier[0].toUpperCase() + nextTier.slice(1));
          this.ui.hint(t('qualityDroppedToast', { tier: tierLabel }), 3.5);
        }
      }
    }
  }

  frame(rawDt) {
    const inp = this.input;
    if (inp.take('any')) this.audio.start();
    if (inp.take('mute')) this.toggleMute();
    if (inp.take('photo')) document.body.classList.toggle('photo');
    if (inp.take('pause')) {
      if (!this.ui.customModal.classList.contains('hidden')) this.ui.showCustomModal(false);
      else if (!this.ui.recordsModal.classList.contains('hidden')) this.ui.showRecordsModal(false);
      else this.togglePause();
    }
    if (inp.take('globe') && this.state === 'play' && !this.paused) { this.minimap.toggle(); this.audio.ui('click'); }

    if (this.paused) {
      inp.take('boo');
      inp.take('wreath');
      this.accum.reset();
      U.uTime.value += Math.min(0.05, rawDt) * 0.2;
      this.render();
      return;
    }

    const { clampedDt } = this.accum.advance(rawDt, (stepDt) => {
      this.hitStop = Math.max(0, this.hitStop - stepDt);
      const gdt = this.hitStop > 0 ? stepDt * 0.1 : stepDt;
      this.time += gdt;
      U.uTime.value += stepDt;
      this.simUpdate(gdt, stepDt);
    });
    this.visualUpdate(clampedDt);
    this.render();
  }

  simUpdate(dt, rdt) {
    const g = this.ghost, W = this.world, inp = this.input;
    const playing = this.state === 'play';

    let move = inp.update(window.innerWidth / 2, window.innerHeight / 2);
    if (!playing) move = ZERO2;
    else if (this.autopilot) move = this._autopilot();
    else move = this.wreath.assist(move, g, dt);

    const wx = W.params.weather;
    this.gust = wx.gust > 0 && playing ? clamp(Math.sin(this.time * 0.5) * 1.7 - 0.55) : 0;
    if (this.gust > 0) {
      g.drift.crossVectors(this.windAxis, g.p).multiplyScalar(wx.gust * this.gust);
      if (Math.random() < rdt * 46 * this.gust) {
        _v.copy(g.pos).addScaledVector(g.right, (Math.random() - 0.5) * 30).addScaledVector(g.u, (Math.random() - 0.5) * 22).addScaledVector(g.p, Math.random() * 2.5);
        this.fx.twinkle(_v, [1.5, 1.7, 2.3], 0.26, 0.5, _v2.copy(g.drift).multiplyScalar(9 / Math.max(0.3, g.drift.length())), 0);
      }
    } else g.drift.set(0, 0, 0);
    this.audio.setWind(wx.wind / 26 + this.gust * 0.65);

    if (this.state === 'title') {
      g.idleFace = (g.idleFace || new THREE.Vector3()).copy(this.cam.pos).sub(g.pos);
    } else g.idleFace = null;
    g.update(dt, this.time, move, this.state === 'title' ? inp.look : null);
    if (g.justGotHat) {
      g.justGotHat = false;
      this.audio.hatOn();
      this.fx.burst(g.headWorld(_v, 1.2), g.p, 18, [[6, 1, 1], [5, 5, 5], [6, 4.5, 1]], { speed: 6, life: 0.7, size: 0.36 });
      this.ui.popup(g.headWorld(_v, 2), t('popPhew'), 'note', 1.1);
      this.ui.hint(null);
    }

    if (playing) {
      this.elapsed += dt;
      this.booCool = Math.max(0, this.booCool - dt);
      this.streakT = Math.max(0, this.streakT - dt);
      if (this.streakT <= 0) this.streak = 0;
      if (inp.take('boo')) this.boo();
      if (inp.take('wreath')) this.useWreath();
      const left = this.duration - this.elapsed;
      if (left <= 30 && !this.warned) {
        this.warned = true;
        this.ui.hint(t('hintHurry'), 4);
      }
      if (left <= 10 && left > 0) {
        const s = Math.ceil(left);
        if (s !== this.lastTick) { this.lastTick = s; this.audio.tick(); }
      }
      if (left <= 0) this.finish(false);
    } else if (this.state === 'title') {
      if (inp.take('boo')) {
        if (this.ui.customModal.classList.contains('hidden') && this.ui.recordsModal.classList.contains('hidden')) {
          this.start();
        }
      }
      inp.take('wreath');
    } else { inp.take('boo'); inp.take('wreath'); }

    this.pickups.update(dt, this.time, playing);
    this._powers(dt);
    if (this.guideOn && (this.seen.loop || this.state !== 'play' || this.elapsed > 45)) this.guideOn = false;
    const ga = this.guideMat.uniforms.uAlpha;
    ga.value += ((this.guideOn ? 1 : 0) - ga.value) * Math.min(1, rdt * 3);
    this.guide.visible = ga.value > 0.01;
    this.garland.update(dt, this.time, g);
    this.humbugs.update(dt, this.time, g, this.garland);
    this.presents.update(dt, this.time, g);
    W.update(dt, this.time);
    this._ambient(dt);
    this._timers(dt);
    this.fx.update(dt, this.camera, this.renderer);
  }

  visualUpdate(rdt) {
    const g = this.ghost, W = this.world;
    const playing = this.state === 'play';

    this._camera(rdt);
    this.sky.update(rdt, this.camera, this.renderer, W.spirit, this.gust);

    if (playing) {
      this.ui.setClock(this.elapsed, this.duration);
      this.ui.setBoo(1 - this.booCool / CFG.boo.cooldown);
      this.ui.setStreak(this.streak, this.streakT / STREAK_TIME, 1 + Math.min(this.streak - 1, 8) * 0.25);
      this.ui.setHatArrow(g.hatState !== 'on' && g.hatState !== 'returning' ? g.hatWorld(_v) : null, this.camera, g);
      this._markers(rdt);
      this.minimap.update(rdt, this);
      if (!this.seen.globe && this.elapsed > (this.seen.loop ? 16 : 40) && !this.ui.hintEl.classList.contains('on')) {
        this.seen.globe = true;
        this.ui.hint(t(this.touch ? 'hintGlobeTouch' : 'hintGlobeKey'), 7);
      }
    }
    this.ui.update(rdt, this.camera);

    const fu = this.final.uniforms;
    fu.uTime.value = U.uTime.value;
    if (this.shockT < 1) {
      this.shockT = Math.min(1, this.shockT + rdt / 0.75);
      _v.copy(g.pos).project(this.camera);
      fu.uShock.value.set(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5, this.shockT * 0.85, (1 - this.shockT) * (1 - this.shockT));
    } else fu.uShock.value.w = 0;
    fu.uAberration.value = 0.01 + (this.calmMotion ? 0 : this.fx.shake * 0.1);
    this.flash = Math.max(0, this.flash - rdt * 0.9);
    fu.uFlash.value = this.flash * this.flash;
    const left = this.duration - this.elapsed;
    const danger = playing && left <= 30 ? 0.35 + 0.35 * Math.sin(this.time * (left <= 10 ? 12 : 6)) : 0;
    fu.uDanger.value += (danger - fu.uDanger.value) * Math.min(1, rdt * 6);
    this.bloom.strength = this.bloomBase + W.spirit * 0.06 + (this.state === 'finale' ? 0.05 : 0);

    this.audio.update(W.spirit, clamp(g.speed / CFG.ghost.speed), playing && left <= 30 ? 1 : 0);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}

// ------------------------------------------------------------------ boot

let game;
try {
  game = new Game();
} catch (err) {
  console.error(err);
  const f = document.getElementById('fade');
  if (f) {
    const span = document.createElement('span');
    span.style.cssText = 'max-width:30em;text-align:center;padding:1em';
    span.appendChild(document.createTextNode(t('bootErrorTitle')));
    span.appendChild(document.createElement('br'));
    const sm = document.createElement('small');
    sm.textContent = String(err && err.message ? err.message : err);
    span.appendChild(sm);
    f.replaceChildren(span);
  }
}

if (game) {
  try { sessionStorage.removeItem('boomas.retry'); } catch (_) { /* fine */ }
  window.boo = {
    game,
    /** Advance the simulation by `seconds` in fixed 60Hz steps. */
    step(seconds = 1, dt = 1 / 60) {
      const n = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < n; i++) {
        if (game.paused) continue;
        game.time += dt;
        U.uTime.value += dt;
        game.simUpdate(dt, dt);
        game.visualUpdate(dt);
      }
      game.render();
    },
    light(frac = 1) {
      const W = game.world;
      const want = Math.round(W.lightables.length * frac);
      for (const o of W.lightables) { if (W.litCount >= want) break; W.setLit(o, true); }
      game._spiritChanged();
    },
    bug() { return game.humbugs.spawn(); },
    pickup(kind = 'wreath') { return game.pickups.spawn(kind); },
    autopilot(on = true) { game.autopilot = on; },
    night(n) { game.state = 'title'; game.startNight(n); },
    quality(mode) { game.setQualityMode(mode); },
    lang(l) { setLang(l); game.ui.applyLanguage(); },
    seed: game.seed,
  };
  console.log(
    '%c  .-.\n (o o)   BOO-MAS V2\n | O \\   looking for bugs? they\'re called Humbugs here.\n  \\   \\  try: boo.light(0.5)  boo.bug()  boo.pickup(\'wreath\')  boo.quality(\'med\')\n   `~~~\'',
    'color:#bfe3ff;font-family:monospace;line-height:1.25'
  );
}
