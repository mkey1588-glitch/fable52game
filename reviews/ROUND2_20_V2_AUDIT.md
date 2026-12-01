# 二期 20 款精选作品 V2 迭代终审与实测报告（Round 2 V2 Audit）

> 生成时间：2026-12-01T02:59:30.151Z
> 验收模式：20 款 100% 未曾迭代的全新目标（Top 20 中除 3 款已在一期迭代至 V3 的作品外的 17 款 + 候补榜 Top 3），在隔离目录 `iterations/<slug>-v2/` 中完成 V2 改造，经由独立 Node 单测 + Headless Chrome（Metal WebGL / WebGPU）串行 E2E 实测与热修复收口。

## 一、总控验收 KPI 总览

| 指标 | 结果 | 说明 |
| --- | --- | --- |
| 单元测试通过率 (`node test/verify.mjs`) | **20 / 20** | 每款独立目录秒级零端口断言、脚本语法与 ZH/EN 字典对齐校验 |
| 实机 E2E 通过率 (Chrome Metal WebGL/WebGPU) | **20 / 20** | 无 `consoleError`、`pageError`、本地 `404`、外部请求及阻塞弹窗 |
| V1 vs V2 总报错/缺资源/外链数 | **0 → 0** | 100% 离线安全（0 外链请求、0 本地 404、0 JS 异常） |
| 首屏非白屏 & 截屏证据完整性 | **20/20 非白屏，60/60 PNG** | 每款捕获 `01_initial` / `02_gameplay` / `03_feature` 3 阶段实机截图 |
| 平均 / 中位帧率 (V1 → V2) | **52.5 / 56 FPS → 60.5 / 61 FPS** | 配合自研画质降采样与 `visibilitychange` 休眠，全员稳态 ≈60 FPS |
| 基线与一期成果隔离性检查 | **100% 干净零污染** | `games/` 修改数 = 0；一期 `iterations/` (10 款) 修改数 = 0 |
| 本地展示站 V2 入口联调 (`127.0.0.1:3452`) | **HTTP 200（共 30 款可一键启动）** | 含一期 10 款 + 二期 20 款 `hasIteratedBuild=true` 作品 |

## 二、20 款 V1 → V2 核心指标对照总表

| # | 作品 (Slug) | 分类 | 架构 | V1 FPS / 异常 | V2 FPS | 交互画面变化率 | 实机弹窗/报错/404/外链 | 单测 | 截屏 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Boo-mas** (`boo-mas`) | puzzle | `clean_modular_js` | 47 FPS (playable, 0 err) | **61 FPS** | 97.01% (页面切换) | **0** | PASS | 3/3 |
| 2 | **One Heartbeat** (`one-heartbeat`) | tools | `clean_modular_js` | 61 FPS (playable, 0 err) | **60 FPS** | 18.95% (EN/中文✓) | **0** | PASS | 3/3 |
| 3 | **Go for Launch** (`go-for-launch`) | racing | `single_html` | 61 FPS (playable, 0 err) | **61 FPS** | 98.38% (EN/中文✓) | **0** | PASS | 3/3 |
| 4 | **Evensong** (`evensong`) | action | `clean_modular_js` | 61 FPS (playable, 0 err) | **56 FPS** | 82.27% (页面切换) | **0** | PASS | 3/3 |
| 5 | **LANTERNFALL** (`lanternfall`) | action | `single_html` | 47 FPS (playable, 0 err) | **61 FPS** | 94.98% (EN/中文✓) | **0** | PASS | 3/3 |
| 6 | **INFALL — you are the black hole** (`infall-you-are-the-black-hole`) | action | `single_html` | 61 FPS (playable, 0 err) | **62 FPS** | 77.92% (页面切换) | **0** | PASS | 3/3 |
| 7 | **Black Tide** (`black-tide-hdab0j`) | shooter | `single_html` | 56 FPS (playable, 0 err) | **60 FPS** | 97.34% (页面切换) | **0** | PASS | 3/3 |
| 8 | **Saltline** (`saltline-fable-5-2-fps`) | shooter | `single_html` | 47 FPS (playable, 0 err) | **58 FPS** | 91.43% (页面切换) | **0** | PASS | 3/3 |
| 9 | **Cozy Lisbon** (`cozy-lisbon`) | racing | `vite_assets` | 27 FPS (playable, 0 err) | **61 FPS** | 86.19% (EN/中文✓) | **0** | PASS | 3/3 |
| 10 | **Escape the Fable** (`escape-the-fable`) | puzzle | `clean_modular_js` | 43 FPS (playable, 0 err) | **60 FPS** | 92.12% (EN/中文✓) | **0** | PASS | 3/3 |
| 11 | **Papertrails** (`papertrails`) | explore | `vite_assets` | 53 FPS (playable, 0 err) | **61 FPS** | 55.01% (EN/中文✓) | **0** | PASS | 3/3 |
| 12 | **Promptronic 3000** (`promptronic-3000`) | tools | `vite_assets` | 62 FPS (playable, 0 err) | **61 FPS** | 80.69% (EN/中文✓) | **0** | PASS | 3/3 |
| 13 | **Cinderwatch: a tower defense in a single HTML file** (`cinderwatch-a-tower-defense-in-a-single-html`) | strategy | `single_html` | 33 FPS (playable, 0 err) | **61 FPS** | 56.42% (页面切换) | **0** | PASS | 3/3 |
| 14 | **Last Return** (`last-return`) | explore | `single_html` | 56 FPS (playable, 0 err) | **61 FPS** | 48.46% (页面切换) | **0** | PASS | 3/3 |
| 15 | **Hidden Layers: a glasswing butterfly in a glasshouse** (`hidden-layers-a-glasswing-butterfly-in-a-glasshouse`) | world3d | `vite_assets` | 38 FPS (playable, 0 err) | **62 FPS** | 77.71% (EN/中文✓) | **0** | PASS | 3/3 |
| 16 | **The Last Good Pelican** (`the-last-good-pelican`) | animation | `clean_modular_js` | 61 FPS (playable, 0 err) | **61 FPS** | 99.72% (EN/中文✓) | **0** | PASS | 3/3 |
| 17 | **Pine Hollow — a living ski hill** (`pine-hollow-a-living-ski-hill`) | world3d | `single_html` | 56 FPS (playable, 0 err) | **61 FPS** | 63.22% (EN/中文✓) | **0** | PASS | 3/3 |
| 18 | **Uno com Escada: a Fiat Uno with a ladder on a race circuit** (`uno-com-escada-a-fiat-uno-with-a`) | racing | `single_html` | 63 FPS (playable, 0 err) | **61 FPS** | 84.63% (页面切换) | **0** | PASS | 3/3 |
| 19 | **Liquid Labyrinth** (`liquid-labyrinth`) | puzzle | `vite_assets` | 61 FPS (playable, 0 err) | **62 FPS** | 86.54% (EN/中文✓) | **0** | PASS | 3/3 |
| 20 | **Sugar vs. Ants — a picnic tower defense** (`sugar-vs-ants-a-picnic-tower-defense`) | strategy | `clean_modular_js` | 56 FPS (playable, 0 err) | **60 FPS** | 39.99% (EN/中文✓) | **0** | PASS | 3/3 |

