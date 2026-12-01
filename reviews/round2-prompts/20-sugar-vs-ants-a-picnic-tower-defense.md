# 20. Sugar vs. Ants — a picnic tower defense (`sugar-vs-ants-a-picnic-tower-defense-v2`) — V2 迭代开发任务书

- **工作目录（唯一可写区域）**：`/Users/paulrock/Antigravity/fable52game/iterations/sugar-vs-ants-a-picnic-tower-defense-v2`
- **架构形态**：`clean_modular_js` | **分类**：`strategy` | **存档命名空间**：`sugarants.v2.`
- **V1 评测基线**：综合 **8.5/10** · Chrome 56 FPS · 1,041 行 / 10922.6 KB
- **核心代码诊断**：项目采用纯净原生 ES Module 结构，共 80 个文件（总计约 11.18 MB，包含 6 张 WebP 图集 `atlas-0..5.webp` + `atlas.json`、6 张棋盘背景、50 余个 `.m4a` 乐器采样及自研 `KevinSans` 字体）。核心代码拆分为 `js/data.js`（60 行关卡与数值配置）、`js/audio.js`（210 行音频引擎）与 `js/main.js`（741 行渲染与模拟主循环），总代码仅约千行却实现了极高密度的玩法与视听表现。
- **V1 已知痛点**：立即模式 Canvas UI 耦合较深：`button()` 等控件的碰撞检测与绘制直接混写在 `drawTitle()`、`drawLevels()`、`drawPlay()` 渲染函数内部，无法响应浏览器无障碍焦点导航或常规 DOM 点击自动化。；本地镜像抓取曾有 5 个非关键资产引用返回非 200（`audio.load` 已做 `try/catch` 静默容错未影响启动），且物理与碰撞逻辑绑定在可变 `dt` 主循环中而未使用固定步长。

## P0 稳定性、离线化、中文适配与基线修复
1. Inspect and fix/stub the 5 missing non-critical asset references noted in download-manifest so Chrome loads with 0 local 404s and 0 console errors.
2. Add document.visibilitychange auto-pause + audio.js AudioContext suspend/resume when hidden.
3. Refactor main.js update(dt) to use a clamped 60Hz fixed-timestep accumulator (dt = Math.min(raw, 0.05)) for consistent fire rates and ant movement at 60/120Hz.
4. Add keyboard shortcuts (Enter/Space on title, 1/2 speed, M mute) + an accessible DOM Overlay Quick Bar (Play/Retry, 1x/2x Speed, Send Early Wave, Field Guide, Mute, EN/中文) without breaking canvas pointer alignment.

## P1 核心玩法/工具深度升级
1. Add an Interactive Candy & Ant Field Guide Modal showcasing all 8 candy towers and 13 ant types with counters & tips.
2. Add Early-Wave Sugar Bonus rewards and persistent campaign star/high-score records in localStorage ('sugarants.v2.save').

## P2 通用上线门禁与 `test/verify.mjs` 自检要求
- **100% 离线零外链**：禁用外部 CDN 字体/遥测脚本/音频请求。
- **独立验证脚本 `test/verify.mjs`**（必须不依赖任何外部端口，直接 `node test/verify.mjs` 返回 0）：
  1. 解析检验 `index.html` 中所有内联 `<script>` 与本地 JS 模块语法（`vm.Script` / `--check`）。
  2. 断言 HTML 不含外部 `http(s)://` `<script src>` / `<link href>`，且本地相对资源引用全部真实存在。
  3. 断言 V2 状态模块、i18n 中英字典键对齐、localStorage 容错及 P0/P1 新增逻辑实测通过。
- **交付清单 `V2_CHANGELOG.json`**：总结所有已完成 P0/P1 改动、涉及文件与自测结论。

## 当前目录文件样例 (共 80 个文件)
- `assets/atlas-0.webp` (503.9 KB)
- `assets/atlas-1.webp` (541.2 KB)
- `assets/atlas-2.webp` (911.8 KB)
- `assets/atlas-3.webp` (914.0 KB)
- `assets/atlas-4.webp` (916.0 KB)
- `assets/atlas-5.webp` (396.5 KB)
- `assets/atlas.json` (24.1 KB)
- `assets/ground-candy.webp` (850.6 KB)
- `assets/ground-court.webp` (903.0 KB)
- `assets/ground-dusk.webp` (885.5 KB)
- `assets/ground-ember.webp` (959.1 KB)
- `assets/ground-fern.webp` (825.2 KB)
- `assets/ground-moon.webp` (841.6 KB)
- `assets/logo.webp` (153.5 KB)
- `assets/paper.webp` (8.7 KB)
- `audio/bass_28.m4a` (18.8 KB)
- `audio/bass_33.m4a` (19.0 KB)
- `audio/bass_37.m4a` (19.0 KB)
- `audio/bass_40.m4a` (20.0 KB)
- `audio/bass_44.m4a` (19.6 KB)
- `audio/boom.m4a` (13.7 KB)
- `audio/cello_48.m4a` (17.1 KB)
- `audio/cello_55.m4a` (16.2 KB)
- `audio/cello_62.m4a` (10.8 KB)
- `audio/chimes.m4a` (32.3 KB)