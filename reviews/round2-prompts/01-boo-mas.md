# 01. Boo-mas (`boo-mas-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/boo-mas-v2`
- **架构形态**：`clean_modular_js` | **分类**：`puzzle` | **存档命名空间**：`boomas.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 47 FPS · 90,923 行 / 2521.5 KB
- **核心代码诊断**：全工程27个文件（约2,582 KB、90,923行，含Three.js r187底座及约17个高内聚src/业务模块，其中main.js 1,531行、world.js 1,115行、audio.js 634行、garland.js 258行）。基于Three.js r187开启HalfFloatType多重采样HDR渲染管线与ACESFilmicToneMapping，通过renderer.setEffects串联UnrealBloomPass与自研BooFinal ShaderPass（含冲击波折射、边缘色散、暗角、午夜红闪及胶片颗粒）。全游戏零外部图片与音频文件，地形、雪屋、小幽灵及圣诞帽均由程序化几何体与Shader构建，16小节自适应圣诞颂歌（AudioEngine）亦全部由Web Audio API实时合成。
- **V1 已知痛点**：图形管线对中低端设备负载偏高：HDR HalfFloatTarget、UnrealBloomPass、自定义全屏着色器叠加2048x2048阴影贴图与极光粒子，在本地无头720p环境下实测帧率为47 FPS，缺少动态画质降级策略。；静态代码扫描显示ui/错误回退路径共使用12处innerHTML，且未采用固定物理步长（fixedStep=false，仅window.boo.step调试接口使用定步长）；此外manifest静态扫描记录了19个Three.js vendor示例未引用路径的404告警，但实际运行时零报错。

## P0 稳定性、离线化、中文适配与基线修复
1. Add an auto-FPS dynamic quality scaler (drop HalfFloat HDR / shadowMap 2048->1024 / Bloom passes if sustained FPS < 50) plus a manual Low / Med / High graphics toggle in settings/menu so 720p/mobile runs cleanly at 55-60 FPS instead of 47 FPS.
2. Add document.visibilitychange auto-pause (freezing timers/simulation loop and suspending AudioEngine AudioContext when hidden) with clean dt recovery.
3. Replace the 12 innerHTML splices in UI/error fallback paths with safe DOM node creation / textContent.
4. Add a bilingual EN / 中文 UI toggle persisted in localStorage ('boomas.v2.lang') covering title, settings, HUD, notifications, and debrief.

## P1 核心玩法/工具深度升级
1. Upgrade main animation loop in src/main.js to a clamped 60Hz fixed-timestep accumulator (dt = Math.min(raw, 0.05), spiral cap <= 5 substeps) so spherical collisions stay frame-rate independent.
2. Add a Daily Seed challenge mode with boomas.v2 localStorage best-night / fastest-clear leaderboard & score history.
3. Add unlockable/selectable ghost companion skins and festive garland color palettes persisted in boomas.v2.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 27 个文件)
- `assets/fonts/fredoka-latin.woff2` (29.0 KB)
- `css/style.css` (43.0 KB)
- `index.html` (13.6 KB)
- `src/audio.js` (24.3 KB)
- `src/config.js` (9.0 KB)
- `src/fx.js` (15.1 KB)
- `src/garland.js` (9.8 KB)
- `src/ghost.js` (27.1 KB)
- `src/humbugs.js` (19.9 KB)
- `src/input.js` (9.4 KB)
- `src/main.js` (66.1 KB)
- `src/materials.js` (3.5 KB)
- `src/minimap.js` (23.7 KB)
- `src/pickups.js` (7.5 KB)
- `src/presents.js` (5.1 KB)
- `src/sky.js` (14.7 KB)
- `src/ui.js` (20.8 KB)
- `src/utils.js` (11.4 KB)
- `src/world.js` (49.6 KB)
- `src/wreath.js` (10.9 KB)
- `vendor/three/addons/postprocessing/Pass.js` (4.1 KB)
- `vendor/three/addons/postprocessing/ShaderPass.js` (3.2 KB)
- `vendor/three/addons/postprocessing/UnrealBloomPass.js` (15.0 KB)
- `vendor/three/addons/shaders/CopyShader.js` (0.7 KB)
- `vendor/three/addons/shaders/LuminosityHighPassShader.js` (1.3 KB)