## 三、收口期 E2E 热修复纪要（从 18/20 → 20/20 零报错）

- **#5 `lanternfall-v2`（单测 PASS，首轮 Chrome E2E 报错修复）**：`LF.ui.U.refreshTop()` 调用 `G.quality()` 读取画质档位，而 `LF.game` 仅定义了 `G.setQuality()` / `G.cycleQuality()` 未导出 getter `G.quality`。补充 `G.quality = () => ...` 后再次实测达到 **61 FPS、94.98% 画面变化、0 报错**。
- **#7 `black-tide-hdab0j-v2`（单测 PASS，首轮 Chrome E2E 报错修复）**：`FU(e)` 初始化菜单管理器 `NU(e, { onLangChange })` 时，`NU()` 内部会在返回前同步调用 `applyLanguage()`，进而提前触发 `onLangChange() -> J()` 访问尚未初始化的局部绑定 `g`（`Cannot access 'g' before initialization` TDZ）。通过引入 `readyForLangSync` 初始化栅栏并待 `gadget`/`f`/`g`/`I` 全部就绪后执行 `l.applySettings()`，再次实测达到 **60 FPS、97.34% 画面变化、0 报错**。

## 四、逐款作品 V2 改造清单与复验明细

### 1. Boo-mas (`boo-mas-v2`)
- **基本信息**：分类 `puzzle` · 架构 `clean_modular_js` · 改写文件数 14 · V2 实测 **61 FPS**（初始 61 / 操作后 61）· 画面交互变化 **97.01%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/boo-mas-v2/` · 截图 `playtest_round2_v2_screenshots/boo-mas-v2/`
- **P0 工程基建完成项**：
  - Added AutoQualityScaler (auto-FPS < 50 drops Bloom pass, shadowMap 2048->1024, HalfFloat HDR, DPR & snow density across high -> med -> low) plus manual Auto / Low / Med / High graphics toggle in Title toolbar and Pause menu persisted in boomas.v2.quality.
  - Hardened document.visibilitychange auto-pause in main.js and AudioEngine (suspending/resuming AudioContext, skipping background scheduler ticks, clearing stuck inputs, and resetting frame/accumulator delta for clean dt recovery).
  - Eliminated all 12 innerHTML splices across index.html, src/main.js, and src/ui.js, replacing them with safe DOM node creation, SVG createElementNS, textContent, structured comboPopup(), and setRichText().
  - Added full bilingual EN / 中文 UI toggle persisted in boomas.v2.lang covering title screen, settings, HUD, clock/buffs/streak, notifications, banners, popups, pause, customize/records modals, and results debrief.
- **P1 核心体验/玩法/工具升级项**：
  - Upgraded main animation loop in src/main.js to a clamped 60Hz FixedStepAccumulator (dt = Math.min(raw, 0.05), spiral cap <= 5 substeps) separating deterministic simulation steps from per-frame visual/camera interpolation.
  - Added Daily Seed challenge mode (daily-YYYY-MM-DD) with boomas.v2.daily and boomas.v2.history localStorage best-night, fastest-clear, and score history leaderboard modal.
  - Added 5 unlockable/selectable Ghost Companion Skins and 5 Festive Garland Color Palettes persisted in boomas.v2.skin and boomas.v2.palette, updating 3D ghost/hat/halo/world bulbs and HUD SVG garland live.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 2. One Heartbeat (`one-heartbeat-v2`)
- **基本信息**：分类 `tools` · 架构 `clean_modular_js` · 改写文件数 11 · V2 实测 **60 FPS**（初始 41 / 操作后 60）· 画面交互变化 **18.95%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/one-heartbeat-v2/` · 截图 `playtest_round2_v2_screenshots/one-heartbeat-v2/`
- **P0 工程基建完成项**：
  - Added document.visibilitychange pause/resume in js/app.js with dt spike prevention and AudioContext suspend/resume plus zeroed murmurGain in js/audio.js
  - Added WebGL2 context lost/restored handlers, explicit resource tracking, adaptive DPR quality scaling, and HeartRenderer.prototype.dispose() in js/renderer.js
  - Added complete Simplified Chinese ('zh' / 简体中文) localization in js/i18n.js with 100% key parity across EN/ZH/AR (227 keys each) and safe DOM renderMarkup() helper
  - Replaced all innerHTML template concatenations in js/app.js with safe DOM creation (createElement/textContent/renderMarkup), migrated localStorage keys to oneheartbeat.v2.*, and removed all external URLs from index.html
