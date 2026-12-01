# 10. Escape the Fable (`escape-the-fable-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/escape-the-fable-v2`
- **架构形态**：`clean_modular_js` | **分类**：`puzzle` | **存档命名空间**：`escapefable.v2.`
- **V1 评测基线**：综合 **9/10** · Chrome 43 FPS · 85,192 行 / 2385.5 KB
- **核心代码诊断**：项目共 25 个未混淆 ES Module 文件（总计 2,442,749 字节、85,192 行，含本地托管的 Three.js r187 `three.module.js` 与 `three.core.js`）。模块职责清晰：`main.js` 管理 `App` 生命周期、URL 哈希路由与背景巡游 `MenuScene`；`generator.js` 的 `generate()` / `build()` 采用“从出口逆向生长锁链树”的程序化生成算法，并借助 `manifest.js` 中的 `checkLevel()` 求解器验证房间 100% 可逃脱，同时叠加 `hidePhoto()` 找茬暗格与 `addAid()` 隐形墨水/放大镜机制；`world.js` 构建房间几何、光影、悬停高亮与动态开启动画；`player.js` 负责第一人称碰撞与视角；`editor.js` 提供完整关卡工坊。
- **V1 已知痛点**：缺少切屏自动暂停（`hasVisibilityPause=false`），玩家切换标签页后 `Game` 计时器仍会继续走表。；渲染光照开销在软件 WebGL 下偏重：`world.js` 启用了 1024×1024 投射阴影的吊灯 `PointLight` 及最多 3 个额外道具点光源，本地无头试玩帧率为 43 FPS，移动端或核显设备帧率易进一步波动。；触控交互仅停留在基础适配：`platform` 为桌面端，虽有 `hasTouchSupport=true` 标记，但标题页与第一人称移动仍高度依赖 `WASD` 与指针锁定，缺乏虚拟摇杆与移动端专属交互按键；另外存在 4 处 `innerHTML` 拼接（SVG/文本片段）及 `manifest` 静态扫描器误抓 `three.module.js` 内部路径导致的 20 条假性 404 记录。

## P0 稳定性、离线化、中文适配与基线修复
1. Add document.visibilitychange listener in js/main.js to pause Game elapsed timer and audio when hidden, resuming without time jump.
2. Add a Lighting/Shadow Quality toggle (High 1024px shadows vs Balanced 512px vs Fast no extra point shadows) lifting headless/low-GPU FPS from 43 toward 60 FPS.
3. Add a mobile/touch overlay (left virtual stick + right tap-to-interact crosshair button) for touch viewports, replace the 4 innerHTML splices safely, and add EN / 中文 localization persisted in escapefable.v2.lang.

## P1 核心玩法/工具深度升级
1. Add a Daily Seeded Escape Room mode alongside randomized rooms, persisting streak and daily best time in localStorage ('escapefable.v2.daily').
2. Add a Per-Lock Split Timer & Hint Breakdown summary on the room-cleared debrief panel.

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 25 个文件)
- `css/style.css` (23.6 KB)
- `index.html` (2.3 KB)
- `js/catalog.js` (9.5 KB)
- `js/editor.js` (33.5 KB)
- `js/game.js` (24.2 KB)
- `js/generator.js` (23.4 KB)
- `js/levelops.js` (14.7 KB)
- `js/lockui.js` (10.6 KB)
- `js/main.js` (5.3 KB)
- `js/manifest.js` (23.3 KB)
- `js/mergepuzzle.js` (5.2 KB)
- `js/mergeui.js` (9.6 KB)
- `js/notebook.js` (13.1 KB)
- `js/parrotui.js` (6.2 KB)
- `js/player.js` (3.5 KB)
- `js/props.js` (32.3 KB)
- `js/rng.js` (1.0 KB)
- `js/symbols.js` (1.6 KB)
- `js/textures.js` (23.7 KB)
- `js/themes.js` (9.9 KB)
- `js/ui.js` (10.8 KB)
- `js/words.js` (4.3 KB)
- `js/world.js` (10.1 KB)
- `vendor/three.core.js` (1440.2 KB)
- `vendor/three.module.js` (643.5 KB)