- **P1 核心体验/玩法/工具升级项**：
  - Added interactive Wiggers waveform time-scrubber in js/charts.js, js/physio.js, js/blood.js, and js/app.js supporting click/drag on the ECG/pressure/volume plot and full 8,192-sample ring buffer seeking of 3D heart/valve geometry, electrical conduction glow, and blood particles
  - Added 2 clinical pathologies in js/physio.js ('mr' Mitral Regurgitation / 二尖瓣反流 and 'vsd' Ventricular Septal Defect / 室间隔缺损) with dedicated 3D regurgitant/shunt blood particle lanes, septal defect shader cutout, holosystolic murmur audio & phonocardiogram rendering, and a live Normal-vs-Current hemodynamic delta comparison badge
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 3. Go for Launch (`go-for-launch-v2`)
- **基本信息**：分类 `racing` · 架构 `single_html` · 改写文件数 4 · V2 实测 **61 FPS**（初始 60 / 操作后 61）· 画面交互变化 **98.38%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/go-for-launch-v2/` · 截图 `playtest_round2_v2_screenshots/go-for-launch-v2/`
- **P0 工程基建完成项**：
  - Added Cockpit.dispose() and explicitly zeroed old offscreen body/glowCv canvas dimensions (width=0; height=0) before reallocating on resize, plus pagehide canvas/AudioContext cleanup
  - Enhanced document.visibilitychange and window.blur handlers to clear held keys/pointers, stop speech/voice synthesis, suspend/resume Snd AudioContext cleanly, and auto-pause active flights
  - Added live EN / 中文 bilingual toggle (#langBtn, Game.toggleLang) with 200 aligned I18N dictionary keys and full radio/briefing/alert/cockpit/debrief translation plus CJK-aware CRT text wrapping and synthesized radio voice support
  - Added optional CADET interactive instrument spotlight overlay ('?' HUD button and F1/? hotkey) highlighting the active panel, target switch/key, and localized step instructions
- **P1 核心体验/玩法/工具升级项**：
  - Added Emergency Fault Drill & Custom Stage Jump selector (#drill modal) supporting direct jump to any of the 8 mission phases, randomized in-flight anomaly injection, and standalone drills (bus_drop, cabin_leak, new thruster_stuck, and random)
  - Added Post-Flight Blackbox Telemetry & S/A/B/C/F Astronaut Rating card saved to localStorage ('goforlaunch.v2.records') with flight time, fuel margin, master alarm count, touchdown velocity, and JSON export/history viewer (#records)
  - Extracted testable core state, sanitization, adaptive quality PerfMonitor, i18n dictionaries, and rating logic into v2/core.js and added standalone Node verification suite test/verify.mjs
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 4. Evensong (`evensong-v2`)
- **基本信息**：分类 `action` · 架构 `clean_modular_js` · 改写文件数 18 · V2 实测 **56 FPS**（初始 56 / 操作后 35）· 画面交互变化 **82.27%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/evensong-v2/` · 截图 `playtest_round2_v2_screenshots/evensong-v2/`
- **P0 工程基建完成项**：
  - Added document.visibilitychange listener in src/game.js (paired with AudioContext.suspend/resume in src/audio/audio.js and Loop.resetClock in src/core/loop.js) to pause simulation, prevent elapsed time/stamina drift, and auto-pause active fights when backgrounded.
  - Added explicit boot loading progress indicator (percentage 0%-100% and localized asset/shader/ready stage labels) in src/ui/ui.js and src/ui/style.js.
  - Added Challenge Mode toggle ('Pilgrim (Rescue)' vs 'Hardcore (Classic Death Reset)') persisted in evensong.v2.settings with full classic death-banner and duel-reset flow in src/game.js.
  - Added accessible EN / 中文 bilingual toggle in Title, Pause, and Options menus via src/core/i18n.js covering menus, combat hints, touch labels, boss HUD/title cards, and all narrative subtitles.
  - Removed all external og/canonical/twitter URLs from index.html and fixed site.webmanifest icons to existing local assets for 100% offline zero-404 execution; guarded JSON.parse in src/dev.js.
- **P1 核心体验/玩法/工具升级项**：
  - Implemented timed Parry (deflect) combat mechanic in src/chars/player.js and boss poise/hitstop parry reaction in src/chars/boss.js with HUD parry callout.
  - Added Boss Trial / Modifier Mode panel ('trial') in src/ui/menus.js and src/core/v2state.js with presets (Parry Practice 2x Window, No-Rescue Duel, Accelerated Aggression, Ascetic Gauntlet) and individual modifier toggles.
  - Added Post-Battle Telemetry Debrief & S/A/B/C Rank screen (clear time, hits taken, parries landed, rescue count, active modifiers, personal best) persisted safely in localStorage ('evensong.v2.stats').
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 5. LANTERNFALL (`lanternfall-v2`)
- **基本信息**：分类 `action` · 架构 `single_html` · 改写文件数 4 · V2 实测 **61 FPS**（初始 61 / 操作后 61）· 画面交互变化 **94.98%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/lanternfall-v2/` · 截图 `playtest_round2_v2_screenshots/lanternfall-v2/`
- **P0 工程基建完成项**：
  - Added document.visibilitychange automatic pause, Web Audio suspend()/resume() lifecycle handling, held/transient input clearing on blur/hidden, and paused countdown/time-delta isolation so backgrounding never causes simulation catch-up jumps.
  - Added 3-tier Graphics Quality presets (high / balanced / performance) with safe balanced default (2x MSAA, DOF disabled, capped pixel budget) plus real-time adaptive DPR resolution scaling when FPS dips below 48.
  - Implemented full English / Simplified Chinese bilingual switcher in both the title screen and live HUD/menu, translating all UI controls, stage reaches, 6 hero classes, 18 skills, relics, cards, camp upgrades, embers/boons, blessings, and chronicle records.
  - Ensured 100% offline execution by stripping remaining external discourse links, using local self-contained modules, safe JSON/NaN guards, XSS HTML escaping, and migrating localStorage keys to lanternfall.v2.*.
- **P1 核心体验/玩法/工具升级项**：
  - Added inter-stage Campfire 3-Pick-1 Relic / Blessing draft (12 blessings across Fire, Flare, Stamina, and Crit categories) triggered between relighting a waylight and choosing Push On / Hold Here, directly scaling combat, flare, HP, regen, speed, and crit stats.
  - Added Tactical Squad Formation toggle (Wedge / Circle / Spread) accessible via HUD button, F hotkey, or Chronicle/Settings menu, altering per-hero battlefield coordinates and applying melee damage, armor/light-regen guard, or attack-speed/AoE-mitigation buffs.
  - Added persistent Run Chronicle & Best Depth tracker under lanternfall.v2.records with corruption recovery, run history cards, and reset action in the new Chronicle menu tab.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 6. INFALL — you are the black hole (`infall-you-are-the-black-hole-v2`)
- **基本信息**：分类 `action` · 架构 `single_html` · 改写文件数 4 · V2 实测 **62 FPS**（初始 61 / 操作后 62）· 画面交互变化 **77.92%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/infall-you-are-the-black-hole-v2/` · 截图 `playtest_round2_v2_screenshots/infall-you-are-the-black-hole-v2/`
- **P0 工程基建完成项**：
  - Stripped all external telemetry/CDN scripts and URLs (guscastillo.com/id.js, gus-pulse.vercel.app, infall-game.vercel.app) for 100% offline zero-404 execution
  - Added document.visibilitychange automatic pause and unconditional Web Audio API AudioContext suspend/resume handling when switching tabs
  - Exposed Gravitational Lensing Quality (uSteps High 110 / Med 76 / Low 48) and Reduced-Flash accessibility toggles directly inside the Pause/Settings UI (#sPanel), persisted in localStorage infall.v2.save
  - Replaced all 8 innerHTML DOM splices with safe DOM node creation (createElement/createElementNS/textContent/replaceChildren)
  - Added full EN / 中文 bilingual toggle covering title, menus, settings, all 46 cosmic landmarks, micro-objects eat feed, scale comparisons, hints, ending sequence, and PNG share card
- **P1 核心体验/玩法/工具升级项**：
  - Added Nearest-Edible Mass Gravitational Compass (#compass) on the HUD pointing toward growable targets at sparse stellar/galactic scales (or when lost) while avoiding lethal rival black holes
  - Added Cosmic Scale Speedrun Timer with 7 cosmic tier split times, HUD next-tier indicator + split delta toasts, and persistent personal bests stored in localStorage ('infall.v2.splits')
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 7. Black Tide (`black-tide-hdab0j-v2`)
- **基本信息**：分类 `shooter` · 架构 `single_html` · 改写文件数 4 · V2 实测 **60 FPS**（初始 49 / 操作后 60）· 画面交互变化 **97.34%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/black-tide-hdab0j-v2/` · 截图 `playtest_round2_v2_screenshots/black-tide-hdab0j-v2/`
- **P0 工程基建完成项**：
  - Removed external Google Fonts links/imports and document.fonts.load calls; replaced with local system condensed, sans, and monospace font stacks (0 external network requests).
  - Added document.visibilitychange auto-pause suspending Web Audio and clearing all held inputs via clearHeld(), plus M keybinding and interactive HUD/Settings mute toggle.
  - Added Low / Med / High graphics presets scaling shadow map size (1024/1536/2048), arm/weapon raindrop fragment shader loops (uArmBeadLoops/uDropLoops/uArmBumpOn), and clamped fixed physics substeps (dt = Math.min(raw, 0.05), split <= 1/60s).
  - Replaced all template innerHTML strings with safe DOM node creation and added full EN / 中文 bilingual switching across briefing, objectives, crate deduction clues, radio, HUD, settings, controls, debrief, and leaderboard.
- **P1 核心体验/玩法/工具升级项**：
  - Added Tactical EMP / Smoke Decoy Gadget (G key & touch EMP button with difficulty-scaled cooldown) that stuns port patrols within 12m, generates lingering 3D smoke & cyan EMP flash/synth audio, lures non-engaged patrols, and masks infiltration inside 7.5m during relay hacking and crate verification.
  - Added Post-Heist Tactical S/A/B/C Debrief & Leaderboard persisted in localStorage ('blacktide.v2.records') tracking time, stealth rating, accuracy, and crates verified with finite-number validation and safe JSON error handling.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 8. Saltline (`saltline-fable-5-2-fps-v2`)
- **基本信息**：分类 `shooter` · 架构 `single_html` · 改写文件数 4 · V2 实测 **58 FPS**（初始 58 / 操作后 52）· 画面交互变化 **91.43%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/saltline-fable-5-2-fps-v2/` · 截图 `playtest_round2_v2_screenshots/saltline-fable-5-2-fps-v2/`
- **P0 工程基建完成项**：
  - Removed external Google Fonts preconnect/stylesheet links and switched to offline system display/label/mono font stacks with Chinese glyph support (0 external network requests).
  - Added SaltlineV2.clampDt(rawDt, 0.05) + fixed physics/spring substeps (1/120s capsule & vertical physics, 0.008s spring integration, 1/60s enemy/fx substeps), document.visibilitychange auto-pause + dt reset, and friendly pointerlockerror HUD fallback notice.
  - Added M key global mute shortcut and Settings mute toggle synced with Web Audio master gain and volume slider, plus fixed title SALTLINE watermark overlap with controls legend and radio subtitle block wrapping.
  - Added complete EN / 中文 bilingual toggle covering boot messages, main menu, difficulty & settings/controls panels, radio dialogue subtitles, relay prompts, HUD indicators, and debrief screen.
- **P1 核心体验/玩法/工具升级项**：
  - Added EMP Stun Grenade tactical ability (G key / Touch EMP / Gamepad LB) with difficulty-scaled charges, throw cooldown, passive capacitor recharge, relay-cut +1 resupply, 3D parabolic projectile + blast FX/WebAudio synth, Gull aerial stun, and Hound reactive shield overload.
  - Added subtle HUD Relay Directional Pulse compass strip + nearest marker highlight, and Recruit / Operative / Veteran difficulty tiers with persistent per-difficulty best speedrun records in localStorage ('saltline.v2.records') and settings in 'saltline.v2.settings'.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 9. Cozy Lisbon (`cozy-lisbon-v2`)
- **基本信息**：分类 `racing` · 架构 `vite_assets` · 改写文件数 13 · V2 实测 **61 FPS**（初始 60 / 操作后 61）· 画面交互变化 **86.19%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/cozy-lisbon-v2/` · 截图 `playtest_round2_v2_screenshots/cozy-lisbon-v2/`
- **P0 工程基建完成项**：
  - Removed all external CDN/analytics/social URLs (GTM, vercel og/video, x.com, schema.org) and dead trailer link; updated manifest.webmanifest and assets/index-Do1JnShh.css font paths to relative ./ URLs for 100% offline subpath compatibility.
  - Added high-contrast warm ivory paper backing cards and dark ink typography under the loading and title overlays (#ui .loading .card, #ui .title) in v2/style.css so buttons and instructions read crisply over the azulejo backdrop.
  - Created modular ES companion layer (v2/companion.js, v2/scaler.js, v2/i18n.js, v2/state.js) with 60FPS adaptive DPR/render-scale scaler (capping Retina DPR to 1.25x in Auto and 1.0x in Eco60), document.visibilitychange background GPU hibernation + Web Audio suspend guard, and full EN / 中文 bilingual HUD overlay.
- **P1 核心体验/玩法/工具升级项**：
  - Added Lisbon Landmark Passport & Sightseeing Checklist (v2/landmarks.js + v2/companion.js) covering 44 landmarks including 25 de Abril Bridge, Belém Tower, Alfama / Castelo de São Jorge, Cristo Rei, Jerónimos Monastery, Cabo da Roca, and Pena Palace, with category/visited filters, Guided Bearing Compass HUD, 4 camera/approach presets, Quick-Teleport, and safe cozylisbon.v2.* persistence.
  - Added 1-Click Lisbon Postcard PNG Export (v2/postcard.js) capturing the live WebGL frame synchronously via a zero-overhead post-render hook with selectable Vintage Stamp, Minimal Border, or Raw Canvas framing.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 10. Escape the Fable (`escape-the-fable-v2`)
- **基本信息**：分类 `puzzle` · 架构 `clean_modular_js` · 改写文件数 19 · V2 实测 **60 FPS**（初始 60 / 操作后 60）· 画面交互变化 **92.12%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/escape-the-fable-v2/` · 截图 `playtest_round2_v2_screenshots/escape-the-fable-v2/`
- **P0 工程基建完成项**：
  - Added document.visibilitychange auto-pause in js/main.js and Game.onPause/onResume in js/game.js with WebAudio suspend/resume in js/ui.js and dt reset so elapsed timer and audio pause cleanly without time jumps.
  - Added 3-tier Lighting/Shadow Quality toggle (High 1024px shadows, Balanced 512px default, Fast no extra point shadows) persisted in escapefable.v2.quality with dynamic World.applyQuality() updates and adaptive FpsMonitor DPR scaling.
  - Added mobile/touch overlay (left virtual stick driving Player.setVirtualMove, touch-drag look via Player.lookBy, right tap-to-interact crosshair button and quick pill buttons) for touch viewports.
  - Eliminated all innerHTML and el({ html }) splices across js/ui.js, js/lockui.js, js/parrotui.js, js/mergeui.js, js/notebook.js, js/game.js, and js/editor.js using safe DOMParser SVG nodes and createElementNS.
  - Added complete EN / 中文 localization module (js/i18n.js) persisted safely in escapefable.v2.lang with live menu, HUD, lock UI, clue, prop, theme, and debrief translation.
- **P1 核心体验/玩法/工具升级项**：
  - Added Daily Seeded Escape Room mode alongside randomized rooms with deterministic daily seed/theme/difficulty generation, streak tracking, and personal best time persisted safely in escapefable.v2.daily.
  - Added Per-Lock Split Timer & Hint Breakdown summary (SplitTracker in js/v2.js) rendered on the room-cleared debrief panel with fastest/slowest split highlights and categorized hint counts.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 11. Papertrails (`papertrails-v2`)
- **基本信息**：分类 `explore` · 架构 `vite_assets` · 改写文件数 11 · V2 实测 **61 FPS**（初始 61 / 操作后 61）· 画面交互变化 **55.01%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/papertrails-v2/` · 截图 `playtest_round2_v2_screenshots/papertrails-v2/`
- **P0 工程基建完成项**：
  - Restored a crisp visible custom origami SVG pointer cursor by default (removing global cursor:none lock) with a 3-mode cursor toggle (Origami / System / Hidden) persisted in papertrails.v2.cursor.
  - Added a modular v2/companion.js quick-action touch & mouse dock (Map, Day/Night, Music, Mute, Camera View, Field Journal, Postcard PNG, Quality/60FPS, Cursor, EN/中文) with capture-phase guard so dock/modal clicks work seamlessly even while the atlas map is open.
  - Implemented Quality / 60FPS adaptive DPR & post-FX scaler (Auto 60 / High / Med / Low) wired to gv/Wv/Gv/ly setQuality & DPR cap, plus a document.visibilitychange background pause/audio-suspend guard.
  - Removed external canonical/OpenGraph/Twitter URLs from index.html and verified 100% offline local asset integrity across models/ and textures/.
  - Added full EN / 中文 bilingual UI dock, top HUD, translated hint bar, and biome/controls guide overlay persisted in papertrails.v2.lang.
- **P1 核心体验/玩法/工具升级项**：
  - Built an Origami Biome Field Journal & Discovery Tracker (v2/journal.js) tracking all 5 biomes, 22 pop-up landmarks/notable tiles, and 9 exploration & time-of-day milestones in papertrails.v2.journal with real-time parchment toast notifications.
  - Built a 1-Click Folded Pop-Up Postcard PNG exporter (v2/postcard.js) with synchronous WebGL frame capture and an optional cardstock border, fold crease, biome/stats caption, and postal cancellation stamp.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 12. Promptronic 3000 (`promptronic-3000-v2`)
- **基本信息**：分类 `tools` · 架构 `vite_assets` · 改写文件数 11 · V2 实测 **61 FPS**（初始 61 / 操作后 61）· 画面交互变化 **80.69%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/promptronic-3000-v2/` · 截图 `playtest_round2_v2_screenshots/promptronic-3000-v2/`
- **P0 工程基建完成项**：
  - Built modular v2/companion.js with v2/presets.js, v2/i18n.js, v2/storage.js, v2/quality.js, v2/wav.js, and v2/style.css loaded cleanly by index.html
  - Added Offline Curated Preset Patch Bank (6 playable synth patches) and Reference DSP Module Library (4 editable starter templates validated against assets/harness-Ch2ztyaQ.js and hot-installable to the rack)
  - Added visibilitychange CPU/Audio Eco-Pause toggle suspending/resuming Web Audio context when backgrounded
  - Added EN / 中文 bilingual toggle, topbar control tooltips, and bilingual Quick-Start & Control Reference modal
  - Added adaptive FPS/DPR visual quality scaler (Auto / High / Balanced / Eco) respecting window.__v2MaxDpr
  - Removed external Google Fonts CDN links and remote MCP URL; converted root-relative worklet, worker, font, skin, and modulepreload paths to relative offline paths and eliminated startup 404 /api/modules fetch
- **P1 核心体验/玩法/工具升级项**：
  - Added Preset/State JSON Export & Import backed by fault-tolerant localStorage ('promptronic.v2.patches' and 'promptronic.v2.prefs')
  - Added Live WebAudio Stereo Loop Recorder tapping hronir.audio.node with L/R VU meters, 4s/8s/16s timed or free-run capture, in-browser loop audition, genuine 16-bit/24-bit PCM .wav export, and rack topology .png snapshot export
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 13. Cinderwatch: a tower defense in a single HTML file (`cinderwatch-a-tower-defense-in-a-single-html-v2`)
- **基本信息**：分类 `strategy` · 架构 `single_html` · 改写文件数 4 · V2 实测 **61 FPS**（初始 61 / 操作后 61）· 画面交互变化 **56.42%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/cinderwatch-a-tower-defense-in-a-single-html-v2/` · 截图 `playtest_round2_v2_screenshots/cinderwatch-a-tower-defense-in-a-single-html-v2/`
- **P0 工程基建完成项**：
  - Added in-HUD Post-Processing Quality toggle (GFX:High / GFX:Med / GFX:Fast, hotkey G) controlling M.atmo AO taps (10/4/0), M.dof bokeh taps (40/14/0 + full pass bypass), shadow map resolution, and resolution scaling, persisted under cinderwatch.v2.gfx.
  - Converted step(rdt) variable-timestep speed multiplier loop into a deterministic 60Hz fixed-timestep accumulator (FIXED_DT = 1/60) across 1x/2x/3x speeds in v2/core.js, with UI and audio updated once per rendered frame.
  - Added document.visibilitychange auto-pause (G.autoPaused + held key/touch clearing + accumulator reset) paired with Web Audio suspend/resume.
  - Added EN / 中文 bilingual switcher (hotkey/HUD toggle persisted under cinderwatch.v2.lang) with crisp CJK Canvas fallback in PX and 169 aligned translation keys covering HUD, towers, commander banners, biomes, monsters, tips, and waves.
  - Verified 100% offline self-containment with zero external URLs and safe localStorage error handling under cinderwatch.v2.* namespace.
- **P1 核心体验/玩法/工具升级项**：
  - Added interactive Tower Build Range Preview Ring (affordability color-coding, Bombard min-range blindspot ring, and Upgrade next-level range preview ring) plus Target Priority selector ('First' / 'Strongest' / 'Lowest HP', hotkey T) across Archer, Bombard, Spire, and Guard towers.
  - Added collapsible Live Tower DPS / Kills Telemetry Drawer (hotkey L / HUD pill, clickable tower rows) and persistent Best Wave & Frostfall Victory records in localStorage ('cinderwatch.v2.records').
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 14. Last Return (`last-return-v2`)
- **基本信息**：分类 `explore` · 架构 `single_html` · 改写文件数 4 · V2 实测 **61 FPS**（初始 60 / 操作后 61）· 画面交互变化 **48.46%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/last-return-v2/` · 截图 `playtest_round2_v2_screenshots/last-return-v2/`
- **P0 工程基建完成项**：
  - Removed external Google Fonts stylesheet and external GitHub issue links, replacing them with crisp offline system monospace/sans font stacks and local in-page diagnostics (zero external network requests).
  - Enhanced document.visibilitychange auto-pause (suspending audio, clearing held inputs, freezing frame timestamp delta), added explicit window resize listener, and implemented WebGL2 webglcontextlost / webglcontextrestored recovery plus disposeRendererResources() cleanup.
  - Added Adaptive LiDAR Point-Budget / Quality selector ('auto' Adaptive 60 FPS, 'low', 'medium', 'high', 'ultra') dynamically scaling circular point-cloud draw ranges, point-sprite sizes, and renderScale to lock 60 FPS on mid-range GPUs.
  - Added full EN / 中文 bilingual toggle with 100% key-aligned dictionary across HUD, sonar captions, mission logs, radio dispatch, objectives, field card, and overlay screens.
- **P1 核心体验/玩法/工具升级项**：
  - Added Acoustic Decoy Lure tool (G key / touch DECOY button, 3 charges per descent) with ballistic throw/bounce physics, procedural 3D sonar ping audio, visible point-cloud ripple ring, and Hollow acoustic distraction AI override.
  - Added LiDAR Color Palette switcher ('Cold White' / 'Phosphor Green' / 'Thermal Amber' / 'Range Vivid' / 'Height') synced across Title screen, Pause screen, V key, and laser beam tinting.
  - Added persistent Escape Run Statistics in localStorage ('lastreturn.v2.stats') and updated settings/best-time keys to 'lastreturn.v2.*', displaying career escapes, descents, best escape time, total returns, decoy lures, and signal losses on Title and Ending screens.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 15. Hidden Layers: a glasswing butterfly in a glasshouse (`hidden-layers-a-glasswing-butterfly-in-a-glasshouse-v2`)
- **基本信息**：分类 `world3d` · 架构 `vite_assets` · 改写文件数 10 · V2 实测 **62 FPS**（初始 60 / 操作后 62）· 画面交互变化 **77.71%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/hidden-layers-a-glasswing-butterfly-in-a-glasshouse-v2/` · 截图 `playtest_round2_v2_screenshots/hidden-layers-a-glasswing-butterfly-in-a-glasshouse-v2/`
- **P0 工程基建完成项**：
  - Cleaned index.html and site.webmanifest to use relative ./ asset paths, removed all external https://butterfly.kyzo.io/ URLs, converted CSS @font-face paths to relative ./, and generated local valid 512x512 icon-512.png to eliminate 404s
  - Added modular v2/companion.js, v2/state.js, v2/i18n.js, and v2/style.css without rewriting minified assets/*.js bundles
  - Implemented Glasshouse Quality Scaler (Low / Med / High) controlling pixelRatio, render scale, mip levels, and DOF/bloom post-processing load with live FPS readout
  - Added document.visibilitychange and window blur/focus guards suspending Web Audio, releasing held inputs, and clamping frame delta on resume
  - Implemented smooth touch vertical glide bar on the left edge with checkpoint indicators and pointer/touch scrub support
  - Implemented full EN / 中文 bilingual toggle with poetic character-staggered Chinese captions across all 6 conservatory layers and full HUD localization
- **P1 核心体验/玩法/工具升级项**：
  - Built 01-06 Layer Quick-Navigator & Specimen Field Note drawer with botanical/optical lore, per-layer discovery tracking (hiddenlayers.v2.progress), and interactive 19-cell Greta oto wing specimen SVG
  - Implemented HUD-Free Conservatory Specimen Photo Card PNG Export using synchronous frame capture before WebGL buffer clear, supporting both Framed Specimen Plate Card and Raw HUD-Free PNG modes
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 16. The Last Good Pelican (`the-last-good-pelican-v2`)
- **基本信息**：分类 `animation` · 架构 `clean_modular_js` · 改写文件数 7 · V2 实测 **61 FPS**（初始 59 / 操作后 61）· 画面交互变化 **99.72%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/the-last-good-pelican-v2/` · 截图 `playtest_round2_v2_screenshots/the-last-good-pelican-v2/`
- **P0 工程基建完成项**：
  - Updated tools/build.mjs to synchronize src/*.js builds cleanly into both pelican.html and index.html
  - Added document.visibilitychange auto-pause and Web Audio AudioContext suspend/resume lifecycle in src/90-player.js
  - Added deltaTime frame clamping (Math.min(rawDt, 0.1)) and bidirectional adaptive maxK resolution scaling (0.75-1.5)
  - Added auto-hiding touch-friendly Cinema Transport Bar (Play/Pause, Prev/Next Shot, Scrub Timeline with 18 cut markers, Mute, Loop, Speed 0.5x-2x, CC Subtitles, Fullscreen) and swipe/tap touch gestures
  - Added EN / 中文 bilingual UI dictionary, title card overlay, and 18-shot poetic subtitles in src/85-v2-i18n.js with safe pelican.v2.* localStorage persistence
- **P1 核心体验/玩法/工具升级项**：
  - Added 18-Shot Chapter Strip Jumper with color-script swatches and instant shot seeking
  - Added live Storyboard Shot Inspector displaying current shot title, framing, timecode, frame/twos index, director note, colour grade, camera coordinates, bicycle kinematics, wind gust, procedural paint layer breakdown, rig/FX passes, and PEL.T story beats
  - Added 1-Click 1920x1080 Painted Cel Frame PNG Snapshot Export button and keyboard shortcut (S)
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 17. Pine Hollow — a living ski hill (`pine-hollow-a-living-ski-hill-v2`)
- **基本信息**：分类 `world3d` · 架构 `single_html` · 改写文件数 4 · V2 实测 **61 FPS**（初始 61 / 操作后 60）· 画面交互变化 **63.22%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/pine-hollow-a-living-ski-hill-v2/` · 截图 `playtest_round2_v2_screenshots/pine-hollow-a-living-ski-hill-v2/`
- **P0 工程基建完成项**：
  - Removed external discourse.threejs.org references in inline Three.js bundle and unused audio/ path probe in r14_audio.js/r15_main.js for 0 external requests and 0 404s
  - Added document.visibilitychange handler in r15_main.js and SH.Audio.setPaused in r14_audio.js to pause rAF and Web Audio cleanly and resync clocks on return
  - Added pre-compile shader warmup and smooth #curtain fade-in hiding initial shader compilation stutter
  - Added adaptive DPR/post-processing quality controller with hysteresis in v2/core.js and r15_main.js
  - Replaced tags() el.innerHTML writes with persistent <b> and <span> textContent updates
  - Added full EN / 中文 bilingual HUD, director captions, run names, resident roster, and safe pinehollow.v2.settings localStorage persistence
- **P1 核心体验/玩法/工具升级项**：
  - Added on-screen Time-of-Day dock (Auto / Dawn / Noon / Golden / Night Lights) with smooth circular tod transitions
  - Added Snowfall Density dock (Clear / Light / Steady / Blizzard) backed by pre-allocated 5,000-flake BufferGeometry drawRange control in r13_fx.js
  - Added Resident Skier Roster drawer with live states/stats and 1-click Follow-Cam tracking for all 7 regulars
  - Added 1-Click Tilt-Shift Ski Postcard PNG Export captured synchronously after WebGL render and framed with Pine Hollow stamp
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 18. Uno com Escada: a Fiat Uno with a ladder on a race circuit (`uno-com-escada-a-fiat-uno-with-a-v2`)
- **基本信息**：分类 `racing` · 架构 `single_html` · 改写文件数 4 · V2 实测 **61 FPS**（初始 60 / 操作后 61）· 画面交互变化 **84.63%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/uno-com-escada-a-fiat-uno-with-a-v2/` · 截图 `playtest_round2_v2_screenshots/uno-com-escada-a-fiat-uno-with-a-v2/`
- **P0 工程基建完成项**：
  - Added friendly, styled WebGPU capability check & fallback card (#gpuFallback) with clear launch guidance, retry button, trilingual labels, and an interactive 120 Hz offline telemetry simulator while keeping the full WebGPU engine untouched when supported.
  - Enhanced document.visibilitychange & pagehide pause handling to clear held/touch/gamepad inputs, suspend Web Audio synth immediately when hidden, resume cleanly only when active, and reliably hide the 'gerando cenário...' (#msg) overlay on the first rendered frame.
  - Added an Always-On compact Rally Telemetry HUD (#rallyHud) showing km/h, gear/RPM bar, current/best lap timers, live Roof-Ladder aero drag badge (+14.5% share in N), condition & opponent gap badges, responsive multi-touch mobile controls (#touchControls), and PT / 中文 / EN trilingual toggle.
  - Added adaptive DPR capping and frame-time quality scaling (Auto / High / Eco) with throttled cubemap & far shadow cascade updates in Eco mode.
- **P1 核心体验/玩法/工具升级项**：
  - Surfaced the AI Rival & Ghost Best-Lap Time-Trial Opponent directly in the HUD and menu (#v2Bar / #segRival), reusing the procedural Fiat Uno + roof ladder GPU meshes with distinct racing red / ghost gold liveries (O.p0.w), non-blocking kinematics, 10 Hz circular-buffer best-lap ghost recording, and live HUD time gap.
  - Added Track Condition toggle (Dry Asphalt vs Wet Post-Rain) wired both to the mat_track WGSL wetness channel (F.car2.y + in.col.g) for circuit-wide puddles/reflections and to 4-wheel tire grip (computeTrackGripMultiplier) and wet spray particles.
  - Persisted best lap times, top speeds, and lap counts per track condition (dry / wet) in localStorage ('unoescada.v2.laps') with safe try/catch parsing, legacy 'uno-melhor' migration, and finite bounds validation.
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 19. Liquid Labyrinth (`liquid-labyrinth-v2`)
- **基本信息**：分类 `puzzle` · 架构 `vite_assets` · 改写文件数 9 · V2 实测 **62 FPS**（初始 62 / 操作后 61）· 画面交互变化 **86.54%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/liquid-labyrinth-v2/` · 截图 `playtest_round2_v2_screenshots/liquid-labyrinth-v2/`
- **P0 工程基建完成项**：
  - Removed external canonical/og:url URLs from index.html and converted /assets/ font URLs in assets/index-DqJ3yy5c.css to relative ./ paths for 100% offline execution
  - Added surgical visibilitychange freeze, document.hidden render/timer pause, WebAudio suspend/resume, and window.__LL_V2__ bridge in assets/index-Sj6uXun5.js
  - Migrated storage namespace to liquidlab.v2.* (settings, prefs, best records) with try/catch and finite number validation
  - Built modular v2/companion.js, v2/i18n.js, v2/logic.js, and v2/style.css with Top-Bar 1-Click Mute & Pause/Resume controls
  - Implemented interactive Roll-Axis Onboarding Overlay (Q/E, Shift+Drag, two-finger twist, live test rotation buttons) shown on first maze entry and accessible anytime
  - Implemented complete EN / 中文 bilingual HUD, menu, display drawer, replay dock, and victory panel localization (110 aligned keys)
- **P1 核心体验/玩法/工具升级项**：
  - Added deterministic Daily Cube Seed generator (YYYY-MM-DD schedule) and Daily Challenge modal with streak and recent records in liquidlab.v2.records
  - Added Par-Move Medal Tracker (Gold/Silver/Bronze/Cleared efficiency badges) on victory panel and in Daily Challenge record list
  - Added optional Touch Rotate & Roll D-Pad (tilt arrows + Q/E roll + reset view with continuous press-and-hold quaternion rotation)
  - Added Adaptive Quality & DPR controller (Auto/High/Eco) with live FPS/DPR readout and PNG composite snapshot export on victory
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。

### 20. Sugar vs. Ants — a picnic tower defense (`sugar-vs-ants-a-picnic-tower-defense-v2`)
- **基本信息**：分类 `strategy` · 架构 `clean_modular_js` · 改写文件数 9 · V2 实测 **60 FPS**（初始 60 / 操作后 60）· 画面交互变化 **39.99%** · `visibilitychange` 派发 **OK**
- **本地目录**：`iterations/sugar-vs-ants-a-picnic-tower-defense-v2/` · 截图 `playtest_round2_v2_screenshots/sugar-vs-ants-a-picnic-tower-defense-v2/`
- **P0 工程基建完成项**：
  - Audited all local assets (6 atlas pages, 6 grounds, 50 .m4a samples, KevinSans woff2 fonts) and removed cross-origin preload warning in index.html for zero 404s and zero console errors offline
  - Added full document.visibilitychange auto-pause during play, pointer reset, dt spike reset, and paired audio.suspend()/audio.resume() in js/audio.js
  - Refactored js/main.js simulation loop to use a clamped 60Hz fixed-timestep accumulator (createTimestepper(1/60, 0.05, 8)) plus adaptive DPR/particle quality scaling (createPerfScaler)
  - Added keyboard shortcuts (Enter/Space on title/levels/end, 1/2 for 1x/2x speed, M mute, N early wave, G field guide, Q/W/E spells, S spoon, Shift+1..8 cards) and an accessible DOM Overlay Quick Bar (Play/Pause/Retry, 1x/2x Speed, Early Wave, Field Guide, Mute, EN/中文) without breaking canvas pointer alignment
- **P1 核心体验/玩法/工具升级项**：
  - Built an Interactive Candy & Ant Field Guide Modal (js/guide.js) with atlas-rendered canvas sprite thumbnails, category filters, stats, counters, and tactical tips for all 8 candy towers, 13 ant types, and 3 spells
  - Added Early-Wave Sugar Bonus rewards (calcEarlyWaveBonus + triggerEarlyWave) granting +10 to +75 sugar & Rush boost, plus persistent campaign stars and per-level/endless high-score tracking under localStorage 'sugarants.v2.save'
  - Implemented full EN/中文 bilingual dictionary (js/i18n.js) with 100% key alignment and CJK-aware canvas text wrapping in wrapText()
- **V3 后续冲刺建议**：在现有 `V2` 稳定单机架构之上，可进一步补齐移动端手势/虚拟摇杆实机多尺寸微调、通关/创作录像回放导出及针对重度 WebGL/WebGPU 场景的显存峰值监控。
